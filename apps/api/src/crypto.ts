import { createHash, randomBytes } from 'node:crypto';

import { uid } from '@communia/domain';

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function newSessionToken(): string {
  return randomBytes(32).toString('hex');
}

export function newInviteCode(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const chunk = () =>
    Array.from({ length: 4 }, () => alphabet[randomBytes(1)[0]! % alphabet.length]).join('');
  return `${chunk()}-${chunk()}`;
}

export function newId(prefix: string): string {
  return uid(prefix);
}

export function sessionExpiry(from = new Date()): string {
  return new Date(from.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
}
