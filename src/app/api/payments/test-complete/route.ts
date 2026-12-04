import { NextResponse } from "next/server";
import { mockAllowed, signMock } from "@/lib/payments/adapters/mock";

// TEST-ONLY: plays the part of the gateway for the mock provider by sending a signed webhook.
// Disabled everywhere except a developer machine with PAYMENT_MOCK_ALLOW=1 (never on Vercel).
export async function POST(req: Request) {
  if (!mockAllowed() || process.env.PAYMENT_PROVIDER !== "mock") return NextResponse.json({ message: "Not available." }, { status: 404 });
  const { ref, outcome } = (await req.json().catch(() => ({}))) as { ref?: string; outcome?: string };
  if (!ref || (outcome !== "paid" && outcome !== "failed")) return NextResponse.json({ message: "Bad request." }, { status: 400 });
  const body = JSON.stringify({ ref, outcome, payment: `mockpay_${Date.now()}` });
  const res = await fetch(new URL("/api/payments/webhook", req.url), { method: "POST", headers: { "content-type": "application/json", "x-mock-signature": signMock(body) }, body });
  return NextResponse.json(await res.json().catch(() => ({})), { status: res.status });
}
