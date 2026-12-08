import { describe, expect, it, vi } from 'vitest';

import { calcolaPercorsiOrs } from '../openRouteService';

const coords = { fromLat: 44.34, fromLng: 11.07, toLat: 44.4, toLng: 11.1 };

function geojson(coordinates: unknown, distance?: number, duration?: number) {
  return {
    features: [
      {
        properties: { summary: { distance, duration } },
        geometry: { coordinates },
      },
    ],
  };
}

function fetchJson(body: unknown): typeof fetch {
  return async () =>
    new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}

describe('calcolaPercorsiOrs', () => {
  it('ignora la chiave vuota e usa fetch e timeout di default', async () => {
    expect(await calcolaPercorsiOrs(coords, { apiKey: '   ' })).toBeNull();
    const fetchMock = vi.fn(fetchJson(geojson([[11.07, 44.34], [11.1, 44.4]], 100, 60)));
    vi.stubGlobal('fetch', fetchMock);
    const percorsi = await calcolaPercorsiOrs(coords, { apiKey: '  ors  ' });
    expect(percorsi?.foot?.meters).toBe(100);
    expect(percorsi?.driving?.meters).toBe(100);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });

  it('scarta geometrie e riepiloghi inutilizzabili', async () => {
    const cases = [
      geojson('no', 1, 1),
      geojson([], 1, 1),
      geojson([[1]], 1, 1),
      geojson([['x', 'y']], 1, 1),
      { features: [] },
      geojson([[11, 44]], undefined, 1),
    ];
    for (const body of cases) {
      expect(await calcolaPercorsiOrs(coords, { apiKey: 'k', fetchImpl: fetchJson(body) })).toBeNull();
    }
  });

  it('tiene il profilo che risponde e lascia nullo l’altro', async () => {
    const fetchImpl: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('foot-walking')) return new Response('no', { status: 500 });
      return new Response(JSON.stringify(geojson([[11.1, 44.4]], 20, 10)), { status: 200 });
    };
    const percorsi = await calcolaPercorsiOrs(coords, { apiKey: 'k', fetchImpl });
    expect(percorsi?.foot).toBeNull();
    expect(percorsi?.driving?.meters).toBe(20);
  });

  it('se la richiesta non torna in tempo è null', async () => {
    const fetchImpl: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('aborted', 'AbortError'));
        });
      });
    expect(await calcolaPercorsiOrs(coords, { apiKey: 'k', fetchImpl, timeoutMs: 15 })).toBeNull();
  });
});
