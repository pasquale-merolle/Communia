import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  text,
} from 'drizzle-orm/pg-core';

export const communities = pgTable('communities', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
});

export const people = pgTable('people', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  about: text('about').notNull().default(''),
  photo: text('photo').notNull().default(''),
  introSeen: boolean('intro_seen').notNull().default(false),
  memberKind: text('member_kind').notNull().default('persona'),
});

export const memberships = pgTable('memberships', {
  id: text('id').primaryKey(),
  personId: text('person_id').notNull(),
  communityId: text('community_id').notNull(),
  role: text('role'),
  place: text('place').notNull().default(''),
  lat: doublePrecision('lat'),
  lng: doublePrecision('lng'),
  reputation: doublePrecision('reputation').notNull().default(0),
  feedbackCount: integer('feedback_count').notNull().default(0),
  hoursGiven: doublePrecision('hours_given').notNull().default(0),
  hoursReceived: doublePrecision('hours_received').notNull().default(0),
  joined: text('joined').notNull(),
});

export const notices = pgTable('notices', {
  id: text('id').primaryKey(),
  communityId: text('community_id').notNull(),
  authorId: text('author_id').notNull(),
  intent: text('intent').notNull(),
  kind: text('kind').notNull(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  at: text('at').notNull(),
  status: text('status').notNull().default('aperto'),
});

export const threads = pgTable('threads', {
  id: text('id').primaryKey(),
  communityId: text('community_id').notNull(),
  participantIds: text('participant_ids').array().notNull(),
  noticeId: text('notice_id'),
});

export const messages = pgTable('messages', {
  id: text('id').primaryKey(),
  threadId: text('thread_id').notNull(),
  authorId: text('author_id').notNull(),
  body: text('body').notNull(),
  at: text('at').notNull(),
});

export const events = pgTable('events', {
  id: text('id').primaryKey(),
  communityId: text('community_id').notNull(),
  title: text('title').notNull(),
  at: text('at').notNull(),
  place: text('place').notNull(),
  body: text('body').notNull(),
  hostId: text('host_id').notNull(),
});

export const exchanges = pgTable('exchanges', {
  id: text('id').primaryKey(),
  communityId: text('community_id').notNull(),
  at: text('at').notNull(),
  kind: text('kind').notNull(),
  summary: text('summary').notNull(),
  participantIds: text('participant_ids').array().notNull(),
  hours: doublePrecision('hours'),
  giverId: text('giver_id'),
  status: text('status').notNull().default('confermato'),
  noticeId: text('notice_id'),
  proposedBy: text('proposed_by'),
  score: doublePrecision('score'),
});

export const alerts = pgTable('alerts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  at: text('at').notNull(),
  read: boolean('read').notNull().default(false),
  body: text('body').notNull(),
  href: text('href').notNull().default(''),
  kind: text('kind').notNull().default('operational'),
  communityId: text('community_id'),
  inviteId: text('invite_id'),
});

export const encyclopedia = pgTable('encyclopedia', {
  id: text('id').primaryKey(),
  month: integer('month').notNull(),
  title: text('title').notNull(),
  paragraphs: text('paragraphs').array().notNull(),
});

export const invites = pgTable('invites', {
  id: text('id').primaryKey(),
  code: text('code').notNull(),
  communityId: text('community_id').notNull(),
  inviterId: text('inviter_id'),
  personId: text('person_id'),
  usedAt: text('used_at'),
  createdAt: text('created_at').notNull(),
});

export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  personId: text('person_id').notNull(),
  activeCommunityId: text('active_community_id'),
  tokenHash: text('token_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
});