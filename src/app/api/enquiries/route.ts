import { NextResponse } from "next/server";
import { getLeadStore, notifyAdmin } from "@/lib/leads/store";
import { newEnquiryId, type Lead } from "@/lib/leads/types";

const PHONE = /^[+0-9][0-9\s-]{7,15}$/;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 20);
  const concern = clean(body.concern, 2000);
  const service = clean(body.service, 120) || null;
  const kind = service ? "service" : "consultation";
  const preferredDate = clean(body.preferredDate, 20);
  const preferredTime = clean(body.preferredTime, 20);
  const message = clean(body.message, 2000);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please enter your full name.";
  if (!PHONE.test(phone)) errors.phone = "Please enter a valid mobile number.";
  if (concern.length < 3) errors.concern = kind === "service" ? "Please tell us about your enquiry." : "Please tell us your main concern.";
  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) errors.preferredDate = "Please choose a valid date.";
  if (Object.keys(errors).length) return NextResponse.json({ message: "Please check the highlighted fields.", errors }, { status: 422 });

  const store = getLeadStore();
  if (!store) {
    return NextResponse.json(
      { code: "STORAGE_NOT_CONFIGURED", message: "We can't record your request online yet. Please call or WhatsApp us and we'll take the details." },
      { status: 503 },
    );
  }

  const now = new Date().toISOString();
  const lead: Lead = {
    id: newEnquiryId(),
    kind,
    service,
    name,
    phone,
    concern,
    ...(preferredDate ? { preferredDate } : {}),
    ...(preferredTime ? { preferredTime } : {}),
    ...(message ? { message } : {}),
    status: "New",
    notes: [],
    createdAt: now,
    updatedAt: now,
  };

  try {
    await store.create(lead);
  } catch {
    return NextResponse.json({ message: "We couldn't save your request just now. Please call or WhatsApp us." }, { status: 502 });
  }

  // Best effort: a failed notification must not tell the customer their request failed, because it was saved.
  const notified = await notifyAdmin({ event: "enquiry.created", ...lead });

  return NextResponse.json({
    enquiryId: lead.id,
    // Deliberately not "your call is confirmed": availability is confirmed by a person, not by this form.
    message: "Request received. Astro Raj will call you back to confirm a time.",
    adminNotified: notified.sent,
  });
}
