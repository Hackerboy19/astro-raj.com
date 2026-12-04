// Lightweight abuse protection for public forms. No third-party captcha is used (none is approved),
// so the defence is: a hidden honeypot field, a minimum fill time, and a per-IP rate limit.
// The rate limit is per server instance (best effort on serverless) — the duplicate guard in the
// lead store and server-side validation are the real safeguards.

const hits = new Map<string, number[]>();

export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export function rateLimited(key: string, limit = Number(process.env.FORM_RATE_LIMIT) || 8, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}

/** True when the submission looks automated: honeypot filled, or the form was sent implausibly fast. */
export function looksAutomated(body: Record<string, unknown>) {
  if (typeof body.website === "string" && body.website.trim() !== "") return true;
  const started = Number(body.startedAt);
  if (Number.isFinite(started) && started > 0 && Date.now() - started < 1500) return true;
  return false;
}
