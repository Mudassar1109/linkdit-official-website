import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function base64url(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function googleAccessToken(serviceAccount: { client_email: string; private_key: string }) {
  const pem = serviceAccount.private_key
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "pkcs8",
    der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = `${header}.${claims}`;
  const signature = new Uint8Array(await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  ));
  const assertion = `${unsigned}.${base64url(signature)}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const payload = await response.json();
  if (!response.ok || !payload.access_token) {
    throw new Error("Google service-account authentication failed.");
  }
  return payload.access_token as string;
}

type ReportRow = { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] };
async function runReport(token: string, propertyId: string, days: number, dimensions: string[], metrics: string[], limit = 100) {
  const response = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
        dimensions: dimensions.map((name) => ({ name })),
        metrics: metrics.map((name) => ({ name })),
        limit: String(limit),
      }),
    },
  );
  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message || "Google Analytics report request failed.";
    throw new Error(String(message).slice(0, 300));
  }
  return (payload.rows || []) as ReportRow[];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const authHeader = req.headers.get("Authorization") || "";
  const accessToken = authHeader.replace(/^Bearer\s+/i, "");
  if (!accessToken) return json({ error: "Administrator sign-in required." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) return json({ error: "Analytics service is not configured." }, 503);

  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
  if (authError || !authData.user) return json({ error: "Invalid administrator session." }, 401);

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", authData.user.id)
    .eq("is_active", true)
    .maybeSingle();
  if (adminError || !admin) return json({ error: "Administrator access required." }, 403);

  const propertyId = Deno.env.get("GA4_PROPERTY_ID");
  const serviceAccountJson = Deno.env.get("GA4_SERVICE_ACCOUNT_JSON");
  if (!propertyId || !serviceAccountJson) {
    return json({
      configured: false,
      message: "Add GA4_PROPERTY_ID and GA4_SERVICE_ACCOUNT_JSON to Supabase Edge Function secrets. Grant the service-account email Viewer access to the GA4 property.",
    });
  }

  let days = 30;
  try {
    const body = await req.json();
    const requested = Number(body?.days);
    if ([1, 7, 30, 90].includes(requested)) days = requested;
  } catch {
    // Default to 30 days.
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountJson);
    if (!serviceAccount.client_email || !serviceAccount.private_key) {
      return json({ error: "The GA4 service-account secret is invalid." }, 503);
    }
    const googleToken = await googleAccessToken(serviceAccount);
    const [summaryRows, pageRows, deviceRows, sourceRows, browserRows, systemRows, eventRows, timelineRows] = await Promise.all([
      runReport(googleToken, propertyId, days, [], ["sessions", "totalUsers", "screenPageViews", "eventCount"], 1),
      runReport(googleToken, propertyId, days, ["pagePath"], ["screenPageViews"], 10),
      runReport(googleToken, propertyId, days, ["deviceCategory"], ["sessions"], 10),
      runReport(googleToken, propertyId, days, ["sessionSourceMedium"], ["sessions"], 10),
      runReport(googleToken, propertyId, days, ["browser"], ["sessions"], 10),
      runReport(googleToken, propertyId, days, ["operatingSystem"], ["sessions"], 10),
      runReport(googleToken, propertyId, days, ["eventName"], ["eventCount"], 100),
      runReport(googleToken, propertyId, days, ["dateHour"], ["screenPageViews"], 1000),
    ]);
    const metric = (row: ReportRow, index: number) => Number(row.metricValues?.[index]?.value || 0);
    const pairs = (rows: ReportRow[]) => rows.map((row) => ({
      label: row.dimensionValues?.[0]?.value || "Unknown",
      value: metric(row, 0),
    }));
    const events = pairs(eventRows);
    return json({
      configured: true,
      range_days: days,
      summary: {
        sessions: metric(summaryRows[0] || {}, 0),
        users: metric(summaryRows[0] || {}, 1),
        page_views: metric(summaryRows[0] || {}, 2),
        events: metric(summaryRows[0] || {}, 3),
        downloads: events.filter((e) => /download/i.test(e.label)).reduce((sum, e) => sum + e.value, 0),
        cta_clicks: events.filter((e) => /cta|click/i.test(e.label)).reduce((sum, e) => sum + e.value, 0),
      },
      top_pages: pairs(pageRows),
      devices: pairs(deviceRows),
      sources: pairs(sourceRows),
      browsers: pairs(browserRows),
      operating_systems: pairs(systemRows),
      events,
      timeline: timelineRows.map((row) => ({
        hour: row.dimensionValues?.[0]?.value || "",
        views: metric(row, 0),
      })),
      generated_at: new Date().toISOString(),
    });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unable to load Google Analytics reports." }, 502);
  }
});
