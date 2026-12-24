import { getDocStore } from "@/lib/store/docs";

export type FaqItem = { id: string; q: string; a: string; enabled: boolean };
type Version = { at: string; by: string; items: FaqItem[] };
export type FaqDoc = { draft: FaqItem[]; published: FaqItem[] | null; versions: Version[]; updatedAt: string };

export const DEFAULT_FAQS: FaqItem[] = [
  ["How much is a consultation?", "INR 500 per session, paid before the session."],
  ["Is my time booked when I send a request?", "No. Astro Raj calls you to confirm an available time."],
  ["Do I need birth details to request a call?", "No. Your name, mobile number and concern are enough to request."],
  ["Is there a free option?", "You can ask one Prashna Kundli question each day. The reply is sent by email."],
].map(([q, a], i) => ({ id: `default-${i + 1}`, q, a, enabled: true }));

const KEY = "cms/faqs.json";
const MAX_VERSIONS = 20;

export function cleanFaqs(input: unknown): FaqItem[] | null {
  if (!Array.isArray(input) || input.length > 30) return null;
  const items = input.map((x) => ({
    id: String(x?.id ?? "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40),
    q: String(x?.q ?? "").trim().slice(0, 200),
    a: String(x?.a ?? "").trim().slice(0, 1500),
    enabled: x?.enabled !== false,
  }));
  const unique = new Set(items.map((i) => i.id)).size === items.length;
  return unique && items.every((i) => i.id && i.q && i.a) ? items : null;
}

async function read() {
  return (await getDocStore()?.get<FaqDoc>(KEY)) ?? null;
}

async function write(doc: FaqDoc) {
  const store = getDocStore();
  if (!store) throw new Error("Content storage is not configured.");
  await store.put(KEY, { ...doc, updatedAt: new Date().toISOString() });
}

export async function getPublishedFaqs() {
  return (await read())?.published ?? DEFAULT_FAQS;
}

export async function getFaqDoc(): Promise<FaqDoc> {
  return (await read()) ?? { draft: DEFAULT_FAQS, published: null, versions: [], updatedAt: "" };
}

export async function saveFaqDraft(items: FaqItem[]) {
  await write({ ...(await getFaqDoc()), draft: items });
}

export async function publishFaqs(by: string) {
  const doc = await getFaqDoc();
  const versions = [{ at: new Date().toISOString(), by, items: doc.draft }, ...doc.versions].slice(0, MAX_VERSIONS);
  await write({ ...doc, published: doc.draft, versions });
}

export async function restoreFaqVersion(index: number) {
  const doc = await getFaqDoc();
  const version = doc.versions[index];
  if (!version) return false;
  await write({ ...doc, draft: version.items });
  return true;
}
