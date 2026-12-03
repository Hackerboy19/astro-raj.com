import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminPassword, passwordMatches, tokenFor } from "@/lib/admin/auth";

export async function POST(req: Request) {
  if (!adminPassword()) return NextResponse.json({ message: "Admin access is not configured (ADMIN_PASSWORD is not set)." }, { status: 503 });
  const form = await req.formData().catch(() => null);
  if (form?.get("signout")) {
    const out = NextResponse.redirect(new URL("/admin/leads", req.url), { status: 303 });
    out.cookies.delete(ADMIN_COOKIE);
    return out;
  }
  const password = String(form?.get("password") ?? "");
  if (!passwordMatches(password)) return NextResponse.redirect(new URL("/admin/leads?error=1", req.url), { status: 303 });

  const res = NextResponse.redirect(new URL("/admin/leads", req.url), { status: 303 });
  res.cookies.set(ADMIN_COOKIE, tokenFor(adminPassword()), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}

export async function DELETE(req: Request) {
  const res = NextResponse.redirect(new URL("/admin/leads", req.url), { status: 303 });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
