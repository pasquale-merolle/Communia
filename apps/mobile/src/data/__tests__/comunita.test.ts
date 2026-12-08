import { describe, expect, it } from 'vitest';

import {
  COMUNITA_ORIGINALE_ID,
  COMUNITA_ORIGINALE_NOME,
  membershipFor,
  puoCreareComunita,
  seedBoard,
} from '@communia/domain';

import {
  consumeInvite,
  findInvite,
  loadInvites,
  registerInvite,
} from '../localInvites';
import {
  boardViewFor,
  membriScambioInCommunity,
  publicPeopleInCommunity,
  roleRequiredFor,
  sessionMe,
} from '../sessionView';

describe('comunità client', () => {
  it('obbliga la scelta ruolo prima dell’uso', () => {
    const board = seedBoard();
    const joined = {
      ...board,
      sessionUserId: 'nuova',
      activeCommunityId: COMUNITA_ORIGINALE_ID,
      people: [
        ...board.people,
        {
          id: 'nuova',
          name: 'Nuova',
          about: 'xx',
          photo: '',
          memberKind: 'persona' as const,
          introSeen: false,
          inviteCode: '',
          example: false,
        },
      ],
      memberships: [
        ...board.memberships,
        {
          id: 'mbr-nuova',
          personId: 'nuova',
          communityId: COMUNITA_ORIGINALE_ID,
          role: null,
          place: 'Valsamoggia',
          lat: null,
          lng: null,
          reputation: 0,
          feedbackCount: 0,
          hoursGiven: 0,
          hoursReceived: 0,
          joined: '2026-01-01',
        },
      ],
    };
    expect(roleRequiredFor(joined, 'nuova')).toBe(true);
    expect(sessionMe(joined)?.place).toBe('Valsamoggia');
  });

  it('nasconde la creazione al membro', () => {
    const board = seedBoard();
    const luigi = membershipFor(board.memberships, 'luigi', COMUNITA_ORIGINALE_ID);
    const marta = membershipFor(board.memberships, 'marta', COMUNITA_ORIGINALE_ID);
    expect(puoCreareComunita(luigi)).toBe(true);
    expect(puoCreareComunita(marta)).toBe(false);
  });

  it('filtra la bacheca per comunità attiva', () => {
    const board = seedBoard();
    const view = boardViewFor(board);
    expect(view?.activeCommunityId).toBe(COMUNITA_ORIGINALE_ID);
    expect(view?.notices.every((item) => item.communityId === COMUNITA_ORIGINALE_ID)).toBe(true);
    expect(publicPeopleInCommunity(board, COMUNITA_ORIGINALE_ID).length).toBeGreaterThan(0);
    expect(membriScambioInCommunity(board, COMUNITA_ORIGINALE_ID).length).toBeGreaterThan(0);
  });

  it('consuma l’invito solo dopo il ruolo e nomina la comunità', () => {
    const board = seedBoard();
    const invites = loadInvites(board);
    const invite = findInvite(invites, 'marta-ca-bortolani');
    expect(invite).toBeDefined();
    expect(invite?.communityId).toBe(COMUNITA_ORIGINALE_ID);
    const minted = registerInvite(invites, {
      code: 'nuovo-codice',
      communityId: COMUNITA_ORIGINALE_ID,
      inviterId: 'luigi',
    });
    const used = consumeInvite(minted, 'nuovo-codice', '2026-01-02');
    expect(findInvite(used, 'nuovo-codice')?.usedAt).toBe('2026-01-02');
    expect(COMUNITA_ORIGINALE_NOME).toContain('Ca Bortolani');
  });
});