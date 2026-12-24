-- Action Lab: the moves you make for Game Time players (Finisher first, later any other game).
-- Run ONCE in Supabase → SQL Editor → New query → Run  (same project as MyBrain). Safe to run again.
--
-- Who can do what:
--   you (the editor, logged in) : make / change / delete moves, and put them live
--   everybody who plays         : can only read moves that are live
--   other MyBrain accounts      : cannot write anything here

-- 1. Who may edit. Your account is added by itself: the oldest account in this project.
create table if not exists game_editors (
  user_id uuid primary key references auth.users on delete cascade
);
alter table game_editors enable row level security;          -- no policy: nobody can read or change it from an app
revoke all on game_editors from anon, authenticated;

insert into game_editors (user_id)
select id from auth.users
where not exists (select 1 from game_editors)
order by created_at limit 1;

create or replace function is_game_editor() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.game_editors e where e.user_id = auth.uid()) $$;
revoke all on function is_game_editor() from public;
grant execute on function is_game_editor() to authenticated;

-- 2. The moves. One row is one version of one action, so an action can have several.
create table if not exists game_actions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  game        text not null default 'finisher',
  who         text not null check (who in ('batter','bowler','keeper','fielder','umpire')),
  action      text not null check (char_length(action) between 1 and 40),   -- 'cover', 'fast1', 'dive' ...
  name        text not null default '' check (char_length(name) <= 40),
  data        jsonb not null check (octet_length(data::text) < 200000),   -- the line and the tuned parts
  live        boolean not null default false,                               -- false: draft, only in the lab
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists game_actions_live on game_actions (game, who, action) where live;

grant select, insert, update, delete on game_actions to authenticated;
revoke all on game_actions from anon;
grant select (id, game, who, action, name, data, live, updated_at) on game_actions to anon;

alter table game_actions enable row level security;
drop policy if exists "live moves are for everybody" on game_actions;
create policy "live moves are for everybody" on game_actions
  for select to anon, authenticated using (live);
drop policy if exists "editor makes moves" on game_actions;
create policy "editor makes moves" on game_actions
  for all to authenticated
  using (user_id = auth.uid() and is_game_editor())
  with check (user_id = auth.uid() and is_game_editor());

-- 3. Keep updated_at correct on every change
create or replace function game_actions_touch() returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists game_actions_touch on game_actions;
create trigger game_actions_touch before update on game_actions for each row execute function game_actions_touch();

-- 4. Check: this must show YOUR email. If it does not, tell Claude before using the lab.
select u.email as "Action Lab editor" from game_editors e join auth.users u on u.id = e.user_id;
