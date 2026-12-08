-- Communia v1. L'API usa DATABASE_URL. Le policy anonime sono chiuse.

create table if not exists people (
  id text primary key,
  name text not null,
  place text not null,
  lat double precision,
  lng double precision,
  about text not null default '',
  reputation double precision not null default 0,
  feedback_count integer not null default 0,
  hours_given double precision not null default 0,
  hours_received double precision not null default 0,
  joined text not null,
  photo text not null default '',
  intro_seen boolean not null default false,
  member_kind text not null default 'persona'
);

alter table people add column if not exists photo text not null default '';
alter table people add column if not exists intro_seen boolean not null default false;
alter table people add column if not exists member_kind text not null default 'persona';

create table if not exists notices (
  id text primary key,
  author_id text not null,
  intent text not null,
  kind text not null,
  category text not null,
  title text not null,
  body text not null,
  at text not null
);

alter table notices add column if not exists status text not null default 'aperto';

create table if not exists threads (
  id text primary key,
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
  title text not null,
  at text not null,
  place text not null,
  body text not null,
  host_id text not null
);

create table if not exists exchanges (
  id text primary key,
  at text not null,
  kind text not null,
  summary text not null,
  participant_ids text[] not null,
  hours double precision,
  giver_id text
);

alter table exchanges add column if not exists status text not null default 'confermato';
alter table exchanges add column if not exists notice_id text;
alter table exchanges add column if not exists proposed_by text;
alter table exchanges add column if not exists score double precision;

create table if not exists alerts (
  id text primary key,
  user_id text not null,
  at text not null,
  read boolean not null default false,
  body text not null,
  href text not null default ''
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
  inviter_id text,
  used_at text,
  created_at text not null
);

create table if not exists sessions (
  id text primary key,
  person_id text not null,
  token_hash text not null unique,
  expires_at text not null,
  created_at text not null
);

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_name = 'people' and column_name = 'invite_code'
  ) then
    alter table people drop column invite_code;
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_name = 'people' and column_name = 'example'
  ) then
    alter table people drop column example;
  end if;
end $$;

alter table people enable row level security;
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
    'people', 'notices', 'threads', 'messages', 'events', 'exchanges',
    'alerts', 'encyclopedia', 'invites', 'sessions'
  ]
  loop
    execute format('drop policy if exists communia_prototipo on %I', tabella);
  end loop;
end $$;
