create or replace function public.website_review_summary()
returns jsonb
language sql
stable
security definer
set search_path = public
as $function$
  with ranked_reviews as (
    select
      id,
      display_name,
      rating,
      review_text,
      created_at,
      row_number() over (
        partition by
          regexp_replace(lower(btrim(display_name)), '[[:space:][:punct:]]+', '', 'g'),
          rating,
          regexp_replace(lower(btrim(review_text)), '[[:space:][:punct:]]+', '', 'g')
        order by created_at desc, id desc
      ) as duplicate_rank
    from public.website_reviews
    where status = 'approved'
  ),
  unique_reviews as (
    select id, display_name, rating, review_text, created_at
    from ranked_reviews
    where duplicate_rank = 1
  )
  select jsonb_build_object(
    'reviewCount', (select count(*) from unique_reviews),
    'averageRating', coalesce((select round(avg(rating)::numeric, 1) from unique_reviews), 0),
    'ratingBreakdown', jsonb_build_object(
      '1', (select count(*) from unique_reviews where rating = 1),
      '2', (select count(*) from unique_reviews where rating = 2),
      '3', (select count(*) from unique_reviews where rating = 3),
      '4', (select count(*) from unique_reviews where rating = 4),
      '5', (select count(*) from unique_reviews where rating = 5)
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
        from unique_reviews
        order by created_at desc
        limit 100
      ) recent
    ), '[]'::jsonb)
  );
$function$;