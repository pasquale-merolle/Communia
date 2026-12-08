import { afterEach, describe, expect, it, vi } from 'vitest';

describe('config con url', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('toglie lo slash finale e parla con l’API', async () => {
    vi.resetModules();
    vi.stubEnv('EXPO_PUBLIC_API_URL', 'https://api.example/');
    const mod = await import('../config');
    expect(mod.apiUrl).toBe('https://api.example');
    expect(mod.dataMode).toBe('api');
  });
});
