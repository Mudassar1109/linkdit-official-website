-- 0013_admin_subscription_management.sql
-- Give administrators access to customer subscription operations only.
-- Owner retains the existing full plans.manage permission.

insert into public.admin_role_permissions (role, permission)
values
  ('owner', 'subscriptions.manage'),
  ('administrator', 'subscriptions.manage')
on conflict (role, permission) do nothing;

-- Re-authorise only subscription-facing RPCs for the new narrow permission.
-- Existing Owner checks remain valid; administrators do not gain plan pricing,
-- catalogue, or entitlement-editing privileges.
do $$
declare
  v_signature regprocedure;
  v_definition text;
  v_signatures regprocedure[] := array[
    'public.admin_list_plan_subscriptions()'::regprocedure,
    'public.admin_search_accounts(text)'::regprocedure,
    'public.admin_grant_pro(uuid,text,text)'::regprocedure,
    'public.admin_extend_pro(uuid,text,text)'::regprocedure,
    'public.admin_revoke_pro(uuid,text)'::regprocedure
  ];
begin
  foreach v_signature in array v_signatures loop
    v_definition := pg_get_functiondef(v_signature);
    v_definition := replace(
      v_definition,
      'if not public.has_permission(''plans.manage'') then',
      'if not (public.has_permission(''plans.manage'') or public.has_permission(''subscriptions.manage'')) then'
    );
    execute v_definition;
  end loop;
end
$$;

comment on table public.admin_role_permissions is
  'Role permissions. subscriptions.manage allows customer subscription operations without plan catalogue/pricing control.';
