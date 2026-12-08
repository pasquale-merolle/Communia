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

async function sessionFor(app: ReturnType<typeof createApp>, name: string) {
  const { code } = await bootstrapInvite(app, secret);
  const { headers, activeCommunityId } = await openSession(app, { code, name, role: 'membro' });
  const me = await app.request('/v1/session', { headers });
  const { me: persona } = (await me.json()) as { me: { id: string } };
  return { id: persona.id, headers, activeCommunityId };
}

describe('cerchio API', () => {
  afterEach(() => {
    resetRateLimits();
  });

  it('proposta, conferma con annuncio e banca, ritiro e 401', async () => {
    const { app, db } = await setup();
    const ada = await sessionFor(app, 'Ada');
    const beppe = await sessionFor(app, 'Beppe');
    const carla = await sessionFor(app, 'Carla');

    const noAuth = await app.request('/v1/exchanges', { method: 'POST', body: '{}' });
    expect(noAuth.status).toBe(401);

    const noticeId = 'n-test';
    await db.insert(schema.notices).values({
      id: noticeId,
      communityId: ada.activeCommunityId,
      authorId: ada.id,
      intent: 'offro',
      kind: 'banca',
      category: 'lavoro',
      title: 'Legna',
      body: 'Serve una mano',
      at: new Date().toISOString(),
      status: 'aperto',
    });

    const bad = await app.request('/v1/exchanges', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json' },
      body: JSON.stringify({
        otherId: ada.id,
        kind: 'dono',
        summary: 'x',
        score: 5,
        hours: '',
        giver: 'io',
      }),
    });
    expect(bad.status).toBe(422);
    expect(((await bad.json()) as { error: { message: string } }).error.message).toBe(
      'Scegli l’altra persona.',
    );

    const propose = await app.request('/v1/exchanges', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json' },
      body: JSON.stringify({
        otherId: beppe.id,
        kind: 'banca',
        summary: 'Due ore di legna',
        score: 5,
        hours: '2',
        giver: 'io',
        noticeId,
      }),
    });
    expect(propose.status).toBe(201);
    const pending = (await propose.json()) as {
      id: string;
      status: string;
      noticeId: string;
      proposedBy: string;
    };
    expect(pending.status).toBe('attesa');
    expect(pending.noticeId).toBe(noticeId);
    expect(pending.proposedBy).toBe(ada.id);

    const beforeAda = (await (
      await app.request('/v1/people', { headers: ada.headers })
    ).json()) as { id: string; hoursGiven: number }[];
    expect(beforeAda.find((p) => p.id === ada.id)?.hoursGiven).toBe(0);

    const confirm = await app.request(`/v1/exchanges/${pending.id}/confirm`, {
      method: 'POST',
      headers: beppe.headers,
    });
    expect(confirm.status).toBe(200);
    expect(((await confirm.json()) as { status: string }).status).toBe('confermato');

    const notice = await db.select().from(schema.notices).where(eq(schema.notices.id, noticeId));
    expect(notice[0]?.status).toBe('chiuso');

    const afterPeople = (await (
      await app.request('/v1/people', { headers: ada.headers })
    ).json()) as {
      id: string;
      hoursGiven: number;
      hoursReceived: number;
      reputation: number;
      feedbackCount: number;
    }[];
    expect(afterPeople.find((p) => p.id === ada.id)?.hoursGiven).toBe(2);
    expect(afterPeople.find((p) => p.id === carla.id)).toEqual(
      expect.objectContaining({
        hoursGiven: 0,
        hoursReceived: 0,
        reputation: 0,
        feedbackCount: 0,
      }),
    );

    const missing = await app.request('/v1/exchanges/scambio-inesistente/confirm', {
      method: 'POST',
      headers: carla.headers,
    });
    expect(missing.status).toBe(404);
    expect(((await missing.json()) as { error: { message: string } }).error.message).toBe(
      'Questo scambio non c’è.',
    );

    const dono = await app.request('/v1/exchanges', {
      method: 'POST',
      headers: { ...beppe.headers, 'content-type': 'application/json' },
      body: JSON.stringify({
        otherId: ada.id,
        kind: 'dono',
        summary: 'Un vasetto di miele',
        score: 4,
        hours: '',
        giver: 'io',
      }),
    });
    expect(dono.status).toBe(201);
    const donoBody = (await dono.json()) as { id: string };
    await app.request(`/v1/exchanges/${donoBody.id}/confirm`, {
      method: 'POST',
      headers: ada.headers,
    });
    const afterDono = (await (
      await app.request('/v1/people', { headers: ada.headers })
    ).json()) as { id: string; hoursGiven: number }[];
    expect(afterDono.find((p) => p.id === ada.id)?.hoursGiven).toBe(2);

    const withdrawPending = await app.request('/v1/exchanges', {
      method: 'POST',
      headers: { ...beppe.headers, 'content-type': 'application/json' },
      body: JSON.stringify({
        otherId: ada.id,
        kind: 'scambio',
        summary: 'Scambio da ritirare',
        score: 3,
        hours: '',
        giver: 'io',
      }),
    });
    const toWithdraw = (await withdrawPending.json()) as { id: string };
    const withdrawn = await app.request(`/v1/exchanges/${toWithdraw.id}/withdraw`, {
      method: 'POST',
      headers: beppe.headers,
    });
    expect(withdrawn.status).toBe(204);
    const list = (await (
      await app.request('/v1/exchanges', { headers: ada.headers })
    ).json()) as { id: string }[];
    expect(list.some((item) => item.id === toWithdraw.id)).toBe(false);
  });

  it('ritiro 404 per scambio inesistente o persona fuori dal cerchio', async () => {
    const { app } = await setup();
    const ada = await sessionFor(app, 'Ada');
    const beppe = await sessionFor(app, 'Beppe');
    const carla = await sessionFor(app, 'Carla');

    const missing = await app.request('/v1/exchanges/scambio-inesistente/withdraw', {
      method: 'POST',
      headers: ada.headers,
    });
    expect(missing.status).toBe(404);
    expect(((await missing.json()) as { error: { message: string } }).error.message).toBe(
      'Questo scambio non c’è.',
    );

    const propose = await app.request('/v1/exchanges', {
      method: 'POST',
      headers: { ...ada.headers, 'content-type': 'application/json' },
      body: JSON.stringify({
        otherId: beppe.id,
        kind: 'dono',
        summary: 'Scambio tra due',
        score: 4,
        hours: '',
        giver: 'io',
      }),
    });
    expect(propose.status).toBe(201);
    const pending = (await propose.json()) as { id: string };

    const outsider = await app.request(`/v1/exchanges/${pending.id}/withdraw`, {
      method: 'POST',
      headers: carla.headers,
    });
    expect(outsider.status).toBe(404);
    expect(((await outsider.json()) as { error: { message: string } }).error.message).toBe(
      'Questo scambio non c’è.',
    );
  });
});