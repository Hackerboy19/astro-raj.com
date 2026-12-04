import type { Metadata } from "next";
import Link from "next/link";
import { getLeadStore } from "@/lib/leads/store";
import { getOrderStore } from "@/lib/payments";
import { businessReport } from "@/lib/admin/report";
import { trafficReport } from "@/lib/analytics/ga4-report";
import { LEAD_KINDS } from "@/lib/leads/types";
import { AdminGate } from "../AdminGate";

export const metadata: Metadata = { title: "Performance", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const pct = (r: number | null) => (r === null ? "—" : `${(r * 100).toFixed(1)}%`);
const money = (amount: number, currency: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ days?: string; error?: string }> }) {
  const { days: d, error } = await searchParams;
  const days = [7, 30, 90, 365].includes(Number(d)) ? Number(d) : 30;
  return (
    <AdminGate path="/admin/report" perm="report:view" title="Performance report" error={error}>
      {async () => {
        const [leads, orders, traffic] = await Promise.all([
          getLeadStore()?.list() ?? Promise.resolve([]),
          getOrderStore()?.list() ?? Promise.resolve([]),
          trafficReport(days),
        ]);
        const r = businessReport(leads, orders, days);
        const t = traffic && !("error" in traffic) ? traffic : null;
        const trafficNote = traffic === null ? "Not connected — set GA4_PROPERTY_ID and GA4_SERVICE_ACCOUNT_JSON" : "error" in traffic ? `GA4 error: ${traffic.error}` : null;
        const ga = (n: number | undefined) => (t ? (n ?? 0).toLocaleString("en-IN") : "—");
        const revenue = r.revenue.length ? r.revenue.map((x) => money(x.amount, x.currency)).join(" + ") : money(0, "INR");

        return (
          <div className="space-y-10" data-report>
            <div className="flex flex-wrap items-center gap-2">
              {[7, 30, 90, 365].map((n) => (
                <Link key={n} href={`/admin/report?days=${n}`} className={n === days ? "rounded-full bg-terracotta px-3.5 py-1.5 text-sm text-warm" : "rounded-full border border-brown/15 px-3.5 py-1.5 text-sm text-brown"}>
                  Last {n} days
                </Link>
              ))}
            </div>

            <Section title="Website traffic" note={trafficNote ?? "Source: Google Analytics 4"}>
              <Stat label="Website visitors" value={ga(t?.visitors)} />
              <Stat label="Service page visits" value={ga(t?.servicePageViews)} />
              <Stat label="WhatsApp clicks" value={ga(t?.events.click_whatsapp)} />
              <Stat label="Phone clicks" value={ga(t?.events.click_call)} />
            </Section>

            <Section title="Enquiries" note="Source: enquiry records saved by the website">
              <Stat label="Total enquiries" value={r.totalEnquiries} />
              <Stat label="Consultation requests" value={r.byKind.consultation} />
              <Stat label="Callback requests" value={r.byKind.callback} />
              <Stat label="Service enquiries" value={r.byKind.service} />
              <Stat label="Free-service requests" value={r.byKind.free_service} />
              <Stat label="Shop enquiries" value={r.byKind.shop} />
              <Stat label="Converted" value={r.converted} />
              <Stat label="Enquiry → converted" value={pct(r.leadConversionRate)} />
              {t && <Stat label="Visitor → enquiry" value={pct(t.visitors ? r.totalEnquiries / t.visitors : null)} />}
            </Section>

            <Section title="Payments" note="Only payments verified by the payment provider's signature count as revenue. Enquiries are never counted as sales.">
              <Stat label="Verified payments" value={r.verifiedPayments} />
              <Stat label="Actual revenue" value={revenue} />
              <Stat label="Payments started" value={r.ordersStarted} />
              <Stat label="Failed payments" value={r.failedPayments} />
              <Stat label="Payment conversion" value={pct(r.paymentConversionRate)} />
            </Section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Table title="Lead source" head={["Source / campaign", "Enquiries"]} rows={r.bySource.map(([k, v]) => [k, v])} />
              <Table title="Pages that generated enquiries" head={["Page", "Enquiries"]} rows={r.byPage.map(([k, v]) => [k, v])} />
              <Table title="Service-wise enquiry performance" head={["Service", "Enquiries", "Open", "Converted"]} rows={r.byService.map(([k, v]) => [k, v.total, v.open, v.converted])} />
              {t && <Table title="Most visited service pages (GA4)" head={["Page", "Views"]} rows={t.topServicePages.map((p) => [p.path, p.views])} />}
            </div>

            <p className="text-xs text-muted">
              Enquiry types: {Object.values(LEAD_KINDS).join(", ")}. Figures cover enquiries and orders created in the selected period.
            </p>
          </div>
        );
      }}
    </AdminGate>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-[1.6rem] text-brown">{title}</h2>
      <p className="mt-1 text-xs text-muted">{note}</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{children}</ul>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <li className="card p-4" data-metric={label}>
      <span className="block font-display text-[1.8rem] leading-none tabular-nums text-brown">{value}</span>
      <span className="mt-1.5 block text-xs text-muted">{label}</span>
    </li>
  );
}

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <section className="card overflow-hidden">
      <h3 className="border-b border-line px-5 py-3 text-sm font-semibold text-brown">{title}</h3>
      {rows.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted">No data for this period.</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-xs text-muted">
            <tr>{head.map((h, i) => <th key={h} className={`px-5 py-2 font-medium ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line/70">
                {r.map((c, j) => <td key={j} className={`px-5 py-2 ${j ? "text-right tabular-nums" : "text-brown"}`}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
