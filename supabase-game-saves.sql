-- Saved games for Game Time: one private row per player per game.
-- Run ONCE in Supabase → SQL Editor → New query → Run  (same project as MyBrain). Safe to run again.
--
-- Who can do what:
--   you (logged in) : read / save / delete YOUR rows only
--   anyone else     : nothing

create table if not exists game_saves (
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  game        text not null,                       -- 'finisher', later any other game
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, game)
);

grant select, insert, update, delete on game_saves to authenticated;
revoke all on game_saves from anon;

alter table game_saves enable row level security;

drop policy if exists "own game saves" on game_saves;
create policy "own game saves" on game_saves
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
