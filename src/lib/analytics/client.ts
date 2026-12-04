"use client";

// GA4 events. Only the event name and non-personal context (service name, form type, page path,
// amount for a verified purchase) are ever sent. Names, phone numbers, emails, birth details and
// enquiry messages are never passed to analytics: the helper drops any parameter not on the allow-list.

export type AnalyticsEvent =
  | "view_service"
  | "click_call"
  | "click_whatsapp"
  | "form_start"
  | "form_submit"
  | "callback_request"
  | "view_payment"
  | "begin_checkout"
  | "purchase"
  | "free_service_start"
  | "free_service_complete"
  | "shop_enquiry";

const ALLOWED = new Set(["service", "form", "page_path", "value", "currency", "transaction_id", "items_count", "link_location", "method"]);

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    __arEvents?: { event: string; params: Record<string, unknown> }[];
  }
}

export function track(event: AnalyticsEvent, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const safe: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) if (ALLOWED.has(k) && v !== undefined && v !== "") safe[k] = v;
  if (!("page_path" in safe)) safe.page_path = window.location.pathname;
  // Kept in memory for automated tests and debugging; never sent anywhere else.
  (window.__arEvents ??= []).push({ event, params: safe });
  window.gtag?.("event", event, safe);
}

const UTM_KEYS = ["source", "medium", "campaign", "term", "content"] as const;
const KEY = "ar_attr";

/** First-touch attribution for this browser session: landing page, external referrer host, UTM tags. */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    const utm: Record<string, string> = {};
    for (const k of UTM_KEYS) {
      const v = url.searchParams.get(`utm_${k}`);
      if (v) utm[k] = v.slice(0, 100);
    }
    const existing = sessionStorage.getItem(KEY);
    // A new campaign click replaces the stored one; otherwise keep the first touch.
    if (existing && Object.keys(utm).length === 0) return;
    const ref = document.referrer && new URL(document.referrer).host !== url.host ? document.referrer : "";
    sessionStorage.setItem(KEY, JSON.stringify({ landingPage: url.pathname, referrer: ref, utm }));
  } catch {
    /* storage can be unavailable (private mode); attribution is optional */
  }
}

export function leadSource() {
  let stored: { landingPage?: string; referrer?: string; utm?: Record<string, string> } = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(KEY) || "{}");
  } catch {
    stored = {};
  }
  return { page: window.location.pathname, ...stored };
}
