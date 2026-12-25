import type { Metadata } from "next";
import { AdminGate } from "../AdminGate";
import { FaqEditor } from "./FaqEditor";

export const metadata: Metadata = { title: "Website content", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AdminGate path="/admin/content" perm="content:edit" title="Website content" error={error}>
      {async () => (
        <section aria-labelledby="faq-h">
          <h2 id="faq-h" className="mb-4 font-display text-title-sm">Home page questions</h2>
          <FaqEditor />
        </section>
      )}
    </AdminGate>
  );
}
