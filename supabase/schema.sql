-- Enable RLS
create extension if not exists "uuid-ossp";

-- Game state table: one row per authenticated user
create table if not exists public.game_state (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null unique,

  -- Core progression
  xp integer not null default 0,
  gold integer not null default 0,
  level integer not null default 1,
  last_day_key text not null default '',

  -- Quests
  daily_quests jsonb not null default '[]'::jsonb,
  penalty_active boolean not null default false,
  penalty_quest jsonb,
  failure_days integer not null default 0,
  decay_active boolean not null default false,
  rusted boolean not null default false,
  great_quest jsonb,

  -- Profile
  profile jsonb,

  -- Path
  path_unlocked boolean not null default false,
  selected_path jsonb,

  -- Inventory
  inventory jsonb not null default '{"ownedIds":[],"equipped":{}}'::jsonb,

  -- Metadata
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS: users can only access their own row
alter table public.game_state enable row level security;

create policy "Users can view their own game state"
  on public.game_state for select
  using (auth.uid() = user_id);

create policy "Users can insert their own game state"
  on public.game_state for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own game state"
  on public.game_state for update
  using (auth.uid() = user_id);

create policy "Users can delete their own game state"
  on public.game_state for delete
  using (auth.uid() = user_id);

-- Auto-update updated_at on row changes
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger game_state_updated_at
  before update on public.game_state
  for each row execute procedure public.handle_updated_at();
