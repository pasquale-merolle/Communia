import type { CodiceErrore } from '@communia/domain';
import { messaggi } from '@communia/domain';
import type { Context } from 'hono';

export function fail(
  c: Context,
  status: 401 | 403 | 404 | 422 | 429 | 500 | 503,
  code: CodiceErrore,
  message: string,
) {
  return c.json({ error: { code, message } }, status);
}

export function unauthenticated(c: Context) {
  return fail(c, 401, 'unauthenticated', messaggi.nessuno);
}

export function unavailable(c: Context) {
  return fail(c, 500, 'unavailable', messaggi.rete);
}
