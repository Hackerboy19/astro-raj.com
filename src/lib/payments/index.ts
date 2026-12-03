import type { OrderStore, PaymentProvider } from "./types";

/**
 * Provider registry. Selected with PAYMENT_PROVIDER. Empty until the client confirms a gateway;
 * see ./adapters/README.md for how to add one (credentials go in environment variables only).
 */
const providers: Record<string, () => PaymentProvider> = {};

export function getPaymentProvider(): PaymentProvider | null {
  const id = process.env.PAYMENT_PROVIDER;
  if (!id || !providers[id]) return null;
  return providers[id]();
}

/** Order persistence. Wire a database-backed implementation here (e.g. Postgres via DATABASE_URL). */
export function getOrderStore(): OrderStore | null {
  return null;
}

export function paymentsReady() {
  return Boolean(getPaymentProvider() && getOrderStore());
}
