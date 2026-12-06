create table if not exists public.website_reviews (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(btrim(display_name)) between 2 and 60),
  review_text text not null check (char_length(btrim(review_text)) between 10 and 1000),
  rating smallint not null check (rating between 1 and 5),
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.website_reviews enable row level security;
revoke all on table public.website_reviews from public, anon, authenticated;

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
        limit 6
      ) recent
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.website_review_summary() from public;
grant execute on function public.website_review_summary() to anon, authenticated, service_role;
