-- 0016_business_entitlement_snapshot.sql
-- Make the administrator-managed Business tier visible to the same
-- server-authoritative entitlement snapshot consumed by the website and desktop.
-- Business currently inherits the Pro feature set; it is not self-service billed.

begin;

create or replace function public.current_plan_key()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $function$
  select case
    when exists (
      select 1
      from public.subscriptions s
      where s.user_id = auth.uid()
        and s.plan_key = 'business'
        and s.status in ('trialing', 'active')
        and s.last_verified_at is not null
        and s.current_period_end is not null
        and s.current_period_end > now()
        and (s.status <> 'trialing' or s.trial_end is null or s.trial_end > now())
    ) then 'business'
    when exists (
      select 1
      from public.subscriptions s
      where s.user_id = auth.uid()
        and s.plan_key = 'pro'
        and s.status in ('trialing', 'active')
        and s.last_verified_at is not null
        and s.current_period_end is not null
        and s.current_period_end > now()
        and (s.status <> 'trialing' or s.trial_end is null or s.trial_end > now())
    ) then 'pro'
    else 'free'
  end;
$function$;

create or replace function public.effective_entitlements()
returns table (
  entitlement_key text,
  plan_key text,
  source text,
  valid_until timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  v_plan text := public.current_plan_key();
  v_until timestamptz;
begin
  if auth.uid() is null then
    return;
  end if;

  if v_plan in ('business', 'pro') then
    select max(s.current_period_end)
      into v_until
    from public.subscriptions s
    where s.user_id = auth.uid()
      and s.plan_key = v_plan
      and s.status in ('trialing', 'active')
      and s.last_verified_at is not null
      and s.current_period_end is not null
      and s.current_period_end > now()
      and (s.status <> 'trialing' or s.trial_end is null or s.trial_end > now());

    return query
      select pe.entitlement_key, v_plan, 'subscription'::text, v_until
      from public.plan_entitlements pe
      where pe.plan_key = v_plan
      order by pe.entitlement_key;
  else
    return query
      select pe.entitlement_key, 'free'::text, 'plan'::text, null::timestamptz
      from public.plan_entitlements pe
      where pe.plan_key = 'free'
      order by pe.entitlement_key;
  end if;
end
$function$;

-- Only expose the currently effective paid subscription. The previous
-- snapshot selected the user's latest row even when it had been cancelled
-- or expired, which could leave a stale "Business cancelled" record beside
-- a Free plan after revocation.
create or replace function public.entitlement_snapshot()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $function$
  select jsonb_build_object(
    'plan_key', public.current_plan_key(),
    'evaluated_at', now(),
    'entitlements', coalesce((
      select jsonb_agg(e.entitlement_key order by e.entitlement_key)
      from public.effective_entitlements() e
    ), '[]'::jsonb),
    'subscription', (
      select jsonb_build_object(
        'status', s.status,
        'plan_key', s.plan_key,
        'provider', s.provider,
        'current_period_start', s.current_period_start,
        'current_period_end', s.current_period_end,
        'cancel_at_period_end', s.cancel_at_period_end,
        'trial_end', s.trial_end
      )
      from public.subscriptions s
      where s.user_id = auth.uid()
        and s.plan_key = public.current_plan_key()
        and s.status in ('active', 'trialing')
        and s.last_verified_at is not null
        and s.current_period_end is not null
        and s.current_period_end > now()
        and (s.status <> 'trialing' or s.trial_end is null or s.trial_end > now())
      order by s.created_at desc
      limit 1
    )
  );
$function$;

grant execute on function public.current_plan_key() to authenticated, service_role;
grant execute on function public.effective_entitlements() to authenticated, service_role;
grant execute on function public.has_entitlement(text) to authenticated, service_role;
grant execute on function public.require_entitlement(text) to authenticated, service_role;
grant execute on function public.entitlement_snapshot() to authenticated, service_role;

commit;
