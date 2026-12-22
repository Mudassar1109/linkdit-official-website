-- Allow authorised administrators to permanently remove unwanted website reviews.
-- Every deletion is recorded in the immutable admin audit log.

insert into public.admin_role_permissions (role, permission) values
  ('owner', 'reviews.delete'),
  ('administrator', 'reviews.delete')
on conflict (role, permission) do nothing;

create or replace function public.admin_delete_website_review(
  p_review_id uuid,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_review public.website_reviews;
  v_reason text;
begin
  if not public.has_permission('reviews.delete') then
    raise exception 'Not authorized to delete website reviews.';
  end if;

  v_reason := left(btrim(coalesce(p_reason, '')), 500);
  if length(v_reason) < 5 then
    raise exception 'Provide a deletion reason of at least 5 characters.';
  end if;

  delete from public.website_reviews
   where id = p_review_id
   returning * into v_review;

  if not found then
    raise exception 'Review not found. It may already have been deleted.';
  end if;

  perform public.write_audit(
    'website_review.delete',
    'website_review',
    v_review.id,
    v_review.display_name,
    null,
    null,
    'deleted',
    v_reason,
    jsonb_build_object(
      'rating', v_review.rating,
      'status', v_review.status,
      'review_text', v_review.review_text,
      'created_at', v_review.created_at
    )
  );
end;
$$;

revoke all on function public.admin_delete_website_review(uuid, text) from public, anon;
grant execute on function public.admin_delete_website_review(uuid, text) to authenticated;
