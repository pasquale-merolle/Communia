import {
  COMUNITA_ORIGINALE_ID,
  normalizzaAnnuncio,
  normalizzaScambio,
  seedBoard,
  type Persisted,
} from '@communia/domain';

const STORAGE_KEY = 'communia-v1';

function isBoard(value: unknown): value is Persisted {
  if (!value || typeof value !== 'object') return false;
  const board = value as Persisted;
  return Array.isArray(board.people) && Array.isArray(board.notices) && Array.isArray(board.exchanges);
}

function migrateBoard(raw: Record<string, unknown>): Persisted {
  const seeded = seedBoard();
  const legacy = raw as Partial<Persisted>;
  const activeCommunityId =
    legacy.activeCommunityId ?? seeded.activeCommunityId ?? COMUNITA_ORIGINALE_ID;
  const communities =
    legacy.communities && legacy.communities.length > 0 ? legacy.communities : seeded.communities;
  let memberships = legacy.memberships ?? [];
  let people = legacy.people ?? [];
  if (memberships.length === 0 && people.length > 0) {
    memberships = seeded.memberships;
    people = seeded.people;
  }
  const withCommunity = <T extends { communityId?: string }>(items: T[]): T[] =>
    items.map((item) => ({ ...item, communityId: item.communityId ?? activeCommunityId }));
  const alerts = (legacy.alerts ?? []).map((alert) => ({
    ...alert,
    kind: alert.kind ?? ('operational' as const),
    communityId: alert.communityId ?? activeCommunityId,
    inviteId: alert.inviteId ?? null,
  }));
  return {
    sessionUserId: legacy.sessionUserId ?? null,
    activeCommunityId,
    communities,
    memberships,
    people: people.map((person) => ({
      ...person,
      memberKind: person.memberKind ?? 'persona',
      inviteCode: person.inviteCode ?? '',
      example: person.example ?? false,
    })),
    notices: withCommunity(legacy.notices ?? []).map((notice) => normalizzaAnnuncio(notice)),
    threads: withCommunity(legacy.threads ?? []),
    messages: legacy.messages ?? [],
    events: withCommunity(legacy.events ?? []),
    exchanges: withCommunity(legacy.exchanges ?? []).map((exchange) => normalizzaScambio(exchange)),
    alerts,
    encyclopedia: legacy.encyclopedia?.length ? legacy.encyclopedia : seeded.encyclopedia,
  };
}

function normalizeBoard(board: Persisted): Persisted {
  return {
    ...board,
    notices: board.notices.map(normalizzaAnnuncio),
    exchanges: board.exchanges.map((exchange) => normalizzaScambio(exchange)),
  };
}

export function loadLocal(): Persisted {
  if (typeof localStorage === 'undefined') return seedBoard();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedBoard();
    const parsed: unknown = JSON.parse(raw);
    if (!isBoard(parsed)) return seedBoard();
    return normalizeBoard(migrateBoard(parsed as unknown as Record<string, unknown>));
  } catch {
    return seedBoard();
  }
}

export function remember(board: Persisted) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
}