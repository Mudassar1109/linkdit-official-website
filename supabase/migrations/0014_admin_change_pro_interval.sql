-- 0014_admin_change_pro_interval.sql
-- Allow subscription managers to correct an active Pro subscription's billing duration.
create or replace function public.admin_change_pro_interval(
  p_subscription_id uuid,
  p_interval text,
  p_reason text
) returns timestamptz
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_sub public.subscriptions;
  v_price_id uuid;
  v_start timestamptz := now();
  v_end timestamptz;
begin
  if not (public.has_permission('plans.manage') or public.has_permission('subscriptions.manage')) then
    raise exception 'Only an authorised subscription manager can change Pro duration.' using errcode = '42501';
  end if;
  if p_interval not in ('month','year') then
    raise exception 'Invalid billing interval.';
  end if;
  if nullif(btrim(p_reason), '') is null then
    raise exception 'An audit reason is required.';
  end if;

  select * into v_sub
  from public.subscriptions
  where id = p_subscription_id
  for update;

  if not found or v_sub.plan_key <> 'pro' then
    raise exception 'Pro subscription not found.';
  end if;
  if v_sub.status not in ('active','trialing') or v_sub.current_period_end <= now() then
    raise exception 'Only a currently active Pro subscription can have its duration changed.';
  end if;

  select id into v_price_id
  from public.prices
  where plan_key = 'pro' and billing_interval = p_interval and provider = 'sandbox'
  order by is_active desc, updated_at desc
  limit 1;

  if v_price_id is null then
    raise exception 'The selected Pro price is not configured.';
  end if;

  v_end := case
    when p_interval = 'year' then v_start + interval '1 year'
    else v_start + interval '1 month'
  end;

  update public.subscriptions
  set price_id = v_price_id,
      current_period_start = v_start,
      current_period_end = v_end,
      status = 'active',
      ended_at = null,
      cancelled_at = null,
      cancel_at_period_end = false,
      last_verified_at = v_start,
      updated_at = v_start
  where id = p_subscription_id;

  update public.entitlement_grants
  set expires_at = v_end
  where subscription_id = p_subscription_id and revoked_at is null;

  insert into public.subscription_events
    (subscription_id,user_id,event_type,from_status,to_status,source,metadata)
  values
    (p_subscription_id,v_sub.user_id,'subscription.admin_interval_changed',v_sub.status,'active','admin',
     jsonb_build_object(
       'previous_interval',v_sub.billing_interval,
       'new_interval',p_interval,
       'previous_period_end',v_sub.current_period_end,
       'new_period_start',v_start,
       'new_period_end',v_end,
       'reason',p_reason,
       'admin_id',auth.uid()
     ));

  perform public.write_audit(
    'plan.subscription.interval_change','subscription',p_subscription_id,
    v_sub.user_id::text,null,null,'changed',p_reason,
    jsonb_build_object('interval',p_interval,'expires_at',v_end)
  );

  return v_end;
end
$$;

revoke all on function public.admin_change_pro_interval(uuid,text,text) from public, anon;
grant execute on function public.admin_change_pro_interval(uuid,text,text) to authenticated;
