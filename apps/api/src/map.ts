import type { Alert, CommunityEvent, Exchange, MemberKind, Message, Notice, Person, Thread } from '@communia/domain';
import { memberKindValues, normalizzaAnnuncio, normalizzaScambio } from '@communia/domain';

import * as t from './schema';

function toMemberKind(value: string): MemberKind {
  return (memberKindValues as readonly string[]).includes(value) ? (value as MemberKind) : 'persona';
}

export function rowToPerson(row: typeof t.people.$inferSelect): Person {
  return {
    id: row.id,
    name: row.name,
    place: row.place,
    lat: row.lat,
    lng: row.lng,
    about: row.about,
    photo: row.photo,
    memberKind: toMemberKind(row.memberKind),
    reputation: row.reputation,
    feedbackCount: row.feedbackCount,
    hoursGiven: row.hoursGiven,
    hoursReceived: row.hoursReceived,
    joined: row.joined,
    introSeen: row.introSeen,
    inviteCode: '',
    example: false,
  };
}

export function rowToNotice(row: typeof t.notices.$inferSelect): Notice {
  return normalizzaAnnuncio({
    id: row.id,
    authorId: row.authorId,
    intent: row.intent as Notice['intent'],
    kind: row.kind as Notice['kind'],
    category: row.category as Notice['category'],
    title: row.title,
    body: row.body,
    at: row.at,
    status: row.status as Notice['status'],
  });
}

export function rowToThread(row: typeof t.threads.$inferSelect): Thread {
  const ids = row.participantIds;
  return {
    id: row.id,
    participantIds: [ids[0] ?? '', ids[1] ?? ''],
    noticeId: row.noticeId,
  };
}

export function rowToMessage(row: typeof t.messages.$inferSelect): Message {
  return {
    id: row.id,
    threadId: row.threadId,
    authorId: row.authorId,
    body: row.body,
    at: row.at,
  };
}

export function rowToEvent(row: typeof t.events.$inferSelect): CommunityEvent {
  return {
    id: row.id,
    title: row.title,
    at: row.at,
    place: row.place,
    body: row.body,
    hostId: row.hostId,
  };
}

export function rowToExchange(row: typeof t.exchanges.$inferSelect): Exchange {
  const ids = row.participantIds;
  return normalizzaScambio({
    id: row.id,
    at: row.at,
    kind: row.kind as Exchange['kind'],
    summary: row.summary,
    participantIds: [ids[0] ?? '', ids[1] ?? ''],
    hours: row.hours,
    giverId: row.giverId,
    status: row.status as Exchange['status'],
    noticeId: row.noticeId,
    proposedBy: row.proposedBy ?? undefined,
    score: row.score ?? undefined,
  });
}

export function rowToAlert(row: typeof t.alerts.$inferSelect): Alert {
  return {
    id: row.id,
    userId: row.userId,
    at: row.at,
    read: row.read,
    body: row.body,
    href: row.href,
  };
}
