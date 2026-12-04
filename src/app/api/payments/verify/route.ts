import { NextResponse } from "next/server";
import { getOrderStore, getPaymentProvider } from "@/lib/payments";
import { afterStatusChange } from "@/lib/payments/effects";

// Verifies the signature a provider's checkout hands back to the browser. The browser cannot mark an
// order paid: without a valid signature (computed with the server-side secret) nothing changes.
export async function POST(req: Request) {
  const provider = getPaymentProvider();
  const store = getOrderStore();
  if (!provider?.verifyCheckout || !store) return NextResponse.json({ message: "Payments not configured." }, { status: 501 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const event = await provider.verifyCheckout(body);
  if (!event) return NextResponse.json({ verified: false, message: "Payment could not be verified." }, { status: 400 });
  const result = await store.applyVerifiedEvent(event, "checkout-verify");
  if (!result) return NextResponse.json({ verified: false, message: "Order not found." }, { status: 404 });
  if (result.changed) await afterStatusChange(result.order);
  return NextResponse.json({ verified: true, status: result.order.status });
}
