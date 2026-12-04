import type { Metadata } from "next";
import { can, teamMembers } from "@/lib/admin/auth";
import { getLeadStore } from "@/lib/leads/store";
import { AdminGate } from "../AdminGate";
import { LeadTable } from "./LeadTable";

export const metadata: Metadata = { title: "Enquiries", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<{ error?: string; id?: string }> }) {
  const { error, id } = await searchParams;
  return (
    <AdminGate path="/admin/leads" perm="leads:view" title="Enquiries" error={error}>
      {async (user) => {
        const store = getLeadStore();
        if (!store) {
          return (
            <p className="rounded-xl border border-dashed border-brown/25 bg-warm p-8 text-center text-muted">
              Lead storage is not configured. Set <code className="font-mono text-brown">BLOB_READ_WRITE_TOKEN</code> to record and manage enquiries.
            </p>
          );
        }
        const leads = await store.list();
        return <LeadTable initial={leads} team={teamMembers()} canExport={can(user, "leads:export")} openId={id} />;
      }}
    </AdminGate>
  );
}
