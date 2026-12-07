create or replace function public.website_review_summary()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'reviewCount', (select count(*) from public.website_reviews where status = 'approved'),
    'averageRating', coalesce((select round(avg(rating)::numeric, 1) from public.website_reviews where status = 'approved'), 0),
    'ratingBreakdown', jsonb_build_object(
      '1', (select count(*) from public.website_reviews where status = 'approved' and rating = 1),
      '2', (select count(*) from public.website_reviews where status = 'approved' and rating = 2),
      '3', (select count(*) from public.website_reviews where status = 'approved' and rating = 3),
      '4', (select count(*) from public.website_reviews where status = 'approved' and rating = 4),
      '5', (select count(*) from public.website_reviews where status = 'approved' and rating = 5)
    ),
    'reviews', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', recent.id,
        'name', recent.display_name,
        'rating', recent.rating,
        'review', recent.review_text,
        'createdAt', recent.created_at
      ) order by recent.created_at desc)
      from (
        select id, display_name, rating, review_text, created_at
        from public.website_reviews
        where status = 'approved'
        order by created_at desc
        limit 100
      ) recent
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.website_review_summary() from public;
grant execute on function public.website_review_summary() to anon, authenticated, service_role;
