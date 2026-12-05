import { describe, expect, it } from 'vitest';

import { hashToken, newId, newInviteCode, newSessionToken, sessionExpiry } from '../crypto';
import { fail, unauthenticated, unavailable } from '../errors';
import { rateLimited, resetRateLimits } from '../rateLimit';

describe('crypto e limiti', () => {
  it('hasha e genera', () => {
    expect(hashToken('a')).not.toBe(hashToken('b'));
    expect(newSessionToken()).toHaveLength(64);
    expect(newInviteCode()).toMatch(/^[a-z0-9]{4}-[a-z0-9]{4}$/);
    expect(newId('x').startsWith('x-')).toBe(true);
    expect(new Date(sessionExpiry()).getTime()).toBeGreaterThan(Date.now());
  });

  it('limita dopo il massimo', () => {
    resetRateLimits();
    expect(rateLimited('k', 2, 60_000)).toBe(false);
    expect(rateLimited('k', 2, 60_000)).toBe(false);
    expect(rateLimited('k', 2, 60_000)).toBe(true);
  });
});

describe('errori', () => {
  it('serializza il corpo italiano', async () => {
    const c = {
      json: (body: unknown, status: number) => ({ body, status }),
    } as never;
    expect(unauthenticated(c).status).toBe(401);
    expect(unavailable(c).status).toBe(500);
    expect(fail(c, 404, 'not_found', 'x').status).toBe(404);
  });
});
