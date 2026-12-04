import { NextResponse } from "next/server";
import { getOrderStore, getPaymentProvider } from "@/lib/payments";
import { afterStatusChange } from "@/lib/payments/effects";

// Orders change status here only after the provider adapter verifies the webhook signature.
export async function POST(req: Request) {
  const provider = getPaymentProvider();
  const store = getOrderStore();
  if (!provider || !store) return NextResponse.json({ message: "Payments not configured." }, { status: 501 });

  const raw = await req.text();
  let event;
  try {
    event = await provider.verifyWebhook(raw, req.headers);
  } catch {
    event = null;
  }
  if (!event) return NextResponse.json({ message: "Invalid signature or unsupported event." }, { status: 401 });

  const result = await store.applyVerifiedEvent(event, "webhook");
  if (!result) return NextResponse.json({ message: "Unknown order." }, { status: 404 });
  if (result.changed) await afterStatusChange(result.order);
  return NextResponse.json({ ok: true, status: result.order.status, changed: result.changed });
}
