-- Pulse — banco de dados no Supabase
-- Cole tudo no SQL Editor do seu projeto e clique em Run. Pode rodar de novo sem problema.

-- 1) Documentos do app (dados de cada pessoa, placar e desafios)
create table if not exists public.docs (
  path text primary key,
  parent text not null,
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists docs_parent_idx on public.docs(parent);
alter table public.docs enable row level security;

drop policy if exists docs_select on public.docs;
create policy docs_select on public.docs for select to authenticated using (
  path like 'data/users/' || auth.uid()::text || '/%'
  or path like 'board/%'
  or path like 'challenges/%'
);
drop policy if exists docs_insert on public.docs;
create policy docs_insert on public.docs for insert to authenticated with check (
  owner = auth.uid() and (
    path like 'data/users/' || auth.uid()::text || '/%'
    or path = 'board/' || auth.uid()::text
    or path like 'challenges/%'
  )
);
drop policy if exists docs_update on public.docs;
create policy docs_update on public.docs for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists docs_delete on public.docs;
create policy docs_delete on public.docs for delete to authenticated using (owner = auth.uid());

-- limite de tamanho por documento (protege o plano gratuito)
create or replace function public.docs_guard() returns trigger language plpgsql as $$
begin
  if octet_length(new.data::text) > 400000 then raise exception 'documento grande demais'; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists docs_guard on public.docs;
create trigger docs_guard before insert or update on public.docs for each row execute function public.docs_guard();

-- 2) Nomes das pessoas (para o placar dos desafios)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default ''
);
alter table public.profiles enable row level security;
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using (true);
drop policy if exists profiles_upsert on public.profiles;
create policy profiles_upsert on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid());

-- 3) Tabelas só do servidor (sem acesso pelo app: RLS ligado e nenhuma regra)
create table if not exists public.strava_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  athlete_id bigint, athlete_name text,
  access_token text not null, refresh_token text not null, expires_at bigint not null
);
alter table public.strava_tokens enable row level security;

create table if not exists public.strava_oauth (
  nonce text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.strava_oauth enable row level security;

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sub jsonb not null, hour int not null default 8, tz int not null default -180,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date, n int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;

create table if not exists public.step_keys (
  key text primary key,
  user_id uuid not null unique references auth.users(id) on delete cascade
);
alter table public.step_keys enable row level security;

create table if not exists public.app_config (key text primary key, value jsonb not null);
alter table public.app_config enable row level security;
