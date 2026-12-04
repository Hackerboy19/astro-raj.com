import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, list, put } from "@vercel/blob";

/**
 * Minimal JSON document store used for leads, orders and the admin audit log.
 * Production: private Vercel Blob objects (readable only with the server-side token).
 * Local development / tests: one JSON file per document under LEADS_FS_DIR.
 * No in-memory fallback, so nothing is ever "saved" without being persisted.
 */
export interface DocStore {
  /** create=true refuses to overwrite an existing document. */
  put(key: string, doc: unknown, opts?: { create?: boolean }): Promise<void>;
  get<T>(key: string): Promise<T | null>;
  list<T>(prefix: string): Promise<T[]>;
}

const SAFE = /^[a-z-]+\/[A-Za-z0-9._-]+\.json$/;
const check = (key: string) => {
  if (!SAFE.test(key)) throw new Error(`Invalid document key: ${key}`);
  return key;
};

class BlobDocStore implements DocStore {
  constructor(private token: string) {}
  async put(key: string, doc: unknown, opts?: { create?: boolean }) {
    await put(check(key), JSON.stringify(doc), {
      access: "private",
      token: this.token,
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: !opts?.create,
    });
  }
  async get<T>(key: string): Promise<T | null> {
    try {
      const res = await get(check(key), { access: "private", token: this.token, useCache: false });
      return res ? (JSON.parse(await new Response(res.stream).text()) as T) : null;
    } catch {
      return null;
    }
  }
  async list<T>(prefix: string): Promise<T[]> {
    const out: T[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, token: this.token, limit: 1000, cursor });
      const docs = await Promise.all(page.blobs.map((b) => this.get<T>(b.pathname)));
      out.push(...docs.filter((d): d is Awaited<T> => d !== null));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return out;
  }
}

class FsDocStore implements DocStore {
  constructor(private dir: string) {}
  private file(key: string) {
    return path.join(this.dir, ...check(key).split("/"));
  }
  async put(key: string, doc: unknown, opts?: { create?: boolean }) {
    const f = this.file(key);
    await mkdir(path.dirname(f), { recursive: true });
    await writeFile(f, JSON.stringify(doc, null, 1), { flag: opts?.create ? "wx" : "w" });
  }
  async get<T>(key: string): Promise<T | null> {
    try {
      return JSON.parse(await readFile(this.file(key), "utf8")) as T;
    } catch {
      return null;
    }
  }
  async list<T>(prefix: string): Promise<T[]> {
    const folder = path.join(this.dir, prefix.replace(/\/$/, ""));
    try {
      const names = (await readdir(folder)).filter((n) => n.endsWith(".json"));
      const docs = await Promise.all(names.map((n) => this.get<T>(`${prefix.replace(/\/$/, "")}/${n}`)));
      return docs.filter((d): d is Awaited<T> => d !== null);
    } catch {
      return [];
    }
  }
}

export function getDocStore(): DocStore | null {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) return new BlobDocStore(token);
  // Local development and automated tests only. Never set on Vercel.
  const dir = process.env.LEADS_FS_DIR;
  if (dir) return new FsDocStore(dir);
  return null;
}
