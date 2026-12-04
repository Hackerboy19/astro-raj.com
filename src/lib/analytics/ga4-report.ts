import { createSign } from "node:crypto";

// Reads website traffic and click events from GA4 (Data API) for the admin performance report.
// Needs GA4_PROPERTY_ID and GA4_SERVICE_ACCOUNT_JSON (the service-account key JSON, raw or base64)
// with "Viewer" access on the GA4 property. Without them the report says the figures are not connected.

type SA = { client_email: string; private_key: string };

function serviceAccount(): SA | null {
  const raw = process.env.GA4_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const text = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    const j = JSON.parse(text) as SA;
    return j.client_email && j.private_key ? j : null;
  } catch {
    return null;
  }
}

export const ga4Configured = () => Boolean(process.env.GA4_PROPERTY_ID && serviceAccount());

async function accessToken(sa: SA) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/analytics.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(sa.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }),
  });
  if (!res.ok) throw new Error(`GA4 auth failed (${res.status})`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function runReport(token: string, body: object) {
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${process.env.GA4_PROPERTY_ID}:runReport`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GA4 report failed (${res.status})`);
  return (await res.json()) as { rows?: { dimensionValues?: { value: string }[]; metricValues: { value: string }[] }[] };
}

export type TrafficReport = {
  visitors: number;
  pageViews: number;
  servicePageViews: number;
  events: Record<string, number>;
  topServicePages: { path: string; views: number }[];
};

export async function trafficReport(days: number): Promise<TrafficReport | { error: string } | null> {
  const sa = serviceAccount();
  if (!process.env.GA4_PROPERTY_ID || !sa) return null;
  try {
    const token = await accessToken(sa);
    const dateRanges = [{ startDate: `${days}daysAgo`, endDate: "today" }];
    const [totals, pages, events] = await Promise.all([
      runReport(token, { dateRanges, metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }] }),
      runReport(token, {
        dateRanges,
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }],
        dimensionFilter: { filter: { fieldName: "pagePath", stringFilter: { matchType: "BEGINS_WITH", value: "/services/" } } },
        limit: 50,
      }),
      runReport(token, { dateRanges, dimensions: [{ name: "eventName" }], metrics: [{ name: "eventCount" }], limit: 100 }),
    ]);
    const t = totals.rows?.[0]?.metricValues ?? [];
    const servicePages = (pages.rows ?? []).map((r) => ({ path: r.dimensionValues?.[0]?.value ?? "", views: Number(r.metricValues[0]?.value ?? 0) }));
    return {
      visitors: Number(t[0]?.value ?? 0),
      pageViews: Number(t[1]?.value ?? 0),
      servicePageViews: servicePages.reduce((a, p) => a + p.views, 0),
      topServicePages: servicePages.sort((a, b) => b.views - a.views).slice(0, 10),
      events: Object.fromEntries((events.rows ?? []).map((r) => [r.dimensionValues?.[0]?.value ?? "", Number(r.metricValues[0]?.value ?? 0)])),
    };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "GA4 request failed" };
  }
}
