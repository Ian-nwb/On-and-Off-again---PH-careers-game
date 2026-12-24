-- Nobody signs up. A player is a random id that lives on one phone, and only its hash is stored here.
create table players (
  id bigint generated always as identity primary key,
  key text not null unique,
  employee integer generated always as identity (start with 40213),
  initials text not null check (initials ~ '^[A-Z]{3}$'),
  -- Best run of every shift, added up. Kept here so the career board is one index scan.
  career integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index players_career on players (career desc, updated_at) where career > 0;

create table runs (
  player_id bigint not null references players (id) on delete cascade,
  shift text not null,
  points integer not null check (points >= 0),
  percent smallint not null,
  grade text not null,
  engine smallint not null,
  played_at timestamptz not null default now(),
  primary key (player_id, shift)
);

create index runs_board on runs (shift, points desc, played_at);

-- How often a ticket gets solved, for "61% of players get this one right".
create table ticket_stats (
  ticket text primary key,
  plays integer not null default 0,
  solved integer not null default 0
);

-- Rate limiting. The address is hashed with a salt that changes every day.
create table hits (
  key text not null,
  slot bigint not null,
  count integer not null default 1,
  primary key (key, slot)
);
