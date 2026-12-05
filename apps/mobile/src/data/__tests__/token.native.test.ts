import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = new Map<string, string>();

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

vi.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => store.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    store.set(key, value);
  },
  deleteItemAsync: async (key: string) => {
    store.delete(key);
  },
}));

import { clearToken, readToken, writeToken } from '../token';

describe('token nativo', () => {
  beforeEach(() => store.clear());

  it('usa il magazzino sicuro', async () => {
    await writeToken('xyz');
    expect(await readToken()).toBe('xyz');
    await clearToken();
    expect(await readToken()).toBeNull();
  });
});
