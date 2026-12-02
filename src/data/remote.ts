import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { dataMode, supabaseAnonKey, supabaseUrl } from '@/src/data/config';
import type {
  Alert,
  Board,
  CommunityEvent,
  Exchange,
  Message,
  Notice,
  Person,
  Thread,
} from '@/src/domain/types';

let client: SupabaseClient | null = null;

export function remoteEnabled(): boolean {
  return dataMode === 'supabase';
}

function db(): SupabaseClient | null {
  if (!remoteEnabled()) return null;
  if (!client) client = createClient(supabaseUrl, supabaseAnonKey);
  return client;
}

function personToRow(person: Person) {
  return {
    id: person.id,
    name: person.name,
    place: person.place,
    lat: person.lat,
    lng: person.lng,
    about: person.about,
    reputation: person.reputation,
    feedback_count: person.feedbackCount,
    hours_given: person.hoursGiven,
    hours_received: person.hoursReceived,
    joined: person.joined,
    invite_code: person.inviteCode,
    example: person.example,
  };
}

function rowToPerson(row: Record<string, unknown>): Person {
  return {
    id: String(row.id),
    name: String(row.name),
    place: String(row.place),
    lat: row.lat == null ? null : Number(row.lat),
    lng: row.lng == null ? null : Number(row.lng),
    about: String(row.about ?? ''),
    reputation: Number(row.reputation ?? 0),
    feedbackCount: Number(row.feedback_count ?? 0),
    hoursGiven: Number(row.hours_given ?? 0),
    hoursReceived: Number(row.hours_received ?? 0),
    joined: String(row.joined),
    inviteCode: String(row.invite_code),
    example: Boolean(row.example),
  };
}

async function selectAll<T>(table: string, map: (row: Record<string, unknown>) => T): Promise<T[]> {
  const supabase = db();
  if (!supabase) return [];
  const { data, error } = await supabase.from(table).select('*');
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => map(row as Record<string, unknown>));
}

export async function pullBoard(seed: Board): Promise<Board> {
  const supabase = db();
  if (!supabase) return seed;
  const people = await selectAll('people', rowToPerson);
  if (people.length === 0) {
    await pushBoard(seed);
    return seed;
  }
  const [notices, threads, messages, events, exchanges, alerts] = await Promise.all([
    selectAll('notices', (row) => ({
      id: String(row.id),
      authorId: String(row.author_id),
      intent: row.intent as Notice['intent'],
      kind: row.kind as Notice['kind'],
      category: row.category as Notice['category'],
      title: String(row.title),
      body: String(row.body),
      at: String(row.at),
    })),
    selectAll('threads', (row) => ({
      id: String(row.id),
      participantIds: row.participant_ids as Thread['participantIds'],
      noticeId: row.notice_id == null ? null : String(row.notice_id),
    })),
    selectAll('messages', (row) => ({
      id: String(row.id),
      threadId: String(row.thread_id),
      authorId: String(row.author_id),
      body: String(row.body),
      at: String(row.at),
    })),
    selectAll('events', (row) => ({
      id: String(row.id),
      title: String(row.title),
      at: String(row.at),
      place: String(row.place),
      body: String(row.body),
      hostId: String(row.host_id),
    })),
    selectAll('exchanges', (row) => ({
      id: String(row.id),
      at: String(row.at),
      kind: row.kind as Exchange['kind'],
      summary: String(row.summary),
      participantIds: row.participant_ids as Exchange['participantIds'],
      hours: row.hours == null ? null : Number(row.hours),
      giverId: row.giver_id == null ? null : String(row.giver_id),
    })),
    selectAll('alerts', (row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      at: String(row.at),
      read: Boolean(row.read),
      body: String(row.body),
      href: String(row.href ?? ''),
    })),
  ]);
  return { people, notices, threads, messages, events, exchanges, alerts };
}

async function upsert(table: string, row: Record<string, unknown>): Promise<void> {
  const supabase = db();
  if (!supabase) return;
  const { error } = await supabase.from(table).upsert(row);
  if (error) throw new Error(error.message);
}

export async function pushBoard(board: Board): Promise<void> {
  const supabase = db();
  if (!supabase) return;
  const batches: [string, Record<string, unknown>[]][] = [
    ['people', board.people.map(personToRow)],
    [
      'notices',
      board.notices.map((notice) => ({
        id: notice.id,
        author_id: notice.authorId,
        intent: notice.intent,
        kind: notice.kind,
        category: notice.category,
        title: notice.title,
        body: notice.body,
        at: notice.at,
      })),
    ],
    [
      'threads',
      board.threads.map((thread) => ({
        id: thread.id,
        participant_ids: thread.participantIds,
        notice_id: thread.noticeId,
      })),
    ],
    [
      'messages',
      board.messages.map((message) => ({
        id: message.id,
        thread_id: message.threadId,
        author_id: message.authorId,
        body: message.body,
        at: message.at,
      })),
    ],
    [
      'events',
      board.events.map((event) => ({
        id: event.id,
        title: event.title,
        at: event.at,
        place: event.place,
        body: event.body,
        host_id: event.hostId,
      })),
    ],
    [
      'exchanges',
      board.exchanges.map((exchange) => ({
        id: exchange.id,
        at: exchange.at,
        kind: exchange.kind,
        summary: exchange.summary,
        participant_ids: exchange.participantIds,
        hours: exchange.hours,
        giver_id: exchange.giverId,
      })),
    ],
    [
      'alerts',
      board.alerts.map((alert) => ({
        id: alert.id,
        user_id: alert.userId,
        at: alert.at,
        read: alert.read,
        body: alert.body,
        href: alert.href,
      })),
    ],
  ];
  for (const [table, rows] of batches) {
    if (rows.length === 0) continue;
    const { error } = await supabase.from(table).upsert(rows);
    if (error) throw new Error(error.message);
  }
}

export const pushPerson = (person: Person) => upsert('people', personToRow(person));
export const pushNotice = (notice: Notice) =>
  upsert('notices', {
    id: notice.id,
    author_id: notice.authorId,
    intent: notice.intent,
    kind: notice.kind,
    category: notice.category,
    title: notice.title,
    body: notice.body,
    at: notice.at,
  });
export const pushThread = (thread: Thread) =>
  upsert('threads', {
    id: thread.id,
    participant_ids: thread.participantIds,
    notice_id: thread.noticeId,
  });
export const pushMessage = (message: Message) =>
  upsert('messages', {
    id: message.id,
    thread_id: message.threadId,
    author_id: message.authorId,
    body: message.body,
    at: message.at,
  });
export const pushEvent = (event: CommunityEvent) =>
  upsert('events', {
    id: event.id,
    title: event.title,
    at: event.at,
    place: event.place,
    body: event.body,
    host_id: event.hostId,
  });
export const pushExchange = (exchange: Exchange) =>
  upsert('exchanges', {
    id: exchange.id,
    at: exchange.at,
    kind: exchange.kind,
    summary: exchange.summary,
    participant_ids: exchange.participantIds,
    hours: exchange.hours,
    giver_id: exchange.giverId,
  });
export const pushAlert = (alert: Alert) =>
  upsert('alerts', {
    id: alert.id,
    user_id: alert.userId,
    at: alert.at,
    read: alert.read,
    body: alert.body,
    href: alert.href,
  });

export function subscribeBoard(onChange: () => void): () => void {
  const supabase = db();
  if (!supabase) return () => {};
  const tables = ['people', 'notices', 'threads', 'messages', 'events', 'exchanges', 'alerts'];
  let channel = supabase.channel('communia-board');
  for (const table of tables) {
    channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => onChange());
  }
  channel.subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}
