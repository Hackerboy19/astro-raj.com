import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_MAX_AGE, adminConfigured, authenticate, sessionCookieValue } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { clientIp, rateLimited } from "@/lib/security";

const back = (req: Request, path: string) => {
  const next = path.startsWith("/admin") ? path : "/admin/leads";
  return NextResponse.redirect(new URL(next, req.url), { status: 303 });
};

export async function POST(req: Request) {
  if (!adminConfigured()) return NextResponse.json({ message: "Admin access is not configured (ADMIN_PASSWORD is not set)." }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const next = String(form?.get("next") ?? "/admin/leads");

  if (form?.get("signout")) {
    const out = back(req, "/admin/leads");
    out.cookies.delete(ADMIN_COOKIE);
    return out;
  }

  if (rateLimited(`login:${clientIp(req)}`, 10, 15 * 60_000)) return back(req, "/admin/leads?error=locked");

  const user = authenticate(String(form?.get("username") ?? ""), String(form?.get("password") ?? ""));
  if (!user) {
    await audit(String(form?.get("username") || "owner").slice(0, 40), "Failed sign-in");
    return back(req, "/admin/leads?error=1");
  }

  await audit(user.username, "Signed in");
  const res = back(req, next);
  res.cookies.set(ADMIN_COOKIE, sessionCookieValue(user), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
