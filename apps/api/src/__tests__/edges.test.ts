import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createApp } from '../app';
import { ddl } from '../ddl';
import { resetRateLimits } from '../rateLimit';
import * as schema from '../schema';

const secret = 'test-secret';
const origin = 'https://app.example';

async function setup(bootstrapSecret = secret) {
  resetRateLimits();
  const client = new PGlite();
  await client.exec(ddl);
  const db = drizzle(client, { schema });
  const app = createApp({ db, bootstrapSecret, webOrigin: origin });
  return { app, db };
}

async function mint(app: ReturnType<typeof createApp>, forwardedFor = '203.0.113.10') {
  const res = await app.request('/v1/invites/bootstrap', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': forwardedFor,
      'X-Communia-Bootstrap': secret,
    },
    body: '{}',
  });
  expect(res.status).toBe(201);
  return ((await res.json()) as { code: string }).code;
}

describe('rami di errore e limite', () => {
  afterEach(() => {
    resetRateLimits();
  });

  it('bootstrap: json rotto, segreto assente, seconda semina e limite', async () => {
    const { app } = await setup();
    const broken = await app.request('/v1/invites/bootstrap', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.1' },
      body: '{',
    });
    expect(broken.status).toBe(401);

    const again = await app.request('/v1/invites/bootstrap', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.1' },
      body: JSON.stringify({ secret }),
    });
    expect(again.status).toBe(201);
    const second = await app.request('/v1/invites/bootstrap', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.2' },
      body: JSON.stringify({ secret }),
    });
    expect(second.status).toBe(201);

    const { app: locked } = await setup('');
    const noSecret = await locked.request('/v1/invites/bootstrap', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: 'qualunque' }),
    });
    expect(noSecret.status).toBe(401);

    const { app: limited } = await setup();
    let last = 0;
    for (let i = 0; i < 11; i += 1) {
      const res = await limited.request('/v1/invites/bootstrap', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.9' },
        body: JSON.stringify({ secret: 'no' }),
      });
      last = res.status;
    }
    expect(last).toBe(429);
  });

  it('anteprima rifiuta invito già consumato', async () => {
    const { app, db } = await setup();
    await db.insert(schema.communities).values({ id: 'c1', name: 'Test' });
    await db.insert(schema.invites).values({
      id: 'inv-used',
      code: 'usato-cod',
      communityId: 'c1',
      usedAt: '2026-01-02T00:00:00.000Z',
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    const res = await app.request('/v1/invites/usato-cod');
    expect(res.status).toBe(422);
    expect(((await res.json()) as { error: { message: string } }).error.message).toContain(
      'non può essere usato di nuovo',
    );
  });

  it('anteprima con chi invita, con id assente e oltre il limite', async () => {
    const { app, db } = await setup();
    await db.insert(schema.communities).values({ id: 'c1', name: 'Test' });
    await db.insert(schema.people).values({
      id: 'persona-ada',
      name: 'Ada',
      about: 'Orto',
    });
    await db.insert(schema.invites).values({
      id: 'inv-1',
      code: 'ada1-code',
      communityId: 'c1',
      inviterId: 'persona-ada',
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    await db.insert(schema.invites).values({
      id: 'inv-2',
      code: 'vuoto-code',
      communityId: 'c1',
      inviterId: 'manca',
      usedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    });

    const named = await app.request('/v1/invites/ada1-code', {
      headers: { 'x-forwarded-for': '203.0.113.20' },
    });
    expect(named.status).toBe(200);
    expect(await named.json()).toEqual({
      valid: true,
      communityId: 'c1',
      communityName: 'Test',
      inviterName: 'Ada',
    });

    const missing = await app.request('/v1/invites/vuoto-code', {
      headers: { 'x-forwarded-for': '203.0.113.20' },
    });
    expect(await missing.json()).toEqual({
      valid: true,
      communityId: 'c1',
      communityName: 'Test',
    });

    let last = 0;
    for (let i = 0; i < 31; i += 1) {
      const res = await app.request('/v1/invites/inesistente', {
        headers: { 'x-forwarded-for': '203.0.113.21' },
      });
      last = res.status;
    }
    expect(last).toBe(429);
  });

  it('ingresso: campi assenti, punto invalido, coordinate nulle, bearer falso, persona sparita', async () => {
    const { app, db } = await setup();
    const code = await mint(app);

    const empty = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.30' },
      body: JSON.stringify({ inviteCode: code }),
    });
    expect(empty.status).toBe(422);

    const badPoint = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.30' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Ada',
        place: 'Savigno',
        about: 'Orto',
        lat: 99,
        lng: 11,
      }),
    });
    expect(badPoint.status).toBe(422);

    const created = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.30' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Ada',
        place: 'Savigno',
        about: 'Orto',
        lat: null,
        lng: null,
      }),
    });
    expect(created.status).toBe(201);
    const session = (await created.json()) as {
      token: string;
      activeCommunityId: string;
      me: { id: string; lat: number | null };
    };
    expect(session.me.lat).toBeNull();
    const headers = {
      authorization: `Bearer ${session.token}`,
      'content-type': 'application/json',
    };
    await app.request('/v1/memberships/role', {
      method: 'POST',
      headers,
      body: JSON.stringify({ communityId: session.activeCommunityId, role: 'membro' }),
    });

    const notBearer = await app.request('/v1/board', { headers: { authorization: 'Token x' } });
    expect(notBearer.status).toBe(401);
    const unknown = await app.request('/v1/board', { headers: { authorization: 'Bearer no-such-token' } });
    expect(unknown.status).toBe(401);

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const broken = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: '{',
    });
    expect(broken.status).toBe(500);
    consoleError.mockRestore();

    const shortPlace = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ place: 'B' }),
    });
    expect(shortPlace.status).toBe(422);

    const onlyLat = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ lat: 44.35 }),
    });
    expect(onlyLat.status).toBe(422);

    const moved = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ lat: 44.35, lng: 11.08 }),
    });
    expect(moved.status).toBe(200);

    const clearLng = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ lng: null }),
    });
    expect(clearLng.status).toBe(422);

    await db.insert(schema.threads).values([
      {
        id: 'th-1',
        communityId: session.activeCommunityId,
        participantIds: [session.me.id, 'altro'],
        noticeId: null,
      },
      { id: 'th-2', communityId: session.activeCommunityId, participantIds: ['x', 'y'], noticeId: 'n' },
    ]);
    await db.insert(schema.messages).values([
      { id: 'msg-1', threadId: 'th-1', authorId: session.me.id, body: 'ciao', at: 't' },
      { id: 'msg-2', threadId: 'th-2', authorId: 'x', body: 'no', at: 't' },
    ]);
    await db.insert(schema.notices).values({
      id: 'n1',
      communityId: session.activeCommunityId,
      authorId: session.me.id,
      intent: 'offro',
      kind: 'dono',
      category: 'cibo',
      title: 'Pane',
      body: 'Lievito',
      at: 't',
    });
    const board = (await (await app.request('/v1/board', { headers })).json()) as {
      threads: unknown[];
      messages: { body: string }[];
      notices: unknown[];
    };
    expect(board.threads).toHaveLength(1);
    expect(board.messages.map((item) => item.body)).toEqual(['ciao']);
    expect(board.notices).toHaveLength(1);

    await db.delete(schema.people).where(eq(schema.people.id, session.me.id));
    expect((await app.request('/v1/session', { headers })).status).toBe(401);
    expect(
      (
        await app.request('/v1/people/me', {
          method: 'PATCH',
          headers: { ...headers, 'content-type': 'application/json' },
          body: JSON.stringify({ photo: 'x' }),
        })
      ).status,
    ).toBe(401);

    let last = 0;
    for (let i = 0; i < 21; i += 1) {
      const res = await app.request('/v1/session', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.31' },
        body: JSON.stringify({ inviteCode: 'niente' }),
      });
      last = res.status;
    }
    expect(last).toBe(429);
  });
});
