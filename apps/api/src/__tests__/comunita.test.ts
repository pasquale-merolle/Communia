import { COMUNITA_ORIGINALE_NOME, contaAvvisiNonLetti } from '@communia/domain';
import type { Alert } from '@communia/domain';
import { PGlite } from '@electric-sql/pglite';
import { and, eq } from 'drizzle-orm';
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

async function inviteAltraComunita(app: ReturnType<typeof createApp>, referente: Awaited<ReturnType<typeof openSession>>) {
  const created = await app.request('/v1/communities', {
    method: 'POST',
    headers: { ...referente.headers, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Comunità Due' }),
  });
  const { session } = (await created.json()) as { session: { activeCommunityId: string } };
  const minted = await app.request('/v1/invites', { method: 'POST', headers: referente.headers });
  const { code } = (await minted.json()) as { code: string };
  await app.request('/v1/session/active-community', {
    method: 'POST',
    headers: referente.headers,
    body: JSON.stringify({ communityId: referente.activeCommunityId }),
  });
  return { code, communityId: session.activeCommunityId };
}

describe('comunità API', () => {
  afterEach(() => {
    resetRateLimits();
  });

  it('membro non crea; referente sì; nuova comunità vuota e attiva', async () => {
    const { app } = await setup();
    const refCode = await bootstrapInvite(app, secret);
    const referente = await openSession(app, { code: refCode.code, name: 'Luigi', role: 'referente' });
    const membroCode = await bootstrapInvite(app, secret);
    const membro = await openSession(app, { code: membroCode.code, name: 'Marta', role: 'membro' });
    expect(
      (
        await app.request('/v1/communities', {
          method: 'POST',
          headers: { ...membro.headers, 'content-type': 'application/json' },
          body: JSON.stringify({ name: 'Beta' }),
        })
      ).status,
    ).toBe(403);
    const created = await app.request('/v1/communities', {
      method: 'POST',
      headers: { ...referente.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Comunità Nuova' }),
    });
    expect(created.status).toBe(201);
    const body = (await created.json()) as { session: { me: { reputation: number } } };
    expect(body.session.me.reputation).toBe(0);
    const snapshot = (await (await app.request('/v1/board', { headers: referente.headers })).json()) as {
      notices: unknown[];
      people: unknown[];
    };
    expect(snapshot.notices).toEqual([]);
    expect(snapshot.people).toHaveLength(1);
  });

  it('senza ruolo la bacheca è bloccata; dopo ruolo il codice è consumato', async () => {
    const { app } = await setup();
    const { code } = await bootstrapInvite(app, secret);
    const created = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Ada',
        place: 'Bo',
        about: 'Due righe qui',
        lat: null,
        lng: null,
      }),
    });
    const open = (await created.json()) as { token: string; activeCommunityId: string };
    const headers = { authorization: `Bearer ${open.token}`, 'content-type': 'application/json' };
    expect((await app.request('/v1/board', { headers })).status).toBe(403);
    await app.request('/v1/memberships/role', {
      method: 'POST',
      headers,
      body: JSON.stringify({ communityId: open.activeCommunityId, role: 'membro' }),
    });
    expect((await app.request('/v1/board', { headers })).status).toBe(200);
    expect(
      (
        await app.request('/v1/session', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            inviteCode: code,
            name: 'Altra',
            place: 'Bo',
            about: 'Due righe qui',
            lat: null,
            lng: null,
          }),
        })
      ).status,
    ).toBe(422);
  });

  it('secondo codice con sessione crea avviso; accetta chiede ruolo', async () => {
    const { app } = await setup();
    const referente = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'referente',
    });
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const altro = await inviteAltraComunita(app, referente);
    await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ inviteCode: altro.code }),
    });
    const alerts = (await (await app.request('/v1/alerts', { headers: ada.headers })).json()) as {
      id: string;
      kind: string;
    }[];
    const pending = alerts.find((item) => item.kind === 'pending_invite');
    expect(pending).toBeDefined();
    const accept = await app.request(`/v1/alerts/${pending!.id}/accept-invite`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(accept.status).toBe(200);
    expect(((await accept.json()) as { roleRequired: boolean }).roleRequired).toBe(true);
  });

  it('badge conta inviti pendenti non letti', async () => {
    const { app } = await setup();
    const referente = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'referente',
    });
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const altro = await inviteAltraComunita(app, referente);
    await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ inviteCode: altro.code }),
    });
    const alerts = (await (await app.request('/v1/alerts', { headers: ada.headers })).json()) as Alert[];
    expect(contaAvvisiNonLetti(alerts, ada.activeCommunityId)).toBe(1);
  });

  it('switch filtra le liste', async () => {
    const { app, db } = await setup();
    const session = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'referente',
    });
    const me = (await (await app.request('/v1/session', { headers: session.headers })).json()) as {
      me: { id: string };
    };
    await db.insert(schema.notices).values({
      id: 'n-orig',
      communityId: session.activeCommunityId,
      authorId: me.me.id,
      intent: 'offro',
      kind: 'dono',
      category: 'cibo',
      title: 'Orig',
      body: 'Nel seme originale',
      at: new Date().toISOString(),
      status: 'aperto',
    });
    await app.request('/v1/communities', {
      method: 'POST',
      headers: { ...session.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Altra' }),
    });
    const boardNew = (await (await app.request('/v1/board', { headers: session.headers })).json()) as {
      notices: { title: string }[];
    };
    expect(boardNew.notices).toEqual([]);
    await app.request('/v1/session/active-community', {
      method: 'POST',
      headers: session.headers,
      body: JSON.stringify({ communityId: session.activeCommunityId }),
    });
    const boardOld = (await (await app.request('/v1/board', { headers: session.headers })).json()) as {
      notices: { title: string }[];
    };
    expect(boardOld.notices.some((item) => item.title === 'Orig')).toBe(true);
  });

  it('invito già nella stessa comunità con sessione è 422', async () => {
    const { app } = await setup();
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const sameCommunity = await bootstrapInvite(app, secret);
    const res = await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ inviteCode: sameCommunity.code }),
    });
    expect(res.status).toBe(422);
  });

  it('emette invito con nome comunità nel testo', async () => {
    const { app } = await setup();
    const session = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'membro',
    });
    const res = await app.request('/v1/invites', { method: 'POST', headers: session.headers });
    const body = (await res.json()) as { shareText: string };
    expect(body.shareText).toContain(COMUNITA_ORIGINALE_NOME);
  });

  it('creazione comunità senza nome è 422', async () => {
    const { app } = await setup();
    const session = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'referente',
    });
    const res = await app.request('/v1/communities', {
      method: 'POST',
      headers: { ...session.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ name: '   ' }),
    });
    expect(res.status).toBe(422);
  });

  it('anteprima bootstrap sulla comunità originale', async () => {
    const { app } = await setup();
    const { code } = await bootstrapInvite(app, secret);
    const preview = (await (await app.request(`/v1/invites/${code}`)).json()) as { communityName: string };
    expect(preview.communityName).toBe(COMUNITA_ORIGINALE_NOME);
  });

  it('segna letto un invito pendente senza aggiungere appartenenza', async () => {
    const { app, db } = await setup();
    const referente = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'referente',
    });
    const ada = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Ada',
      role: 'membro',
    });
    const altro = await inviteAltraComunita(app, referente);
    await app.request('/v1/session', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ inviteCode: altro.code }),
    });
    const adaProfile = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      me: { id: string };
    };
    const before = await db
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.personId, adaProfile.me.id));
    const alerts = (await (await app.request('/v1/alerts', { headers: ada.headers })).json()) as {
      id: string;
      kind: string;
    }[];
    const pending = alerts.find((item) => item.kind === 'pending_invite');
    expect(pending).toBeDefined();
    const pendingRow = (
      await db.select().from(schema.alerts).where(eq(schema.alerts.id, pending!.id))
    )[0];
    expect(pendingRow?.inviteId).toBeTruthy();
    const inviteBefore = (
      await db.select().from(schema.invites).where(eq(schema.invites.id, pendingRow!.inviteId!))
    )[0];
    const read = await app.request(`/v1/alerts/${pending!.id}/read`, {
      method: 'POST',
      headers: ada.headers,
    });
    expect(read.status).toBe(204);
    const stored = (await db.select().from(schema.alerts).where(eq(schema.alerts.id, pending!.id)))[0];
    expect(stored?.read).toBe(true);
    const inviteAfter = (
      await db.select().from(schema.invites).where(eq(schema.invites.id, pendingRow!.inviteId!))
    )[0];
    expect(inviteAfter?.usedAt).toBe(inviteBefore?.usedAt ?? null);
    expect(inviteAfter?.personId).toBe(inviteBefore?.personId ?? null);
    const after = await db
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.personId, adaProfile.me.id));
    expect(after).toHaveLength(before.length);
    const session = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      roleRequired: boolean;
      activeCommunityId: string;
    };
    expect(session.roleRequired).toBe(false);
    expect(session.activeCommunityId).toBe(ada.activeCommunityId);
  });

  it('segna letto un avviso operativo e nasconde quello di un altro', async () => {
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
    const adaProfile = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      me: { id: string };
    };
    const beppeProfile = (await (await app.request('/v1/session', { headers: beppe.headers })).json()) as {
      me: { id: string };
    };
    await db.insert(schema.alerts).values([
      {
        id: 'avviso-ada',
        userId: adaProfile.me.id,
        at: '2026-12-08T10:00:00.000Z',
        read: false,
        body: 'Beppe ti ha scritto.',
        href: '/messaggi',
        kind: 'operational',
        communityId: ada.activeCommunityId,
        inviteId: null,
      },
      {
        id: 'avviso-beppe',
        userId: beppeProfile.me.id,
        at: '2026-12-08T10:00:00.000Z',
        read: false,
        body: 'Ada ti ha scritto.',
        href: '/messaggi',
        kind: 'operational',
        communityId: beppe.activeCommunityId,
        inviteId: null,
      },
    ]);
    const before = await db
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.personId, adaProfile.me.id));
    const foreign = await app.request('/v1/alerts/avviso-beppe/read', {
      method: 'POST',
      headers: ada.headers,
    });
    expect(foreign.status).toBe(404);
    const read = await app.request('/v1/alerts/avviso-ada/read', {
      method: 'POST',
      headers: ada.headers,
    });
    expect(read.status).toBe(204);
    const again = await app.request('/v1/alerts/avviso-ada/read', {
      method: 'POST',
      headers: ada.headers,
    });
    expect(again.status).toBe(204);
    const stored = await db.select().from(schema.alerts);
    expect(stored.find((row) => row.id === 'avviso-ada')?.read).toBe(true);
    expect(stored.find((row) => row.id === 'avviso-beppe')?.read).toBe(false);
    const after = await db
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.personId, adaProfile.me.id));
    expect(after).toHaveLength(before.length);
    const session = (await (await app.request('/v1/session', { headers: ada.headers })).json()) as {
      roleRequired: boolean;
      activeCommunityId: string;
    };
    expect(session.roleRequired).toBe(false);
    expect(session.activeCommunityId).toBe(ada.activeCommunityId);
  });

  it('reputazioni diverse tra due comunità per la stessa persona', async () => {
    const { app, db } = await setup();
    const session = await openSession(app, {
      code: (await bootstrapInvite(app, secret)).code,
      name: 'Luigi',
      role: 'referente',
    });
    const originaleId = session.activeCommunityId;
    const created = await app.request('/v1/communities', {
      method: 'POST',
      headers: { ...session.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Altra' }),
    });
    expect(created.status).toBe(201);
    const nuova = (await (await app.request('/v1/session', { headers: session.headers })).json()) as {
      me: { id: string; reputation: number };
    };
    expect(nuova.me.reputation).toBe(0);
    await db
      .update(schema.memberships)
      .set({ reputation: 4, hoursGiven: 3 })
      .where(
        and(eq(schema.memberships.personId, nuova.me.id), eq(schema.memberships.communityId, originaleId)),
      );
    await app.request('/v1/session/active-community', {
      method: 'POST',
      headers: session.headers,
      body: JSON.stringify({ communityId: originaleId }),
    });
    const orig = (await (await app.request('/v1/session', { headers: session.headers })).json()) as {
      me: { reputation: number; hoursGiven: number };
    };
    expect(orig.me.reputation).toBe(4);
    expect(orig.me.hoursGiven).toBe(3);
  });
});