-- Keep legacy download hosts working and allow the current TypoDocs domain.
-- Only HTTPS URLs on this explicit allowlist are accepted.

CREATE OR REPLACE FUNCTION public.is_approved_download_url(u text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
SET search_path = pg_catalog, public
AS $$
DECLARE
  host text;
  v text := btrim(coalesce(u, ''));
BEGIN
  IF length(v) = 0 THEN RETURN false; END IF;

  IF v ~ '^/downloads/[A-Za-z0-9._-]+$' THEN
    RETURN true;
  END IF;

  host := lower(regexp_replace(v, '^https://([^/:?#]+).*$', '\\1'));
  IF host = lower(v) THEN RETURN false; END IF;

  RETURN host IN (
    'www.typodocs.online','typodocs.online',
    'www.linkdit.online','linkdit.online',
    'github.com','objects.githubusercontent.com',
    'github-releases.githubusercontent.com'
  );
END;
$$;
