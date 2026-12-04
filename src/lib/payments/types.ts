// Payment architecture (each part replaceable on its own):
//   Checkout UI (src/components/checkout)  ->  POST /api/orders (order creation, server-side price)
//   -> PaymentProvider adapter (src/lib/payments/adapters/*)  ->  provider checkout
//   -> POST /api/payments/verify (checkout signature)  and/or  POST /api/payments/webhook (webhook signature)
//   -> OrderStore (transaction records)  ->  GET /api/orders/[id] (status shown to the customer)
// An order becomes "paid" only after a provider signature has been verified on the server.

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

export type OrderEvent = { at: string; type: string; source: "website" | "checkout-verify" | "webhook" | "admin" };

export type Order = {
  id: string;
  purpose: string;
  itemId: string;
  qty: number;
  amountMinor: number; // paise / cents
  currency: Currency;
  billing: BillingDetails;
  status: OrderStatus;
  provider?: string;
  /** The provider's order reference (e.g. Razorpay order_id). */
  providerRef?: string;
  /** The provider's payment / transaction reference, saved once verified. */
  paymentRef?: string;
  /** Links a payment to a website enquiry, e.g. a tarot request. */
  enquiryId?: string;
  /** Random secret so only the customer who created the order can see its status page. */
  accessToken: string;
  events: OrderEvent[];
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
};

export type CreatePaymentResult =
  | { kind: "redirect"; url: string; providerRef: string }
  | { kind: "client"; provider: string; payload: Record<string, unknown>; providerRef: string };

export type VerifiedEvent = { providerRef: string; paymentRef?: string; status: Extract<OrderStatus, "paid" | "failed">; eventId?: string };

export interface PaymentProvider {
  readonly id: string;
  createPayment(order: Order): Promise<CreatePaymentResult>;
  /** Must verify the provider's webhook signature. Return null if the request is not authentic. */
  verifyWebhook(rawBody: string, headers: Headers): Promise<VerifiedEvent | null>;
  /** Optional: verify the signature the provider's checkout returns to the browser. */
  verifyCheckout?(data: Record<string, unknown>): Promise<VerifiedEvent | null>;
}

export interface OrderStore {
  create(order: Order): Promise<Order>;
  get(id: string): Promise<Order | null>;
  list(): Promise<Order[]>;
  attachProviderRef(id: string, provider: string, providerRef: string): Promise<void>;
  /** Only called after signature verification. Returns the order and whether its status changed. */
  applyVerifiedEvent(event: VerifiedEvent, source: OrderEvent["source"]): Promise<{ order: Order; changed: boolean } | null>;
}
