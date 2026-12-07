-- ===========================================================================
-- _shim.sql — TEST-ONLY Supabase environment shim
-- ===========================================================================
-- Provides the minimum surface the migrations depend on when run against a
-- plain PostgreSQL (PGlite) for local verification:
--   * roles: anon, authenticated, service_role
--   * schema auth: users table + auth.uid()
--   * schema storage: buckets + objects tables
--
-- This file is NOT a migration. It is only loaded by scripts/test-backend.mjs
-- before the real migrations. NEVER apply it to a Supabase project.
-- ===========================================================================

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin noinherit bypassrls;
  end if;
end $$;

create schema if not exists auth;
create schema if not exists storage;

create table if not exists auth.users (
  id         uuid primary key default gen_random_uuid(),
  email      text unique,
  created_at timestamptz not null default now()
);

-- Mirrors Supabase's auth.uid(): returns the JWT "sub" claim as uuid.
create or replace function auth.uid()
returns uuid language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;

grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
grant select on auth.users to authenticated, service_role;

create table if not exists storage.buckets (
  id                 text primary key,
  name               text not null,
  public             boolean not null default false,
  file_size_limit    bigint,
  allowed_mime_types text[],
  created_at         timestamptz not null default now()
);

create table if not exists storage.objects (
  id         uuid primary key default gen_random_uuid(),
  bucket_id  text references storage.buckets (id),
  name       text,
  owner      uuid,
  created_at timestamptz not null default now()
);

grant usage on schema storage to anon, authenticated, service_role;
grant select on storage.buckets to anon, authenticated, service_role;
grant select on storage.objects to anon, authenticated, service_role;

-- Test-only pg_cron surface. The production migration installs the real
-- extension; PGlite records the requested job without running a scheduler.
create schema if not exists cron;
create table if not exists cron.job (
  jobid bigserial primary key,
  jobname text unique not null,
  schedule text not null,
  command text not null
);
create or replace function cron.schedule(p_jobname text, p_schedule text, p_command text)
returns bigint language plpgsql as $$
declare v_jobid bigint;
begin
  insert into cron.job(jobname,schedule,command)
  values (p_jobname,p_schedule,p_command)
  on conflict (jobname) do update
    set schedule=excluded.schedule, command=excluded.command
  returning jobid into v_jobid;
  return v_jobid;
end $$;
create or replace function cron.unschedule(p_jobid bigint)
returns boolean language plpgsql as $$
begin
  delete from cron.job where jobid=p_jobid;
  return found;
end $$;
