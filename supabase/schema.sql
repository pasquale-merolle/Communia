-- Communia, schema minimo per il piano gratuito di Supabase.
-- Senza queste tabelle l'app resta sui dati di esempio, in locale.
-- Prima di metterci persone vere, le policy anonime vanno chiuse.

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
  invite_code text not null unique,
  example boolean not null default false
);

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

create table if not exists alerts (
  id text primary key,
  user_id text not null,
  at text not null,
  read boolean not null default false,
  body text not null,
  href text not null default ''
);

alter table people enable row level security;
alter table notices enable row level security;
alter table threads enable row level security;
alter table messages enable row level security;
alter table events enable row level security;
alter table exchanges enable row level security;
alter table alerts enable row level security;

do $$
declare
  tabella text;
begin
  foreach tabella in array array['people', 'notices', 'threads', 'messages', 'events', 'exchanges', 'alerts']
  loop
    execute format('drop policy if exists communia_prototipo on %I', tabella);
    execute format(
      'create policy communia_prototipo on %I for all using (true) with check (true)',
      tabella
    );
  end loop;
end $$;

do $$
declare
  tabella text;
begin
  foreach tabella in array array['messages', 'notices', 'exchanges', 'events', 'alerts', 'people']
  loop
    begin
      execute format('alter publication supabase_realtime add table %I', tabella);
    exception
      when duplicate_object then null;
    end;
  end loop;
end $$;
