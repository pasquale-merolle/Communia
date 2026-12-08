import { describe, expect, it, vi } from 'vitest';

vi.mock('../config', () => ({
  apiUrl: '',
  dataMode: 'locale',
}));

vi.mock('../token', () => ({
  readToken: vi.fn(async () => null),
  clearToken: vi.fn(async () => undefined),
  writeToken: vi.fn(async () => undefined),
}));

import { api } from '../client';

describe('client senza URL', () => {
  it('non chiama la rete', async () => {
    await expect(api.health()).rejects.toMatchObject({ status: 0, code: 'unavailable' });
  });
});
