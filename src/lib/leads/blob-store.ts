import { del, get, list, put } from "@vercel/blob";
import type { Lead, LeadStore, LeadStatus } from "./types";

/**
 * Leads live as one private JSON blob each, under leads/<id>.json.
 * The store is private, so the blobs are only readable with the server-side token —
 * enquiries carry a name and phone number and must not sit behind a guessable public URL.
 */
export class BlobLeadStore implements LeadStore {
  constructor(private token: string) {}

  private path(id: string) {
    return `leads/${id}.json`;
  }

  async create(lead: Lead) {
    await put(this.path(lead.id), JSON.stringify(lead), {
      access: "private",
      token: this.token,
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: false,
    });
  }

  async get(id: string): Promise<Lead | null> {
    if (!/^AR-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(id)) return null;
    try {
      const res = await get(this.path(id), { access: "private", token: this.token, useCache: false });
      if (!res) return null;
      return JSON.parse(await new Response(res.stream).text()) as Lead;
    } catch {
      return null;
    }
  }

  async list(): Promise<Lead[]> {
    const { blobs } = await list({ prefix: "leads/", token: this.token, limit: 1000 });
    const leads = await Promise.all(
      blobs.map(async (b) => {
        try {
          const res = await get(b.pathname, { access: "private", token: this.token, useCache: false });
          return res ? (JSON.parse(await new Response(res.stream).text()) as Lead) : null;
        } catch {
          return null;
        }
      }),
    );
    return leads.filter((l): l is Lead => l !== null).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async update(id: string, patch: { status?: LeadStatus; note?: string }): Promise<Lead | null> {
    const lead = await this.get(id);
    if (!lead) return null;
    const next: Lead = {
      ...lead,
      status: patch.status ?? lead.status,
      notes: patch.note?.trim() ? [...lead.notes, { at: new Date().toISOString(), text: patch.note.trim() }] : lead.notes,
      updatedAt: new Date().toISOString(),
    };
    await del(this.path(id), { token: this.token }).catch(() => {});
    await put(this.path(id), JSON.stringify(next), {
      access: "private",
      token: this.token,
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return next;
  }
}
