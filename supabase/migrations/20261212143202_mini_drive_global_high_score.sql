create table if not exists public.game_high_scores (
  game_key text primary key check (game_key = 'mini_drive'),
  high_score integer not null default 0 check (high_score >= 0 and high_score <= 1000000),
  updated_at timestamptz not null default now()
);

alter table public.game_high_scores enable row level security;
revoke all on table public.game_high_scores from anon, authenticated;

insert into public.game_high_scores (game_key, high_score)
values ('mini_drive', 0)
on conflict (game_key) do nothing;

create or replace function public.get_mini_drive_high_score()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select scores.high_score
     from public.game_high_scores as scores
     where scores.game_key = 'mini_drive'),
    0
  );
$$;

create or replace function public.record_mini_drive_score(p_score integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  best_score integer;
begin
  if p_score is null or p_score < 0 or p_score > 1000000 then
    raise exception 'Score must be between 0 and 1000000';
  end if;

  insert into public.game_high_scores (game_key, high_score, updated_at)
  values ('mini_drive', p_score, now())
  on conflict (game_key) do update
    set high_score = greatest(public.game_high_scores.high_score, excluded.high_score),
        updated_at = now()
  returning high_score into best_score;

  return best_score;
end;
$$;

revoke all on function public.get_mini_drive_high_score() from public;
revoke all on function public.record_mini_drive_score(integer) from public;
grant execute on function public.get_mini_drive_high_score() to anon, authenticated;
grant execute on function public.record_mini_drive_score(integer) to anon, authenticated;
