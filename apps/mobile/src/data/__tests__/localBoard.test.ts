import { describe, expect, it, vi } from 'vitest';

import {
  COMUNITA_ORIGINALE_ID,
  normalizzaStatoAnnuncio,
  normalizzaStatoScambio,
  seedBoard,
} from '@communia/domain';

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

  it('conserva comunità e avvisi invito già presenti', () => {
    const full = {
      ...seedBoard(),
      alerts: [
        {
          id: 'inv',
          userId: 'marta',
          at: '2026-01-01',
          read: false,
          body: 'invito',
          href: '/avvisi',
          kind: 'pending_invite' as const,
          communityId: 'altra',
          inviteId: 'codice',
        },
      ],
      notices: [
        {
          id: 'n1',
          communityId: COMUNITA_ORIGINALE_ID,
          authorId: 'marta',
          intent: 'offro' as const,
          kind: 'dono' as const,
          category: 'cibo' as const,
          title: 'titolo lungo',
          body: 'corpo abbastanza lungo',
          at: '2026-01-01',
          status: 'aperto' as const,
        },
      ],
      threads: [
        {
          id: 't1',
          communityId: COMUNITA_ORIGINALE_ID,
          participantIds: ['marta', 'luigi'] as [string, string],
          noticeId: null,
        },
      ],
      events: [
        {
          id: 'e1',
          communityId: COMUNITA_ORIGINALE_ID,
          title: 'evt',
          at: '2026-02-01',
          place: 'qui',
          body: 'due righe evento',
          hostId: 'luigi',
        },
      ],
      exchanges: [
        {
          id: 'x1',
          communityId: COMUNITA_ORIGINALE_ID,
          at: '2026-01-01',
          kind: 'dono' as const,
          summary: 'ok',
          participantIds: ['marta', 'luigi'] as [string, string],
          hours: null,
          giverId: null,
          status: 'confermato' as const,
          noticeId: null,
          proposedBy: 'marta',
          score: 3,
        },
      ],
      encyclopedia: [],
    };
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(full), setItem: vi.fn() });
    const loaded = loadLocal();
    expect(loaded.alerts[0]?.kind).toBe('pending_invite');
    expect(loaded.notices[0]?.communityId).toBe(COMUNITA_ORIGINALE_ID);
    expect(loaded.encyclopedia.length).toBeGreaterThan(0);
  });

  it('arricchisce metadati mancanti su alert, annunci e scambi', () => {
    const legacy = {
      ...seedBoard(),
      alerts: [
        {
          id: 'a1',
          userId: 'marta',
          at: '2026-01-01',
          read: false,
          body: 'messaggio',
          href: '/bacheca',
        },
      ],
      notices: [
        {
          id: 'n1',
          authorId: 'marta',
          intent: 'offro',
          kind: 'dono',
          category: 'cibo',
          title: 'titolo lungo',
          body: 'corpo abbastanza lungo',
          at: '2026-01-01',
        },
      ],
      exchanges: [
        {
          id: 'x1',
          at: '2026-01-01',
          kind: 'dono',
          summary: 'ok',
          participantIds: ['marta', 'luigi'],
          hours: null,
          giverId: null,
        },
      ],
    };
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(legacy), setItem: vi.fn() });
    const loaded = loadLocal();
    expect(loaded.alerts[0]?.kind).toBe('operational');
    expect(loaded.alerts[0]?.communityId).toBe(COMUNITA_ORIGINALE_ID);
    expect(loaded.notices[0]?.communityId).toBe(COMUNITA_ORIGINALE_ID);
    expect(loaded.exchanges[0]?.communityId).toBe(COMUNITA_ORIGINALE_ID);
  });

  it('migra board legacy verso comunità e appartenenze', () => {
    const legacy = {
      people: [{ id: 'p1', name: 'A', about: '', photo: '', introSeen: true, inviteCode: '', example: false }],
      notices: [],
      exchanges: [],
      threads: [],
      messages: [],
      events: [],
      alerts: [],
      encyclopedia: [],
      sessionUserId: 'p1',
    };
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(legacy), setItem: vi.fn() });
    const board = loadLocal();
    expect(board.communities.length).toBeGreaterThan(0);
    expect(board.memberships.length).toBeGreaterThan(0);
    expect(board.activeCommunityId).toBeTruthy();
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
