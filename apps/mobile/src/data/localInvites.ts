import {
  COMUNITA_ORIGINALE_ID,
  normalizeInviteCode,
  type Persisted,
} from '@communia/domain';

const STORAGE_KEY = 'communia-invites-v1';

export type LocalInvite = {
  code: string;
  communityId: string;
  inviterId: string | null;
  usedAt: string | null;
};

function seedInvites(board: Persisted): LocalInvite[] {
  const rows: LocalInvite[] = [];
  for (const person of board.people) {
    if (!person.inviteCode) continue;
    rows.push({
      code: normalizeInviteCode(person.inviteCode),
      communityId: COMUNITA_ORIGINALE_ID,
      inviterId: person.id,
      usedAt: null,
    });
  }
  return rows;
}

export function loadInvites(board: Persisted): LocalInvite[] {
  if (typeof localStorage === 'undefined') return seedInvites(board);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedInvites(board);
      rememberInvites(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as LocalInvite[];
    if (!Array.isArray(parsed)) return seedInvites(board);
    const known = new Set(parsed.map((item) => item.code));
    const merged = [...parsed];
    for (const row of seedInvites(board)) {
      if (!known.has(row.code)) merged.push(row);
    }
    return merged;
  } catch {
    return seedInvites(board);
  }
}

export function rememberInvites(invites: LocalInvite[]) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(invites));
}

export function findInvite(invites: LocalInvite[], code: string): LocalInvite | undefined {
  const normalized = normalizeInviteCode(code);
  return invites.find((item) => item.code === normalized);
}

export function consumeInvite(invites: LocalInvite[], code: string, usedAt: string): LocalInvite[] {
  const normalized = normalizeInviteCode(code);
  return invites.map((item) =>
    item.code === normalized ? { ...item, usedAt } : item,
  );
}

export function registerInvite(
  invites: LocalInvite[],
  input: { code: string; communityId: string; inviterId: string | null },
): LocalInvite[] {
  const normalized = normalizeInviteCode(input.code);
  if (invites.some((item) => item.code === normalized)) return invites;
  return [
    ...invites,
    { code: normalized, communityId: input.communityId, inviterId: input.inviterId, usedAt: null },
  ];
}