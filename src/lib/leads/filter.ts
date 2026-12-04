import { isFollowUpDue, type Lead } from "./types";

export type LeadFilters = { q?: string; status?: string; kind?: string; service?: string; assigned?: string; due?: string; campaign?: string };

/** Shared by the dashboard and the CSV export so an export contains exactly what is on screen. */
export function filterLeads(leads: Lead[], f: LeadFilters) {
  const q = (f.q ?? "").trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  return leads.filter((l) => {
    if (f.status && f.status !== "All" && l.status !== f.status) return false;
    if (f.kind && f.kind !== "all" && l.kind !== f.kind) return false;
    if (f.service && (l.service ?? "") !== f.service) return false;
    if (f.assigned === "unassigned" ? Boolean(l.assignedTo) : f.assigned && l.assignedTo !== f.assigned) return false;
    if (f.due === "1" && !isFollowUpDue(l)) return false;
    if (f.campaign && (l.source?.utm?.campaign ?? l.source?.utm?.source ?? "") !== f.campaign) return false;
    if (q) {
      const hay = [l.id, l.name, l.email, l.service, l.concern].join(" ").toLowerCase();
      const phoneHit = digits.length >= 4 && l.phone.replace(/\D/g, "").includes(digits);
      if (!hay.includes(q) && !phoneHit) return false;
    }
    return true;
  });
}
