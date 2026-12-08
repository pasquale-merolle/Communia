import {
  COMUNITA_ORIGINALE_ID,
  aMembroScambio,
  contaAvvisiNonLetti,
  filtraAvvisiPerLista,
  filtraPerComunita,
  haRuolo,
  membershipFor,
  toPersonaPubblica,
  toPersonaSessione,
  type MembroScambio,
  type Alert,
  type AppartenenzaInSessione,
  type Bacheca,
  type Community,
  type Membership,
  type Persisted,
  type Person,
  type PersonaPubblica,
  type PersonaSessione,
  type Sessione,
} from '@communia/domain';

export type BoardView = Bacheca & {
  communities: Community[];
  memberships: Membership[];
  activeCommunityId: string;
};

export function communityName(board: Persisted, communityId: string | null): string {
  if (!communityId) return '';
  return board.communities.find((item) => item.id === communityId)?.name ?? '';
}

export function membershipsInSession(
  board: Persisted,
  personId: string | null,
): AppartenenzaInSessione[] {
  if (!personId) return [];
  return board.memberships
    .filter((item) => item.personId === personId)
    .map((item) => ({
      communityId: item.communityId,
      communityName: communityName(board, item.communityId),
      role: item.role,
      place: item.place,
      lat: item.lat,
      lng: item.lng,
      reputation: item.reputation,
      feedbackCount: item.feedbackCount,
      hoursGiven: item.hoursGiven,
      hoursReceived: item.hoursReceived,
      joined: item.joined,
    }));
}

export function roleRequiredFor(board: Persisted, personId: string | null): boolean {
  if (!personId || !board.activeCommunityId) return false;
  const membership = membershipFor(board.memberships, personId, board.activeCommunityId);
  return membership != null && !haRuolo(membership);
}

export function sessionMe(board: Persisted): PersonaSessione | null {
  if (!board.sessionUserId || !board.activeCommunityId) return null;
  const person = board.people.find((item) => item.id === board.sessionUserId);
  const membership = membershipFor(board.memberships, board.sessionUserId, board.activeCommunityId);
  if (!person || !membership) return null;
  return toPersonaSessione(person, membership);
}

export function activeMembership(board: Persisted): Membership | undefined {
  if (!board.sessionUserId || !board.activeCommunityId) return undefined;
  return membershipFor(board.memberships, board.sessionUserId, board.activeCommunityId);
}

export function publicPeopleInCommunity(board: Persisted, communityId: string): PersonaPubblica[] {
  const memberIds = new Set(
    board.memberships.filter((item) => item.communityId === communityId && item.role != null).map((item) => item.personId),
  );
  const people: PersonaPubblica[] = [];
  for (const personId of memberIds) {
    const person = board.people.find((item) => item.id === personId);
    const membership = membershipFor(board.memberships, personId, communityId);
    if (person && membership && haRuolo(membership)) {
      people.push(toPersonaPubblica(person, membership));
    }
  }
  return people;
}

export function boardViewFor(board: Persisted): BoardView | null {
  const activeId = board.activeCommunityId;
  if (!activeId) return null;
  const people = publicPeopleInCommunity(board, activeId);
  return {
    communities: board.communities,
    memberships: board.memberships.filter((item) => item.personId === board.sessionUserId),
    activeCommunityId: activeId,
    people,
    notices: filtraPerComunita(board.notices, activeId),
    threads: filtraPerComunita(board.threads, activeId),
    messages: board.messages.filter((message) => {
      const thread = board.threads.find((item) => item.id === message.threadId);
      return thread?.communityId === activeId;
    }),
    events: filtraPerComunita(board.events, activeId),
    exchanges: filtraPerComunita(board.exchanges, activeId),
    alerts: filtraAvvisiPerLista(
      board.alerts.filter((alert) => alert.userId === board.sessionUserId),
      activeId,
    ),
    encyclopedia: board.encyclopedia,
  };
}

export function emptyBoardView(board: Persisted): BoardView {
  const activeId = board.activeCommunityId ?? COMUNITA_ORIGINALE_ID;
  return {
    communities: board.communities,
    memberships: [],
    activeCommunityId: activeId,
    people: [],
    notices: [],
    threads: [],
    messages: [],
    events: [],
    exchanges: [],
    alerts: [],
    encyclopedia: board.encyclopedia,
  };
}

export function unreadAlerts(board: Persisted, personId: string): number {
  const activeId = board.activeCommunityId ?? COMUNITA_ORIGINALE_ID;
  const mine = board.alerts.filter((alert) => alert.userId === personId);
  return contaAvvisiNonLetti(mine, activeId);
}

export function applySessionToPersisted(
  board: Persisted,
  session: Sessione,
  peoplePatch?: Person[],
): Persisted {
  const person = peoplePatch?.find((item) => item.id === session.me.id);
  let people = board.people;
  if (person) {
    people = people.map((item) => (item.id === person.id ? person : item));
  } else if (!people.some((item) => item.id === session.me.id)) {
    people = [
      ...people,
      {
        id: session.me.id,
        name: session.me.name,
        about: session.me.about,
        photo: session.me.photo,
        memberKind: session.me.memberKind,
        introSeen: session.me.introSeen,
        inviteCode: '',
        example: false,
      },
    ];
  } else {
    people = people.map((item) =>
      item.id === session.me.id
        ? {
            ...item,
            name: session.me.name,
            about: session.me.about,
            photo: session.me.photo,
            memberKind: session.me.memberKind,
            introSeen: session.me.introSeen,
          }
        : item,
    );
  }

  const memberships = [...board.memberships];
  for (const row of session.memberships) {
    const idx = memberships.findIndex(
      (item) => item.personId === session.me.id && item.communityId === row.communityId,
    );
    const next: Membership = {
      id: idx >= 0 ? memberships[idx]!.id : `mbr-${row.communityId}`,
      personId: session.me.id,
      communityId: row.communityId,
      role: row.role,
      place: row.place,
      lat: row.lat,
      lng: row.lng,
      reputation: row.reputation,
      feedbackCount: row.feedbackCount,
      hoursGiven: row.hoursGiven,
      hoursReceived: row.hoursReceived,
      joined: row.joined,
    };
    if (idx >= 0) memberships[idx] = next;
    else memberships.push(next);
  }

  const communities = [...board.communities];
  for (const row of session.memberships) {
    if (!communities.some((item) => item.id === row.communityId)) {
      communities.push({ id: row.communityId, name: row.communityName });
    }
  }

  return {
    ...board,
    people,
    memberships,
    communities,
    sessionUserId: session.me.id,
    activeCommunityId: session.activeCommunityId,
  };
}

export function membriScambioInCommunity(board: Persisted, communityId: string): MembroScambio[] {
  const people = publicPeopleInCommunity(board, communityId);
  return people.map((person) => {
    const membership = membershipFor(board.memberships, person.id, communityId)!;
    const full = board.people.find((item) => item.id === person.id)!;
    return aMembroScambio(full, membership);
  });
}

export function applyMembroScambi(
  board: Persisted,
  communityId: string,
  members: MembroScambio[],
): Persisted {
  return {
    ...board,
    memberships: board.memberships.map((membership) => {
      if (membership.communityId !== communityId) return membership;
      const patch = members.find((item) => item.id === membership.personId);
      if (!patch) return membership;
      return {
        ...membership,
        reputation: patch.reputation,
        feedbackCount: patch.feedbackCount,
        hoursGiven: patch.hoursGiven,
        hoursReceived: patch.hoursReceived,
      };
    }),
  };
}

export function operationalAlert(input: {
  userId: string;
  body: string;
  href: string;
  communityId: string;
  at: string;
  id: string;
}): Alert {
  return {
    id: input.id,
    userId: input.userId,
    at: input.at,
    read: false,
    body: input.body,
    href: input.href,
    kind: 'operational',
    communityId: input.communityId,
    inviteId: null,
  };
}