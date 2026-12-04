import { notifyPayment } from "@/lib/notify";
import { getLeadStore } from "@/lib/leads/store";
import type { Order } from "./types";

const money = (o: Order) => new Intl.NumberFormat("en-IN", { style: "currency", currency: o.currency }).format(o.amountMinor / 100);

/** Runs once per real status change (verified paid / failed): emails and the linked enquiry's record. */
export async function afterStatusChange(order: Order) {
  if (order.status !== "paid" && order.status !== "failed") return;
  await notifyPayment(order, order.status).catch(() => {});
  if (!order.enquiryId) return;
  const leads = getLeadStore();
  const text =
    order.status === "paid"
      ? `Verified payment ${money(order)} for ${order.purpose} (order ${order.id}, payment ref ${order.paymentRef ?? "—"}).`
      : `Payment attempt failed for ${order.purpose} (order ${order.id}).`;
  await leads
    ?.update(order.enquiryId, "website", order.status === "paid" ? "Verified payment received" : "Payment attempt failed", (l) => ({
      ...l,
      notes: [...l.notes, { at: new Date().toISOString(), text, by: "Payment system" }],
    }))
    .catch(() => {});
}

/** When an order is started for an enquiry, the enquiry moves to Payment Pending (unless already further on). */
export async function markLeadPaymentPending(enquiryId: string, orderId: string) {
  const leads = getLeadStore();
  await leads
    ?.update(enquiryId, "website", "Payment started on the website", (l) => ({
      ...l,
      status: ["New", "Contacted", "Follow-up Required", "Availability Confirmed"].includes(l.status) ? "Payment Pending" : l.status,
      notes: [...l.notes, { at: new Date().toISOString(), text: `Customer started payment (order ${orderId}).`, by: "Payment system" }],
    }))
    .catch(() => {});
}
