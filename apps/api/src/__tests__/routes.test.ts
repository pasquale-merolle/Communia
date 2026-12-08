import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { afterEach, describe, expect, it } from 'vitest';

import { createApp } from '../app';
import { ddl } from '../ddl';
import { MESSAGGIO_PERCORSO } from '../openRouteService';
import { resetRateLimits } from '../rateLimit';
import * as schema from '../schema';

const secret = 'test-secret';
const origin = 'https://app.example';
const orsKey = 'ors-test-key';

const footGeometry: [number, number][] = [
  [8.68, 49.41],
  [8.69, 49.42],
];
const drivingGeometry: [number, number][] = [
  [8.68, 49.41],
  [8.7, 49.43],
];

function geojson(distance: number, duration: number, coordinates: [number, number][]) {
  return {
    features: [
      {
        properties: { summary: { distance, duration } },
        geometry: { coordinates },
      },
    ],
  };
}

async function mintAndEnter(app: ReturnType<typeof createApp>) {
  const minted = await app.request('/v1/invites/bootstrap', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret }),
  });
  const { code } = (await minted.json()) as { code: string };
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
  const session = (await created.json()) as { token: string };
  return { authorization: `Bearer ${session.token}` };
}

describe('GET /v1/routes', () => {
  afterEach(() => {
    resetRateLimits();
  });

  it('senza bearer è 401', async () => {
    const client = new PGlite();
    await client.exec(ddl);
    const db = drizzle(client, { schema });
    const app = createApp({ db, bootstrapSecret: secret, webOrigin: origin, openRouteServiceApiKey: orsKey });
    const res = await app.request('/v1/routes?fromLat=44.3&fromLng=11.0&toLat=44.4&toLng=11.1');
    expect(res.status).toBe(401);
  });

  it('senza chiave ORS è 503 con il testo della spec', async () => {
    resetRateLimits();
    const client = new PGlite();
    await client.exec(ddl);
    const db = drizzle(client, { schema });
    const app = createApp({ db, bootstrapSecret: secret, webOrigin: origin });
    const headers = await mintAndEnter(app);
    const res = await app.request('/v1/routes?fromLat=44.34&fromLng=11.07&toLat=44.4&toLng=11.1', { headers });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error: { code: 'unavailable', message: MESSAGGIO_PERCORSO },
    });
  });

  it('coordinate mancanti o non valide sono 422', async () => {
    const client = new PGlite();
    await client.exec(ddl);
    const db = drizzle(client, { schema });
    const app = createApp({ db, bootstrapSecret: secret, webOrigin: origin, openRouteServiceApiKey: orsKey });
    const headers = await mintAndEnter(app);
    const missing = await app.request('/v1/routes', { headers });
    expect(missing.status).toBe(422);
    const bad = await app.request('/v1/routes?fromLat=99&fromLng=11&toLat=44&toLng=11', { headers });
    expect(bad.status).toBe(422);
    const badTo = await app.request('/v1/routes?fromLat=44.3&fromLng=11&toLat=44&toLng=200', { headers });
    expect(badTo.status).toBe(422);
  });

  it('con ORS mock restituisce piedi e auto', async () => {
    const calls: { url: string; authorization: string }[] = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input);
      const authorization = new Headers(init?.headers).get('Authorization') ?? '';
      calls.push({ url, authorization });
      const body = url.includes('foot-walking')
        ? geojson(1400, 1080, footGeometry)
        : geojson(3200, 360, drivingGeometry);
      return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const client = new PGlite();
    await client.exec(ddl);
    const db = drizzle(client, { schema });
    const app = createApp({
      db,
      bootstrapSecret: secret,
      webOrigin: origin,
      openRouteServiceApiKey: orsKey,
      fetchImpl,
    });
    const headers = await mintAndEnter(app);
    const res = await app.request('/v1/routes?fromLat=49.41&fromLng=8.68&toLat=49.42&toLng=8.69', { headers });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      foot: { profile: 'foot', meters: 1400, seconds: 1080, geometry: [[49.41, 8.68], [49.42, 8.69]] },
      driving: { profile: 'driving', meters: 3200, seconds: 360, geometry: [[49.41, 8.68], [49.43, 8.7]] },
    });
    expect(calls).toHaveLength(2);
    expect(calls.every((call) => call.authorization === orsKey)).toBe(true);
    expect(calls.some((call) => call.url.includes('foot-walking'))).toBe(true);
    expect(calls.some((call) => call.url.includes('driving-car'))).toBe(true);
  });

  it('se il fetch verso ORS fallisce è 503', async () => {
    const fetchImpl: typeof fetch = async () => {
      throw new Error('rete');
    };
    const client = new PGlite();
    await client.exec(ddl);
    const db = drizzle(client, { schema });
    const app = createApp({
      db,
      bootstrapSecret: secret,
      webOrigin: origin,
      openRouteServiceApiKey: orsKey,
      fetchImpl,
    });
    const headers = await mintAndEnter(app);
    const res = await app.request('/v1/routes?fromLat=44.34&fromLng=11.07&toLat=44.4&toLng=11.1', { headers });
    expect(res.status).toBe(503);
  });

  it('se ORS risponde errore è 503', async () => {
    const fetchImpl: typeof fetch = async () => new Response('no', { status: 500 });
    const client = new PGlite();
    await client.exec(ddl);
    const db = drizzle(client, { schema });
    const app = createApp({
      db,
      bootstrapSecret: secret,
      webOrigin: origin,
      openRouteServiceApiKey: orsKey,
      fetchImpl,
    });
    const headers = await mintAndEnter(app);
    const res = await app.request('/v1/routes?fromLat=44.34&fromLng=11.07&toLat=44.4&toLng=11.1', { headers });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error: { code: 'unavailable', message: MESSAGGIO_PERCORSO },
    });
  });
});
