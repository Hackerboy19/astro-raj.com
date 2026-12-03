import { NextResponse } from "next/server";
import { isSignedIn } from "@/lib/admin/auth";
import { getLeadStore } from "@/lib/leads/store";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/leads/types";

export async function GET() {
  if (!(await isSignedIn())) return NextResponse.json({ message: "Not authorised." }, { status: 401 });
  const store = getLeadStore();
  if (!store) return NextResponse.json({ message: "Lead storage is not configured." }, { status: 503 });
  return NextResponse.json({ leads: await store.list() });
}

export async function PATCH(req: Request) {
  if (!(await isSignedIn())) return NextResponse.json({ message: "Not authorised." }, { status: 401 });
  const store = getLeadStore();
  if (!store) return NextResponse.json({ message: "Lead storage is not configured." }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as { id?: string; status?: string; note?: string };
  if (!body.id) return NextResponse.json({ message: "Missing enquiry id." }, { status: 400 });
  if (body.status && !LEAD_STATUSES.includes(body.status as LeadStatus)) return NextResponse.json({ message: "Unknown status." }, { status: 422 });

  const updated = await store.update(body.id, {
    status: body.status as LeadStatus | undefined,
    note: typeof body.note === "string" ? body.note.slice(0, 2000) : undefined,
  });
  if (!updated) return NextResponse.json({ message: "Enquiry not found." }, { status: 404 });
  return NextResponse.json({ lead: updated });
}
