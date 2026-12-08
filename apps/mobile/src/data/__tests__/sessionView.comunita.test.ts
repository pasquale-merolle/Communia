import { describe, expect, it } from 'vitest';

import {
  COMUNITA_ORIGINALE_ID,
  COMUNITA_ORIGINALE_NOME,
  creaComunitaConReferente,
  membershipFor,
  nuovaMembershipVuota,
  seedBoard,
} from '@communia/domain';

import {
  boardViewFor,
  membershipsInSession,
  sessionMe,
  unreadAlerts,
} from '../sessionView';

describe('comunità — sessionView', () => {
  it('reputazione e ore restano per appartenenza quando si cambia attiva', () => {
    const board = seedBoard();
    const martaOrig = membershipFor(board.memberships, 'marta', COMUNITA_ORIGINALE_ID)!;
    expect(martaOrig.reputation).toBeGreaterThan(0);
    const repOrig = martaOrig.reputation;
    const hoursOrig = martaOrig.hoursGiven;

    const altId = 'comunita-alt';
    const created = creaComunitaConReferente({
      communityId: altId,
      name: 'Valsamoggia Est',
      personId: 'marta',
      membershipId: 'mbr-marta-alt',
      place: 'Savigno',
      lat: null,
      lng: null,
      joined: '2026-02-01',
    });
    const next = {
      ...board,
      communities: [...board.communities, created.community],
      memberships: [
        ...board.memberships,
        { ...created.membership, role: 'membro' as const },
      ],
      sessionUserId: 'marta',
      activeCommunityId: altId,
    };
    const meAlt = sessionMe(next);
    expect(meAlt?.reputation).toBe(0);
    expect(meAlt?.hoursGiven).toBe(0);

    const back = { ...next, activeCommunityId: COMUNITA_ORIGINALE_ID };
    const meOrig = sessionMe(back);
    expect(meOrig?.reputation).toBe(repOrig);
    expect(meOrig?.hoursGiven).toBe(hoursOrig);
  });

  it('ruoli diversi in due comunità nella stessa sessione', () => {
    const board = seedBoard();
    const altId = 'comunita-ref';
    const created = creaComunitaConReferente({
      communityId: altId,
      name: 'Seconda',
      personId: 'marta',
      membershipId: 'mbr-marta-ref',
      place: 'Savigno',
      lat: null,
      lng: null,
      joined: '2026-02-01',
    });
    const next = {
      ...board,
      communities: [...board.communities, created.community],
      memberships: [...board.memberships, created.membership],
      sessionUserId: 'marta',
      activeCommunityId: altId,
    };
    const rows = membershipsInSession(next, 'marta');
    const orig = rows.find((item) => item.communityId === COMUNITA_ORIGINALE_ID);
    const nuova = rows.find((item) => item.communityId === altId);
    expect(orig?.role).toBe('membro');
    expect(nuova?.role).toBe('referente');
  });

  it('badge: invito pendente altra comunità conta con attiva originale', () => {
    const board = seedBoard();
    const pending = {
      id: 'avviso-inv',
      userId: 'marta',
      at: '2026-01-02',
      read: false,
      body: 'Luigi ti invita. Accetta per entrare solo in questa comunità.',
      href: '/scelta-ruolo?comunita=altra',
      kind: 'pending_invite' as const,
      communityId: 'altra',
      inviteId: 'codice-altra',
    };
    const baseline = unreadAlerts(board, 'marta');
    const next = {
      ...board,
      sessionUserId: 'marta',
      activeCommunityId: COMUNITA_ORIGINALE_ID,
      alerts: [...board.alerts, pending],
    };
    expect(unreadAlerts(next, 'marta')).toBe(baseline + 1);
    const view = boardViewFor(next);
    expect(view?.alerts.some((item) => item.kind === 'pending_invite')).toBe(true);
  });

  it('switch: contenuti solo della comunità attiva', () => {
    const board = seedBoard();
    const titleOrig = board.notices[0]?.title;
    expect(titleOrig).toBeTruthy();
    const empty = creaComunitaConReferente({
      communityId: 'vuota',
      name: 'Vuota',
      personId: 'luigi',
      membershipId: 'mbr-luigi-vuota',
      place: 'Savigno',
      lat: null,
      lng: null,
      joined: '2026-03-01',
    });
    const switched = {
      ...board,
      communities: [...board.communities, empty.community],
      memberships: [...board.memberships, empty.membership],
      sessionUserId: 'luigi',
      activeCommunityId: 'vuota',
    };
    const view = boardViewFor(switched);
    expect(view?.notices).toEqual([]);
    expect(view?.people).toHaveLength(1);
  });

  it('nuova appartenenza senza ruolo non copia reputazione', () => {
    const m = nuovaMembershipVuota({
      id: 'x',
      personId: 'p',
      communityId: 'c',
      place: 'Bo',
      lat: null,
      lng: null,
      joined: '2026-01-01',
    });
    expect(m.reputation).toBe(0);
    expect(m.hoursGiven).toBe(0);
    expect(m.role).toBeNull();
    expect(COMUNITA_ORIGINALE_NOME).toContain('Ca Bortolani');
  });
});