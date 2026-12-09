import { NextResponse } from "next/server";
import { getLeadStore } from "@/lib/leads/store";
import { newEnquiryId, LEAD_KINDS, type Lead, type LeadKind, type LeadSource } from "@/lib/leads/types";
import { acknowledgeLead, notifyNewLead } from "@/lib/notify";
import { clientIp, looksAutomated, rateLimited } from "@/lib/security";
import { CONSENT_TEXT, PRASHNA, PRASHNA_CATEGORIES, SHOP_CATEGORIES, TAROT, TAROT_MAX_CARDS } from "@/lib/forms/options";
import { pagesIn } from "@/lib/content";
import { getDocStore } from "@/lib/store/docs";
import { createHash } from "node:crypto";

const PHONE = /^[+0-9][0-9\s-]{7,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+\n/g, "\n").slice(0, max) : "");

// Only services that exist on the site can be enquired about.
const SERVICE_NAMES = new Set([...pagesIn("services", { includeHidden: true }), ...pagesIn("remedies", { includeHidden: true })].map((p) => p.label));
const FREE_NAMES = new Set(pagesIn("free", { includeHidden: true }).map((p) => p.label));

function cleanSource(v: unknown): LeadSource | undefined {
  if (!v || typeof v !== "object") return undefined;
  const s = v as Record<string, unknown>;
  const path = (x: unknown) => {
    const t = clean(x, 300);
    return t.startsWith("/") ? t : undefined;
  };
  const utmIn = (s.utm && typeof s.utm === "object" ? s.utm : {}) as Record<string, unknown>;
  const utm: NonNullable<LeadSource["utm"]> = {};
  for (const k of ["source", "medium", "campaign", "term", "content"] as const) {
    const t = clean(utmIn[k], 100);
    if (t) utm[k] = t;
  }
  let referrer: string | undefined;
  try {
    const r = clean(s.referrer, 300);
    referrer = r ? new URL(r).host : undefined; // host only: no query strings with personal data
  } catch {
    referrer = undefined;
  }
  return { page: path(s.page), landingPage: path(s.landingPage), referrer, ...(Object.keys(utm).length ? { utm } : {}) };
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  if (looksAutomated(body)) return NextResponse.json({ message: "Your request could not be accepted. Please call or WhatsApp us." }, { status: 400 });
  if (rateLimited(`enq:${clientIp(req)}`)) {
    return NextResponse.json({ message: "Too many requests from this connection. Please try again later, or call us." }, { status: 429 });
  }

  const kind = (typeof body.kind === "string" && body.kind in LEAD_KINDS ? body.kind : clean(body.service, 1) ? "service" : "consultation") as LeadKind;
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 20);
  const email = clean(body.email, 160).toLowerCase();
  let concern = clean(body.concern, 2000);
  const service = clean(body.service, 120) || null;
  const preferredDate = clean(body.preferredDate, 10);
  const preferredTime = clean(body.preferredTime, 5);
  const message = clean(body.message, 2000);
  const detailsIn = (body.details && typeof body.details === "object" ? body.details : {}) as Record<string, unknown>;
  const details: Record<string, string> = {};

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please enter your full name.";
  if (!PHONE.test(phone)) errors.phone = "Please enter a valid mobile number.";
  if (email && !EMAIL.test(email)) errors.email = "Please enter a valid email address.";
  if (body.consent !== true) errors.consent = "Please confirm that we may contact you about this request.";
  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) errors.preferredDate = "Please choose a valid date.";
  if (preferredTime && !/^\d{2}:\d{2}$/.test(preferredTime)) errors.preferredTime = "Please choose a valid time.";

  switch (kind) {
    case "consultation":
      if (service && !SERVICE_NAMES.has(service)) errors.service = "Please choose a consultation type from the list.";
      if (concern.length < 3) errors.concern = "Please tell us your main concern.";
      break;
    case "service":
      if (!service || !SERVICE_NAMES.has(service)) errors.service = "Please choose a service.";
      if (concern.length < 3) errors.concern = "Please tell us about your enquiry.";
      break;
    case "callback":
      if (service && !SERVICE_NAMES.has(service) && !FREE_NAMES.has(service)) errors.service = "Please choose a service from the list.";
      {
        const t = clean(detailsIn.callTime, 20);
        if (t && !["Any time", "Morning", "Afternoon", "Evening"].includes(t)) errors.callTime = "Please choose a time from the list.";
        else if (t) details["Preferred time to call"] = t;
      }
      if (!concern) concern = "Please call me back.";
      break;
    case "free_service": {
      if (!service || !FREE_NAMES.has(service)) errors.service = "Please choose a free service.";
      if (!email) errors.email = "Please enter your email address — the reply is sent by email.";
      if (concern.length < 5) errors.concern = "Please write your question.";
      if (service === PRASHNA) {
        const cat = clean(detailsIn.category, 60);
        if (!(PRASHNA_CATEGORIES as readonly string[]).includes(cat)) errors.category = "Please choose what your question is related to.";
        else details["Question related to"] = cat;
      }
      if (service === TAROT) {
        const cards = Math.floor(Number(detailsIn.cards));
        if (!(cards >= 1 && cards <= TAROT_MAX_CARDS)) errors.cards = `Choose between 1 and ${TAROT_MAX_CARDS} cards.`;
        else details["Number of cards"] = String(cards);
      }
      break;
    }
    case "shop":
      if (!service || !(SHOP_CATEGORIES as readonly string[]).includes(service)) errors.service = "Please choose a category.";
      if (concern.length < 3) errors.concern = "Please describe the product you are looking for.";
      break;
  }
  if (Object.keys(errors).length) return NextResponse.json({ message: "Please check the highlighted fields.", errors }, { status: 422 });

  const store = getLeadStore();
  if (!store) {
    return NextResponse.json(
      { code: "STORAGE_NOT_CONFIGURED", message: "We can't record your request online yet. Please call or WhatsApp us and we'll take the details." },
      { status: 503 },
    );
  }

  const fingerprint = [kind, service ?? "", phone.replace(/\D/g, ""), concern.toLowerCase()].join("|");
  const duplicate = await store.findRecentDuplicate(fingerprint).catch(() => null);
  if (duplicate) {
    return NextResponse.json({ enquiryId: duplicate, duplicate: true, message: "We already have this request. Astro Raj will contact you to confirm." });
  }

  // astro-raj.com: Prashna Kundali is "one free question everyday". One per email address per day (IST).
  let quotaKey: string | null = null;
  if (kind === "free_service" && service === PRASHNA) {
    const day = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
    quotaKey = `quota/${createHash("sha256").update(`prashna|${email}|${day}`).digest("hex").slice(0, 32)}.json`;
    if (await getDocStore()?.get(quotaKey).catch(() => null)) {
      return NextResponse.json(
        { code: "DAILY_LIMIT", message: "You have already asked your free Prashna Kundali question today. You can ask again tomorrow, or request a consultation." },
        { status: 429 },
      );
    }
  }

  const now = new Date().toISOString();
  const lead: Lead = {
    id: newEnquiryId(),
    kind,
    service,
    name,
    phone,
    ...(email ? { email } : {}),
    concern,
    ...(Object.keys(details).length ? { details } : {}),
    ...(preferredDate ? { preferredDate } : {}),
    ...(preferredTime ? { preferredTime } : {}),
    ...(message ? { message } : {}),
    consent: { given: true, at: now, text: CONSENT_TEXT },
    source: cleanSource(body.source),
    status: "New",
    notes: [],
    contactAttempts: [],
    history: [{ at: now, by: "website", action: `Created from ${LEAD_KINDS[kind].toLowerCase()} form` }],
    createdAt: now,
    updatedAt: now,
  };

  try {
    await store.create(lead);
  } catch {
    return NextResponse.json({ message: "We couldn't save your request just now. Please call or WhatsApp us." }, { status: 502 });
  }
  await store.rememberSubmission(fingerprint, lead.id).catch(() => {});
  if (quotaKey) await getDocStore()?.put(quotaKey, { at: now }).catch(() => {});

  // Best effort: the request is already saved, so a failed notification must not report failure to the customer.
  const [notified] = await Promise.all([notifyNewLead(lead), acknowledgeLead(lead)]);

  return NextResponse.json({
    enquiryId: lead.id,
    // Deliberately not "your call is confirmed": availability is confirmed by a person, not by this form.
    message:
      kind === "free_service"
        ? "Request received. Astro Raj will send the reply to your email address."
        : kind === "shop"
          ? "Enquiry received. Astro Raj will contact you about availability and price."
          : "Request received. Astro Raj will call you back to confirm a time.",
    adminNotified: notified.sent,
  });
}
