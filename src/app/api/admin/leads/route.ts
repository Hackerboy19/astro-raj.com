import { NextResponse } from "next/server";
import { requirePermission, teamMembers } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { getLeadStore } from "@/lib/leads/store";
import { CONTACT_OUTCOMES, LEAD_STATUSES, type ContactAttempt, type ContactOutcome, type LeadStatus } from "@/lib/leads/types";

const CHANNELS = ["Phone", "WhatsApp", "Email"] as const;

export async function GET() {
  const user = await requirePermission("leads:view");
  if (!user) return NextResponse.json({ message: "Not authorised." }, { status: 401 });
  const store = getLeadStore();
  if (!store) return NextResponse.json({ message: "Lead storage is not configured." }, { status: 503 });
  return NextResponse.json({ leads: await store.list() });
}

type Body = {
  id?: string;
  action?: "status" | "note" | "assign" | "followUp" | "attempt";
  status?: string;
  note?: string;
  assignedTo?: string;
  followUpAt?: string;
  channel?: string;
  outcome?: string;
};

export async function PATCH(req: Request) {
  const user = await requirePermission("leads:edit");
  if (!user) return NextResponse.json({ message: "Not authorised." }, { status: 401 });
  const store = getLeadStore();
  if (!store) return NextResponse.json({ message: "Lead storage is not configured." }, { status: 503 });

  const b = (await req.json().catch(() => ({}))) as Body;
  if (!b.id) return NextResponse.json({ message: "Missing enquiry id." }, { status: 400 });
  const action = b.action ?? (b.status ? "status" : b.note ? "note" : undefined);
  const by = user.name;
  const at = new Date().toISOString();
  let updated = null;

  switch (action) {
    case "status": {
      if (!LEAD_STATUSES.includes(b.status as LeadStatus)) return NextResponse.json({ message: "Unknown status." }, { status: 422 });
      const status = b.status as LeadStatus;
      updated = await store.update(b.id, by, `Status → ${status}`, (l) => ({ ...l, status }));
      break;
    }
    case "note": {
      const text = String(b.note ?? "").trim().slice(0, 2000);
      if (!text) return NextResponse.json({ message: "Write a note first." }, { status: 422 });
      updated = await store.update(b.id, by, "Added a note", (l) => ({ ...l, notes: [...l.notes, { at, text, by }] }));
      break;
    }
    case "assign": {
      const who = String(b.assignedTo ?? "");
      const member = teamMembers().find((m) => m.username === who);
      if (who && !member) return NextResponse.json({ message: "Unknown team member." }, { status: 422 });
      updated = await store.update(b.id, by, member ? `Assigned to ${member.name}` : "Unassigned", (l) => ({ ...l, assignedTo: member?.username }));
      break;
    }
    case "followUp": {
      const d = String(b.followUpAt ?? "");
      if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return NextResponse.json({ message: "Choose a valid date." }, { status: 422 });
      updated = await store.update(b.id, by, d ? `Follow-up set for ${d}` : "Follow-up cleared", (l) => ({
        ...l,
        followUpAt: d || undefined,
        // Setting a follow-up on an open lead marks it as needing one, unless it is already further along.
        status: d && (l.status === "New" || l.status === "Contacted") ? "Follow-up Required" : l.status,
      }));
      break;
    }
    case "attempt": {
      if (!CHANNELS.includes(b.channel as (typeof CHANNELS)[number]) || !CONTACT_OUTCOMES.includes(b.outcome as ContactOutcome)) {
        return NextResponse.json({ message: "Choose how you contacted the customer and the outcome." }, { status: 422 });
      }
      const attempt: ContactAttempt = {
        at,
        channel: b.channel as ContactAttempt["channel"],
        outcome: b.outcome as ContactOutcome,
        by,
        ...(b.note?.trim() ? { note: b.note.trim().slice(0, 500) } : {}),
      };
      updated = await store.update(b.id, by, `Contact attempt: ${attempt.channel} — ${attempt.outcome}`, (l) => ({
        ...l,
        contactAttempts: [...(l.contactAttempts ?? []), attempt],
        status: l.status === "New" ? "Contacted" : l.status,
      }));
      break;
    }
    default:
      return NextResponse.json({ message: "Unknown action." }, { status: 400 });
  }

  if (!updated) return NextResponse.json({ message: "Enquiry not found." }, { status: 404 });
  await audit(user.username, `Lead ${action}`, b.id);
  return NextResponse.json({ lead: updated });
}
