import { NextResponse } from "next/server";
import { getOrderStore, getPaymentProvider } from "@/lib/payments";

// Orders become "paid" only here, after the provider adapter verifies the webhook signature.
export async function POST(req: Request) {
  const provider = getPaymentProvider();
  const store = getOrderStore();
  if (!provider || !store) return NextResponse.json({ message: "Payments not configured." }, { status: 501 });

  const raw = await req.text();
  const event = await provider.verifyWebhook(raw, req.headers);
  if (!event) return NextResponse.json({ message: "Invalid signature." }, { status: 401 });

  await store.setStatusByProviderRef(event.providerRef, event.status);
  return NextResponse.json({ ok: true });
}
