import type { Metadata } from "next";
import { isSignedIn, adminPassword } from "@/lib/admin/auth";
import { getLeadStore } from "@/lib/leads/store";
import { LeadTable } from "./LeadTable";

export const metadata: Metadata = { title: "Enquiries", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const configured = Boolean(adminPassword());
  const signedIn = await isSignedIn();

  return (
    <div className="container-x py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <h1 className="display text-display-5">Consultation enquiries</h1>
        {signedIn && (
          <form action="/api/admin/session" method="post">
            <input type="hidden" name="signout" value="1" />
            <button type="submit" className="btn-ghost !py-2 text-sm">Sign out</button>
          </form>
        )}
      </div>

      {!configured ? (
        <p className="mt-10 rounded-xl border border-dashed border-brown/25 bg-warm p-8 text-center text-muted">
          Admin access is not configured yet. Set <code className="font-mono text-brown">ADMIN_PASSWORD</code> in the
          Vercel project settings to use this screen.
        </p>
      ) : !signedIn ? (
        <form action="/api/admin/session" method="post" className="mt-10 max-w-sm">
          <label htmlFor="password" className="text-sm font-medium text-brown">Admin password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 w-full rounded-xl border border-brown/15 bg-warm px-4 py-3 text-sm text-brown outline-none focus:border-terracotta/60"
          />
          {error && <p role="alert" className="mt-2 text-xs text-terracotta-dark">That password was not correct.</p>}
          <button type="submit" className="btn-primary mt-4">Sign in</button>
        </form>
      ) : (
        <div className="mt-10">
          <Leads />
        </div>
      )}
    </div>
  );
}

async function Leads() {
  const store = getLeadStore();
  if (!store) {
    return (
      <p className="rounded-xl border border-dashed border-brown/25 bg-warm p-8 text-center text-muted">
        Lead storage is not configured. Set <code className="font-mono text-brown">BLOB_READ_WRITE_TOKEN</code> to
        record and manage enquiries.
      </p>
    );
  }
  const leads = await store.list();
  return <LeadTable initial={leads} />;
}
