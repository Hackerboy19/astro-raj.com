import type { Metadata } from "next";
import { recentAudit } from "@/lib/admin/audit";
import { AdminGate } from "../AdminGate";

export const metadata: Metadata = { title: "Activity log", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AdminGate path="/admin/activity" perm="audit:view" title="Activity log" error={error}>
      {async () => {
        const entries = await recentAudit(200);
        return entries.length === 0 ? (
          <p className="rounded-xl border border-dashed border-brown/20 bg-warm p-10 text-center text-muted">No admin activity recorded yet.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-warm text-sm" data-audit>
            {entries.map((e, i) => (
              <li key={i} className="flex flex-wrap gap-x-4 px-4 py-2.5">
                <span className="w-44 shrink-0 text-muted">{new Date(e.at).toLocaleString("en-IN")}</span>
                <span className="w-28 shrink-0 font-medium text-brown">{e.by}</span>
                <span className="text-brown/85">{e.action}{e.target ? <code className="ml-2 font-mono text-xs text-terracotta-dark">{e.target}</code> : null}</span>
              </li>
            ))}
          </ul>
        );
      }}
    </AdminGate>
  );
}
