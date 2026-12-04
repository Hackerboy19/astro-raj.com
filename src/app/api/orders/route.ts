import { NextResponse } from "next/server";
import { randomBytes, randomUUID } from "node:crypto";
import { getOrderStore, getPaymentProvider } from "@/lib/payments";
import { PAY_ITEMS } from "@/lib/payments/catalog";
import { markLeadPaymentPending } from "@/lib/payments/effects";
import type { BillingDetails, Order } from "@/lib/payments/types";
import { ENQUIRY_ID } from "@/lib/leads/types";
import { clientIp, rateLimited } from "@/lib/security";

const REQUIRED: (keyof BillingDetails)[] = ["fullName", "address", "city", "zip", "country", "state", "mobile", "email"];

export async function POST(req: Request) {
  let body: { itemId?: string; qty?: number; amount?: number; billing?: Partial<BillingDetails>; enquiryId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
  if (rateLimited(`order:${clientIp(req)}`, 10)) return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429 });

  // Price is always computed on the server from the verified catalogue.
  const item = PAY_ITEMS.find((i) => i.id === body.itemId);
  if (!item) return NextResponse.json({ message: "Please choose what you are paying for." }, { status: 422 });
  const qty = Math.max(1, Math.min(item.maxQty ?? 1, Math.floor(Number(body.qty) || 1)));
  const amountINR = item.unitAmountINR !== null ? item.unitAmountINR * qty : Math.round(Number(body.amount));
  if (!Number.isFinite(amountINR) || amountINR < 1 || amountINR > 1_000_000) return NextResponse.json({ message: "Please enter a valid amount." }, { status: 422 });

  const raw = body.billing || {};
  const billing = Object.fromEntries(REQUIRED.map((k) => [k, String(raw[k] ?? "").trim().slice(0, 200)])) as BillingDetails;
  const missing = REQUIRED.filter((k) => !billing[k]);
  if (missing.length) return NextResponse.json({ message: "Please complete all billing fields.", missing }, { status: 422 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(billing.email)) return NextResponse.json({ message: "Please enter a valid email address." }, { status: 422 });
  if (!/^[+0-9][0-9\s-]{7,15}$/.test(billing.mobile)) return NextResponse.json({ message: "Please enter a valid mobile number." }, { status: 422 });
  const enquiryId = body.enquiryId && ENQUIRY_ID.test(body.enquiryId) ? body.enquiryId : undefined;

  const provider = getPaymentProvider();
  const store = getOrderStore();
  if (!provider || !store) {
    return NextResponse.json({ code: "PAYMENT_NOT_CONFIGURED", message: "Online payment is not available yet." }, { status: 503 });
  }

  const now = new Date().toISOString();
  const order: Order = {
    id: randomUUID(),
    itemId: item.id,
    qty,
    purpose: item.id === "other" ? item.label : `${item.label}${qty > 1 ? ` × ${qty}` : ""}`,
    amountMinor: Math.round(amountINR * 100),
    currency: "INR",
    billing,
    status: "created",
    ...(enquiryId ? { enquiryId } : {}),
    accessToken: randomBytes(18).toString("base64url"),
    events: [{ at: now, type: "order.created", source: "website" }],
    createdAt: now,
    updatedAt: now,
  };
  await store.create(order);
  let result;
  try {
    result = await provider.createPayment(order);
  } catch {
    return NextResponse.json({ message: "The payment gateway could not start this payment." }, { status: 502 });
  }
  await store.attachProviderRef(order.id, provider.id, result.providerRef);
  if (enquiryId) await markLeadPaymentPending(enquiryId, order.id);

  // Status stays "pending" until the server verifies a provider signature.
  return NextResponse.json({
    orderId: order.id,
    statusUrl: `/payment/status?order=${order.id}&t=${order.accessToken}`,
    amountMinor: order.amountMinor,
    currency: order.currency,
    ...result,
  });
}
