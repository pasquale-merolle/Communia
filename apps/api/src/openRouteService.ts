import type { CorpoPercorso, Percorsi, TracciaPercorso } from '@communia/domain';

export const MESSAGGIO_PERCORSO = 'Non riesco a calcolare il percorso.';

const ORS_DIRECTIONS = 'https://api.openrouteservice.org/v2/directions';

const profiles = [
  { ors: 'foot-walking', ours: 'foot' },
  { ors: 'driving-car', ours: 'driving' },
] as const;

type FetchLike = typeof fetch;

export type RouteClientOptions = {
  apiKey: string;
  fetchImpl?: FetchLike;
  timeoutMs?: number;
};

type OrsFeatureCollection = {
  features?: Array<{
    properties?: { summary?: { distance?: number; duration?: number } };
    geometry?: { coordinates?: unknown };
  }>;
};

function asLngLatPairs(value: unknown): [number, number][] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const pairs: [number, number][] = [];
  for (const point of value) {
    if (!Array.isArray(point) || point.length < 2) return null;
    const lng = Number(point[0]);
    const lat = Number(point[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    pairs.push([lat, lng]);
  }
  return pairs;
}

function parseTrack(profile: TracciaPercorso['profile'], data: OrsFeatureCollection): TracciaPercorso | null {
  const feature = data.features?.[0];
  const geometry = asLngLatPairs(feature?.geometry?.coordinates);
  const meters = Number(feature?.properties?.summary?.distance);
  const seconds = Number(feature?.properties?.summary?.duration);
  if (!geometry || !Number.isFinite(meters) || !Number.isFinite(seconds)) return null;
  return { profile, meters, seconds, geometry };
}

async function fetchProfile(
  orsProfile: (typeof profiles)[number]['ors'],
  ours: TracciaPercorso['profile'],
  coords: CorpoPercorso,
  options: Required<Pick<RouteClientOptions, 'apiKey' | 'timeoutMs'>> & { fetchImpl: FetchLike },
): Promise<TracciaPercorso | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs);
  try {
    const response = await options.fetchImpl(`${ORS_DIRECTIONS}/${orsProfile}/geojson`, {
      method: 'POST',
      headers: {
        Authorization: options.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        coordinates: [
          [coords.fromLng, coords.fromLat],
          [coords.toLng, coords.toLat],
        ],
      }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = (await response.json()) as OrsFeatureCollection;
    return parseTrack(ours, data);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function calcolaPercorsiOrs(
  coords: CorpoPercorso,
  options: RouteClientOptions,
): Promise<Percorsi | null> {
  const apiKey = options.apiKey.trim();
  if (!apiKey) return null;
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8_000;
  const [foot, driving] = await Promise.all(
    profiles.map((profile) =>
      fetchProfile(profile.ors, profile.ours, coords, { apiKey, fetchImpl, timeoutMs }),
    ),
  );
  if (!foot && !driving) return null;
  return { foot, driving };
}
