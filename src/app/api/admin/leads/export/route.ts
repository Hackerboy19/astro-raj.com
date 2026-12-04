import { requirePermission, teamMembers } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { getLeadStore } from "@/lib/leads/store";
import { LEAD_KINDS } from "@/lib/leads/types";
import { filterLeads } from "@/lib/leads/filter";

// CSV export for owner and manager roles only. Every export is written to the audit log.
export async function GET(req: Request) {
  const user = await requirePermission("leads:export");
  if (!user) return new Response("Not authorised.", { status: 403 });
  const store = getLeadStore();
  if (!store) return new Response("Lead storage is not configured.", { status: 503 });

  const params = Object.fromEntries(new URL(req.url).searchParams);
  const leads = filterLeads(await store.list(), params);
  const names = Object.fromEntries(teamMembers().map((m) => [m.username, m.name]));

  // Prefix cells that a spreadsheet would treat as formulas.
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ["Enquiry ID", "Submitted", "Type", "Name", "Phone", "Email", "Service", "Concern", "Preferred date", "Preferred time", "Source page", "Landing page", "Referrer", "UTM source", "UTM medium", "UTM campaign", "Status", "Assigned to", "Follow-up date", "Contact attempts", "Notes"];
  const rows = leads.map((l) => [
    l.id, l.createdAt, LEAD_KINDS[l.kind], l.name, l.phone, l.email ?? "", l.service ?? "", l.concern, l.preferredDate ?? "", l.preferredTime ?? "",
    l.source?.page ?? "", l.source?.landingPage ?? "", l.source?.referrer ?? "", l.source?.utm?.source ?? "", l.source?.utm?.medium ?? "", l.source?.utm?.campaign ?? "",
    l.status, l.assignedTo ? names[l.assignedTo] ?? l.assignedTo : "", l.followUpAt ?? "", (l.contactAttempts ?? []).length, l.notes.map((n) => n.text).join(" | "),
  ]);
  const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  await audit(user.username, `Exported ${leads.length} enquiries`);
  const day = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="astro-raj-enquiries-${day}.csv"`,
      "cache-control": "no-store",
    },
  });
}
