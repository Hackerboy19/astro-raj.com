import { createHash } from "node:crypto";
import type { DocStore } from "@/lib/store/docs";
import type { Order, OrderEvent, OrderStore, VerifiedEvent } from "./types";

const ORDER_ID = /^[0-9a-f-]{36}$/;
const refKey = (provider: string, ref: string) => `order-refs/${createHash("sha256").update(`${provider}|${ref}`).digest("hex").slice(0, 40)}.json`;

/** Transaction records as private documents: orders/<id>.json plus a provider-reference index. */
export class DocOrderStore implements OrderStore {
  constructor(private docs: DocStore, private provider: string) {}

  async create(order: Order) {
    await this.docs.put(`orders/${order.id}.json`, order, { create: true });
    return order;
  }

  async get(id: string) {
    if (!ORDER_ID.test(id)) return null;
    return this.docs.get<Order>(`orders/${id}.json`);
  }

  async list() {
    return (await this.docs.list<Order>("orders/")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async attachProviderRef(id: string, provider: string, providerRef: string) {
    const order = await this.get(id);
    if (!order) return;
    const at = new Date().toISOString();
    await this.docs.put(`orders/${id}.json`, { ...order, provider, providerRef, status: "pending", updatedAt: at, events: [...order.events, { at, type: "payment.initiated", source: "website" }] } satisfies Order);
    await this.docs.put(refKey(provider, providerRef), { orderId: id });
  }

  async applyVerifiedEvent(event: VerifiedEvent, source: OrderEvent["source"]) {
    const idx = await this.docs.get<{ orderId: string }>(refKey(this.provider, event.providerRef));
    const order = idx ? await this.get(idx.orderId) : null;
    if (!order) return null;
    // Idempotent, and a paid order is never downgraded by a later failure event (e.g. an earlier failed attempt).
    if (order.status === "paid" || order.status === event.status) return { order, changed: false };
    const at = new Date().toISOString();
    const next: Order = {
      ...order,
      status: event.status,
      ...(event.paymentRef ? { paymentRef: event.paymentRef } : {}),
      ...(event.status === "paid" ? { verifiedAt: at } : {}),
      updatedAt: at,
      events: [...order.events, { at, type: `payment.${event.status}`, source }],
    };
    await this.docs.put(`orders/${order.id}.json`, next);
    return { order: next, changed: true };
  }
}
