import { createHash } from "node:crypto";
import { getDocStore, type DocStore } from "@/lib/store/docs";
import { ENQUIRY_ID, normalizeLead, type Lead } from "./types";

/** Lead repository on top of the document store. Returns null when storage is not configured. */
export function getLeadStore() {
  const docs = getDocStore();
  return docs ? new LeadRepo(docs) : null;
}

export class LeadRepo {
  constructor(private docs: DocStore) {}

  private key(id: string) {
    return `leads/${id}.json`;
  }

  async create(lead: Lead) {
    await this.docs.put(this.key(lead.id), lead, { create: true });
  }

  async get(id: string): Promise<Lead | null> {
    if (!ENQUIRY_ID.test(id)) return null;
    const l = await this.docs.get<Lead>(this.key(id));
    return l ? normalizeLead(l) : null;
  }

  async list(): Promise<Lead[]> {
    const all = await this.docs.list<Lead>("leads/");
    return all.map(normalizeLead).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /** Applies a change and records who made it in the lead's history. */
  async update(id: string, by: string, action: string, change: (l: Lead) => Lead): Promise<Lead | null> {
    const lead = await this.get(id);
    if (!lead) return null;
    const at = new Date().toISOString();
    const next = change(lead);
    const saved: Lead = { ...next, updatedAt: at, history: [...(lead.history ?? []), { at, by, action }] };
    await this.docs.put(this.key(id), saved);
    return saved;
  }

  /**
   * Duplicate guard: the same phone + form + service + concern within 10 minutes returns the
   * enquiry ID that was already issued instead of creating a second lead (double taps, retries).
   */
  async findRecentDuplicate(fingerprint: string, windowMs = 10 * 60_000): Promise<string | null> {
    const key = `dedupe/${createHash("sha256").update(fingerprint).digest("hex").slice(0, 32)}.json`;
    const hit = await this.docs.get<{ id: string; at: string }>(key);
    if (hit && Date.now() - Date.parse(hit.at) < windowMs) return hit.id;
    return null;
  }

  async rememberSubmission(fingerprint: string, id: string) {
    const key = `dedupe/${createHash("sha256").update(fingerprint).digest("hex").slice(0, 32)}.json`;
    await this.docs.put(key, { id, at: new Date().toISOString() });
  }
}
