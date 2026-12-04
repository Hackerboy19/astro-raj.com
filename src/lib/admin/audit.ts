import { getDocStore } from "@/lib/store/docs";

// Admin activity log (sign-ins, exports, lead changes). One small document per entry.
// Entries never contain customer phone numbers or messages — only who did what to which enquiry ID.

export type AuditEntry = { at: string; by: string; action: string; target?: string };

export async function audit(by: string, action: string, target?: string) {
  const docs = getDocStore();
  if (!docs) return;
  const at = new Date().toISOString();
  const key = `audit/${at.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}.json`;
  await docs.put(key, { at, by, action, ...(target ? { target } : {}) } satisfies AuditEntry).catch(() => {});
}

export async function recentAudit(limit = 100): Promise<AuditEntry[]> {
  const docs = getDocStore();
  if (!docs) return [];
  const all = await docs.list<AuditEntry>("audit/");
  return all.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}
