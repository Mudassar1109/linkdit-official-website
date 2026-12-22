-- Allow public review submissions without exposing the Supabase service-role key.
-- The SECURITY DEFINER function is the only public write path and always queues reviews.

create or replace function public.submit_website_review(
  p_display_name text,
  p_review_text text,
  p_rating smallint
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_name text := btrim(coalesce(p_display_name, ''));
  v_review text := btrim(coalesce(p_review_text, ''));
begin
  if char_length(v_name) < 2 or char_length(v_name) > 60 then
    raise exception 'Name must be between 2 and 60 characters.';
  end if;
  if char_length(v_review) < 10 or char_length(v_review) > 1000 then
    raise exception 'Review must be between 10 and 1000 characters.';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be between 1 and 5.';
  end if;

  insert into public.website_reviews (display_name, review_text, rating, status)
  values (v_name, v_review, p_rating, 'pending')
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_website_review(text, text, smallint) from public;
grant execute on function public.submit_website_review(text, text, smallint) to anon, authenticated;
