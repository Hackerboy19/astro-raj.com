import { BlobLeadStore } from "./blob-store";
import { FsLeadStore } from "./fs-store";
import type { LeadStore } from "./types";

/** Returns the lead store, or null when storage is not configured (the API then answers honestly). */
export function getLeadStore(): LeadStore | null {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) return new BlobLeadStore(token);
  // Local development only. Never set on Vercel, where the Blob store is used.
  const dir = process.env.LEADS_FS_DIR;
  if (dir) return new FsLeadStore(dir);
  return null;
}

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function postWebhook(payload: Record<string, unknown>) {
  const hook = process.env.LEADS_WEBHOOK_URL;
  if (!hook) return null;
  try {
    const res = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Email via Resend when RESEND_API_KEY and LEADS_NOTIFY_EMAIL are set. The key stays server-side. */
async function sendEmail(payload: Record<string, unknown>) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEADS_NOTIFY_EMAIL;
  if (!key || !to) return null;
  const from = process.env.LEADS_NOTIFY_FROM || "Astro Raj Enquiries <onboarding@resend.dev>";
  const base = process.env.NEXT_PUBLIC_SITE_URL || "";
  const rows: [string, unknown][] = [
    ["Enquiry ID", payload.id],
    ["Type", payload.kind === "service" ? "Service enquiry" : "On-call consultation request"],
    ["Service", payload.service || "On-call consultation"],
    ["Name", payload.name],
    ["Mobile", payload.phone],
    ["Concern", payload.concern],
    ["Preferred date", payload.preferredDate || "—"],
    ["Preferred time", payload.preferredTime || "—"],
    ["Message", payload.message || "—"],
    ["Submitted", payload.createdAt],
  ];
  const html = `<div style="font-family:Arial,sans-serif;color:#38291f"><h2 style="margin:0 0 12px">New enquiry ${esc(payload.id)}</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="color:#78685a;vertical-align:top">${esc(k)}</td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>
<p style="margin-top:16px">Status: New. Call the customer to confirm availability${base ? `, then update it in <a href="${esc(base)}/admin/leads">Admin → Leads</a>` : ""}.</p></div>`;
  try {
    const res = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: to.split(",").map((t) => t.trim()).filter(Boolean), subject: `New enquiry ${payload.id} — ${payload.service || "On-call consultation"}`, html }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Notifies the administrator by email and/or webhook. Never blocks the customer's submission. */
export async function notifyAdmin(payload: Record<string, unknown>) {
  const [email, hook] = await Promise.all([sendEmail(payload), postWebhook(payload)]);
  if (email === null && hook === null) return { sent: false, reason: "no notification channel configured" };
  return { sent: Boolean(email || hook), reason: email === false || hook === false ? "a notification channel failed" : "" };
}
