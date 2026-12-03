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

/** Optional outbound notification for the administrator. Never blocks the customer's submission. */
export async function notifyAdmin(payload: Record<string, unknown>) {
  const hook = process.env.LEADS_WEBHOOK_URL;
  if (!hook) return { sent: false, reason: "LEADS_WEBHOOK_URL not set" };
  try {
    const res = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    return { sent: res.ok, reason: res.ok ? "" : `webhook ${res.status}` };
  } catch {
    return { sent: false, reason: "webhook unreachable" };
  }
}
