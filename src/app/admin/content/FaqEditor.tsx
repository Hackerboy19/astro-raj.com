"use client";

import { useEffect, useState } from "react";
import type { FaqDoc, FaqItem } from "@/lib/cms/faqs";

type Note = { ok: boolean; text: string } | null;
const field = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm";

export function FaqEditor() {
  const [doc, setDoc] = useState<FaqDoc | null>(null);
  const [items, setItems] = useState<FaqItem[]>([]);
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);

  async function call(method: string, body?: unknown) {
    const res = await fetch("/api/admin/cms/faqs", { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message ?? "Something went wrong.");
    return data;
  }

  async function load() {
    try {
      const d: FaqDoc = await call("GET");
      setDoc(d);
      setItems(d.draft);
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(true);
    setNote(null);
    try {
      await fn();
      setNote({ ok: true, text: label });
      await load();
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    }
    setBusy(false);
  }

  const edit = (i: number, patch: Partial<FaqItem>) => setItems(items.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setItems(next);
  };
  const save = () => call("PUT", { items });

  if (!doc) return <p className="text-muted">{note ? note.text : "Loading…"}</p>;

  return (
    <div className="max-w-3xl space-y-5" data-cms-faqs>
      <p className="text-sm text-muted">
        {doc.published ? "A published version is live." : "No edits published yet. The site shows the built-in questions."}
        {" "}Changes stay in the draft until you publish.
      </p>
      {note && <p role="status" className={`rounded-lg px-4 py-2 text-sm ${note.ok ? "bg-olive/10 text-olive" : "bg-terracotta/10 text-terracotta-dark"}`}>{note.text}</p>}
      <ul className="space-y-4">
        {items.map((f, i) => (
          <li key={f.id} className="space-y-2 rounded-xl border border-line bg-warm p-4">
            <input aria-label="Question" className={field} value={f.q} maxLength={200} onChange={(e) => edit(i, { q: e.target.value })} />
            <textarea aria-label="Answer" className={field} rows={3} value={f.a} maxLength={1500} onChange={(e) => edit(i, { a: e.target.value })} />
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={f.enabled} onChange={(e) => edit(i, { enabled: e.target.checked })} /> Show on site</label>
              <button type="button" className="btn-ghost !min-h-9 !px-3" disabled={i === 0} onClick={() => move(i, -1)}>Move up</button>
              <button type="button" className="btn-ghost !min-h-9 !px-3" disabled={i === items.length - 1} onClick={() => move(i, 1)}>Move down</button>
              <button type="button" className="btn-ghost !min-h-9 !px-3" onClick={() => setItems(items.filter((_, n) => n !== i))}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">No questions yet.</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-ghost" onClick={() => setItems([...items, { id: crypto.randomUUID().slice(0, 8), q: "", a: "", enabled: true }])}>Add question</button>
        <button type="button" className="btn-ghost" disabled={busy} onClick={() => run("Draft saved.", save)}>Save draft</button>
        <button type="button" className="btn-primary" disabled={busy} onClick={() => run("Published. The home page is updated.", async () => { await save(); await call("POST", { action: "publish" }); })}>Publish</button>
      </div>
      {doc.versions.length > 0 && (
        <section aria-labelledby="ver">
          <h2 id="ver" className="font-display text-title-sm">Earlier published versions</h2>
          <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-warm text-sm">
            {doc.versions.map((v, i) => (
              <li key={v.at} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span>{new Date(v.at).toLocaleString("en-IN")} · {v.by} · {v.items.length} questions</span>
                <button type="button" className="btn-ghost !min-h-9 !px-3" disabled={busy} onClick={() => run("Version loaded into the draft. Publish to make it live.", () => call("POST", { action: "restore", index: i }))}>Restore to draft</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
