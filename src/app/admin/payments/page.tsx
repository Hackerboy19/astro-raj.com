import type { Metadata } from "next";
import { getOrderStore, paymentConfigGaps, paymentsReady } from "@/lib/payments";
import { AdminGate } from "../AdminGate";

export const metadata: Metadata = { title: "Payments", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const money = (minor: number, currency: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(minor / 100);
const TONE: Record<string, string> = { paid: "text-olive", failed: "text-terracotta-dark", pending: "text-brown", created: "text-muted", cancelled: "text-muted" };

export default async function PaymentsAdmin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AdminGate path="/admin/payments" perm="payments:view" title="Payments" error={error}>
      {async () => {
        const gaps = paymentConfigGaps();
        const orders = (await getOrderStore()?.list()) ?? [];
        return (
          <div className="space-y-8">
            <div className={`rounded-xl border p-5 text-sm ${paymentsReady() ? "border-olive/40 bg-olive/[0.06]" : "border-gold/50 bg-gold/[0.08]"}`} data-gateway-status>
              <p className="font-semibold text-brown">Online payment gateway: {paymentsReady() ? `active (${process.env.PAYMENT_PROVIDER})` : "BLOCKED — not configured"}</p>
              {gaps.length > 0 && <p className="mt-1 text-muted">Missing: {gaps.join(", ")}. Bank transfer / NEFT details remain available on the payment page.</p>}
            </div>
            {orders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-brown/20 bg-warm p-10 text-center text-muted">No online payments yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-line bg-warm">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="border-b border-line bg-sand/60 text-xs text-muted">
                    <tr>{["Created", "For", "Amount", "Status", "Customer", "Payment reference", "Verified", "Enquiry"].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-line/70 last:border-0">
                        <td className="whitespace-nowrap px-3 py-2.5 text-muted">{new Date(o.createdAt).toLocaleString("en-IN")}</td>
                        <td className="px-3 py-2.5">{o.purpose}</td>
                        <td className="px-3 py-2.5 tabular-nums">{money(o.amountMinor, o.currency)}</td>
                        <td className={`px-3 py-2.5 font-semibold capitalize ${TONE[o.status]}`}>{o.status}</td>
                        <td className="px-3 py-2.5">{o.billing.fullName}<span className="block text-xs text-muted">{o.billing.mobile}</span></td>
                        <td className="px-3 py-2.5 font-mono text-xs">{o.paymentRef ?? "—"}</td>
                        <td className="px-3 py-2.5 text-xs text-muted">{o.verifiedAt ? `${new Date(o.verifiedAt).toLocaleString("en-IN")} (${o.events.find((e) => e.type === "payment.paid")?.source ?? ""})` : "—"}</td>
                        <td className="px-3 py-2.5 font-mono text-xs">{o.enquiryId ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      }}
    </AdminGate>
  );
}
