import { createHmac, timingSafeEqual } from "node:crypto";
import type { CreatePaymentResult, Order, PaymentProvider, VerifiedEvent } from "../types";

// Razorpay adapter (Orders API + Standard Checkout). Not active until the client confirms Razorpay
// and sets PAYMENT_PROVIDER=razorpay with RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET.
// The key secret and webhook secret never leave the server; only the public key id reaches the browser.

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export class RazorpayProvider implements PaymentProvider {
  readonly id = "razorpay";
  constructor(private keyId: string, private keySecret: string, private webhookSecret: string) {}

  static fromEnv() {
    const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret, RAZORPAY_WEBHOOK_SECRET: hook } = process.env;
    return id && secret && hook ? new RazorpayProvider(id, secret, hook) : null;
  }

  private base() {
    // A different API base is accepted only when explicitly allowed (local tests against a mock server).
    return process.env.RAZORPAY_API_BASE_ALLOW === "1" && process.env.RAZORPAY_API_BASE ? process.env.RAZORPAY_API_BASE : "https://api.razorpay.com";
  }

  async createPayment(order: Order): Promise<CreatePaymentResult> {
    const res = await fetch(`${this.base()}/v1/orders`, {
      method: "POST",
      headers: { authorization: `Basic ${Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64")}`, "content-type": "application/json" },
      body: JSON.stringify({ amount: order.amountMinor, currency: order.currency, receipt: order.id.slice(0, 40), notes: { orderId: order.id, purpose: order.purpose } }),
    });
    if (!res.ok) throw new Error(`Razorpay order creation failed (${res.status})`);
    const rz = (await res.json()) as { id: string; amount: number; currency: string };
    return {
      kind: "client",
      provider: this.id,
      providerRef: rz.id,
      payload: {
        key: this.keyId,
        order_id: rz.id,
        amount: rz.amount,
        currency: rz.currency,
        name: "Astro Raj",
        description: order.purpose,
        prefill: { name: order.billing.fullName, email: order.billing.email, contact: order.billing.mobile },
        theme: { color: "#A95732" },
      },
    };
  }

  /** Signature returned by Checkout: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
  async verifyCheckout(data: Record<string, unknown>): Promise<VerifiedEvent | null> {
    const orderId = String(data.razorpay_order_id ?? "");
    const paymentId = String(data.razorpay_payment_id ?? "");
    const signature = String(data.razorpay_signature ?? "");
    if (!orderId || !paymentId || !signature) return null;
    const expected = createHmac("sha256", this.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
    return same(expected, signature) ? { providerRef: orderId, paymentRef: paymentId, status: "paid" } : null;
  }

  /** Webhook: HMAC_SHA256(raw body, webhook secret) in the X-Razorpay-Signature header. */
  async verifyWebhook(rawBody: string, headers: Headers): Promise<VerifiedEvent | null> {
    const signature = headers.get("x-razorpay-signature") || "";
    const expected = createHmac("sha256", this.webhookSecret).update(rawBody).digest("hex");
    if (!signature || !same(expected, signature)) return null;
    const body = JSON.parse(rawBody) as { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string } }; order?: { entity?: { id?: string } } } };
    const pay = body.payload?.payment?.entity;
    const orderRef = pay?.order_id || body.payload?.order?.entity?.id;
    if (!orderRef) return null;
    if (body.event === "payment.captured" || body.event === "order.paid") return { providerRef: orderRef, paymentRef: pay?.id, status: "paid" };
    if (body.event === "payment.failed") return { providerRef: orderRef, paymentRef: pay?.id, status: "failed" };
    return null;
  }
}
