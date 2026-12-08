import {
  composeShareText,
  diary,
  messaggi,
  normalizeInviteCode,
  toPersonaPubblica,
  toPersonaSessione,
  applyPatchPersona,
  validaIngresso,
  validaProfilo,
  validaPunto,
  webUrlPerInvito,
  confermareScambio,
  messaggiScambio,
  proporreScambio,
  ritirareScambio,
  type CorpoPercorso,
  type CorpoScambio,
} from '@communia/domain';
import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { PgliteDatabase } from 'drizzle-orm/pglite';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import { hashToken, newId, newInviteCode, newSessionToken, sessionExpiry } from './crypto';
import { fail, unauthenticated, unavailable } from './errors';
import {
  rowToAlert,
  rowToEvent,
  rowToExchange,
  rowToMessage,
  rowToNotice,
  rowToPerson,
  rowToThread,
} from './map';
import { calcolaPercorsiOrs, MESSAGGIO_PERCORSO } from './openRouteService';
import { rateLimited } from './rateLimit';
import * as schema from './schema';

export type Db = PostgresJsDatabase<typeof schema> | PgliteDatabase<typeof schema>;

type Variables = { personId: string };

export type AppOptions = {
  db: Db;
  bootstrapSecret: string;
  webOrigin: string;
  openRouteServiceApiKey?: string;
  fetchImpl?: typeof fetch;
  routeTimeoutMs?: number;
};

async function seedEncyclopedia(db: Db) {
  const existing = await db.select({ id: schema.encyclopedia.id }).from(schema.encyclopedia).limit(1);
  if (existing.length > 0) return;
  if (diary.length === 0) return;
  await db.insert(schema.encyclopedia).values(
    diary.map((entry) => ({
      id: entry.id,
      month: entry.month,
      title: entry.title,
      paragraphs: entry.paragraphs,
    })),
  );
}

async function personById(db: Db, id: string) {
  const rows = await db.select().from(schema.people).where(eq(schema.people.id, id)).limit(1);
  return rows[0] ? rowToPerson(rows[0]) : null;
}

async function insertAvvisoScambio(
  db: Db,
  avviso: { userId: string; body: string; href: string },
  at: string,
) {
  await db.insert(schema.alerts).values({
    id: newId('avviso'),
    userId: avviso.userId,
    at,
    read: false,
    body: avviso.body,
    href: avviso.href,
  });
}

export function createApp(options: AppOptions) {
  const { db, bootstrapSecret, webOrigin, openRouteServiceApiKey = '', fetchImpl, routeTimeoutMs } =
    options;
  const app = new Hono<{ Variables: Variables }>();

  app.use(
    '*',
    cors({
      origin: webOrigin,
      allowHeaders: ['Authorization', 'Content-Type', 'X-Communia-Bootstrap'],
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
  );

  app.onError((error, c) => {
    console.error(error);
    return unavailable(c);
  });

  app.get('/v1/health', (c) => c.json({ ok: true }));

  app.post('/v1/invites/bootstrap', async (c) => {
    const ip = c.req.header('x-forwarded-for') ?? 'local';
    if (rateLimited(`bootstrap:${ip}`, 10, 60_000)) {
      return fail(c, 429, 'rate_limited', 'Riprova più tardi.');
    }
    let body: { secret?: string } = {};
    try {
      body = (await c.req.json()) as { secret?: string };
    } catch {
      body = {};
    }
    const header = c.req.header('X-Communia-Bootstrap') ?? '';
    const secret = header || body.secret || '';
    if (!bootstrapSecret || secret !== bootstrapSecret) {
      return fail(c, 401, 'unauthenticated', messaggi.nessuno);
    }
    await seedEncyclopedia(db);
    const code = newInviteCode();
    await db.insert(schema.invites).values({
      id: newId('invito'),
      code,
      inviterId: null,
      usedAt: null,
      createdAt: new Date().toISOString(),
    });
    const webUrl = webUrlPerInvito(webOrigin, code);
    return c.json(
      {
        code,
        webUrl,
        shareText: composeShareText({ code, webUrl }),
      },
      201,
    );
  });

  app.get('/v1/invites/:code', async (c) => {
    const ip = c.req.header('x-forwarded-for') ?? 'local';
    if (rateLimited(`invite:${ip}`, 30, 60_000)) {
      return fail(c, 429, 'rate_limited', 'Riprova più tardi.');
    }
    const code = normalizeInviteCode(c.req.param('code'));
    const rows = await db
      .select()
      .from(schema.invites)
      .where(and(eq(schema.invites.code, code), isNull(schema.invites.usedAt)))
      .limit(1);
    const invite = rows[0];
    if (!invite) {
      return fail(c, 422, 'invalid', messaggi.invitoNonValido);
    }
    let inviterName: string | undefined;
    if (invite.inviterId) {
      const inviter = await personById(db, invite.inviterId);
      inviterName = inviter?.name;
    }
    const body: { valid: true; inviterName?: string } = { valid: true };
    if (inviterName) body.inviterName = inviterName;
    return c.json(body);
  });

  app.post('/v1/session', async (c) => {
    const ip = c.req.header('x-forwarded-for') ?? 'local';
    if (rateLimited(`session:${ip}`, 20, 60_000)) {
      return fail(c, 429, 'rate_limited', 'Riprova più tardi.');
    }
    const payload = (await c.req.json()) as {
      inviteCode?: string;
      name?: string;
      place?: string;
      about?: string;
      lat?: number | null;
      lng?: number | null;
    };
    const code = normalizeInviteCode(payload.inviteCode ?? '');
    const invites = await db
      .select()
      .from(schema.invites)
      .where(and(eq(schema.invites.code, code), isNull(schema.invites.usedAt)))
      .limit(1);
    if (!invites[0]) {
      return fail(c, 422, 'invalid', messaggi.invitoNonValido);
    }
    const check = validaIngresso({
      name: payload.name ?? '',
      place: payload.place ?? '',
      about: payload.about ?? '',
    });
    if (!check.ok) return fail(c, 422, 'invalid', check.reason);
    const point = validaPunto(payload.lat ?? null, payload.lng ?? null);
    if (!point.ok) return fail(c, 422, 'invalid', point.reason);

    await seedEncyclopedia(db);
    const now = new Date().toISOString();
    const personId = newId('persona');
    await db.insert(schema.people).values({
      id: personId,
      name: payload.name!.trim(),
      place: payload.place!.trim(),
      about: payload.about!.trim(),
      lat: payload.lat ?? null,
      lng: payload.lng ?? null,
      reputation: 0,
      feedbackCount: 0,
      hoursGiven: 0,
      hoursReceived: 0,
      joined: now,
      photo: '',
      introSeen: false,
      memberKind: 'persona',
    });
    await db
      .update(schema.invites)
      .set({ usedAt: now })
      .where(eq(schema.invites.id, invites[0].id));
    const token = newSessionToken();
    await db.insert(schema.sessions).values({
      id: newId('sessione'),
      personId,
      tokenHash: hashToken(token),
      expiresAt: sessionExpiry(),
      createdAt: now,
    });
    const me = await personById(db, personId);
    return c.json({ token, me: toPersonaSessione(me!) }, 201);
  });

  app.use('/v1/*', async (c, next) => {
    if (c.req.path === '/v1/health') return next();
    if (c.req.path === '/v1/session' && c.req.method === 'POST') return next();
    if (c.req.path === '/v1/invites/bootstrap') return next();
    if (c.req.method === 'GET' && c.req.path.startsWith('/v1/invites/') && c.req.path !== '/v1/invites') {
      return next();
    }
    const header = c.req.header('Authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) return unauthenticated(c);
    const hash = hashToken(token);
    const now = new Date().toISOString();
    const rows = await db
      .select()
      .from(schema.sessions)
      .where(and(eq(schema.sessions.tokenHash, hash), gt(schema.sessions.expiresAt, now)))
      .limit(1);
    const session = rows[0];
    if (!session) return unauthenticated(c);
    await db
      .update(schema.sessions)
      .set({ expiresAt: sessionExpiry() })
      .where(eq(schema.sessions.id, session.id));
    c.set('personId', session.personId);
    await next();
  });

  app.get('/v1/session', async (c) => {
    const me = await personById(db, c.get('personId'));
    if (!me) return unauthenticated(c);
    return c.json({ me: toPersonaSessione(me) });
  });

  app.delete('/v1/session', async (c) => {
    const header = c.req.header('Authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, hashToken(token)));
    return c.body(null, 204);
  });

  app.patch('/v1/people/me', async (c) => {
    const patch = (await c.req.json()) as {
      place?: string;
      about?: string;
      lat?: number | null;
      lng?: number | null;
      photo?: string;
      introSeen?: boolean;
    };
    const current = await personById(db, c.get('personId'));
    if (!current) return unauthenticated(c);
    if (patch.place !== undefined || patch.about !== undefined) {
      const check = validaProfilo({
        place: patch.place ?? current.place,
        about: patch.about ?? current.about,
      });
      if (!check.ok) return fail(c, 422, 'invalid', check.reason);
    }
    if (patch.lat !== undefined || patch.lng !== undefined) {
      const point = validaPunto(patch.lat === undefined ? current.lat : patch.lat, patch.lng === undefined ? current.lng : patch.lng);
      if (!point.ok) return fail(c, 422, 'invalid', point.reason);
    }
    const next = applyPatchPersona(current, {
      place: patch.place,
      about: patch.about,
      lat: patch.lat,
      lng: patch.lng,
      photo: patch.photo,
      introSeen: patch.introSeen,
    });
    await db
      .update(schema.people)
      .set({
        place: next.place,
        about: next.about,
        lat: next.lat,
        lng: next.lng,
        photo: next.photo,
        introSeen: next.introSeen,
        memberKind: next.memberKind,
      })
      .where(eq(schema.people.id, current.id));
    return c.json(toPersonaSessione(next));
  });

  app.get('/v1/routes', async (c) => {
    const query = c.req.query();
    const coords: CorpoPercorso = {
      fromLat: Number(query.fromLat),
      fromLng: Number(query.fromLng),
      toLat: Number(query.toLat),
      toLng: Number(query.toLng),
    };
    const from = validaPunto(coords.fromLat, coords.fromLng);
    const to = validaPunto(coords.toLat, coords.toLng);
    if (
      !Number.isFinite(coords.fromLat) ||
      !Number.isFinite(coords.fromLng) ||
      !Number.isFinite(coords.toLat) ||
      !Number.isFinite(coords.toLng) ||
      !from.ok ||
      !to.ok
    ) {
      const reason = !from.ok ? from.reason : !to.ok ? to.reason : messaggi.paese;
      return fail(c, 422, 'invalid', reason);
    }
    const percorsi = await calcolaPercorsiOrs(coords, {
      apiKey: openRouteServiceApiKey,
      fetchImpl,
      timeoutMs: routeTimeoutMs,
    });
    if (!percorsi) {
      return fail(c, 503, 'unavailable', MESSAGGIO_PERCORSO);
    }
    return c.json(percorsi);
  });

  app.get('/v1/people', async (c) => {
    const rows = await db.select().from(schema.people);
    return c.json(rows.map((row) => toPersonaPubblica(rowToPerson(row))));
  });

  app.get('/v1/exchanges', async (c) => {
    const rows = await db.select().from(schema.exchanges);
    return c.json(rows.map(rowToExchange));
  });

  app.post('/v1/exchanges', async (c) => {
    const personId = c.get('personId');
    const payload = (await c.req.json()) as CorpoScambio;
    const [peopleRows, noticeRows, exchangeRows] = await Promise.all([
      db.select().from(schema.people),
      db.select().from(schema.notices),
      db.select().from(schema.exchanges),
    ]);
    const now = new Date().toISOString();
    const esito = proporreScambio(
      {
        people: peopleRows.map(rowToPerson),
        notices: noticeRows.map(rowToNotice),
        exchanges: exchangeRows.map(rowToExchange),
      },
      {
        selfId: personId,
        otherId: payload.otherId ?? '',
        kind: payload.kind,
        summary: payload.summary ?? '',
        score: payload.score,
        hours: payload.hours ?? '',
        giver: payload.giver,
        noticeId: payload.noticeId,
      },
      { exchangeId: newId('scambio'), at: now },
    );
    if (!esito.ok) return fail(c, 422, 'invalid', esito.reason);
    const { exchange, avviso } = esito;
    await db.insert(schema.exchanges).values({
      id: exchange.id,
      at: exchange.at,
      kind: exchange.kind,
      summary: exchange.summary,
      participantIds: [...exchange.participantIds],
      hours: exchange.hours,
      giverId: exchange.giverId,
      status: exchange.status,
      noticeId: exchange.noticeId,
      proposedBy: exchange.proposedBy,
      score: exchange.score,
    });
    await insertAvvisoScambio(db, avviso, now);
    return c.json(exchange, 201);
  });

  app.post('/v1/exchanges/:id/confirm', async (c) => {
    const personId = c.get('personId');
    const exchangeId = c.req.param('id');
    const rows = await db.select().from(schema.exchanges).where(eq(schema.exchanges.id, exchangeId)).limit(1);
    const row = rows[0];
    if (!row || !row.participantIds.includes(personId)) {
      return fail(c, 404, 'not_found', messaggiScambio.scambioNonTrovato);
    }
    const exchange = rowToExchange(row);
    const [peopleRows, noticeRows] = await Promise.all([
      db.select().from(schema.people),
      db.select().from(schema.notices),
    ]);
    const esito = confermareScambio(
      {
        people: peopleRows.map(rowToPerson),
        notices: noticeRows.map(rowToNotice),
      },
      exchange,
      personId,
    );
    if (!esito.ok) return fail(c, 422, 'invalid', esito.reason);
    const now = new Date().toISOString();
    await db
      .update(schema.exchanges)
      .set({ status: 'confermato' })
      .where(eq(schema.exchanges.id, exchangeId));
    for (const person of esito.people) {
      const prev = peopleRows.find((item) => item.id === person.id);
      if (!prev) continue;
      if (
        prev.reputation === person.reputation &&
        prev.feedbackCount === person.feedbackCount &&
        prev.hoursGiven === person.hoursGiven &&
        prev.hoursReceived === person.hoursReceived
      ) {
        continue;
      }
      await db
        .update(schema.people)
        .set({
          reputation: person.reputation,
          feedbackCount: person.feedbackCount,
          hoursGiven: person.hoursGiven,
          hoursReceived: person.hoursReceived,
        })
        .where(eq(schema.people.id, person.id));
    }
    for (const notice of esito.notices) {
      const prev = noticeRows.find((item) => item.id === notice.id);
      if (prev && rowToNotice(prev).status !== notice.status) {
        await db
          .update(schema.notices)
          .set({ status: notice.status })
          .where(eq(schema.notices.id, notice.id));
      }
    }
    await insertAvvisoScambio(db, esito.avviso, now);
    return c.json(esito.exchange);
  });

  app.post('/v1/exchanges/:id/withdraw', async (c) => {
    const personId = c.get('personId');
    const exchangeId = c.req.param('id');
    const rows = await db.select().from(schema.exchanges).where(eq(schema.exchanges.id, exchangeId)).limit(1);
    const row = rows[0];
    if (!row || !row.participantIds.includes(personId)) {
      return fail(c, 404, 'not_found', messaggiScambio.scambioNonTrovato);
    }
    const actor = await personById(db, personId);
    if (!actor) return fail(c, 404, 'not_found', messaggiScambio.scambioNonTrovato);
    const esito = ritirareScambio(rowToExchange(row), personId, actor.name);
    if (!esito.ok) return fail(c, 422, 'invalid', esito.reason);
    const now = new Date().toISOString();
    await db.delete(schema.exchanges).where(eq(schema.exchanges.id, exchangeId));
    await insertAvvisoScambio(db, esito.avviso, now);
    return c.body(null, 204);
  });

  app.get('/v1/board', async (c) => {
    const personId = c.get('personId');
    const [peopleRows, noticeRows, threadRows, messageRows, eventRows, exchangeRows, alertRows, encyclopediaRows] =
      await Promise.all([
        db.select().from(schema.people),
        db.select().from(schema.notices),
        db.select().from(schema.threads),
        db.select().from(schema.messages),
        db.select().from(schema.events),
        db.select().from(schema.exchanges),
        db
          .select()
          .from(schema.alerts)
          .where(eq(schema.alerts.userId, personId))
          .orderBy(desc(schema.alerts.at)),
        db.select().from(schema.encyclopedia).orderBy(schema.encyclopedia.month),
      ]);
    const myThreads = threadRows.filter((row) => row.participantIds.includes(personId));
    const threadIds = myThreads.map((row) => row.id);
    const myMessages =
      threadIds.length === 0
        ? []
        : messageRows.filter((row) => threadIds.includes(row.threadId));
    return c.json({
      people: peopleRows.map((row) => toPersonaPubblica(rowToPerson(row))),
      notices: noticeRows.map(rowToNotice),
      threads: myThreads.map(rowToThread),
      messages: myMessages.map(rowToMessage),
      events: eventRows.map(rowToEvent),
      exchanges: exchangeRows.map(rowToExchange),
      alerts: alertRows.map(rowToAlert),
      encyclopedia: encyclopediaRows.map((row) => ({
        id: row.id,
        month: row.month,
        title: row.title,
        paragraphs: row.paragraphs,
      })),
    });
  });

  return app;
}
