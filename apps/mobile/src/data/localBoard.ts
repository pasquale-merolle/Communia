import {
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
    return normalizeBoard(parsed);
  } catch {
    return seedBoard();
  }
}

export function remember(board: Persisted) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
}