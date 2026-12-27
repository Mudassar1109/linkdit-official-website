-- Anonymous, first-party website analytics with admin-only read access.
-- No email, account ID, IP address, raw user-agent, query string or document content is stored.

create table if not exists public.website_analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  event_type text not null check (event_type in ('page_view','cta_click','download_installer')),
  page_path text not null check (page_path ~ '^/[A-Za-z0-9/_-]{0,180}$'),
  device_type text not null check (device_type in ('mobile','tablet','desktop','other')),
  browser text not null check (char_length(browser) between 1 and 40),
  operating_system text not null check (char_length(operating_system) between 1 and 40),
  referrer_host text not null default '' check (char_length(referrer_host) <= 120),
  event_label text not null default '' check (char_length(event_label) <= 80),
  created_at timestamptz not null default now()
);

create index if not exists website_analytics_events_created_idx
  on public.website_analytics_events (created_at desc);
create index if not exists website_analytics_events_session_created_idx
  on public.website_analytics_events (session_id, created_at desc);
create index if not exists website_analytics_events_device_created_idx
  on public.website_analytics_events (device_type, created_at desc);

alter table public.website_analytics_events enable row level security;
revoke all on public.website_analytics_events from anon, authenticated;
grant insert on public.website_analytics_events to anon, authenticated;
grant select on public.website_analytics_events to authenticated;

drop policy if exists "Public may send anonymous analytics events" on public.website_analytics_events;
create policy "Public may send anonymous analytics events"
on public.website_analytics_events for insert to anon, authenticated
with check (
  event_type in ('page_view','cta_click','download_installer')
  and page_path ~ '^/[A-Za-z0-9/_-]{0,180}$'
  and char_length(browser) between 1 and 40
  and char_length(operating_system) between 1 and 40
  and char_length(referrer_host) <= 120
  and char_length(event_label) <= 80
);

drop policy if exists "Active admins may read analytics" on public.website_analytics_events;
create policy "Active admins may read analytics"
on public.website_analytics_events for select to authenticated
using ((select public.is_current_admin()));

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname='supabase_realtime' and schemaname='public' and tablename='website_analytics_events'
  ) then
    alter publication supabase_realtime add table public.website_analytics_events;
  end if;
end $$;

create or replace function public.admin_website_analytics(p_since timestamptz default now() - interval '24 hours')
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp
as $$
declare v_result jsonb;
begin
 if not public.is_current_admin() then raise exception 'Administrator access required.' using errcode='42501'; end if;
 with filtered as (
  select * from public.website_analytics_events where created_at>=coalesce(p_since,now()-interval '24 hours') and created_at<=now()
 ),
 metrics as (
  select count(*)::bigint total_events,count(*) filter(where event_type='page_view')::bigint page_views,
   count(*) filter(where event_type='cta_click')::bigint cta_clicks,count(*) filter(where event_type='download_installer')::bigint downloads,
   count(distinct session_id)::bigint unique_sessions,
   count(distinct session_id) filter(where created_at>=now()-interval '5 minutes')::bigint active_sessions from filtered
 ),
 devices as (select coalesce(jsonb_object_agg(device_type,n),'{}'::jsonb) value from (select device_type,count(distinct session_id)::bigint n from filtered group by device_type) x),
 browsers as (select coalesce(jsonb_object_agg(browser,n),'{}'::jsonb) value from (select browser,count(distinct session_id)::bigint n from filtered group by browser) x),
 systems as (select coalesce(jsonb_object_agg(operating_system,n),'{}'::jsonb) value from (select operating_system,count(distinct session_id)::bigint n from filtered group by operating_system) x),
 pages as (select coalesce(jsonb_agg(jsonb_build_object('page_path',page_path,'views',n) order by n desc),'[]'::jsonb) value from (select page_path,count(*)::bigint n from filtered where event_type='page_view' group by page_path order by n desc limit 10) x),
 sources as (select coalesce(jsonb_agg(jsonb_build_object('source',source,'sessions',n) order by n desc),'[]'::jsonb) value from (select coalesce(nullif(referrer_host,''),'Direct') source,count(distinct session_id)::bigint n from filtered group by coalesce(nullif(referrer_host,''),'Direct') order by n desc limit 10) x),
 timeline as (select coalesce(jsonb_agg(jsonb_build_object('hour',hour_bucket,'views',views) order by hour_bucket),'[]'::jsonb) value from (select date_trunc('hour',created_at) hour_bucket,count(*)::bigint views from filtered where event_type='page_view' group by 1 order by 1) x),
 recent as (select coalesce(jsonb_agg(jsonb_build_object('id',id,'event_type',event_type,'page_path',page_path,'device_type',device_type,'browser',browser,'operating_system',operating_system,'event_label',event_label,'created_at',created_at) order by created_at desc),'[]'::jsonb) value from (select * from filtered order by created_at desc limit 30) x)
 select jsonb_build_object('total_events',m.total_events,'page_views',m.page_views,'cta_clicks',m.cta_clicks,'downloads',m.downloads,
  'unique_sessions',m.unique_sessions,'active_sessions',m.active_sessions,'devices',d.value,'browsers',b.value,'operating_systems',s.value,
  'top_pages',p.value,'sources',src.value,'timeline',t.value,'recent_events',r.value,'generated_at',now())
 into v_result from metrics m cross join devices d cross join browsers b cross join systems s cross join pages p cross join sources src cross join timeline t cross join recent r;
 return v_result;
end;
$$;

revoke all on function public.admin_website_analytics(timestamptz) from public,anon;
grant execute on function public.admin_website_analytics(timestamptz) to authenticated;
