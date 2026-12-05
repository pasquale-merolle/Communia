import { describe, expect, it, vi } from 'vitest';

import { loadLocal, remember } from '../localBoard';
import { seedBoard } from '@communia/domain';

describe('localBoard', () => {
  it('carica il seme se lo storage è vuoto o rotto', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: vi.fn(),
    });
    expect(loadLocal().encyclopedia.length).toBe(seedBoard().encyclopedia.length);
    remember(seedBoard());
    vi.stubGlobal('localStorage', {
      getItem: () => '{',
      setItem: vi.fn(),
    });
    expect(loadLocal().people.length).toBeGreaterThan(0);
    vi.stubGlobal('localStorage', {
      getItem: () => JSON.stringify({ people: [], notices: [], exchanges: [] }),
      setItem: vi.fn(),
    });
    expect(loadLocal().people).toEqual([]);
  });
});
