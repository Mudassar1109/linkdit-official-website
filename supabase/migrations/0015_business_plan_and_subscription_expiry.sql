-- 0015_business_plan_and_subscription_expiry.sql
-- Adds a manually provisioned Business tier and reliable server-side expiry.
-- This migration is intentionally reviewed in source control before production apply.

begin;

-- Business is an administrator-managed tier for the initial release. No
-- self-service checkout price is created until pricing/payment provider setup
-- is explicitly approved.
alter table public.plans drop constraint if exists plans_key_check;
alter table public.plans
  add constraint plans_key_check check (key in ('free', 'pro', 'business'));

insert into public.plans (key, name, description, is_public, sort_order)
values (
  'business',
  'Business',
  'Administrator-managed Business tier. Includes current Pro entitlements; organization-specific features can be added in a later release.',
  false,
  30
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description,
    is_public = excluded.is_public,
    sort_order = excluded.sort_order;

-- Until Business-only capabilities are defined and shipped, Business receives
-- the complete Pro feature set. Do not advertise unimplemented team features.
insert into public.plan_entitlements (plan_key, entitlement_key)
select 'business', pe.entitlement_key
from public.plan_entitlements pe
where pe.plan_key = 'pro'
on conflict do nothing;

-- The current live database contains these administrator billing RPCs, but
-- they were missing from the checked-in 0001-0014 migration chain. Define them
-- here so a fresh database and the existing production database converge.
insert into public.admin_role_permissions (role, permission) values
  ('owner','subscriptions.manage'),
  ('administrator','subscriptions.manage')
on conflict do nothing;

create or replace function public.admin_list_plan_subscriptions()
returns table(
  subscription_id uuid, user_id uuid, email text, display_name text,
  plan_key text, status text, provider text, billing_interval text,
  current_period_start timestamptz, current_period_end timestamptz,
  last_verified_at timestamptz, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
begin
  if not (public.has_permission('plans.manage') or public.has_permission('subscriptions.manage')) then
    raise exception 'Only an authorised plan manager can view subscriptions.' using errcode = '42501';
  end if;
  return query
    select s.id, s.user_id, coalesce(p.email,u.email,''), p.display_name,
      s.plan_key, s.status, s.provider, pr.billing_interval,
      s.current_period_start, s.current_period_end, s.last_verified_at, s.created_at
    from public.subscriptions s
    left join public.profiles p on p.user_id = s.user_id
    left join auth.users u on u.id = s.user_id
    left join public.prices pr on pr.id = s.price_id
    order by s.created_at desc
    limit 500;
end
$function$;

create or replace function public.admin_search_accounts(p_query text)
returns table(user_id uuid, email text, display_name text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
begin
  if not (public.has_permission('plans.manage') or public.has_permission('subscriptions.manage')) then
    raise exception 'Only an authorised plan manager can search accounts.' using errcode = '42501';
  end if;
  if length(btrim(coalesce(p_query,''))) < 3 then
    raise exception 'Enter at least three characters to search.';
  end if;
  return query
    select u.id, coalesce(p.email,u.email,''), p.display_name, u.created_at
    from auth.users u
    left join public.profiles p on p.user_id = u.id
    where coalesce(p.email,u.email,'') ilike '%' || btrim(p_query) || '%'
    order by u.created_at desc
    limit 20;
end
$function$;

create or replace function public.admin_grant_pro(p_user_id uuid, p_interval text, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_subscription_id uuid := gen_random_uuid();
  v_price_id uuid;
  v_end timestamptz;
  v_old record;
begin
  if not (public.has_permission('plans.manage') or public.has_permission('subscriptions.manage')) then
    raise exception 'Only an authorised plan manager can grant Pro.' using errcode = '42501';
  end if;
  if p_interval not in ('month','year') then raise exception 'Invalid billing interval.'; end if;
  if not exists (select 1 from auth.users where id = p_user_id) then raise exception 'User not found.'; end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  select id into v_price_id from public.prices
  where plan_key = 'pro' and billing_interval = p_interval and provider = 'sandbox'
  order by is_active desc, updated_at desc limit 1;
  if v_price_id is null then raise exception 'The selected Pro price is not configured.'; end if;

  for v_old in
    select id, status from public.subscriptions
    where user_id = p_user_id and status in ('active','trialing','past_due')
    for update
  loop
    update public.subscriptions set status = 'cancelled', cancel_at_period_end = false,
      cancelled_at = now(), ended_at = now(), last_verified_at = now(), updated_at = now()
    where id = v_old.id;
    update public.entitlement_grants set revoked_at = coalesce(revoked_at,now())
    where subscription_id = v_old.id and revoked_at is null;
    insert into public.subscription_events
      (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
    values (v_old.id,p_user_id,'subscription.replaced',v_old.status,'cancelled','admin',
      jsonb_build_object('reason',p_reason));
  end loop;

  v_end := case when p_interval = 'year' then now() + interval '1 year'
                else now() + interval '1 month' end;

  insert into public.subscriptions (
    id,user_id,plan_key,price_id,status,provider,provider_subscription_id,
    current_period_start,current_period_end,last_verified_at,metadata
  ) values (
    v_subscription_id,p_user_id,'pro',v_price_id,'active','manual_admin',
    'admin_' || v_subscription_id::text,now(),v_end,now(),
    jsonb_build_object('reason',p_reason,'granted_by',auth.uid())
  );

  insert into public.subscription_events
    (subscription_id,user_id,event_type,to_status,source,metadata)
  values (v_subscription_id,p_user_id,'subscription.admin_granted','active','admin',
    jsonb_build_object('interval',p_interval,'reason',p_reason,'admin_id',auth.uid()));

  insert into public.entitlement_grants
    (user_id,entitlement_key,subscription_id,source,expires_at)
  select p_user_id,pe.entitlement_key,v_subscription_id,'admin',v_end
  from public.plan_entitlements pe where pe.plan_key = 'pro'
  on conflict (user_id,entitlement_key,subscription_id) where revoked_at is null
  do update set expires_at = excluded.expires_at;

  perform public.write_audit('plan.subscription.grant','subscription',v_subscription_id,
    p_user_id::text,null,null,'granted',p_reason,
    jsonb_build_object('interval',p_interval,'expires_at',v_end));
  return v_subscription_id;
end
$function$;

create or replace function public.admin_revoke_pro(p_subscription_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_sub public.subscriptions;
begin
  if not (public.has_permission('plans.manage') or public.has_permission('subscriptions.manage')) then
    raise exception 'Only an authorised plan manager can revoke Pro.' using errcode = '42501';
  end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found or v_sub.plan_key <> 'pro' then raise exception 'Pro subscription not found.'; end if;
  if v_sub.status not in ('active','trialing','past_due') then
    raise exception 'Subscription is not currently active.';
  end if;

  update public.subscriptions set status = 'cancelled', cancel_at_period_end = false,
    cancelled_at = now(), ended_at = now(), last_verified_at = now(), updated_at = now()
  where id = p_subscription_id;
  update public.entitlement_grants set revoked_at = coalesce(revoked_at,now())
  where subscription_id = p_subscription_id and revoked_at is null;

  insert into public.subscription_events
    (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
  values (p_subscription_id,v_sub.user_id,'subscription.admin_revoked',v_sub.status,'cancelled','admin',
    jsonb_build_object('reason',p_reason));

  perform public.write_audit('plan.subscription.revoke','subscription',p_subscription_id,
    v_sub.user_id::text,null,null,'revoked',p_reason,null);
end
$function$;

-- Keep the existing plan editor compatible with the new tier.
create or replace function public.admin_update_plan(
  p_plan_key text,
  p_name text,
  p_description text,
  p_is_public boolean,
  p_sort_order integer,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
begin
  if not public.has_permission('plans.manage') then
    raise exception 'Only an authorised plan manager can change plans.' using errcode = '42501';
  end if;
  if p_plan_key not in ('free','pro','business') then
    raise exception 'Unknown plan.';
  end if;
  if nullif(btrim(p_name), '') is null or length(p_name) > 60 then
    raise exception 'Plan name must be between 1 and 60 characters.';
  end if;
  if length(coalesce(p_description,'')) > 500 then
    raise exception 'Description is too long.';
  end if;
  if nullif(btrim(p_reason), '') is null then
    raise exception 'An audit reason is required.';
  end if;

  update public.plans
  set name = btrim(p_name),
      description = coalesce(btrim(p_description),''),
      is_public = coalesce(p_is_public,false),
      sort_order = coalesce(p_sort_order,0)
  where key = p_plan_key;

  if not found then raise exception 'Plan not found.'; end if;

  perform public.write_audit(
    'plan.update', 'plan', null, p_plan_key, null, null, 'updated', p_reason, null
  );
end
$function$;

-- Manual Business activation. This deliberately creates no payment transaction
-- and no provider price: the admin must supply a reason for every grant.
create or replace function public.admin_grant_business(
  p_user_id uuid,
  p_interval text,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_subscription_id uuid := gen_random_uuid();
  v_end timestamptz;
  v_old record;
begin
  if not (public.has_permission('plans.manage') or public.has_permission('subscriptions.manage')) then
    raise exception 'Only an authorised plan manager can grant Business.' using errcode = '42501';
  end if;
  if p_interval not in ('month','year') then raise exception 'Invalid billing interval.'; end if;
  if not exists (select 1 from auth.users where id = p_user_id) then raise exception 'User not found.'; end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  for v_old in
    select id, status from public.subscriptions
    where user_id = p_user_id and status in ('active','trialing','past_due')
    for update
  loop
    update public.subscriptions
    set status = 'cancelled', cancel_at_period_end = false,
        cancelled_at = now(), ended_at = now(), last_verified_at = now(), updated_at = now()
    where id = v_old.id;

    update public.entitlement_grants
    set revoked_at = coalesce(revoked_at, now())
    where subscription_id = v_old.id and revoked_at is null;

    insert into public.subscription_events
      (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
    values
      (v_old.id,p_user_id,'subscription.replaced',v_old.status,'cancelled','admin',
       jsonb_build_object('reason',p_reason,'replacement_plan','business'));
  end loop;

  v_end := case when p_interval = 'year'
    then now() + interval '1 year'
    else now() + interval '1 month'
  end;

  insert into public.subscriptions (
    id,user_id,plan_key,price_id,status,provider,provider_subscription_id,
    current_period_start,current_period_end,last_verified_at,metadata
  ) values (
    v_subscription_id,p_user_id,'business',null,'active','manual_admin',
    'admin_' || v_subscription_id::text,now(),v_end,now(),
    jsonb_build_object('reason',p_reason,'granted_by',auth.uid())
  );

  insert into public.subscription_events
    (subscription_id,user_id,event_type,to_status,source,metadata)
  values
    (v_subscription_id,p_user_id,'subscription.admin_granted','active','admin',
     jsonb_build_object('plan','business','interval',p_interval,'reason',p_reason,'admin_id',auth.uid()));

  insert into public.entitlement_grants
    (user_id,entitlement_key,subscription_id,source,expires_at)
  select p_user_id,pe.entitlement_key,v_subscription_id,'admin',v_end
  from public.plan_entitlements pe
  where pe.plan_key = 'business'
  on conflict (user_id,entitlement_key,subscription_id) where revoked_at is null
  do update set expires_at = excluded.expires_at;

  perform public.write_audit(
    'plan.subscription.grant','subscription',v_subscription_id,p_user_id::text,
    null,null,'granted',p_reason,
    jsonb_build_object('plan','business','interval',p_interval,'expires_at',v_end)
  );
  return v_subscription_id;
end
$function$;

create or replace function public.admin_revoke_business(
  p_subscription_id uuid,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_sub public.subscriptions;
begin
  if not (public.has_permission('plans.manage') or public.has_permission('subscriptions.manage')) then
    raise exception 'Only an authorised plan manager can revoke Business.' using errcode = '42501';
  end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  select * into v_sub
  from public.subscriptions
  where id = p_subscription_id
  for update;

  if not found or v_sub.plan_key <> 'business' then
    raise exception 'Business subscription not found.';
  end if;
  if v_sub.status not in ('active','trialing','past_due') then
    raise exception 'Subscription is not currently active.';
  end if;

  update public.subscriptions
  set status = 'cancelled', cancel_at_period_end = false,
      cancelled_at = now(), ended_at = now(), last_verified_at = now(), updated_at = now()
  where id = p_subscription_id;

  update public.entitlement_grants
  set revoked_at = coalesce(revoked_at,now())
  where subscription_id = p_subscription_id and revoked_at is null;

  insert into public.subscription_events
    (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
  values
    (p_subscription_id,v_sub.user_id,'subscription.admin_revoked',v_sub.status,'cancelled','admin',
     jsonb_build_object('reason',p_reason));

  perform public.write_audit(
    'plan.subscription.revoke','subscription',p_subscription_id,
    v_sub.user_id::text,null,null,'revoked',p_reason,
    jsonb_build_object('plan','business')
  );
end
$function$;

-- Correct expiry for trials: trial_end takes precedence over period_end.
create or replace function public.billing_expire_stale_subscriptions()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_row record;
  v_expiry timestamptz;
  v_count int := 0;
begin
  for v_row in
    select *
    from public.subscriptions
    where
      (status = 'trialing' and coalesce(trial_end, current_period_end) is not null
       and coalesce(trial_end, current_period_end) <= now())
      or
      (status in ('active','past_due') and current_period_end is not null
       and current_period_end <= now())
    for update
  loop
    v_expiry := case
      when v_row.status = 'trialing' then coalesce(v_row.trial_end, v_row.current_period_end)
      else v_row.current_period_end
    end;

    update public.subscriptions
    set status = 'expired',
        ended_at = coalesce(ended_at, v_expiry, now()),
        updated_at = now()
    where id = v_row.id;

    update public.entitlement_grants
    set revoked_at = coalesce(revoked_at, now())
    where subscription_id = v_row.id and revoked_at is null;

    insert into public.subscription_events
      (subscription_id,user_id,event_type,from_status,to_status,source)
    values
      (v_row.id,v_row.user_id,'subscription.expired',v_row.status,'expired','maintenance');

    v_count := v_count + 1;
  end loop;
  return v_count;
end
$function$;

-- Expiry is maintenance-only; do not expose this SECURITY DEFINER routine to
-- browser roles. The scheduler runs it under the database owner.
revoke all on function public.billing_expire_stale_subscriptions() from public, anon, authenticated;
grant execute on function public.billing_expire_stale_subscriptions() to service_role;

revoke all on function public.admin_grant_business(uuid,text,text) from public, anon;
grant execute on function public.admin_grant_business(uuid,text,text) to authenticated;
revoke all on function public.admin_revoke_business(uuid,text) from public, anon;
grant execute on function public.admin_revoke_business(uuid,text) to authenticated;

-- Billing/admin RPCs expose account and subscription data. They are callable
-- only by signed-in administrators; each function also enforces its own
-- has_permission() check before returning or changing records.
revoke all on function public.admin_update_plan(text,text,text,boolean,integer,text) from public, anon;
grant execute on function public.admin_update_plan(text,text,text,boolean,integer,text) to authenticated;
revoke all on function public.admin_list_plan_subscriptions() from public, anon;
grant execute on function public.admin_list_plan_subscriptions() to authenticated;
revoke all on function public.admin_search_accounts(text) from public, anon;
grant execute on function public.admin_search_accounts(text) to authenticated;
revoke all on function public.admin_grant_pro(uuid,text,text) from public, anon;
grant execute on function public.admin_grant_pro(uuid,text,text) to authenticated;
revoke all on function public.admin_revoke_pro(uuid,text) from public, anon;
grant execute on function public.admin_revoke_pro(uuid,text) to authenticated;

-- pg_cron is available on the canonical Supabase project. The test shim
-- provides a cron schema so PGlite can verify the scheduled job definition.
do $schedule$
declare
  v_job_id bigint;
begin
  if to_regnamespace('cron') is null then
    create extension if not exists pg_cron with schema pg_catalog;
  end if;
  if to_regnamespace('cron') is null then
    raise exception 'pg_cron must be available to schedule subscription expiry';
  end if;

  select jobid into v_job_id
  from cron.job
  where jobname = 'typodocs-expire-stale-subscriptions'
  limit 1;

  if v_job_id is not null then
    perform cron.unschedule(v_job_id);
  end if;

  perform cron.schedule(
    'typodocs-expire-stale-subscriptions',
    '*/15 * * * *',
    'select public.billing_expire_stale_subscriptions();'
  );
end
$schedule$;

commit;
