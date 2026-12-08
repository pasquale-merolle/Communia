import { describe, expect, it, vi } from 'vitest';

import { normalizzaStatoAnnuncio, normalizzaStatoScambio, seedBoard } from '@communia/domain';

import { loadLocal, remember } from '../localBoard';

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

  it('senza storage resta il seme', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(loadLocal().people.length).toBeGreaterThan(0);
    expect(() => remember(seedBoard())).not.toThrow();
  });

  it('normalizza annunci e scambi senza stato', () => {
    const legacy = {
      people: [],
      notices: [
        {
          id: 'a1',
          authorId: 'p1',
          intent: 'offro',
          kind: 'dono',
          category: 'cibo',
          title: 't',
          body: 'b',
          at: '2026-01-01',
        },
      ],
      exchanges: [
        {
          id: 'e1',
          at: '2026-01-01',
          kind: 'dono',
          summary: 's',
          participantIds: ['p1', 'p2'],
          hours: null,
          giverId: null,
        },
      ],
      threads: [],
      messages: [],
      events: [],
      alerts: [],
      encyclopedia: [],
      sessionUserId: null,
    };
    vi.stubGlobal('localStorage', {
      getItem: () => JSON.stringify(legacy),
      setItem: vi.fn(),
    });
    const board = loadLocal();
    expect(normalizzaStatoAnnuncio(board.notices[0]?.status)).toBe('aperto');
    expect(normalizzaStatoScambio(board.exchanges[0]?.status)).toBe('confermato');
  });

  it('rifiuta json che non è una bacheca', () => {
    for (const raw of ['null', '"x"', JSON.stringify({ people: [] }), JSON.stringify({ people: [], notices: [] })]) {
      vi.stubGlobal('localStorage', { getItem: () => raw, setItem: vi.fn() });
      expect(loadLocal().encyclopedia.length).toBeGreaterThan(0);
    }
  });
});
