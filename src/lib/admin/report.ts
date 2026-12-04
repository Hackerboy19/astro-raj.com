import { CLOSED_STATUSES, LEAD_KINDS, type Lead } from "@/lib/leads/types";
import type { Order } from "@/lib/payments/types";

/** Business figures computed only from stored enquiry and order records. */
export function businessReport(leads: Lead[], orders: Order[], days: number) {
  const since = Date.now() - days * 86_400_000;
  const L = leads.filter((l) => Date.parse(l.createdAt) >= since);
  const O = orders.filter((o) => Date.parse(o.createdAt) >= since);
  const paid = O.filter((o) => o.status === "paid");

  const count = <T,>(xs: T[], key: (x: T) => string) => {
    const m = new Map<string, number>();
    for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const sourceOf = (l: Lead) => {
    const u = l.source?.utm;
    if (u?.source || u?.campaign) return [u.source, u.medium, u.campaign].filter(Boolean).join(" / ");
    if (l.source?.referrer) return `Referral: ${l.source.referrer}`;
    return "Direct / not tagged";
  };

  const byService = new Map<string, { total: number; converted: number; open: number }>();
  for (const l of L) {
    const k = l.service ?? "On-call consultation (general)";
    const v = byService.get(k) ?? { total: 0, converted: 0, open: 0 };
    v.total += 1;
    if (l.status === "Converted") v.converted += 1;
    if (!CLOSED_STATUSES.includes(l.status)) v.open += 1;
    byService.set(k, v);
  }

  const revenueByCurrency = new Map<string, number>();
  for (const o of paid) revenueByCurrency.set(o.currency, (revenueByCurrency.get(o.currency) ?? 0) + o.amountMinor);

  return {
    totalEnquiries: L.length,
    byKind: Object.fromEntries(Object.keys(LEAD_KINDS).map((k) => [k, L.filter((l) => l.kind === k).length])) as Record<keyof typeof LEAD_KINDS, number>,
    converted: L.filter((l) => l.status === "Converted").length,
    notConverted: L.filter((l) => l.status === "Not Converted").length,
    leadConversionRate: L.length ? L.filter((l) => l.status === "Converted").length / L.length : null,
    bySource: count(L, sourceOf),
    byPage: count(L, (l) => l.source?.page ?? "Unknown"),
    byService: [...byService.entries()].sort((a, b) => b[1].total - a[1].total),
    ordersStarted: O.length,
    verifiedPayments: paid.length,
    failedPayments: O.filter((o) => o.status === "failed").length,
    revenue: [...revenueByCurrency.entries()].map(([currency, minor]) => ({ currency, amount: minor / 100 })),
    paymentConversionRate: O.length ? paid.length / O.length : null,
  };
}
