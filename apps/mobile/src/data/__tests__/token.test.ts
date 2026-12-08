import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

import { clearToken, readToken, writeToken } from '../token';

describe('token web', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });
  });

  it('legge scrive e cancella', async () => {
    await writeToken('abc');
    expect(await readToken()).toBe('abc');
    await clearToken();
    expect(await readToken()).toBeNull();
  });

  it('senza localStorage non ha token', async () => {
    vi.stubGlobal('localStorage', undefined);
    expect(await readToken()).toBeNull();
  });
});
