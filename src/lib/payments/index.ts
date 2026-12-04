import { getDocStore } from "@/lib/store/docs";
import { DocOrderStore } from "./order-store";
import { RazorpayProvider } from "./adapters/razorpay";
import { MockProvider, mockAllowed } from "./adapters/mock";
import type { OrderStore, PaymentProvider } from "./types";

/**
 * Provider registry, selected with PAYMENT_PROVIDER. Swapping or removing a gateway changes only this
 * map and the adapter file — the checkout UI, order records and customer records stay the same.
 */
const providers: Record<string, () => PaymentProvider | null> = {
  razorpay: () => RazorpayProvider.fromEnv(),
  mock: () => (mockAllowed() ? new MockProvider() : null),
};

export function getPaymentProvider(): PaymentProvider | null {
  const id = process.env.PAYMENT_PROVIDER || "";
  return providers[id]?.() ?? null;
}

export function getOrderStore(): OrderStore | null {
  const docs = getDocStore();
  const provider = process.env.PAYMENT_PROVIDER || "none";
  return docs ? new DocOrderStore(docs, provider) : null;
}

export function paymentsReady() {
  return Boolean(getPaymentProvider() && getOrderStore());
}

/** What is missing, for the admin screen (names only — never values). */
export function paymentConfigGaps() {
  const gaps: string[] = [];
  const id = process.env.PAYMENT_PROVIDER;
  if (!id) gaps.push("PAYMENT_PROVIDER (gateway not chosen by the client)");
  if (id === "razorpay") for (const k of ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET"]) if (!process.env[k]) gaps.push(k);
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.LEADS_FS_DIR) gaps.push("BLOB_READ_WRITE_TOKEN (transaction storage)");
  return gaps;
}
