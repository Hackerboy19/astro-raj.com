import Link from "next/link";
import { adminConfigured, can, currentUser, type AdminUser, type Permission } from "@/lib/admin/auth";

const TABS: { href: string; label: string; perm: Permission }[] = [
  { href: "/admin/leads", label: "Enquiries", perm: "leads:view" },
  { href: "/admin/report", label: "Performance", perm: "report:view" },
  { href: "/admin/payments", label: "Payments", perm: "payments:view" },
  { href: "/admin/content", label: "Website content", perm: "content:edit" },
  { href: "/admin/activity", label: "Activity log", perm: "audit:view" },
];

/** Wraps every admin screen: configuration check, sign-in, permission check and the admin tabs. */
export async function AdminGate({
  path,
  perm,
  title,
  error,
  children,
}: {
  path: string;
  perm: Permission;
  title: string;
  error?: string;
  children: (user: AdminUser) => React.ReactNode | Promise<React.ReactNode>;
}) {
  const configured = adminConfigured();
  const user = await currentUser();

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Astro Raj admin</p>
          <h1 className="display mt-1 text-[2.2rem]">{title}</h1>
        </div>
        {user && (
          <div className="flex items-center gap-3 text-sm text-muted">
            <span>
              {user.name} · <span className="capitalize">{user.role}</span>
            </span>
            <form action="/api/admin/session" method="post">
              <input type="hidden" name="signout" value="1" />
              <button type="submit" className="btn-ghost !py-2 text-sm">Sign out</button>
            </form>
          </div>
        )}
      </div>

      {user && (
        <nav aria-label="Admin" className="mt-4 flex flex-wrap gap-1.5">
          {TABS.filter((t) => can(user, t.perm)).map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={t.href === path ? "page" : undefined}
              className={t.href === path ? "rounded-full bg-brown px-4 py-2 text-sm text-warm" : "rounded-full px-4 py-2 text-sm text-brown hover:bg-sand"}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      )}

      <div className="mt-8">
        {!configured ? (
          <p className="rounded-xl border border-dashed border-brown/25 bg-warm p-8 text-center text-muted">
            Admin access is not configured yet. Set <code className="font-mono text-brown">ADMIN_PASSWORD</code> in the Vercel project settings to use this screen.
          </p>
        ) : !user ? (
          <form action="/api/admin/session" method="post" className="max-w-sm">
            <input type="hidden" name="next" value={path} />
            <label htmlFor="username" className="text-sm font-medium text-brown">Username</label>
            <input id="username" name="username" autoComplete="username" placeholder="owner" className="mt-1.5 w-full rounded-xl border border-brown/15 bg-warm px-4 py-3 text-sm text-brown outline-none focus:border-terracotta/60" />
            <label htmlFor="password" className="mt-4 block text-sm font-medium text-brown">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="mt-1.5 w-full rounded-xl border border-brown/15 bg-warm px-4 py-3 text-sm text-brown outline-none focus:border-terracotta/60" />
            {error && (
              <p role="alert" className="mt-2 text-xs text-terracotta-dark">
                {error === "locked" ? "Too many attempts. Please wait 15 minutes and try again." : "That username or password was not correct."}
              </p>
            )}
            <button type="submit" className="btn-primary mt-4">Sign in</button>
          </form>
        ) : !can(user, perm) ? (
          <p role="alert" className="rounded-xl border border-brown/15 bg-warm p-8 text-center text-muted">
            Your account ({user.role}) does not have access to this screen.
          </p>
        ) : (
          await children(user)
        )}
      </div>
    </div>
  );
}
