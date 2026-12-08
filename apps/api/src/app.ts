import {
  composeShareText,
  creaComunitaConReferente,
  diary,
  filtraAvvisiPerLista,
  haRuolo,
  messaggi,
  messaggiComunita,
  messaggiScambio,
  normalizeInviteCode,
  nuovaMembershipVuota,
  puoCreareComunita,
  proporreScambio,
  ritirareScambio,
  validaIngresso,
  validaNomeComunita,
  validaProfilo,
  validaPunto,
  validaRuolo,
  webUrlPerInvito,
  applyPatchAppartenenza,
  applyPatchPersona,
  confermareScambio,
  type CorpoPercorso,
  type CorpoScambio,
} from '@communia/domain';
import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { PgliteDatabase } from 'drizzle-orm/pglite';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import {
  buildSessionJson,
  communityById,
  ensureOriginCommunity,
  membershipRow,
  membriScambioInCommunity,
  membershipsForPerson,
  personePubblicheInCommunity,
  personRecord,
} from './context';
import { hashToken, newId, newInviteCode, newSessionToken, sessionExpiry } from './crypto';
import { fail, unauthenticated, unavailable } from './errors';
import {
  rowToAlert,
  rowToEvent,
  rowToExchange,
  rowToMessage,
  rowToNotice,
  rowToThread,
} from './map';
import { calcolaPercorsiOrs, MESSAGGIO_PERCORSO } from './openRouteService';
import { rateLimited } from './rateLimit';
import * as schema from './schema';

export type Db = PostgresJsDatabase<typeof schema> | PgliteDatabase<typeof schema>;

type Variables = {
  personId: string;
  activeCommunityId: string | null;
  roleReady: boolean;
};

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

async function insertAvvisoScambio(
  db: Db,
  avviso: { userId: string; body: string; href: string },
  communityId: string,
  at: string,
) {
  await db.insert(schema.alerts).values({
    id: newId('avviso'),
    userId: avviso.userId,
    at,
    read: false,
    body: avviso.body,
    href: avviso.href,
    kind: 'operational',
    communityId,
    inviteId: null,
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

  async function loadInviteByCode(code: string) {
    const rows = await db.select().from(schema.invites).where(eq(schema.invites.code, code)).limit(1);
    return rows[0] ?? null;
  }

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
    const community = await ensureOriginCommunity(db);
    const code = newInviteCode();
    await db.insert(schema.invites).values({
      id: newId('invito'),
      code,
      communityId: community.id,
      inviterId: null,
      personId: null,
      usedAt: null,
      createdAt: new Date().toISOString(),
    });
    const webUrl = webUrlPerInvito(webOrigin, code);
    return c.json(
      {
        code,
        webUrl,
        shareText: composeShareText({ code, webUrl, communityName: community.name }),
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
    const invite = await loadInviteByCode(code);
    if (!invite) {
      return fail(c, 422, 'invalid', messaggi.invitoNonValido);
    }
    if (invite.usedAt) {
      return fail(c, 422, 'invalid', messaggi.invitoGiaUsato);
    }
    const community = await communityById(db, invite.communityId);
    if (!community) {
      return fail(c, 422, 'invalid', messaggi.invitoNonValido);
    }
    let inviterName: string | undefined;
    if (invite.inviterId) {
      const inviter = await personRecord(db, invite.inviterId);
      inviterName = inviter?.name;
    }
    const body: {
      valid: true;
      communityId: string;
      communityName: string;
      inviterName?: string;
    } = {
      valid: true,
      communityId: community.id,
      communityName: community.name,
    };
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
    const authHeader = c.req.header('Authorization') ?? '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const code = normalizeInviteCode(payload.inviteCode ?? '');
    if (!code) {
      return fail(c, 422, 'invalid', messaggi.invitoNonValido);
    }
    const invite = await loadInviteByCode(code);
    if (!invite) {
      return fail(c, 422, 'invalid', messaggi.invitoNonValido);
    }
    if (invite.usedAt) {
      return fail(c, 422, 'invalid', messaggi.invitoGiaUsato);
    }
    const community = await communityById(db, invite.communityId);
    if (!community) {
      return fail(c, 422, 'invalid', messaggi.invitoNonValido);
    }

    if (bearer) {
      const hash = hashToken(bearer);
      const now = new Date().toISOString();
      const sessions = await db
        .select()
        .from(schema.sessions)
        .where(and(eq(schema.sessions.tokenHash, hash), gt(schema.sessions.expiresAt, now)))
        .limit(1);
      const session = sessions[0];
      if (!session) return unauthenticated(c);
      const existing = await membershipRow(db, session.personId, invite.communityId);
      if (existing) {
        return fail(c, 422, 'invalid', messaggiComunita.giaInComunita(community.name));
      }
      const inviter = invite.inviterId ? await personRecord(db, invite.inviterId) : null;
      const alertAt = new Date().toISOString();
      await db.insert(schema.alerts).values({
        id: newId('avviso'),
        userId: session.personId,
        at: alertAt,
        read: false,
        body: inviter
          ? `${inviter.name} ti invita. Accetta per entrare solo in questa comunità.`
          : `Invito in ${community.name}. Accetta per entrare solo in questa comunità.`,
        href: '/avvisi',
        kind: 'pending_invite',
        communityId: community.id,
        inviteId: invite.id,
      });
      return c.json({ ok: true, alertCreated: true }, 201);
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
    await ensureOriginCommunity(db);
    const now = new Date().toISOString();
    let personId = invite.personId;
    if (personId) {
      await db
        .update(schema.people)
        .set({
          name: payload.name!.trim(),
          about: payload.about!.trim(),
        })
        .where(eq(schema.people.id, personId));
      let membership = await membershipRow(db, personId, invite.communityId);
      if (membership) {
        await db
          .update(schema.memberships)
          .set({
            place: payload.place!.trim(),
            lat: payload.lat ?? null,
            lng: payload.lng ?? null,
          })
          .where(eq(schema.memberships.id, membership.id));
      } else {
        membership = nuovaMembershipVuota({
          id: newId('mbr'),
          personId,
          communityId: invite.communityId,
          place: payload.place!.trim(),
          lat: payload.lat ?? null,
          lng: payload.lng ?? null,
          joined: now,
        });
        await db.insert(schema.memberships).values({
          id: membership.id,
          personId: membership.personId,
          communityId: membership.communityId,
          role: null,
          place: membership.place,
          lat: membership.lat,
          lng: membership.lng,
          reputation: 0,
          feedbackCount: 0,
          hoursGiven: 0,
          hoursReceived: 0,
          joined: membership.joined,
        });
      }
    } else {
      personId = newId('persona');
      await db.insert(schema.people).values({
        id: personId,
        name: payload.name!.trim(),
        about: payload.about!.trim(),
        photo: '',
        introSeen: false,
        memberKind: 'persona',
      });
      const membership = nuovaMembershipVuota({
        id: newId('mbr'),
        personId,
        communityId: invite.communityId,
        place: payload.place!.trim(),
        lat: payload.lat ?? null,
        lng: payload.lng ?? null,
        joined: now,
      });
      await db.insert(schema.memberships).values({
        id: membership.id,
        personId: membership.personId,
        communityId: membership.communityId,
        role: null,
        place: membership.place,
        lat: membership.lat,
        lng: membership.lng,
        reputation: 0,
        feedbackCount: 0,
        hoursGiven: 0,
        hoursReceived: 0,
        joined: membership.joined,
      });
      await db.update(schema.invites).set({ personId }).where(eq(schema.invites.id, invite.id));
    }

    let token = bearer;
    if (!token) {
      token = newSessionToken();
      await db.insert(schema.sessions).values({
        id: newId('sessione'),
        personId,
        activeCommunityId: invite.communityId,
        tokenHash: hashToken(token),
        expiresAt: sessionExpiry(),
        createdAt: now,
      });
    } else {
      await db
        .update(schema.sessions)
        .set({ activeCommunityId: invite.communityId })
        .where(eq(schema.sessions.tokenHash, hashToken(token)));
    }

    const sessionJson = await buildSessionJson(db, personId, invite.communityId);
    return c.json({ token, ...sessionJson }, 201);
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
    c.set('activeCommunityId', session.activeCommunityId);
    const membership =
      session.activeCommunityId != null
        ? await membershipRow(db, session.personId, session.activeCommunityId)
        : null;
    c.set('roleReady', membership != null && haRuolo(membership));
    await next();
  });

  const roleExempt = new Set([
    '/v1/session',
    '/v1/memberships/role',
    '/v1/session/active-community',
    '/v1/people/me',
    '/v1/alerts',
  ]);

  app.use('/v1/*', async (c, next) => {
    if (roleExempt.has(c.req.path)) return next();
    if (c.req.method === 'DELETE' && c.req.path === '/v1/session') return next();
    if (c.req.path.startsWith('/v1/alerts/') && c.req.path.endsWith('/accept-invite')) return next();
    if (c.req.method === 'POST' && c.req.path.startsWith('/v1/alerts/') && c.req.path.endsWith('/read')) {
      return next();
    }
    if (!c.get('roleReady')) {
      return fail(c, 403, 'forbidden', messaggiComunita.ruoloMancante);
    }
    await next();
  });

  app.get('/v1/session', async (c) => {
    const sessionJson = await buildSessionJson(db, c.get('personId'), c.get('activeCommunityId'));
    if (!sessionJson) return unauthenticated(c);
    return c.json(sessionJson);
  });

  app.delete('/v1/session', async (c) => {
    const header = c.req.header('Authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, hashToken(token)));
    return c.body(null, 204);
  });

  app.post('/v1/memberships/role', async (c) => {
    const payload = (await c.req.json()) as { communityId?: string; role?: string };
    const communityId = payload.communityId ?? '';
    const parsed = validaRuolo(payload.role ?? '');
    if (!parsed.ok) return fail(c, 422, 'invalid', parsed.reason);
    const personId = c.get('personId');
    const membership = await membershipRow(db, personId, communityId);
    if (!membership) return fail(c, 404, 'not_found', messaggiComunita.appartenenzaSconosciuta);
    const now = new Date().toISOString();
    await db
      .update(schema.memberships)
      .set({ role: parsed.role })
      .where(eq(schema.memberships.id, membership.id));
    await db
      .update(schema.invites)
      .set({ usedAt: now })
      .where(
        and(
          eq(schema.invites.communityId, communityId),
          eq(schema.invites.personId, personId),
          isNull(schema.invites.usedAt),
        ),
      );
    await db
      .update(schema.sessions)
      .set({ activeCommunityId: communityId })
      .where(eq(schema.sessions.personId, personId));
    const sessionJson = await buildSessionJson(db, personId, communityId);
    return c.json(sessionJson);
  });

  app.post('/v1/session/active-community', async (c) => {
    const payload = (await c.req.json()) as { communityId?: string };
    const communityId = payload.communityId ?? '';
    const personId = c.get('personId');
    const membership = await membershipRow(db, personId, communityId);
    if (!membership || !haRuolo(membership)) {
      return fail(c, 404, 'not_found', messaggiComunita.appartenenzaSconosciuta);
    }
    await db
      .update(schema.sessions)
      .set({ activeCommunityId: communityId })
      .where(eq(schema.sessions.personId, personId));
    const sessionJson = await buildSessionJson(db, personId, communityId);
    return c.json(sessionJson);
  });

  app.post('/v1/communities', async (c) => {
    const payload = (await c.req.json()) as { name?: string };
    const nameCheck = validaNomeComunita(payload.name ?? '');
    if (!nameCheck.ok) return fail(c, 422, 'invalid', nameCheck.reason);
    const personId = c.get('personId');
    const activeId = c.get('activeCommunityId');
    if (!activeId) return fail(c, 403, 'forbidden', messaggiComunita.soloReferente);
    const activeMembership = await membershipRow(db, personId, activeId);
    if (!puoCreareComunita(activeMembership ?? undefined)) {
      return fail(c, 403, 'forbidden', messaggiComunita.soloReferente);
    }
    const person = await personRecord(db, personId);
    if (!person) return unauthenticated(c);
    const sourceMembership = activeMembership!;
    const now = new Date().toISOString();
    const communityId = newId('comunita');
    const created = creaComunitaConReferente({
      communityId,
      name: payload.name!.trim(),
      personId,
      membershipId: newId('mbr'),
      place: sourceMembership.place,
      lat: sourceMembership.lat,
      lng: sourceMembership.lng,
      joined: now,
    });
    await db.insert(schema.communities).values({ id: created.community.id, name: created.community.name });
    await db.insert(schema.memberships).values({
      id: created.membership.id,
      personId: created.membership.personId,
      communityId: created.membership.communityId,
      role: created.membership.role,
      place: created.membership.place,
      lat: created.membership.lat,
      lng: created.membership.lng,
      reputation: 0,
      feedbackCount: 0,
      hoursGiven: 0,
      hoursReceived: 0,
      joined: created.membership.joined,
    });
    await db
      .update(schema.sessions)
      .set({ activeCommunityId: communityId })
      .where(eq(schema.sessions.personId, personId));
    const sessionJson = await buildSessionJson(db, personId, communityId);
    return c.json({ community: created.community, session: sessionJson }, 201);
  });

  app.post('/v1/invites', async (c) => {
    const personId = c.get('personId');
    const communityId = c.get('activeCommunityId');
    if (!communityId) return fail(c, 403, 'forbidden', messaggiComunita.nessunaComunitaAttiva);
    const community = await communityById(db, communityId);
    if (!community) return fail(c, 404, 'not_found', messaggiComunita.comunitaSconosciuta);
    const inviter = await personRecord(db, personId);
    const code = newInviteCode();
    const now = new Date().toISOString();
    await db.insert(schema.invites).values({
      id: newId('invito'),
      code,
      communityId,
      inviterId: personId,
      personId: null,
      usedAt: null,
      createdAt: now,
    });
    const webUrl = webUrlPerInvito(webOrigin, code);
    return c.json(
      {
        code,
        inviterName: inviter?.name ?? '',
        webUrl,
        shareText: composeShareText({
          code,
          webUrl,
          communityName: community.name,
          inviterName: inviter?.name,
        }),
      },
      201,
    );
  });

  app.post('/v1/alerts/:id/read', async (c) => {
    const alertId = c.req.param('id');
    const personId = c.get('personId');
    const rows = await db
      .select()
      .from(schema.alerts)
      .where(and(eq(schema.alerts.id, alertId), eq(schema.alerts.userId, personId)))
      .limit(1);
    const row = rows[0];
    if (!row) return fail(c, 404, 'not_found', 'Avviso non trovato.');
    await db.update(schema.alerts).set({ read: true }).where(eq(schema.alerts.id, alertId));
    return c.body(null, 204);
  });

  app.post('/v1/alerts/:id/accept-invite', async (c) => {
    const alertId = c.req.param('id');
    const personId = c.get('personId');
    const rows = await db.select().from(schema.alerts).where(eq(schema.alerts.id, alertId)).limit(1);
    const row = rows[0];
    if (!row || row.userId !== personId || row.kind !== 'pending_invite' || !row.inviteId) {
      return fail(c, 404, 'not_found', 'Avviso non trovato.');
    }
    const inviteRows = await db.select().from(schema.invites).where(eq(schema.invites.id, row.inviteId)).limit(1);
    const invite = inviteRows[0];
    if (!invite || invite.usedAt) {
      return fail(c, 422, 'invalid', messaggi.invitoGiaUsato);
    }
    const existing = await membershipRow(db, personId, invite.communityId);
    if (existing) {
      const community = await communityById(db, invite.communityId);
      return fail(c, 422, 'invalid', messaggiComunita.giaInComunita(community?.name ?? ''));
    }
    const person = await personRecord(db, personId);
    if (!person) return unauthenticated(c);
    const activeMemberships = await membershipsForPerson(db, personId);
    const template = activeMemberships.find((item) => haRuolo(item));
    const now = new Date().toISOString();
    const membership = nuovaMembershipVuota({
      id: newId('mbr'),
      personId,
      communityId: invite.communityId,
      place: template?.place ?? '',
      lat: template?.lat ?? null,
      lng: template?.lng ?? null,
      joined: now,
    });
    await db.insert(schema.memberships).values({
      id: membership.id,
      personId: membership.personId,
      communityId: membership.communityId,
      role: null,
      place: membership.place,
      lat: membership.lat,
      lng: membership.lng,
      reputation: 0,
      feedbackCount: 0,
      hoursGiven: 0,
      hoursReceived: 0,
      joined: membership.joined,
    });
    await db.update(schema.invites).set({ personId }).where(eq(schema.invites.id, invite.id));
    await db
      .update(schema.sessions)
      .set({ activeCommunityId: invite.communityId })
      .where(eq(schema.sessions.personId, personId));
    await db.update(schema.alerts).set({ read: true }).where(eq(schema.alerts.id, alertId));
    const sessionJson = await buildSessionJson(db, personId, invite.communityId);
    return c.json(sessionJson);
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
    const personId = c.get('personId');
    const current = await personRecord(db, personId);
    if (!current) return unauthenticated(c);
    const communityId = c.get('activeCommunityId');
    const membership = communityId ? await membershipRow(db, personId, communityId) : null;
    if (patch.about !== undefined) {
      const check = validaProfilo({
        place: patch.place ?? membership?.place ?? 'Bo',
        about: patch.about,
      });
      if (!check.ok) return fail(c, 422, 'invalid', check.reason);
    }
    if (patch.place !== undefined || patch.about !== undefined) {
      if (patch.place !== undefined && membership) {
        const check = validaProfilo({ place: patch.place, about: patch.about ?? current.about });
        if (!check.ok) return fail(c, 422, 'invalid', check.reason);
      }
    }
    if (patch.lat !== undefined || patch.lng !== undefined) {
      const point = validaPunto(
        patch.lat === undefined ? membership?.lat ?? null : patch.lat,
        patch.lng === undefined ? membership?.lng ?? null : patch.lng,
      );
      if (!point.ok) return fail(c, 422, 'invalid', point.reason);
    }
    const nextPerson = applyPatchPersona(current, {
      about: patch.about,
      photo: patch.photo,
      introSeen: patch.introSeen,
    });
    await db
      .update(schema.people)
      .set({
        name: nextPerson.name,
        about: nextPerson.about,
        photo: nextPerson.photo,
        introSeen: nextPerson.introSeen,
        memberKind: nextPerson.memberKind,
      })
      .where(eq(schema.people.id, current.id));
    if (membership) {
      const nextMembership = applyPatchAppartenenza(membership, {
        place: patch.place,
        lat: patch.lat,
        lng: patch.lng,
      });
      await db
        .update(schema.memberships)
        .set({
          place: nextMembership.place,
          lat: nextMembership.lat,
          lng: nextMembership.lng,
        })
        .where(eq(schema.memberships.id, membership.id));
      const sessionJson = await buildSessionJson(db, personId, communityId);
      return c.json(sessionJson!.me);
    }
    const sessionJson = await buildSessionJson(db, personId, communityId);
    return c.json(sessionJson!.me);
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
    const communityId = c.get('activeCommunityId');
    if (!communityId) return c.json([]);
    return c.json(await personePubblicheInCommunity(db, communityId));
  });

  app.get('/v1/exchanges', async (c) => {
    const communityId = c.get('activeCommunityId');
    if (!communityId) return c.json([]);
    const rows = await db
      .select()
      .from(schema.exchanges)
      .where(eq(schema.exchanges.communityId, communityId));
    return c.json(rows.map(rowToExchange));
  });

  app.post('/v1/exchanges', async (c) => {
    const personId = c.get('personId');
    const communityId = c.get('activeCommunityId')!;
    const payload = (await c.req.json()) as CorpoScambio;
    const [noticeRows, exchangeRows] = await Promise.all([
      db.select().from(schema.notices).where(eq(schema.notices.communityId, communityId)),
      db.select().from(schema.exchanges).where(eq(schema.exchanges.communityId, communityId)),
    ]);
    const membri = await membriScambioInCommunity(db, communityId);
    const now = new Date().toISOString();
    const esito = proporreScambio(
      {
        people: membri,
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
      { exchangeId: newId('scambio'), at: now, communityId },
    );
    if (!esito.ok) return fail(c, 422, 'invalid', esito.reason);
    const { exchange, avviso } = esito;
    await db.insert(schema.exchanges).values({
      id: exchange.id,
      communityId,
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
    await insertAvvisoScambio(db, avviso, communityId, now);
    return c.json(exchange, 201);
  });

  app.post('/v1/exchanges/:id/confirm', async (c) => {
    const personId = c.get('personId');
    const communityId = c.get('activeCommunityId')!;
    const exchangeId = c.req.param('id');
    const rows = await db
      .select()
      .from(schema.exchanges)
      .where(and(eq(schema.exchanges.id, exchangeId), eq(schema.exchanges.communityId, communityId)))
      .limit(1);
    const row = rows[0];
    if (!row || !row.participantIds.includes(personId)) {
      return fail(c, 404, 'not_found', messaggiScambio.scambioNonTrovato);
    }
    const exchange = rowToExchange(row);
    const noticeRows = await db
      .select()
      .from(schema.notices)
      .where(eq(schema.notices.communityId, communityId));
    const membri = await membriScambioInCommunity(db, communityId);
    const esito = confermareScambio(
      { people: membri, notices: noticeRows.map(rowToNotice) },
      exchange,
      personId,
    );
    if (!esito.ok) return fail(c, 422, 'invalid', esito.reason);
    const now = new Date().toISOString();
    await db
      .update(schema.exchanges)
      .set({ status: 'confermato' })
      .where(eq(schema.exchanges.id, exchangeId));
    for (const membro of esito.people) {
      const membershipRows = await db
        .select()
        .from(schema.memberships)
        .where(and(eq(schema.memberships.personId, membro.id), eq(schema.memberships.communityId, communityId)));
      const mRow = membershipRows[0];
      if (!mRow) continue;
      if (
        mRow.reputation === membro.reputation &&
        mRow.feedbackCount === membro.feedbackCount &&
        mRow.hoursGiven === membro.hoursGiven &&
        mRow.hoursReceived === membro.hoursReceived
      ) {
        continue;
      }
      await db
        .update(schema.memberships)
        .set({
          reputation: membro.reputation,
          feedbackCount: membro.feedbackCount,
          hoursGiven: membro.hoursGiven,
          hoursReceived: membro.hoursReceived,
        })
        .where(eq(schema.memberships.id, mRow.id));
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
    await insertAvvisoScambio(db, esito.avviso, communityId, now);
    return c.json(esito.exchange);
  });

  app.post('/v1/exchanges/:id/withdraw', async (c) => {
    const personId = c.get('personId');
    const communityId = c.get('activeCommunityId')!;
    const exchangeId = c.req.param('id');
    const rows = await db
      .select()
      .from(schema.exchanges)
      .where(and(eq(schema.exchanges.id, exchangeId), eq(schema.exchanges.communityId, communityId)))
      .limit(1);
    const row = rows[0];
    if (!row || !row.participantIds.includes(personId)) {
      return fail(c, 404, 'not_found', messaggiScambio.scambioNonTrovato);
    }
    const actor = await personRecord(db, personId);
    if (!actor) return fail(c, 404, 'not_found', messaggiScambio.scambioNonTrovato);
    const esito = ritirareScambio(rowToExchange(row), personId, actor.name);
    if (!esito.ok) return fail(c, 422, 'invalid', esito.reason);
    const now = new Date().toISOString();
    await db.delete(schema.exchanges).where(eq(schema.exchanges.id, exchangeId));
    await insertAvvisoScambio(db, esito.avviso, communityId, now);
    return c.body(null, 204);
  });

  app.get('/v1/board', async (c) => {
    const personId = c.get('personId');
    const communityId = c.get('activeCommunityId');
    if (!communityId) {
      return c.json({
        people: [],
        notices: [],
        threads: [],
        messages: [],
        events: [],
        exchanges: [],
        alerts: [],
        encyclopedia: [],
      });
    }
    const [noticeRows, threadRows, messageRows, eventRows, exchangeRows, alertRows, encyclopediaRows] =
      await Promise.all([
        db.select().from(schema.notices).where(eq(schema.notices.communityId, communityId)),
        db.select().from(schema.threads).where(eq(schema.threads.communityId, communityId)),
        db.select().from(schema.messages),
        db.select().from(schema.events).where(eq(schema.events.communityId, communityId)),
        db.select().from(schema.exchanges).where(eq(schema.exchanges.communityId, communityId)),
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
    const alerts = filtraAvvisiPerLista(alertRows.map(rowToAlert), communityId);
    return c.json({
      people: await personePubblicheInCommunity(db, communityId),
      notices: noticeRows.map(rowToNotice),
      threads: myThreads.map(rowToThread),
      messages: myMessages.map(rowToMessage),
      events: eventRows.map(rowToEvent),
      exchanges: exchangeRows.map(rowToExchange),
      alerts,
      encyclopedia: encyclopediaRows.map((row) => ({
        id: row.id,
        month: row.month,
        title: row.title,
        paragraphs: row.paragraphs,
      })),
    });
  });

  app.get('/v1/alerts', async (c) => {
    const personId = c.get('personId');
    const communityId = c.get('activeCommunityId') ?? '';
    const rows = await db
      .select()
      .from(schema.alerts)
      .where(eq(schema.alerts.userId, personId))
      .orderBy(desc(schema.alerts.at));
    return c.json(filtraAvvisiPerLista(rows.map(rowToAlert), communityId));
  });

  return app;
}