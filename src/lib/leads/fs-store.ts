import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Lead, LeadStatus, LeadStore } from "./types";

/**
 * Local development store: one JSON file per lead under LEADS_FS_DIR.
 * Real persistence, but only for a single machine — production uses the Blob store.
 */
export class FsLeadStore implements LeadStore {
  constructor(private dir: string) {}

  private file(id: string) {
    return path.join(this.dir, `${id}.json`);
  }

  async create(lead: Lead) {
    await mkdir(this.dir, { recursive: true });
    await writeFile(this.file(lead.id), JSON.stringify(lead, null, 1), { flag: "wx" });
  }

  async get(id: string): Promise<Lead | null> {
    if (!/^AR-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(id)) return null;
    try {
      return JSON.parse(await readFile(this.file(id), "utf8")) as Lead;
    } catch {
      return null;
    }
  }

  async list(): Promise<Lead[]> {
    try {
      const names = (await readdir(this.dir)).filter((n) => n.endsWith(".json"));
      const leads = await Promise.all(names.map((n) => this.get(n.replace(/\.json$/, ""))));
      return leads.filter((l): l is Lead => l !== null).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch {
      return [];
    }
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
    await writeFile(this.file(id), JSON.stringify(next, null, 1));
    return next;
  }
}
