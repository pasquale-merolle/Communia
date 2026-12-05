import { seedBoard, type Persisted } from '@communia/domain';

const STORAGE_KEY = 'communia-v1';

function isBoard(value: unknown): value is Persisted {
  if (!value || typeof value !== 'object') return false;
  const board = value as Persisted;
  return Array.isArray(board.people) && Array.isArray(board.notices) && Array.isArray(board.exchanges);
}

export function loadLocal(): Persisted {
  if (typeof localStorage === 'undefined') return seedBoard();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedBoard();
    const parsed: unknown = JSON.parse(raw);
    if (!isBoard(parsed)) return seedBoard();
    return parsed;
  } catch {
    return seedBoard();
  }
}

export function remember(board: Persisted) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
}
