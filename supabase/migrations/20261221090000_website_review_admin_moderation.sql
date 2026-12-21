-- Secure moderation workflow for public website reviews.
-- Public visitors can submit reviews, but only authorised admins can list or decide them.

alter table public.website_reviews
  add column if not exists moderated_at timestamptz,
  add column if not exists moderated_by uuid references auth.users(id) on delete set null,
  add column if not exists moderation_note text;

insert into public.admin_role_permissions (role, permission) values
  ('owner', 'reviews.view'),
  ('owner', 'reviews.moderate'),
  ('administrator', 'reviews.view'),
  ('administrator', 'reviews.moderate'),
  ('reviewer', 'reviews.view'),
  ('reviewer', 'reviews.moderate')
on conflict (role, permission) do nothing;

create or replace function public.admin_list_website_reviews(p_status text default 'pending')
returns table (
  id uuid,
  display_name text,
  review_text text,
  rating smallint,
  status text,
  created_at timestamptz,
  moderated_at timestamptz,
  moderated_by uuid,
  moderation_note text
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_permission('reviews.view') then
    raise exception 'Not authorized to view website reviews.';
  end if;
  if p_status not in ('pending', 'approved', 'rejected', 'all') then
    raise exception 'Invalid review status filter.';
  end if;

  return query
    select r.id, r.display_name, r.review_text, r.rating, r.status,
           r.created_at, r.moderated_at, r.moderated_by, r.moderation_note
    from public.website_reviews r
    where p_status = 'all' or r.status = p_status
    order by r.created_at desc
    limit 500;
end;
$$;

create or replace function public.admin_moderate_website_review(
  p_review_id uuid,
  p_decision text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_review public.website_reviews;
begin
  if not public.has_permission('reviews.moderate') then
    raise exception 'Not authorized to moderate website reviews.';
  end if;
  if p_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected.';
  end if;
  if p_decision = 'rejected' and length(btrim(coalesce(p_note, ''))) < 5 then
    raise exception 'Add a short reason when rejecting a review.';
  end if;

  update public.website_reviews
     set status = p_decision,
         moderated_at = now(),
         moderated_by = auth.uid(),
         moderation_note = nullif(left(btrim(coalesce(p_note, '')), 500), '')
   where id = p_review_id and status = 'pending'
   returning * into v_review;

  if not found then
    raise exception 'Review not found or it has already been moderated.';
  end if;

  perform public.write_audit(
    'website_review.moderate',
    'website_review',
    v_review.id,
    v_review.display_name,
    null,
    null,
    p_decision,
    nullif(left(btrim(coalesce(p_note, '')), 500), ''),
    jsonb_build_object('rating', v_review.rating)
  );
end;
$$;

revoke all on function public.admin_list_website_reviews(text) from public, anon;
revoke all on function public.admin_moderate_website_review(uuid, text, text) from public, anon;
grant execute on function public.admin_list_website_reviews(text) to authenticated;
grant execute on function public.admin_moderate_website_review(uuid, text, text) to authenticated;
