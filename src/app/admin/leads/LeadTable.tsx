"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, Loader2, Phone, Search, X } from "lucide-react";
import clsx from "clsx";
import {
  CONTACT_OUTCOMES,
  LEAD_KINDS,
  LEAD_STATUSES,
  isFollowUpDue,
  type Lead,
  type LeadKind,
  type LeadStatus,
} from "@/lib/leads/types";
import { filterLeads, type LeadFilters } from "@/lib/leads/filter";
import type { AdminUser } from "@/lib/admin/auth";

const TONE: Record<LeadStatus, string> = {
  New: "bg-terracotta/10 text-terracotta-dark border-terracotta/30",
  Contacted: "bg-gold/10 text-brown border-gold/40",
  "Follow-up Required": "bg-gold/20 text-brown border-gold/60",
  "Availability Confirmed": "bg-olive/10 text-olive border-olive/40",
  "Payment Pending": "bg-sand text-brown border-brown/25",
  Converted: "bg-olive/20 text-olive border-olive/50",
  "Not Converted": "bg-brown/5 text-muted border-brown/20",
};

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const campaignOf = (l: Lead) => l.source?.utm?.campaign || l.source?.utm?.source || "";

export function LeadTable({ initial, team, canExport, openId }: { initial: Lead[]; team: AdminUser[]; canExport: boolean; openId?: string }) {
  const [leads, setLeads] = useState(initial);
  const [filters, setFilters] = useState<LeadFilters>({ status: "All", kind: "all" });
  const [openLead, setOpenLead] = useState<string | null>(openId && initial.some((l) => l.id === openId) ? openId : null);
  const names = useMemo(() => Object.fromEntries(team.map((m) => [m.username, m.name])), [team]);

  const shown = useMemo(() => filterLeads(leads, filters), [leads, filters]);
  const services = useMemo(() => [...new Set(leads.map((l) => l.service).filter(Boolean) as string[])].sort(), [leads]);
  const campaigns = useMemo(() => [...new Set(leads.map(campaignOf).filter(Boolean))].sort(), [leads]);

  // All figures are counted from the stored enquiry records.
  const stats = [
    { label: "Total enquiries", value: leads.length, set: { status: "All", due: undefined } },
    { label: "New", value: leads.filter((l) => l.status === "New").length, set: { status: "New", due: undefined } },
    { label: "Contacted", value: leads.filter((l) => l.status === "Contacted").length, set: { status: "Contacted", due: undefined } },
    { label: "Follow-ups due", value: leads.filter((l) => isFollowUpDue(l)).length, set: { status: "All", due: "1" } },
    { label: "Converted", value: leads.filter((l) => l.status === "Converted").length, set: { status: "Converted", due: undefined } },
    { label: "Not converted", value: leads.filter((l) => l.status === "Not Converted").length, set: { status: "Not Converted", due: undefined } },
  ];

  const exportHref = `/api/admin/leads/export?${new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]).toString()}`;
  const current = leads.find((l) => l.id === openLead) ?? null;

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Enquiry overview">
        {stats.map((s) => (
          <li key={s.label}>
            <button
              type="button"
              data-stat={s.label}
              onClick={() => setFilters((f) => ({ ...f, ...s.set }))}
              className="card w-full p-4 text-left transition-colors hover:border-gold/60"
            >
              <span className="block font-display text-[2rem] leading-none text-brown tabular-nums">{s.value}</span>
              <span className="mt-1.5 block text-xs text-muted">{s.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap items-end gap-3">
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="lead-q" className="sr-only">Search enquiries</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="lead-q"
            value={filters.q ?? ""}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search by ID, name, phone, service or text"
            className="w-full rounded-xl border border-brown/15 bg-warm py-2.5 pl-9 pr-3 text-sm text-brown outline-none focus:border-terracotta/60"
          />
        </div>
        <Pick label="Status" value={filters.status ?? "All"} onChange={(v) => setFilters({ ...filters, status: v })} options={[["All", "All statuses"], ...LEAD_STATUSES.map((s) => [s, s] as [string, string])]} />
        <Pick label="Type" value={filters.kind ?? "all"} onChange={(v) => setFilters({ ...filters, kind: v })} options={[["all", "All types"], ...Object.entries(LEAD_KINDS)]} />
        <Pick label="Service" value={filters.service ?? ""} onChange={(v) => setFilters({ ...filters, service: v || undefined })} options={[["", "All services"], ...services.map((s) => [s, s] as [string, string])]} />
        <Pick label="Assigned" value={filters.assigned ?? ""} onChange={(v) => setFilters({ ...filters, assigned: v || undefined })} options={[["", "Anyone"], ["unassigned", "Unassigned"], ...team.map((m) => [m.username, m.name] as [string, string])]} />
        {campaigns.length > 0 && (
          <Pick label="Campaign" value={filters.campaign ?? ""} onChange={(v) => setFilters({ ...filters, campaign: v || undefined })} options={[["", "All sources"], ...campaigns.map((c) => [c, c] as [string, string])]} />
        )}
        <label className="flex items-center gap-2 pb-2.5 text-sm text-brown">
          <input type="checkbox" checked={filters.due === "1"} onChange={(e) => setFilters({ ...filters, due: e.target.checked ? "1" : undefined })} className="size-4 accent-[var(--color-terracotta)]" />
          Follow-ups due
        </label>
        {canExport && (
          <a href={exportHref} className="btn-ghost !py-2.5 text-sm" download>
            <Download className="size-4" aria-hidden /> Export CSV
          </a>
        )}
      </div>

      <p className="mt-4 text-xs text-muted" aria-live="polite">
        Showing {shown.length} of {leads.length}
      </p>

      {shown.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-brown/20 bg-warm p-10 text-center text-muted">
          {leads.length === 0 ? "No enquiries yet. They appear here as soon as a form on the website is used." : "No enquiries match these filters."}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-warm">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="border-b border-line bg-sand/60 text-xs text-muted">
              <tr>
                {["Enquiry ID", "Submitted", "Customer", "Phone", "Service", "Concern", "Source page", "Campaign", "Status", "Assigned", "Follow-up"].map((h) => (
                  <th key={h} scope="col" className="px-3 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((l) => (
                <tr key={l.id} className={clsx("border-b border-line/70 align-top last:border-0 hover:bg-sand/40", isFollowUpDue(l) && "bg-gold/[0.06]")}>
                  <td className="px-3 py-3">
                    <button type="button" onClick={() => setOpenLead(l.id)} className="font-mono text-[0.82rem] tracking-wide text-terracotta-dark underline-offset-2 hover:underline" data-open-lead={l.id}>
                      {l.id}
                    </button>
                    <span className="mt-0.5 block text-[0.7rem] text-muted">{LEAD_KINDS[l.kind]}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted">{fmt(l.createdAt)}</td>
                  <td className="px-3 py-3 font-medium text-brown">{l.name}</td>
                  <td className="whitespace-nowrap px-3 py-3"><a href={`tel:${l.phone.replace(/\s/g, "")}`} className="hover:text-terracotta">{l.phone}</a></td>
                  <td className="px-3 py-3">{l.service ?? "On-call consultation"}</td>
                  <td className="max-w-[240px] px-3 py-3 text-muted"><span className="line-clamp-2">{l.concern}</span></td>
                  <td className="px-3 py-3 text-xs text-muted">{l.source?.page ?? "—"}</td>
                  <td className="px-3 py-3 text-xs text-muted">{campaignOf(l) || (l.source?.referrer ? `ref: ${l.source.referrer}` : "Direct / unknown")}</td>
                  <td className="px-3 py-3"><span className={clsx("inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold", TONE[l.status])}>{l.status}</span></td>
                  <td className="px-3 py-3 text-xs">{l.assignedTo ? names[l.assignedTo] ?? l.assignedTo : <span className="text-muted">—</span>}</td>
                  <td className={clsx("whitespace-nowrap px-3 py-3 text-xs", isFollowUpDue(l) ? "font-semibold text-terracotta-dark" : "text-muted")}>{l.followUpAt ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {current && (
          <LeadDrawer
            key={current.id}
            lead={current}
            team={team}
            names={names}
            onClose={() => setOpenLead(null)}
            onSaved={(l) => setLeads((ls) => ls.map((x) => (x.id === l.id ? l : x)))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  const id = `f-${label.toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="block text-xs text-muted">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 rounded-xl border border-brown/15 bg-warm px-3 py-2.5 text-sm text-brown">
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </div>
  );
}

function LeadDrawer({ lead, team, names, onClose, onSaved }: { lead: Lead; team: AdminUser[]; names: Record<string, string>; onClose: () => void; onSaved: (l: Lead) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [attempt, setAttempt] = useState({ channel: "Phone", outcome: CONTACT_OUTCOMES[0] as string, note: "" });

  async function act(action: string, body: Record<string, unknown>) {
    setBusy(action);
    setError(null);
    try {
      const res = await fetch("/api/admin/leads", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: lead.id, action, ...body }) });
      const data = (await res.json().catch(() => ({}))) as { lead?: Lead; message?: string };
      if (!res.ok || !data.lead) throw new Error(data.message || "Update failed.");
      onSaved(data.lead);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  const row = (k: string, v?: string | null) => v ? (<div className="grid grid-cols-[130px_1fr] gap-3 py-1.5"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-line text-brown">{v}</dd></div>) : null;
  const utm = lead.source?.utm;

  return (
    <motion.div className="fixed inset-0 z-[80] flex justify-end bg-brown/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-title"
        className="h-full w-full max-w-[560px] overflow-y-auto bg-ivory p-6 shadow-lift sm:p-8"
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <code className="font-mono text-sm tracking-wider text-terracotta-dark">{lead.id}</code>
            <h2 id="lead-title" className="mt-1 font-display text-[1.8rem] leading-tight text-brown">{lead.name}</h2>
            <p className="text-sm text-muted">{LEAD_KINDS[lead.kind as LeadKind]}{lead.service ? ` · ${lead.service}` : ""}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full border border-brown/15 hover:bg-sand"><X className="size-4" /></button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="btn-primary !py-2 text-sm"><Phone className="size-4" aria-hidden /> Call {lead.phone}</a>
          <a href={`https://wa.me/${lead.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2 text-sm">WhatsApp</a>
          {lead.email && <a href={`mailto:${lead.email}`} className="btn-ghost !py-2 text-sm">Email</a>}
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg border border-terracotta/30 bg-terracotta/5 p-3 text-sm text-brown">{error}</p>}

        <dl className="mt-6 border-t border-line pt-4 text-sm">
          {row("Concern", lead.concern)}
          {Object.entries(lead.details ?? {}).map(([k, v]) => <div key={k}>{row(k, v)}</div>)}
          {row("Message", lead.message)}
          {row("Email", lead.email)}
          {row("Preferred date", lead.preferredDate)}
          {row("Preferred time", lead.preferredTime)}
          {row("Submitted", fmt(lead.createdAt))}
          {row("Source page", lead.source?.page)}
          {row("Landing page", lead.source?.landingPage)}
          {row("Referrer", lead.source?.referrer)}
          {row("Campaign", utm ? [utm.source, utm.medium, utm.campaign, utm.term, utm.content].filter(Boolean).join(" / ") : undefined)}
          {row("Consent", lead.consent ? `Given ${fmt(lead.consent.at)}` : "Not recorded (enquiry predates consent capture)")}
        </dl>

        <section className="mt-6 grid grid-cols-1 gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <label htmlFor="d-status" className="text-xs text-muted">Lead status</label>
            <select id="d-status" value={lead.status} disabled={!!busy} onChange={(e) => act("status", { status: e.target.value })} className="mt-1 w-full rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm">
              {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <p className="mt-1 text-[0.7rem] leading-snug text-muted">Use “Availability Confirmed” only after a time has been agreed with the customer.</p>
          </div>
          <div>
            <label htmlFor="d-assign" className="text-xs text-muted">Assigned to</label>
            <select id="d-assign" value={lead.assignedTo ?? ""} disabled={!!busy} onChange={(e) => act("assign", { assignedTo: e.target.value })} className="mt-1 w-full rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm">
              <option value="">Unassigned</option>
              {team.map((m) => <option key={m.username} value={m.username}>{m.name}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="d-follow" className="text-xs text-muted">Follow-up reminder</label>
            <div className="mt-1 flex gap-2">
              <input id="d-follow" type="date" defaultValue={lead.followUpAt ?? ""} disabled={!!busy} onChange={(e) => act("followUp", { followUpAt: e.target.value })} className="rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm" />
              {lead.followUpAt && <button type="button" className="btn-ghost !py-2 text-xs" onClick={() => act("followUp", { followUpAt: "" })}>Clear</button>}
            </div>
          </div>
        </section>

        <section className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-brown">Record a contact attempt</h3>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr]">
            <select aria-label="Channel" value={attempt.channel} onChange={(e) => setAttempt({ ...attempt, channel: e.target.value })} className="rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm">
              {["Phone", "WhatsApp", "Email"].map((c) => <option key={c}>{c}</option>)}
            </select>
            <select aria-label="Outcome" value={attempt.outcome} onChange={(e) => setAttempt({ ...attempt, outcome: e.target.value })} className="rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm">
              {CONTACT_OUTCOMES.map((o) => <option key={o}>{o}</option>)}
            </select>
            <input aria-label="Attempt note" value={attempt.note} onChange={(e) => setAttempt({ ...attempt, note: e.target.value })} placeholder="Short note (optional)" className="rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm sm:col-span-2" />
          </div>
          <button type="button" disabled={!!busy} onClick={async () => { if (await act("attempt", attempt)) setAttempt({ ...attempt, note: "" }); }} className="btn-ghost mt-2 !py-2 text-sm">
            {busy === "attempt" && <Loader2 className="size-4 animate-spin" aria-hidden />} Save attempt
          </button>
          {(lead.contactAttempts ?? []).length > 0 && (
            <ul className="mt-3 space-y-1.5 text-[0.85rem]">
              {(lead.contactAttempts ?? []).slice().reverse().map((a, i) => (
                <li key={i} className="text-brown/85"><span className="text-muted">{fmt(a.at)} · {a.by} — </span>{a.channel}: {a.outcome}{a.note ? ` (${a.note})` : ""}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-brown">Internal notes</h3>
          <div className="mt-2 flex gap-2">
            <input aria-label={`Internal note for ${lead.id}`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note" className="min-w-0 flex-1 rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm outline-none focus:border-terracotta/60" />
            <button type="button" disabled={!!busy || !note.trim()} onClick={async () => { if (await act("note", { note })) setNote(""); }} className="btn-ghost !py-2 text-sm disabled:opacity-40">Add note</button>
          </div>
          {lead.notes.length > 0 && (
            <ul className="mt-3 space-y-2 border-l-2 border-gold/40 pl-4">
              {lead.notes.map((n, i) => (
                <li key={i} className="text-[0.88rem] leading-relaxed text-brown/85"><span className="text-muted">{fmt(n.at)}{n.by ? ` · ${n.by}` : ""} — </span>{n.text}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-brown">History</h3>
          <ul className="mt-2 space-y-1 text-xs text-muted">
            {(lead.history ?? []).slice().reverse().map((h, i) => (
              <li key={i}>{fmt(h.at)} · {h.by === "website" ? "Website" : names[h.by] ?? h.by} — {h.action}</li>
            ))}
          </ul>
        </section>
      </motion.aside>
    </motion.div>
  );
}
