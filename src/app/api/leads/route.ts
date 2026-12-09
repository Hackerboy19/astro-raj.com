import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getDocStore } from "@/lib/store/docs";
import { clientIp, looksAutomated, rateLimited } from "@/lib/security";

// Newsletter sign-ups. Stored privately (subscribers/<hash>.json) and optionally copied to LEADS_WEBHOOK_URL.
// If neither storage nor a webhook is configured, the API answers 503 instead of pretending it was saved.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
    // Callback requests are stored as leads by /api/enquiries so every request reaches the admin dashboard.
    return NextResponse.json({ message: "Please use the callback form." }, { status: 410 });
  } else {
    return NextResponse.json({ message: "Unknown form." }, { status: 400 });
  }

  if (looksAutomated(body) || rateLimited(`nl:${clientIp(req)}`)) return NextResponse.json({ message: "Please try again later." }, { status: 429 });

  const email = String(body.email).trim().toLowerCase();
  const at = new Date().toISOString();
  const docs = getDocStore();
  const hook = process.env.LEADS_WEBHOOK_URL;
  if (!docs && !hook) return NextResponse.json({ message: "Online submissions are not connected yet." }, { status: 503 });

  try {
    if (docs) {
      const key = `subscribers/${createHash("sha256").update(email).digest("hex").slice(0, 32)}.json`;
      await docs.put(key, { email, subscribedAt: at, source: "website footer" });
    }
    if (hook) {
      const res = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, email, receivedAt: at }) });
      if (!res.ok && !docs) throw new Error(String(res.status));
    }
  } catch {
    return NextResponse.json({ message: "We couldn't save your email right now." }, { status: 502 });
  }

  return NextResponse.json({ message: "Thank you — you're subscribed." });
}
