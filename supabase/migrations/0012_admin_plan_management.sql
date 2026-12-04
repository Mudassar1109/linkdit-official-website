-- 0012_admin_plan_management.sql
-- Owner-only plan catalogue, pricing, entitlements and manual subscription controls.

insert into public.admin_role_permissions (role, permission)
values ('owner', 'plans.manage')
on conflict (role, permission) do nothing;

-- Admins may inspect the complete catalogue, including hidden plans/prices.
drop policy if exists plans_admin_read_all on public.plans;
create policy plans_admin_read_all on public.plans
  for select to authenticated using (public.has_permission('plans.manage'));

drop policy if exists prices_admin_read_all on public.prices;
create policy prices_admin_read_all on public.prices
  for select to authenticated using (public.has_permission('plans.manage'));

drop policy if exists entitlements_admin_read_all on public.entitlements;
create policy entitlements_admin_read_all on public.entitlements
  for select to authenticated using (public.has_permission('plans.manage'));

drop policy if exists plan_entitlements_admin_read_all on public.plan_entitlements;
create policy plan_entitlements_admin_read_all on public.plan_entitlements
  for select to authenticated using (public.has_permission('plans.manage'));

create or replace function public.admin_update_plan(
  p_plan_key text,
  p_name text,
  p_description text,
  p_is_public boolean,
  p_sort_order integer,
  p_reason text
) returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  if not public.has_permission('plans.manage') then
    raise exception 'Only an authorised plan manager can change plans.' using errcode = '42501';
  end if;
  if p_plan_key not in ('free','pro') then raise exception 'Unknown plan.'; end if;
  if nullif(btrim(p_name), '') is null or length(p_name) > 60 then
    raise exception 'Plan name must be between 1 and 60 characters.';
  end if;
  if length(coalesce(p_description,'')) > 500 then raise exception 'Description is too long.'; end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  update public.plans
    set name = btrim(p_name), description = coalesce(btrim(p_description),''),
        is_public = coalesce(p_is_public,false), sort_order = coalesce(p_sort_order,0)
    where key = p_plan_key;
  if not found then raise exception 'Plan not found.'; end if;

  perform public.write_audit('plan.update', 'plan', null, p_plan_key, null, null, 'updated', p_reason, null);
end $$;

create or replace function public.admin_update_plan_price(
  p_plan_key text,
  p_interval text,
  p_amount_cents integer,
  p_is_active boolean,
  p_reason text
) returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  if not public.has_permission('plans.manage') then
    raise exception 'Only an authorised plan manager can change prices.' using errcode = '42501';
  end if;
  if p_plan_key <> 'pro' or p_interval not in ('month','year') then
    raise exception 'Invalid paid plan or billing interval.';
  end if;
  if p_amount_cents < 1 or p_amount_cents > 100000000 then
    raise exception 'Price is outside the allowed range.';
  end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  update public.prices
    set amount_cents = p_amount_cents, is_active = coalesce(p_is_active,false), updated_at = now()
    where plan_key = p_plan_key and billing_interval = p_interval and provider = 'sandbox';
  if not found then
    insert into public.prices (plan_key, billing_interval, amount_cents, currency, provider, provider_price_id, is_active)
    values (p_plan_key, p_interval, p_amount_cents, 'usd', 'sandbox',
      'manual_pro_' || p_interval, coalesce(p_is_active,false));
  end if;

  perform public.write_audit('plan.price.update', 'plan', null, p_plan_key || '.' || p_interval,
    null, null, 'updated', p_reason, jsonb_build_object('amount_cents',p_amount_cents,'is_active',p_is_active));
end $$;

create or replace function public.admin_set_plan_entitlements(
  p_plan_key text,
  p_entitlement_keys text[],
  p_reason text
) returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_key text;
begin
  if not public.has_permission('plans.manage') then
    raise exception 'Only an authorised plan manager can change entitlements.' using errcode = '42501';
  end if;
  if p_plan_key not in ('free','pro') then raise exception 'Unknown plan.'; end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  foreach v_key in array coalesce(p_entitlement_keys, array[]::text[]) loop
    if not exists (select 1 from public.entitlements where key = v_key) then
      raise exception 'Unknown entitlement: %', v_key;
    end if;
  end loop;

  delete from public.plan_entitlements where plan_key = p_plan_key;
  insert into public.plan_entitlements (plan_key, entitlement_key)
  select p_plan_key, distinct_keys.key
  from (select distinct unnest(coalesce(p_entitlement_keys, array[]::text[])) as key) distinct_keys;

  perform public.write_audit('plan.entitlements.update', 'plan', null, p_plan_key,
    null, null, 'updated', p_reason, jsonb_build_object('entitlements',coalesce(p_entitlement_keys,array[]::text[])));
end $$;

create or replace function public.admin_list_plan_subscriptions()
returns table (
  subscription_id uuid,
  user_id uuid,
  email text,
  display_name text,
  plan_key text,
  status text,
  provider text,
  billing_interval text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  last_verified_at timestamptz,
  created_at timestamptz
)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not public.has_permission('plans.manage') then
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
end $$;

create or replace function public.admin_grant_pro(
  p_user_id uuid,
  p_interval text,
  p_reason text
) returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_subscription_id uuid := gen_random_uuid();
  v_price_id uuid;
  v_end timestamptz;
  v_old record;
begin
  if not public.has_permission('plans.manage') then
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
    insert into public.subscription_events (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
      values (v_old.id,p_user_id,'subscription.replaced',v_old.status,'cancelled','admin',
        jsonb_build_object('reason',p_reason));
  end loop;

  v_end := case when p_interval = 'year' then now() + interval '1 year' else now() + interval '1 month' end;

  insert into public.subscriptions (
    id,user_id,plan_key,price_id,status,provider,provider_subscription_id,
    current_period_start,current_period_end,last_verified_at,metadata
  ) values (
    v_subscription_id,p_user_id,'pro',v_price_id,'active','manual_admin',
    'admin_' || v_subscription_id::text,now(),v_end,now(),
    jsonb_build_object('reason',p_reason,'granted_by',auth.uid())
  );

  insert into public.subscription_events (subscription_id,user_id,event_type,to_status,source,metadata)
    values (v_subscription_id,p_user_id,'subscription.admin_granted','active','admin',
      jsonb_build_object('interval',p_interval,'reason',p_reason,'admin_id',auth.uid()));

  insert into public.entitlement_grants (user_id,entitlement_key,subscription_id,source,expires_at)
    select p_user_id,pe.entitlement_key,v_subscription_id,'admin',v_end
    from public.plan_entitlements pe where pe.plan_key = 'pro'
    on conflict (user_id,entitlement_key,subscription_id) where revoked_at is null
    do update set expires_at = excluded.expires_at;

  perform public.write_audit('plan.subscription.grant','subscription',v_subscription_id,p_user_id::text,
    null,null,'granted',p_reason,jsonb_build_object('interval',p_interval,'expires_at',v_end));
  return v_subscription_id;
end $$;

create or replace function public.admin_extend_pro(
  p_subscription_id uuid,
  p_interval text,
  p_reason text
) returns timestamptz
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_sub public.subscriptions;
  v_end timestamptz;
begin
  if not public.has_permission('plans.manage') then
    raise exception 'Only an authorised plan manager can extend Pro.' using errcode = '42501';
  end if;
  if p_interval not in ('month','year') then raise exception 'Invalid extension interval.'; end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found or v_sub.plan_key <> 'pro' then raise exception 'Pro subscription not found.'; end if;
  if v_sub.status not in ('active','trialing') then raise exception 'Only active Pro subscriptions can be extended.'; end if;

  v_end := greatest(coalesce(v_sub.current_period_end,now()),now()) +
    case when p_interval = 'year' then interval '1 year' else interval '1 month' end;

  update public.subscriptions set current_period_end = v_end, status = 'active',
    ended_at = null, cancelled_at = null, cancel_at_period_end = false,
    last_verified_at = now(), updated_at = now()
    where id = p_subscription_id;

  update public.entitlement_grants set expires_at = v_end
    where subscription_id = p_subscription_id and revoked_at is null;

  insert into public.subscription_events (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
    values (p_subscription_id,v_sub.user_id,'subscription.admin_extended',v_sub.status,'active','admin',
      jsonb_build_object('interval',p_interval,'reason',p_reason,'new_period_end',v_end));

  perform public.write_audit('plan.subscription.extend','subscription',p_subscription_id,
    v_sub.user_id::text,null,null,'extended',p_reason,jsonb_build_object('new_period_end',v_end));
  return v_end;
end $$;

create or replace function public.admin_revoke_pro(
  p_subscription_id uuid,
  p_reason text
) returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_sub public.subscriptions;
begin
  if not public.has_permission('plans.manage') then
    raise exception 'Only an authorised plan manager can revoke Pro.' using errcode = '42501';
  end if;
  if nullif(btrim(p_reason), '') is null then raise exception 'An audit reason is required.'; end if;

  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found or v_sub.plan_key <> 'pro' then raise exception 'Pro subscription not found.'; end if;
  if v_sub.status not in ('active','trialing','past_due') then raise exception 'Subscription is not currently active.'; end if;

  update public.subscriptions set status = 'cancelled', cancel_at_period_end = false,
    cancelled_at = now(), ended_at = now(), last_verified_at = now(), updated_at = now()
    where id = p_subscription_id;
  update public.entitlement_grants set revoked_at = coalesce(revoked_at,now())
    where subscription_id = p_subscription_id and revoked_at is null;

  insert into public.subscription_events (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
    values (p_subscription_id,v_sub.user_id,'subscription.admin_revoked',v_sub.status,'cancelled','admin',
      jsonb_build_object('reason',p_reason));

  perform public.write_audit('plan.subscription.revoke','subscription',p_subscription_id,
    v_sub.user_id::text,null,null,'revoked',p_reason,null);
end $$;

-- These RPCs are exposed only to signed-in callers; the function bodies enforce owner permission.
revoke all on function public.admin_update_plan(text,text,text,boolean,integer,text) from public, anon;
revoke all on function public.admin_update_plan_price(text,text,integer,boolean,text) from public, anon;
revoke all on function public.admin_set_plan_entitlements(text,text[],text) from public, anon;
revoke all on function public.admin_list_plan_subscriptions() from public, anon;
revoke all on function public.admin_grant_pro(uuid,text,text) from public, anon;
revoke all on function public.admin_extend_pro(uuid,text,text) from public, anon;
revoke all on function public.admin_revoke_pro(uuid,text) from public, anon;
grant execute on function public.admin_update_plan(text,text,text,boolean,integer,text) to authenticated;
grant execute on function public.admin_update_plan_price(text,text,integer,boolean,text) to authenticated;
grant execute on function public.admin_set_plan_entitlements(text,text[],text) to authenticated;
grant execute on function public.admin_list_plan_subscriptions() to authenticated;
grant execute on function public.admin_grant_pro(uuid,text,text) to authenticated;
grant execute on function public.admin_extend_pro(uuid,text,text) to authenticated;
grant execute on function public.admin_revoke_pro(uuid,text) to authenticated;

-- Internal audit helper must not be directly callable by public clients.
revoke all on function public.write_audit(text,text,uuid,text,uuid,text,text,text,jsonb) from public, anon, authenticated;

-- Tighten functions added by 0011: no anonymous calls to account or entitlement APIs.
revoke all on function public.account_update_profile(text) from public, anon;
grant execute on function public.account_update_profile(text) to authenticated, service_role;
revoke all on function public.current_plan_key() from public, anon;
revoke all on function public.effective_entitlements() from public, anon;
revoke all on function public.has_entitlement(text) from public, anon;
revoke all on function public.require_entitlement(text) from public, anon;
revoke all on function public.entitlement_snapshot() from public, anon;
grant execute on function public.current_plan_key() to authenticated, service_role;
grant execute on function public.effective_entitlements() to authenticated, service_role;
grant execute on function public.has_entitlement(text) to authenticated, service_role;
grant execute on function public.require_entitlement(text) to authenticated, service_role;
grant execute on function public.entitlement_snapshot() to authenticated, service_role;

create or replace function public.admin_search_accounts(p_query text)
returns table (user_id uuid, email text, display_name text, created_at timestamptz)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not public.has_permission('plans.manage') then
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
end $$;

revoke all on function public.admin_search_accounts(text) from public, anon;
grant execute on function public.admin_search_accounts(text) to authenticated;
