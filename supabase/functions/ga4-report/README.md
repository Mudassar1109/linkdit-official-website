# GA4 historical reporting setup

The Admin Panel combines two separate sources:

- **First-party live analytics**: anonymous page views, selected CTA clicks and installer-download events stored in `public.website_analytics_events`.
- **Google Analytics 4 historical reports**: read-only reports fetched by the `ga4-report` Supabase Edge Function. Google credentials never enter browser code.

## Required one-time Google setup

1. In Google Cloud Console, enable the **Google Analytics Data API** for a project.
2. Create a service account and generate a JSON key. Keep the JSON key private.
3. In Google Analytics, open the TypoDocs GA4 property → **Property access management** and add the service-account email as **Viewer**.
4. Copy the numeric GA4 Property ID from Admin → Property details (not the Measurement ID such as `G-R2R4E9QFLM`).

## Configure Supabase secrets

Set these secrets for Supabase project `mxpxsafdaezzntogcqby`:

```sh
supabase secrets set \
  GA4_PROPERTY_ID="YOUR_NUMERIC_PROPERTY_ID" \
  GA4_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}' \
  --project-ref mxpxsafdaezzntogcqby
```

Use the complete service-account JSON as the value of `GA4_SERVICE_ACCOUNT_JSON`. Do not commit it, put it in Vercel, or prefix it with `VITE_`.

The function verifies the Supabase bearer token and checks that the caller has an active row in `public.admin_users` before requesting Google reports. It only requests read-only GA4 metrics.

## Deploy the function

```sh
supabase functions deploy ga4-report --project-ref mxpxsafdaezzntogcqby
```

The Admin Panel's Analytics page calls this function when **Load GA4 history** is selected. It supports 1-, 7-, 30- and 90-day requests. Until both secrets are configured, the panel clearly reports that historical GA4 is not configured; it does not substitute or invent values.

## Privacy and retention

First-party events use a random session ID scoped to the current browser tab session. They do not store email addresses, IP addresses, raw user-agent strings, query strings, authentication codes, or document contents. The desktop app is not instrumented.
