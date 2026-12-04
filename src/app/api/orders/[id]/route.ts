import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getOrderStore } from "@/lib/payments";

// Order status for the customer's status page. Requires the order's access token, and returns no
// personal details — only what is needed to show the outcome.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = new URL(req.url).searchParams.get("t") || "";
  const store = getOrderStore();
  const order = store ? await store.get(id) : null;
  const ok = order && token.length === order.accessToken.length && timingSafeEqual(Buffer.from(token), Buffer.from(order.accessToken));
  if (!order || !ok) return NextResponse.json({ message: "Order not found." }, { status: 404 });
  return NextResponse.json(
    {
      orderId: order.id,
      status: order.status,
      purpose: order.purpose,
      amountMinor: order.amountMinor,
      currency: order.currency,
      paymentRef: order.status === "paid" ? order.paymentRef : undefined,
      verifiedAt: order.verifiedAt,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
