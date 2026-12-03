import { NextResponse } from "next/server";
import { getOrderStore, getPaymentProvider } from "@/lib/payments";
import { PAY_ITEMS } from "@/lib/payments/catalog";
import type { BillingDetails, Order } from "@/lib/payments/types";

const REQUIRED: (keyof BillingDetails)[] = ["fullName", "address", "city", "zip", "country", "state", "mobile", "email"];

export async function POST(req: Request) {
  let body: { itemId?: string; qty?: number; amount?: number; billing?: Partial<BillingDetails> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  // Price is always computed on the server from the verified catalogue.
  const item = PAY_ITEMS.find((i) => i.id === body.itemId);
  if (!item) return NextResponse.json({ message: "Please choose what you are paying for." }, { status: 422 });
  const qty = Math.max(1, Math.min(item.maxQty ?? 1, Math.floor(Number(body.qty) || 1)));
  const amountINR = item.unitAmountINR !== null ? item.unitAmountINR * qty : Number(body.amount);
  if (!Number.isFinite(amountINR) || amountINR < 1 || amountINR > 1_000_000) return NextResponse.json({ message: "Please enter a valid amount." }, { status: 422 });

  const billing = body.billing || {};
  const missing = REQUIRED.filter((k) => !String(billing[k] ?? "").trim());
  if (missing.length) return NextResponse.json({ message: "Please complete all billing fields.", missing }, { status: 422 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(billing.email))) return NextResponse.json({ message: "Please enter a valid email address." }, { status: 422 });

  const provider = getPaymentProvider();
  const store = getOrderStore();
  if (!provider || !store) {
    return NextResponse.json({ code: "PAYMENT_NOT_CONFIGURED", message: "Online payment is not available yet." }, { status: 503 });
  }

  const order: Order = {
    id: crypto.randomUUID(),
    purpose: item.id === "other" ? item.label : `${item.label}${qty > 1 ? ` × ${qty}` : ""}`,
    amountMinor: Math.round(amountINR * 100),
    currency: "INR",
    billing: billing as BillingDetails,
    status: "created",
    createdAt: new Date().toISOString(),
  };
  await store.create(order);
  const result = await provider.createPayment(order);
  await store.attachProviderRef(order.id, result.providerRef);
  // Status stays "created" until a verified webhook says otherwise.
  return NextResponse.json({ orderId: order.id, ...result });
}
