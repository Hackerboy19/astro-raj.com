import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Admin authentication with roles.
//
// Accounts:
//   ADMIN_PASSWORD   -> the "owner" account (sign in with username "owner" or leave username empty)
//   STAFF_ACCOUNTS   -> optional extra accounts, ";"-separated:  username:role:Display Name:scrypt$<salt>$<hash>
//                       roles: manager | staff. Create an entry with  node scripts/hash-password.mjs
// Sessions are an HMAC-signed cookie (ADMIN_SESSION_SECRET, or a key derived from ADMIN_PASSWORD).
// Changing the secret or the owner password signs everyone out.

export const ADMIN_COOKIE = "ar_admin";
export const ROLES = ["owner", "manager", "staff"] as const;
export type Role = (typeof ROLES)[number];

export type Permission = "leads:view" | "leads:edit" | "leads:export" | "report:view" | "payments:view" | "audit:view" | "content:edit";
const GRANTS: Record<Role, Permission[]> = {
  owner: ["leads:view", "leads:edit", "leads:export", "report:view", "payments:view", "audit:view", "content:edit"],
  manager: ["leads:view", "leads:edit", "leads:export", "report:view", "payments:view", "content:edit"],
  staff: ["leads:view", "leads:edit"],
};

export type AdminUser = { username: string; name: string; role: Role };
type Account = AdminUser & { verify: (password: string) => boolean };

const SESSION_HOURS = 8;

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}
export const adminConfigured = () => Boolean(adminPassword());

function secret() {
  return process.env.ADMIN_SESSION_SECRET || createHash("sha256").update(`ar-session|${adminPassword()}`).digest("hex");
}

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function hashPassword(password: string, salt: string) {
  return `scrypt$${salt}$${scryptSync(password, salt, 32).toString("base64url")}`;
}

function accounts(): Account[] {
  const list: Account[] = [];
  const owner = adminPassword();
  if (owner) list.push({ username: "owner", name: "Owner", role: "owner", verify: (p) => safeEqual(p, owner) });
  for (const entry of (process.env.STAFF_ACCOUNTS || "").split(";").map((e) => e.trim()).filter(Boolean)) {
    const [username, role, name, stored] = entry.split(":");
    if (!username || !stored || !(ROLES as readonly string[]).includes(role) || role === "owner") continue;
    const [, salt] = stored.split("$");
    if (!salt) continue;
    list.push({ username: username.toLowerCase(), name: name || username, role: role as Role, verify: (p) => safeEqual(hashPassword(p, salt), stored) });
  }
  return list;
}

/** Names that leads can be assigned to. */
export function teamMembers(): AdminUser[] {
  return accounts().map(({ username, name, role }) => ({ username, name, role }));
}

export function authenticate(username: string, password: string): AdminUser | null {
  if (!password) return null;
  const u = (username || "owner").trim().toLowerCase();
  const acct = accounts().find((a) => a.username === u);
  if (!acct || !acct.verify(password)) return null;
  return { username: acct.username, name: acct.name, role: acct.role };
}

export function sessionCookieValue(user: AdminUser) {
  const payload = Buffer.from(JSON.stringify({ u: user.username, exp: Date.now() + SESSION_HOURS * 3600_000 })).toString("base64url");
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
export const SESSION_MAX_AGE = SESSION_HOURS * 3600;

export async function currentUser(): Promise<AdminUser | null> {
  if (!adminConfigured()) return null;
  const raw = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig || !safeEqual(sig, createHmac("sha256", secret()).update(payload).digest("base64url"))) return null;
  try {
    const { u, exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { u: string; exp: number };
    if (!(exp > Date.now())) return null;
    // Re-read the account so a removed staff member loses access immediately.
    const acct = teamMembers().find((a) => a.username === u);
    return acct ?? null;
  } catch {
    return null;
  }
}

export const can = (user: AdminUser | null, p: Permission) => Boolean(user && GRANTS[user.role].includes(p));

/** For API routes: returns the user, or null when not signed in / not permitted. */
export async function requirePermission(p: Permission) {
  const user = await currentUser();
  return can(user, p) ? user : null;
}
