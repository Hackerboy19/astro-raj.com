import { NextResponse } from "next/server";

// Receives newsletter sign-ups and "call me back" requests.
// Delivery is pending: set LEADS_WEBHOOK_URL (e.g. a CRM, Zapier or email service endpoint) to enable it.
// Without it, the API answers 503 honestly instead of pretending the request was saved.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+0-9][0-9\s-]{7,15}$/;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const kind = body.kind;
  if (kind === "newsletter") {
    if (typeof body.email !== "string" || !EMAIL.test(body.email.trim())) return NextResponse.json({ message: "Please enter a valid email address." }, { status: 422 });
  } else if (kind === "callback") {
    if (typeof body.phone !== "string" || !PHONE.test(body.phone.trim())) return NextResponse.json({ message: "Please enter a valid phone number." }, { status: 422 });
  } else {
    return NextResponse.json({ message: "Unknown form." }, { status: 400 });
  }

  const hook = process.env.LEADS_WEBHOOK_URL;
  if (!hook) {
    return NextResponse.json({ message: "Online submissions are not connected yet." }, { status: 503 });
  }

  const payload = kind === "newsletter" ? { kind, email: String(body.email).trim() } : { kind, phone: String(body.phone).trim() };
  try {
    const res = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, receivedAt: new Date().toISOString() }) });
    if (!res.ok) throw new Error(String(res.status));
  } catch {
    return NextResponse.json({ message: "We couldn't send your request right now." }, { status: 502 });
  }

  return NextResponse.json({ message: kind === "newsletter" ? "Thank you for subscribing." : "Thank you — we will call you." });
}
