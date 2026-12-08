-- Communia v1. L'API usa DATABASE_URL. Schema allineato a apps/api/src/ddl.ts

create table if not exists communities (
  id text primary key,
  name text not null
);

create table if not exists people (
  id text primary key,
  name text not null,
  about text not null default '',
  photo text not null default '',
  intro_seen boolean not null default false,
  member_kind text not null default 'persona'
);

create table if not exists memberships (
  id text primary key,
  person_id text not null,
  community_id text not null,
  role text,
  place text not null default '',
  lat double precision,
  lng double precision,
  reputation double precision not null default 0,
  feedback_count integer not null default 0,
  hours_given double precision not null default 0,
  hours_received double precision not null default 0,
  joined text not null
);

create table if not exists notices (
  id text primary key,
  community_id text not null,
  author_id text not null,
  intent text not null,
  kind text not null,
  category text not null,
  title text not null,
  body text not null,
  at text not null,
  status text not null default 'aperto'
);

create table if not exists threads (
  id text primary key,
  community_id text not null,
  participant_ids text[] not null,
  notice_id text
);

create table if not exists messages (
  id text primary key,
  thread_id text not null,
  author_id text not null,
  body text not null,
  at text not null
);

create table if not exists events (
  id text primary key,
  community_id text not null,
  title text not null,
  at text not null,
  place text not null,
  body text not null,
  host_id text not null
);

create table if not exists exchanges (
  id text primary key,
  community_id text not null,
  at text not null,
  kind text not null,
  summary text not null,
  participant_ids text[] not null,
  hours double precision,
  giver_id text,
  status text not null default 'confermato',
  notice_id text,
  proposed_by text,
  score double precision
);

create table if not exists alerts (
  id text primary key,
  user_id text not null,
  at text not null,
  read boolean not null default false,
  body text not null,
  href text not null default '',
  kind text not null default 'operational',
  community_id text,
  invite_id text
);

create table if not exists encyclopedia (
  id text primary key,
  month integer not null,
  title text not null,
  paragraphs text[] not null
);

create table if not exists invites (
  id text primary key,
  code text not null unique,
  community_id text not null,
  inviter_id text,
  person_id text,
  used_at text,
  created_at text not null
);

create table if not exists sessions (
  id text primary key,
  person_id text not null,
  active_community_id text,
  token_hash text not null unique,
  expires_at text not null,
  created_at text not null
);

alter table people enable row level security;
alter table memberships enable row level security;
alter table communities enable row level security;
alter table notices enable row level security;
alter table threads enable row level security;
alter table messages enable row level security;
alter table events enable row level security;
alter table exchanges enable row level security;
alter table alerts enable row level security;
alter table encyclopedia enable row level security;
alter table invites enable row level security;
alter table sessions enable row level security;

do $$
declare
  tabella text;
begin
  foreach tabella in array array[
    'people', 'memberships', 'communities', 'notices', 'threads', 'messages', 'events', 'exchanges',
    'alerts', 'encyclopedia', 'invites', 'sessions'
  ]
  loop
    execute format('drop policy if exists communia_prototipo on %I', tabella);
  end loop;
end $$;