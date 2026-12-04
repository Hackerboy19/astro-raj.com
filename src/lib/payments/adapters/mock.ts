import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { CreatePaymentResult, Order, PaymentProvider, VerifiedEvent } from "../types";

// TEST-ONLY provider for automated tests on a developer machine. It refuses to load on Vercel
// (any VERCEL environment variable present) so it can never take or fake a real payment.
// Its "webhook" is still HMAC-signed and goes through the same verification path as a real gateway.

export const MOCK_SECRET = () => process.env.PAYMENT_MOCK_SECRET || "";

export function mockAllowed() {
  return process.env.PAYMENT_MOCK_ALLOW === "1" && !process.env.VERCEL && !process.env.VERCEL_ENV && Boolean(MOCK_SECRET());
}

export function signMock(body: string) {
  return createHmac("sha256", MOCK_SECRET()).update(body).digest("hex");
}

export class MockProvider implements PaymentProvider {
  readonly id = "mock";

  async createPayment(order: Order): Promise<CreatePaymentResult> {
    const ref = `mock_${randomUUID().slice(0, 12)}`;
    return { kind: "redirect", providerRef: ref, url: `/payment/test-gateway?ref=${ref}&order=${order.id}&t=${order.accessToken}` };
  }

  async verifyWebhook(rawBody: string, headers: Headers): Promise<VerifiedEvent | null> {
    const sig = headers.get("x-mock-signature") || "";
    const expected = signMock(rawBody);
    if (!sig || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const b = JSON.parse(rawBody) as { ref?: string; payment?: string; outcome?: string };
    if (!b.ref || (b.outcome !== "paid" && b.outcome !== "failed")) return null;
    return { providerRef: b.ref, paymentRef: b.payment, status: b.outcome };
  }
}
