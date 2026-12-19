-- Create the reviews table and expose only the approved public summary.

CREATE TABLE IF NOT EXISTS public.website_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 2 AND 60),
  review_text text NOT NULL CHECK (char_length(btrim(review_text)) BETWEEN 10 AND 1000),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  status text NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.website_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.website_reviews FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.website_review_summary()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'reviewCount', (SELECT count(*) FROM public.website_reviews WHERE status = 'approved'),
    'averageRating', COALESCE((SELECT round(avg(rating)::numeric, 1) FROM public.website_reviews WHERE status = 'approved'), 0),
    'ratingBreakdown', jsonb_build_object(
      '1', (SELECT count(*) FROM public.website_reviews WHERE status = 'approved' AND rating = 1),
      '2', (SELECT count(*) FROM public.website_reviews WHERE status = 'approved' AND rating = 2),
      '3', (SELECT count(*) FROM public.website_reviews WHERE status = 'approved' AND rating = 3),
      '4', (SELECT count(*) FROM public.website_reviews WHERE status = 'approved' AND rating = 4),
      '5', (SELECT count(*) FROM public.website_reviews WHERE status = 'approved' AND rating = 5)
    ),
    'reviews', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', recent.id,
        'name', recent.display_name,
        'rating', recent.rating,
        'review', recent.review_text,
        'createdAt', recent.created_at
      ) ORDER BY recent.created_at DESC)
      FROM (
        SELECT id, display_name, rating, review_text, created_at
        FROM public.website_reviews
        WHERE status = 'approved'
        ORDER BY created_at DESC
        LIMIT 100
      ) recent
    ), '[]'::jsonb)
  );
$$;

REVOKE ALL ON FUNCTION public.website_review_summary() FROM public;
GRANT EXECUTE ON FUNCTION public.website_review_summary() TO anon, authenticated, service_role;
