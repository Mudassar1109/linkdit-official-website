-- Harden internal function execution and optimize owner-scoped RLS checks.

REVOKE EXECUTE ON FUNCTION public.guard_admin_users() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.guard_admin_users() TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin, service_role;

REVOKE EXECUTE ON FUNCTION public.handle_auth_email_change() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.handle_auth_email_change() TO supabase_auth_admin, service_role;

REVOKE EXECUTE ON FUNCTION public.block_audit_mutation() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.block_audit_mutation() TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.touch_updated_at() TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.can_approve_category(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_approve_category(text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.can_submit_category(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_submit_category(text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.current_admin_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_admin_role() TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.has_permission(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_permission(text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.is_current_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_current_admin() TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.is_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated, service_role;

ALTER FUNCTION public.block_audit_mutation() SET search_path = pg_catalog, public;
ALTER FUNCTION public.is_approved_download_url(text) SET search_path = pg_catalog, public;
ALTER FUNCTION public.is_valid_sha256(text) SET search_path = pg_catalog, public;
ALTER FUNCTION public.is_valid_slug(text) SET search_path = pg_catalog, public;
ALTER FUNCTION public.touch_updated_at() SET search_path = pg_catalog, public;

ALTER POLICY admin_users_select_self ON public.admin_users
  USING (user_id = (select auth.uid()));
ALTER POLICY billing_customers_select_own ON public.billing_customers
  USING (user_id = (select auth.uid()));
ALTER POLICY entitlement_grants_select_own ON public.entitlement_grants
  USING (user_id = (select auth.uid()));
ALTER POLICY payment_transactions_select_own ON public.payment_transactions
  USING (user_id = (select auth.uid()));
ALTER POLICY profiles_select_own ON public.profiles
  USING (user_id = (select auth.uid()));
ALTER POLICY subscription_events_select_own ON public.subscription_events
  USING (user_id = (select auth.uid()));
ALTER POLICY subscriptions_select_own ON public.subscriptions
  USING (user_id = (select auth.uid()));
