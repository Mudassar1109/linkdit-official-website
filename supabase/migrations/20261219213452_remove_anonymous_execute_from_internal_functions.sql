-- Explicitly remove pre-existing direct anon grants on internal helper functions.
-- These helpers remain available to authenticated users and service_role.

REVOKE EXECUTE ON FUNCTION public.guard_admin_users() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_auth_email_change() FROM anon;
REVOKE EXECUTE ON FUNCTION public.can_approve_category(text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.can_submit_category(text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.current_admin_role() FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_permission(text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_current_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_owner() FROM anon;
