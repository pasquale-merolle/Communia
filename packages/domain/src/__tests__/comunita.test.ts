import { describe, expect, it } from 'vitest';

import {
  COMUNITA_ORIGINALE_ID,
  COMUNITA_ORIGINALE_NOME,
  contaAvvisiNonLetti,
  creaComunitaConReferente,
  filtraAvvisiPerLista,
  membershipFor,
  messaggiComunita,
  nuovaMembershipVuota,
  puoCreareComunita,
  validaNomeComunita,
} from '../comunita';
import { seedBoard } from '../seed';
import type { Alert, Membership } from '../types';

describe('comunità — dominio', () => {
  it('il seme ha la comunità originale e Luigi referente', () => {
    const board = seedBoard();
    expect(board.communities).toEqual([
      { id: COMUNITA_ORIGINALE_ID, name: COMUNITA_ORIGINALE_NOME },
    ]);
    const luigi = board.memberships.find((item) => item.personId === 'luigi');
    expect(luigi?.role).toBe('referente');
    expect(board.memberships.every((item) => item.communityId === COMUNITA_ORIGINALE_ID)).toBe(true);
    expect(board.notices.every((item) => item.communityId === COMUNITA_ORIGINALE_ID)).toBe(true);
  });

  it('un membro non crea; un referente sì; la nuova è vuota', () => {
    const membro: Membership = {
      id: 'm1',
      personId: 'p1',
      communityId: 'c1',
      role: 'membro',
      place: 'Bo',
      lat: null,
      lng: null,
      reputation: 2,
      feedbackCount: 1,
      hoursGiven: 1,
      hoursReceived: 0,
      joined: '2026-01-01',
    };
  const referente = { ...membro, role: 'referente' as const };
    expect(puoCreareComunita(membro)).toBe(false);
    expect(puoCreareComunita(referente)).toBe(true);
    const created = creaComunitaConReferente({
      communityId: 'c2',
      name: 'Nuova',
      personId: 'p1',
      membershipId: 'm2',
      place: 'Bo',
      lat: null,
      lng: null,
      joined: '2026-02-01',
    });
    expect(created.membership.role).toBe('referente');
    expect(created.membership.reputation).toBe(0);
    expect(created.membership.hoursGiven).toBe(0);
    expect(created.community.name).toBe('Nuova');
    expect(validaNomeComunita('').ok).toBe(false);
  });

  it('già in comunità e badge inviti pendenti', () => {
    const memberships = [
      nuovaMembershipVuota({
        id: 'm1',
        personId: 'p1',
        communityId: 'a',
        place: 'Bo',
        lat: null,
        lng: null,
        joined: '2026-01-01',
      }),
    ];
    memberships[0] = { ...memberships[0]!, role: 'membro' };
    expect(membershipFor(memberships, 'p1', 'a')).toBeDefined();
    expect(messaggiComunita.giaInComunita('Alfa')).toContain('Alfa');

    const alerts: Alert[] = [
      {
        id: '1',
        userId: 'p1',
        at: '2026-01-01',
        read: false,
        body: 'op',
        href: '/bacheca',
        kind: 'operational',
        communityId: 'a',
        inviteId: null,
      },
      {
        id: '2',
        userId: 'p1',
        at: '2026-01-02',
        read: false,
        body: 'inv',
        href: '/avvisi',
        kind: 'pending_invite',
        communityId: 'b',
        inviteId: 'inv1',
      },
    ];
    expect(filtraAvvisiPerLista(alerts, 'a')).toHaveLength(2);
    expect(contaAvvisiNonLetti(alerts, 'a')).toBe(2);
    expect(filtraAvvisiPerLista(alerts, 'a').filter((item) => item.kind === 'pending_invite')).toHaveLength(1);
  });
});