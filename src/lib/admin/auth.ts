import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ar_admin";

function expectedToken(password: string) {
  return createHmac("sha256", password).update("astro-raj-admin-v1").digest("hex");
}

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

export function tokenFor(password: string) {
  return expectedToken(password);
}

export function passwordMatches(candidate: string) {
  const expected = adminPassword();
  if (!expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isSignedIn() {
  const password = adminPassword();
  if (!password) return false;
  const jar = await cookies();
  const got = jar.get(ADMIN_COOKIE)?.value;
  if (!got) return false;
  const a = Buffer.from(got);
  const b = Buffer.from(expectedToken(password));
  return a.length === b.length && timingSafeEqual(a, b);
}
