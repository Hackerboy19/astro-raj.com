import { LEAD_KINDS, type Lead } from "@/lib/leads/types";
import type { Order } from "@/lib/payments/types";
import { SITE } from "@/lib/site";

// Transactional messages only. Nothing here sends promotions, and nothing is sent by WhatsApp:
// the business has no approved WhatsApp Business API integration.
//
// Channels (all optional, all server-side):
//   RESEND_API_KEY + LEADS_NOTIFY_EMAIL  -> email to the administrator, and to customers who gave an email
//   LEADS_WEBHOOK_URL                    -> JSON copy of every event (CRM, Zapier)

export const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Sent = boolean | null; // null = channel not configured

export async function sendEmail(to: string | string[], subject: string, html: string): Promise<Sent> {
  const key = process.env.RESEND_API_KEY;
  const recipients = (Array.isArray(to) ? to : to.split(",")).map((t) => t.trim()).filter(Boolean);
  if (!key || recipients.length === 0) return null;
  const from = process.env.LEADS_NOTIFY_FROM || "Astro Raj <onboarding@resend.dev>";
  try {
    const res = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: recipients, subject, html, reply_to: SITE.email }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function postWebhook(payload: Record<string, unknown>): Promise<Sent> {
  const hook = process.env.LEADS_WEBHOOK_URL;
  if (!hook) return null;
  try {
    const res = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    return res.ok;
  } catch {
    return false;
  }
}

const adminTo = () => process.env.LEADS_NOTIFY_EMAIL || "";
const base = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

function layout(title: string, rows: [string, unknown][], footer: string) {
  return `<div style="font-family:Arial,sans-serif;color:#38291f;max-width:620px">
<h2 style="margin:0 0 12px;font-weight:600">${esc(title)}</h2>
<table cellpadding="6" style="border-collapse:collapse;font-size:14px">${rows
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `<tr><td style="color:#78685a;vertical-align:top;white-space:nowrap">${esc(k)}</td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>
<p style="margin-top:16px;font-size:14px;line-height:1.6">${footer}</p></div>`;
}

const label = (l: Lead) => l.service || LEAD_KINDS[l.kind];

/** New enquiry of any kind: administrator email + webhook. Never blocks the customer's submission. */
export async function notifyNewLead(lead: Lead) {
  const rows: [string, unknown][] = [
    ["Enquiry ID", lead.id],
    ["Type", LEAD_KINDS[lead.kind]],
    ["Service", lead.service || "—"],
    ["Name", lead.name],
    ["Mobile", lead.phone],
    ["Email", lead.email],
    ["Concern", lead.concern],
    ...Object.entries(lead.details ?? {}).map(([k, v]) => [k, v] as [string, unknown]),
    ["Preferred date", lead.preferredDate],
    ["Preferred time", lead.preferredTime],
    ["Message", lead.message],
    ["Sent from page", lead.source?.page],
    ["Campaign", [lead.source?.utm?.source, lead.source?.utm?.medium, lead.source?.utm?.campaign].filter(Boolean).join(" / ")],
    ["Submitted", new Date(lead.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })],
  ];
  const footer = `Status: New. Contact the customer and confirm availability before treating anything as booked.${
    base() ? ` Manage it in <a href="${esc(base())}/admin/leads?id=${esc(lead.id)}">Admin → Enquiries</a>.` : ""
  }`;
  const [email, hook] = await Promise.all([
    sendEmail(adminTo(), `New ${LEAD_KINDS[lead.kind].toLowerCase()} ${lead.id} — ${label(lead)}`, layout(`New enquiry ${lead.id}`, rows, footer)),
    postWebhook({ event: "enquiry.created", ...lead }),
  ]);
  return summarise(email, hook);
}

/** Acknowledgement to the customer — only when they gave an email address and agreed to be contacted. */
export async function acknowledgeLead(lead: Lead) {
  if (!lead.email || !lead.consent?.given) return null;
  const footer = `We have received your request. This is not a confirmed appointment — Astro Raj will contact you to confirm.
For anything urgent, call or WhatsApp ${esc(SITE.primaryDisplay)}.`;
  return sendEmail(
    lead.email,
    `We received your request — ${lead.id}`,
    layout(`Thank you, ${lead.name}`, [["Enquiry ID", lead.id], ["Request", label(lead)], ["Your message", lead.concern]], footer),
  );
}

/** Sent only from a verified webhook or verified checkout signature, never from a browser redirect. */
export async function notifyPayment(order: Order, outcome: "paid" | "failed") {
  const amount = new Intl.NumberFormat("en-IN", { style: "currency", currency: order.currency }).format(order.amountMinor / 100);
  const rows: [string, unknown][] = [
    ["Order", order.id],
    ["For", order.purpose],
    ["Amount", amount],
    ["Payment reference", order.paymentRef],
    ["Enquiry ID", order.enquiryId],
  ];
  const customerHtml =
    outcome === "paid"
      ? layout("Payment received", rows, `Thank you, ${esc(order.billing.fullName)}. Please keep this email as your record. Astro Raj will contact you about next steps.`)
      : layout("Payment not completed", rows, `Your payment did not go through and you have not been charged by us. You can try again on our payment page, or call ${esc(SITE.primaryDisplay)}.`);
  const [customer, admin, hook] = await Promise.all([
    sendEmail(order.billing.email, outcome === "paid" ? `Payment received — ${amount}` : "Payment not completed", customerHtml),
    sendEmail(adminTo(), `${outcome === "paid" ? "Verified payment" : "Failed payment"} ${amount} — ${order.billing.fullName}`, layout(outcome === "paid" ? "Verified payment" : "Failed payment", [...rows, ["Customer", order.billing.fullName], ["Mobile", order.billing.mobile], ["Email", order.billing.email]], "Verified on the server by the payment provider's signature.")),
    postWebhook({ event: outcome === "paid" ? "payment.verified" : "payment.failed", orderId: order.id, amountMinor: order.amountMinor, currency: order.currency, purpose: order.purpose }),
  ]);
  return { customer, ...summarise(admin, hook) };
}

function summarise(email: Sent, hook: Sent) {
  if (email === null && hook === null) return { sent: false, reason: "no notification channel configured" };
  return { sent: Boolean(email || hook), reason: email === false || hook === false ? "a notification channel failed" : "" };
}
