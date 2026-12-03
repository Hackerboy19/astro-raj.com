// Payment architecture: UI -> order API -> provider adapter -> webhook verification -> order status.
// No gateway was verified on astro-raj.com (it says "payment gateway" without naming one), so no provider
// is registered. Add one under ./adapters and register it in ./index.ts once the client confirms the gateway.

export type Currency = "INR" | "USD";

export type BillingDetails = {
  fullName: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  state: string;
  mobile: string;
  email: string;
};

export type OrderStatus = "created" | "pending" | "paid" | "failed" | "cancelled";

export type Order = {
  id: string;
  purpose: string;
  amountMinor: number; // paise / cents
  currency: Currency;
  billing: BillingDetails;
  status: OrderStatus;
  providerRef?: string;
  createdAt: string;
};

export type CreatePaymentResult =
  | { kind: "redirect"; url: string; providerRef: string }
  | { kind: "client"; payload: Record<string, unknown>; providerRef: string };

export interface PaymentProvider {
  readonly id: string;
  createPayment(order: Order): Promise<CreatePaymentResult>;
  /** Must verify the provider's signature. Return null if the request is not authentic. */
  verifyWebhook(rawBody: string, headers: Headers): Promise<{ providerRef: string; status: Extract<OrderStatus, "paid" | "failed"> } | null>;
}

/** Persistence for orders. Needs a real database — no in-memory fallback, so orders are never lost or faked. */
export interface OrderStore {
  create(order: Order): Promise<Order>;
  attachProviderRef(id: string, providerRef: string): Promise<void>;
  /** Only called after webhook signature verification. */
  setStatusByProviderRef(providerRef: string, status: OrderStatus): Promise<void>;
}
