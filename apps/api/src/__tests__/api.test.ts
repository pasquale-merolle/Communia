import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createApp } from '../app';
import { hashToken } from '../crypto';
import { ddl } from '../ddl';
import { resetRateLimits } from '../rateLimit';
import * as schema from '../schema';

const secret = 'test-secret';
const origin = 'https://app.example';

async function setup() {
  resetRateLimits();
  const client = new PGlite();
  await client.exec(ddl);
  const db = drizzle(client, { schema });
  const app = createApp({ db, bootstrapSecret: secret, webOrigin: origin });
  return { app, db, client };
}

async function json(res: Response) {
  return res.json() as Promise<Record<string, unknown>>;
}

describe('API v1 taglio', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(async () => {
    ({ app } = await setup());
  });

  afterEach(() => {
    resetRateLimits();
  });

  it('health è pubblico', async () => {
    const res = await app.request('/v1/health');
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ ok: true });
  });

  it('bootstrap rifiuta il segreto sbagliato e emette un invito', async () => {
    const bad = await app.request('/v1/invites/bootstrap', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: 'no' }),
    });
    expect(bad.status).toBe(401);
    const ok = await app.request('/v1/invites/bootstrap', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'X-Communia-Bootstrap': secret },
      body: '{}',
    });
    expect(ok.status).toBe(201);
    const body = await json(ok);
    expect(body.code).toMatch(/^[a-z0-9]{4}-[a-z0-9]{4}$/);
    expect(String(body.webUrl)).toContain('/onboarding?codice=');
    expect(String(body.shareText)).toContain('Ca Bortolani · Valsamoggia');
  });

  it('anteprima e ingresso, poi bacheca e profilo', async () => {
    const minted = await app.request('/v1/invites/bootstrap', {
      method: 'POST',
      body: JSON.stringify({ secret }),
      headers: { 'content-type': 'application/json' },
    });
    const { code } = (await json(minted)) as { code: string };

    const missing = await app.request('/v1/invites/inesistente');
    expect(missing.status).toBe(422);

    const preview = await app.request(`/v1/invites/${code.toUpperCase()}`);
    expect(preview.status).toBe(200);
    const previewBody = (await json(preview)) as {
      valid: boolean;
      communityId: string;
      communityName: string;
    };
    expect(previewBody.valid).toBe(true);
    expect(previewBody.communityName).toBe('Ca Bortolani · Valsamoggia');

    const short = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ inviteCode: code, name: 'P', place: 'Bo', about: 'ai', lat: null, lng: null }),
    });
    expect(short.status).toBe(422);

    const created = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Pasquale',
        place: 'Savigno',
        about: 'Orto e pane',
        lat: 44.34,
        lng: 11.07,
      }),
    });
    expect(created.status).toBe(201);
    const session = (await json(created)) as {
      token: string;
      activeCommunityId: string;
      roleRequired: boolean;
      me: { name: string; introSeen: boolean; photo: string; memberKind: string };
    };
    expect(session.me.name).toBe('Pasquale');
    expect(session.me.introSeen).toBe(false);
    expect(session.me.photo).toBe('');
    expect(session.me.memberKind).toBe('persona');
    expect(session.roleRequired).toBe(true);
    expect(hashToken(session.token).length).toBe(64);

    const reuse = await app.request('/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        inviteCode: code,
        name: 'Pasquale',
        place: 'Bazzano',
        about: 'Miele',
        lat: null,
        lng: null,
      }),
    });
    expect(reuse.status).toBe(201);

    const headers = { authorization: `Bearer ${session.token}`, 'content-type': 'application/json' };
    const me = await app.request('/v1/session', { headers });
    expect(me.status).toBe(200);
    expect(((await json(me)) as { me: { introSeen: boolean } }).me.introSeen).toBe(false);

    const blocked = await app.request('/v1/board', { headers });
    expect(blocked.status).toBe(403);

    await app.request('/v1/memberships/role', {
      method: 'POST',
      headers,
      body: JSON.stringify({ communityId: session.activeCommunityId, role: 'membro' }),
    });

    const board = await app.request('/v1/board', { headers });
    const snapshot = (await json(board)) as { people: unknown[]; encyclopedia: unknown[]; alerts: unknown[] };
    expect(snapshot.people).toHaveLength(1);
    expect(snapshot.encyclopedia.length).toBe(12);
    expect(snapshot.alerts).toEqual([]);

    const people = await app.request('/v1/people', { headers });
    const publicPeople = (await people.json()) as Record<string, unknown>[];
    expect(publicPeople).toHaveLength(1);
    expect(publicPeople[0]).not.toHaveProperty('introSeen');
    expect(publicPeople[0]?.memberKind).toBe('persona');
    const exchanges = await app.request('/v1/exchanges', { headers });
    expect(await json(exchanges)).toEqual([]);

    const patched = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ introSeen: true, photo: 'data:image/png;base64,xx', place: 'Savigno', about: 'Pane' }),
    });
    const after = (await json(patched)) as { introSeen: boolean; photo: string };
    expect(after.introSeen).toBe(true);
    expect(after.photo).toContain('data:');
    const sessionSeen = await app.request('/v1/session', { headers });
    expect(((await json(sessionSeen)) as { me: { introSeen: boolean } }).me.introSeen).toBe(true);

    const ignoreFalse = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ introSeen: false, photo: '' }),
    });
    const still = (await json(ignoreFalse)) as { introSeen: boolean; photo: string };
    expect(still.introSeen).toBe(true);
    expect(still.photo).toBe('');

    const ignoreKind = await app.request('/v1/people/me', {
      method: 'PATCH',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ memberKind: 'impresa' }),
    });
    const stillKind = (await json(ignoreKind)) as { memberKind: string };
    expect(stillKind.memberKind).toBe('persona');

    const gone = await app.request('/v1/session', { method: 'DELETE', headers });
    expect(gone.status).toBe(204);
    const again = await app.request('/v1/session', { headers });
    expect(again.status).toBe(401);
  });

  it('senza bearer è 401', async () => {
    const res = await app.request('/v1/board');
    expect(res.status).toBe(401);
  });
});
