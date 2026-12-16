create table if not exists public.game_score_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null default (clock_timestamp() + interval '2 hours'),
  submitted_at timestamptz
);

create index if not exists game_score_runs_expires_at_idx
  on public.game_score_runs (expires_at);

alter table public.game_score_runs enable row level security;
revoke all on table public.game_score_runs from public, anon, authenticated;

drop function if exists public.get_mini_drive_high_score();
drop function if exists public.record_mini_drive_score(integer);

create or replace function public.record_mini_drive_score(p_run_id uuid, p_score integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  run_started_at timestamptz;
  run_expires_at timestamptz;
  run_submitted_at timestamptz;
  elapsed_seconds numeric;
  best_score integer;
begin
  if p_run_id is null or p_score is null or p_score < 1 or p_score > 1000000 then
    raise exception 'Invalid score submission';
  end if;

  select runs.started_at, runs.expires_at, runs.submitted_at
    into run_started_at, run_expires_at, run_submitted_at
    from public.game_score_runs as runs
    where runs.id = p_run_id
    for update;

  if not found or run_submitted_at is not null or run_expires_at <= pg_catalog.clock_timestamp() then
    raise exception 'Score run is missing, expired, or already used';
  end if;

  elapsed_seconds := extract(epoch from pg_catalog.clock_timestamp() - run_started_at);
  if p_score > pg_catalog.floor(elapsed_seconds / 1.5)::integer then
    raise exception 'Score exceeds the run duration';
  end if;

  update public.game_score_runs as runs
    set submitted_at = pg_catalog.clock_timestamp()
    where runs.id = p_run_id;

  insert into public.game_high_scores (game_key, high_score, updated_at)
    values ('mini_drive', p_score, pg_catalog.clock_timestamp())
    on conflict (game_key) do update
      set high_score = greatest(public.game_high_scores.high_score, excluded.high_score),
          updated_at = pg_catalog.clock_timestamp()
    returning high_score into best_score;

  return best_score;
end;
$$;

revoke all on function public.record_mini_drive_score(uuid, integer) from public, anon, authenticated;
grant execute on function public.record_mini_drive_score(uuid, integer) to service_role;
