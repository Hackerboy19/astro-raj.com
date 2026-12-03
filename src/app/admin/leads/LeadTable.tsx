"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import clsx from "clsx";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/leads/types";

const TONE: Record<LeadStatus, string> = {
  New: "bg-terracotta/10 text-terracotta-dark border-terracotta/30",
  Contacted: "bg-gold/10 text-brown border-gold/40",
  "Availability Confirmed": "bg-olive/10 text-olive border-olive/40",
  Converted: "bg-olive/20 text-olive border-olive/50",
  "Not Converted": "bg-brown/5 text-muted border-brown/20",
};

export function LeadTable({ initial }: { initial: Lead[] }) {
  const [leads, setLeads] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<LeadStatus | "All">("All");

  async function patch(id: string, body: { status?: LeadStatus; note?: string }) {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/leads", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, ...body }) });
      const data = (await res.json().catch(() => ({}))) as { lead?: Lead; message?: string };
      if (!res.ok || !data.lead) throw new Error(data.message || "Update failed.");
      setLeads((ls) => ls.map((l) => (l.id === id ? data.lead! : l)));
      if (body.note) setNote((n) => ({ ...n, [id]: "" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setBusy(null);
    }
  }

  const shown = filter === "All" ? leads : leads.filter((l) => l.status === filter);
  const counts = LEAD_STATUSES.map((s) => [s, leads.filter((l) => l.status === s).length] as const);

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("All")} className={clsx("rounded-full border px-3.5 py-1.5 text-sm", filter === "All" ? "border-terracotta bg-terracotta text-warm" : "border-brown/15 text-brown")}>
          All ({leads.length})
        </button>
        {counts.map(([s, n]) => (
          <button key={s} type="button" onClick={() => setFilter(s)} className={clsx("rounded-full border px-3.5 py-1.5 text-sm", filter === s ? "border-terracotta bg-terracotta text-warm" : "border-brown/15 text-brown")}>
            {s} ({n})
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg border border-terracotta/30 bg-terracotta/5 p-3 text-sm text-brown">{error}</p>}

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-brown/20 bg-warm p-10 text-center text-muted">
          {leads.length === 0 ? "No enquiries yet. They appear here as soon as the form is used." : "No enquiries with this status."}
        </p>
      ) : (
        <ul className="space-y-4">
          {shown.map((l) => (
            <li key={l.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <code className="font-mono text-sm tracking-wider text-terracotta-dark">{l.id}</code>
                  <p className="mt-1 font-display text-[1.35rem] leading-tight text-brown">{l.name}</p>
                  <p className="text-sm text-muted">
                    <a href={`tel:${l.phone.replace(/\s/g, "")}`} className="hover:text-terracotta">{l.phone}</a>
                    {" · "}
                    {l.service ? l.service : "On-call consultation"}
                  </p>
                </div>
                <span className={clsx("rounded-full border px-3 py-1 text-xs font-semibold", TONE[l.status])}>{l.status}</span>
              </div>

              <p className="mt-4 whitespace-pre-line text-[0.95rem] leading-relaxed text-brown/85">{l.concern}</p>
              {l.message && <p className="mt-2 whitespace-pre-line text-[0.9rem] leading-relaxed text-muted">{l.message}</p>}

              <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-1 text-xs text-muted">
                <div><dt className="inline">Submitted: </dt><dd className="inline">{new Date(l.createdAt).toLocaleString("en-IN")}</dd></div>
                {l.preferredDate && <div><dt className="inline">Preferred date: </dt><dd className="inline">{l.preferredDate}</dd></div>}
                {l.preferredTime && <div><dt className="inline">Preferred time: </dt><dd className="inline">{l.preferredTime}</dd></div>}
              </dl>

              {l.notes.length > 0 && (
                <ul className="mt-4 space-y-2 border-l-2 border-gold/40 pl-4">
                  {l.notes.map((n, i) => (
                    <li key={i} className="text-[0.88rem] leading-relaxed text-brown/85">
                      <span className="text-muted">{new Date(n.at).toLocaleString("en-IN")} — </span>
                      {n.text}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <label htmlFor={`st-${l.id}`} className="text-xs text-muted">Status</label>
                <select
                  id={`st-${l.id}`}
                  value={l.status}
                  disabled={busy === l.id}
                  onChange={(e) => patch(l.id, { status: e.target.value as LeadStatus })}
                  className="rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm text-brown"
                >
                  {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input
                  aria-label={`Internal note for ${l.id}`}
                  value={note[l.id] ?? ""}
                  onChange={(e) => setNote({ ...note, [l.id]: e.target.value })}
                  placeholder="Add an internal note"
                  className="min-w-[200px] flex-1 rounded-lg border border-brown/15 bg-warm px-3 py-2 text-sm text-brown outline-none focus:border-terracotta/60"
                />
                <button
                  type="button"
                  disabled={busy === l.id || !(note[l.id] ?? "").trim()}
                  onClick={() => patch(l.id, { note: note[l.id] })}
                  className="btn-ghost !py-2 text-sm disabled:opacity-40"
                >
                  {busy === l.id ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                  Add note
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
