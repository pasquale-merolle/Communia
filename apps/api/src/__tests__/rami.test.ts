import { messaggi, messaggiComunita, messaggiScambio } from '@communia/domain';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { afterEach, describe, expect, it } from 'vitest';

import { createApp } from '../app';
import { ddl } from '../ddl';
import { resetRateLimits } from '../rateLimit';
import * as schema from '../schema';
import { bootstrapInvite, openSession } from './helpers';

const secret = 'test-secret';
const origin = 'https://app.example';

async function setup() {
  resetRateLimits();
  const client = new PGlite();
  await client.exec(ddl);
  const db = drizzle(client, { schema });
  const app = createApp({ db, bootstrapSecret: secret, webOrigin: origin });
  return { app, db };
}

async function errorMessage(res: Response) {
  const body = (await res.json()) as { error: { message: string } };
  return body.error.message;
}

describe('rami raggiungibili', () => {
  afterEach(() => {
    resetRateLimits();
  });

  it('rifiuta ingresso senza codice, comunità sparita e bearer sconosciuto', async () => {
    const { app, db } = await setup();
    const { code } = await bootstrapInvite(app, secret);

    const noCode = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.40' },
      body: JSON.stringify({ name: 'Ada', place: 'Savigno', about: 'Orto e pane' }),
    });
    expect(noCode.status).toBe(422);
    expect(await errorMessage(noCode)).toBe(messaggi.invitoNonValido);

    await db.insert(schema.invites).values({
      id: 'inv-orfano',
      code: 'orfano-cod',
      communityId: 'comunita-assente',
      inviterId: null,
      personId: null,
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    const preview = await app.request('/v1/invites/orfano-cod');
    expect(preview.status).toBe(422);
    expect(await errorMessage(preview)).toBe(messaggi.invitoNonValido);

    const enter = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.41' },
      body: JSON.stringify({
        inviteCode: 'orfano-cod',
        name: 'Ada',
        place: 'Savigno',
        about: 'Orto e pane',
      }),
    });
    expect(enter.status).toBe(422);
    expect(await errorMessage(enter)).toBe(messaggi.invitoNonValido);

    const unknownBearer = await app.request('/v1/session', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'Bearer token-inesistente',
        'x-forwarded-for': '203.0.113.42',
      },
      body: JSON.stringify({ inviteCode: code }),
    });
    expect(unknownBearer.status).toBe(401);
    expect(await errorMessage(unknownBearer)).toBe(messaggi.nessuno);
  });

  it('con sessione, un invito senza chi invita diventa avviso con il nome della comunità', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    await db.insert(schema.communities).values({ id: 'altra', name: 'Altra' });
    await db.insert(schema.invites).values({
      id: 'inv-altra',
      code: 'altra-code',
      communityId: 'altra',
      inviterId: null,
      personId: null,
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    const res = await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.43' },
      body: JSON.stringify({ inviteCode: 'altra-code' }),
    });
    expect(res.status).toBe(201);
    const alerts = await db.select().from(schema.alerts);
    expect(alerts[0]?.body).toBe(
      'Invito in Altra. Accetta per entrare solo in questa comunità.',
    );
  });

  it('ricrea l’appartenenza se l’invito ha già la persona ma la riga manca', async () => {
    const { app, db } = await setup();
    const { code } = await bootstrapInvite(app, secret);
    const created = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.44' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Ada',
        place: 'Savigno',
        about: 'Orto e pane',
        lat: null,
        lng: null,
      }),
    });
    expect(created.status).toBe(201);

    await db.delete(schema.memberships);
    const withPoint = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.44' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Ada',
        place: 'Bazzano',
        about: 'Orto e pane',
        lat: 44.34,
        lng: 11.07,
      }),
    });
    expect(withPoint.status).toBe(201);
    expect(((await withPoint.json()) as { me: { place: string; lat: number } }).me).toMatchObject({
      place: 'Bazzano',
      lat: 44.34,
    });

    await db.delete(schema.memberships);
    const cleared = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.44' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Ada',
        place: 'Vignola',
        about: 'Orto e pane',
        lat: null,
        lng: null,
      }),
    });
    expect(cleared.status).toBe(201);
    expect(((await cleared.json()) as { me: { place: string; lat: null } }).me).toMatchObject({
      place: 'Vignola',
      lat: null,
    });
  });

  it('ruolo e switch rifiutano corpo incompleto o comunità estranea', async () => {
    const { app } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
    });
    const missingRole = await app.request('/v1/memberships/role', {
      method: 'POST',
      headers: ada.headers,
      body: JSON.stringify({ communityId: ada.activeCommunityId }),
    });
    expect(missingRole.status).toBe(422);
    expect(await errorMessage(missingRole)).toBe(messaggiComunita.ruoloNonValido);

    const unknownCommunity = await app.request('/v1/memberships/role', {
      method: 'POST',
      headers: ada.headers,
      body: JSON.stringify({ role: 'membro' }),
    });
    expect(unknownCommunity.status).toBe(404);
    expect(await errorMessage(unknownCommunity)).toBe(messaggiComunita.appartenenzaSconosciuta);

    const badSwitch = await app.request('/v1/session/active-community', {
      method: 'POST',
      headers: ada.headers,
      body: JSON.stringify({}),
    });
    expect(badSwitch.status).toBe(404);
    expect(await errorMessage(badSwitch)).toBe(messaggiComunita.appartenenzaSconosciuta);
  });

  it('creare senza nome, senza persona o senza la comunità dell’invito', async () => {
    const { app, db } = await setup();
    const referente = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'referente',
    });
    const noName = await app.request('/v1/communities', {
      method: 'POST',
      headers: referente.headers,
      body: JSON.stringify({}),
    });
    expect(noName.status).toBe(422);
    expect(await errorMessage(noName)).toBe(messaggiComunita.nomeVuoto);

    const me = (await (await app.request('/v1/session', { headers: referente.headers })).json()) as {
      me: { id: string };
    };
    await db.delete(schema.communities).where(eq(schema.communities.id, referente.activeCommunityId));
    const missingCommunity = await app.request('/v1/invites', { method: 'POST', headers: referente.headers });
    expect(missingCommunity.status).toBe(404);
    expect(await errorMessage(missingCommunity)).toBe(messaggiComunita.comunitaSconosciuta);

    await db.insert(schema.communities).values({
      id: referente.activeCommunityId,
      name: 'Ca Bortolani · Valsamoggia',
    });
    await db.delete(schema.people).where(eq(schema.people.id, me.me.id));
    const anonymousInvite = await app.request('/v1/invites', { method: 'POST', headers: referente.headers });
    expect(anonymousInvite.status).toBe(201);
    expect(((await anonymousInvite.json()) as { inviterName: string }).inviterName).toBe('');

    const anonymousCreate = await app.request('/v1/communities', {
      method: 'POST',
      headers: referente.headers,
      body: JSON.stringify({ name: 'Nuova' }),
    });
    expect(anonymousCreate.status).toBe(401);
    expect(await errorMessage(anonymousCreate)).toBe(messaggi.nessuno);
  });

  it('accettare un avviso inesistente, già usato, o verso una comunità in cui si è già', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const me = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      me: { id: string };
    };
    await db.insert(schema.communities).values({ id: 'altra', name: 'Altra' });
    await db.insert(schema.invites).values({
      id: 'inv-altra',
      code: 'altra-code',
      communityId: 'altra',
      inviterId: null,
      personId: null,
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    const opened = await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.45' },
      body: JSON.stringify({ inviteCode: 'altra-code' }),
    });
    expect(opened.status).toBe(201);
    const pending = (await db.select().from(schema.alerts))[0];
    expect(pending).toBeDefined();

    const missingAlert = await app.request('/v1/alerts/avviso-che-non-c-e/accept-invite', {
      method: 'POST',
      headers: ada.headers,
    });
    expect(missingAlert.status).toBe(404);

    await db.update(schema.invites).set({ usedAt: '2026-06-01T00:00:00.000Z' }).where(eq(schema.invites.id, 'inv-altra'));
    const used = await app.request(`/v1/alerts/${pending!.id}/accept-invite`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(used.status).toBe(422);
    expect(await errorMessage(used)).toBe(messaggi.invitoGiaUsato);

    await db.update(schema.invites).set({ usedAt: null }).where(eq(schema.invites.id, 'inv-altra'));
    await db.insert(schema.memberships).values({
      id: 'mbr-gia',
      personId: me.me.id,
      communityId: 'altra',
      role: 'membro',
      place: 'Savigno',
      lat: null,
      lng: null,
      reputation: 0,
      feedbackCount: 0,
      hoursGiven: 0,
      hoursReceived: 0,
      joined: '2026-01-01T00:00:00.000Z',
    });
    const already = await app.request(`/v1/alerts/${pending!.id}/accept-invite`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(already.status).toBe(422);
    expect(await errorMessage(already)).toBe(messaggiComunita.giaInComunita('Altra'));

    await db.delete(schema.communities).where(eq(schema.communities.id, 'altra'));
    const nameless = await app.request(`/v1/alerts/${pending!.id}/accept-invite`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(nameless.status).toBe(422);
    expect(await errorMessage(nameless)).toBe(messaggiComunita.giaInComunita(''));
  });

  it('senza un ruolo già scelto, accettare copia un luogo vuoto', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
    });
    await db.insert(schema.communities).values({ id: 'altra', name: 'Altra' });
    await db.insert(schema.invites).values({
      id: 'inv-altra',
      code: 'altra-code',
      communityId: 'altra',
      inviterId: null,
      personId: null,
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.46' },
      body: JSON.stringify({ inviteCode: 'altra-code' }),
    });
    const pending = (await db.select().from(schema.alerts))[0];
    const accepted = await app.request(`/v1/alerts/${pending!.id}/accept-invite`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(accepted.status).toBe(200);
    const body = (await accepted.json()) as { roleRequired: boolean; me: { place: string } };
    expect(body.roleRequired).toBe(true);
    expect(body.me.place).toBe('');
  });

  it('accettare senza la persona è 401', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const me = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      me: { id: string };
    };
    await db.insert(schema.communities).values({ id: 'altra', name: 'Altra' });
    await db.insert(schema.invites).values({
      id: 'inv-altra',
      code: 'altra-code',
      communityId: 'altra',
      inviterId: null,
      personId: null,
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.47' },
      body: JSON.stringify({ inviteCode: 'altra-code' }),
    });
    const pending = (await db.select().from(schema.alerts))[0];
    await db.delete(schema.people).where(eq(schema.people.id, me.me.id));
    const res = await app.request(`/v1/alerts/${pending!.id}/accept-invite`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(res.status).toBe(401);
  });

  it('profilo: testo corto, solo il racconto, punto incompleto, sessione senza comunità attiva', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const short = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: ada.headers,
      body: JSON.stringify({ about: 'x' }),
    });
    expect(short.status).toBe(422);
    expect(await errorMessage(short)).toBe(messaggi.aboutProfilo);

    const aboutOnly = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: ada.headers,
      body: JSON.stringify({ about: 'Pane e orto' }),
    });
    expect(aboutOnly.status).toBe(200);
    expect(((await aboutOnly.json()) as { about: string; place: string }).place).toBe('Savigno');

    const halfPoint = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: ada.headers,
      body: JSON.stringify({ lng: 11.08 }),
    });
    expect(halfPoint.status).toBe(422);
    expect(await errorMessage(halfPoint)).toBe(messaggi.paese);

    const me = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      me: { id: string };
    };
    await db.update(schema.sessions).set({ activeCommunityId: null }).where(eq(schema.sessions.personId, me.me.id));
    const withoutCommunity = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: ada.headers,
      body: JSON.stringify({ about: 'Ancora pane' }),
    });
    expect(withoutCommunity.status).toBe(200);
    expect(((await withoutCommunity.json()) as { about: string }).about).toBe('Ancora pane');
  });

  it('sessione senza comunità attiva ricade sull’appartenenza, poi sul profilo nudo', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const me = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      me: { id: string };
    };
    await db.insert(schema.memberships).values({
      id: 'mbr-fantasma',
      personId: me.me.id,
      communityId: 'comunita-fantasma',
      role: 'membro',
      place: 'Altrove',
      lat: null,
      lng: null,
      reputation: 0,
      feedbackCount: 0,
      hoursGiven: 0,
      hoursReceived: 0,
      joined: '2026-02-01T00:00:00.000Z',
    });
    const named = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      memberships: { communityId: string; communityName: string }[];
    };
    expect(named.memberships.find((item) => item.communityId === 'comunita-fantasma')?.communityName).toBe('');

    await db.update(schema.sessions).set({ activeCommunityId: null }).where(eq(schema.sessions.personId, me.me.id));
    const fallback = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      activeCommunityId: string | null;
      me: { joined: string; name: string };
    };
    expect(fallback.me.name).toBe('Ada');
    expect(fallback.me.joined).not.toBe('');
    expect(fallback.activeCommunityId).toBeTruthy();

    const alerts = await app.request('/v1/alerts', { headers: ada.headers });
    expect(alerts.status).toBe(200);
    expect(await alerts.json()).toEqual([]);

    await db.delete(schema.memberships).where(eq(schema.memberships.personId, me.me.id));
    const bare = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      activeCommunityId: string | null;
      me: { place: string; joined: string; reputation: number };
      roleRequired: boolean;
    };
    expect(bare.activeCommunityId).toBeNull();
    expect(bare.me).toMatchObject({ place: '', joined: '', reputation: 0 });
    expect(bare.roleRequired).toBe(false);
  });

  it('liste e proposta ignorano un’appartenenza la cui persona non c’è', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    await db.insert(schema.memberships).values({
      id: 'mbr-ghost',
      personId: 'persona-fantasma',
      communityId: ada.activeCommunityId,
      role: 'membro',
      place: '',
      lat: null,
      lng: null,
      reputation: 0,
      feedbackCount: 0,
      hoursGiven: 0,
      hoursReceived: 0,
      joined: '2026-01-01T00:00:00.000Z',
    });
    const people = (await (await app.request('/v1/people', { headers: ada.headers })).json()) as { id: string }[];
    expect(people.map((person) => person.id)).toEqual([expect.any(String)]);
    expect(people.some((person) => person.id === 'persona-fantasma')).toBe(false);

    const propose = await app.request('/v1/exchanges', {
      method: 'POST',
      headers: ada.headers,
      body: JSON.stringify({ kind: 'dono', score: 4, giver: 'io' }),
    });
    expect(propose.status).toBe(422);
    expect(await errorMessage(propose)).toBe(messaggiScambio.altraPersona);
  });

  it('non confermi il tuo scambio e non ritiri quello di un altro', async () => {
    const { app, db } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const beppe = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Beppe',
      role: 'membro',
    });
    const adaId = ((await (await app.request('/v1/session', { headers: ada.headers })).json()) as { me: { id: string } })
      .me.id;
    const proposed = await app.request('/v1/exchanges', {
      method: 'POST',
      headers: ada.headers,
      body: JSON.stringify({
        otherId: (
          (await (await app.request('/v1/session', { headers: beppe.headers })).json()) as { me: { id: string } }
        ).me.id,
        kind: 'dono',
        summary: 'Un vasetto di miele',
        score: 4,
        hours: '',
        giver: 'io',
      }),
    });
    expect(proposed.status).toBe(201);
    const exchange = (await proposed.json()) as { id: string };

    const own = await app.request(`/v1/exchanges/${exchange.id}/confirm`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(own.status).toBe(422);
    expect(await errorMessage(own)).toBe(messaggiScambio.nonConfermareProprio);

    const notProposer = await app.request(`/v1/exchanges/${exchange.id}/withdraw`, {
      method: 'POST',
      headers: beppe.headers,
    });
    expect(notProposer.status).toBe(422);
    expect(await errorMessage(notProposer)).toBe(messaggiScambio.soloProponenteRitira);

    await db.delete(schema.people).where(eq(schema.people.id, adaId));
    const gone = await app.request(`/v1/exchanges/${exchange.id}/withdraw`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(gone.status).toBe(404);
    expect(await errorMessage(gone)).toBe(messaggiScambio.scambioNonTrovato);
  });

  it('il segno letto non chiede il ruolo; un altro avviso sì', async () => {
    const { app } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
    });
    const read = await app.request('/v1/alerts/avviso-x/read', {
      method: 'POST',
      headers: ada.headers,
    });
    expect(read.status).toBe(404);

    const other = await app.request('/v1/alerts/avviso-x', {
      method: 'POST',
      headers: ada.headers,
    });
    expect(other.status).toBe(403);
    expect(await errorMessage(other)).toBe(messaggiComunita.ruoloMancante);
  });
});
