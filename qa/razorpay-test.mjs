// Razorpay adapter test against a local stand-in for the Razorpay Orders API (no real gateway, no money).
// Server: PAYMENT_PROVIDER=razorpay RAZORPAY_KEY_ID=rzp_test_local RAZORPAY_KEY_SECRET=local_key_secret
//         RAZORPAY_WEBHOOK_SECRET=local_webhook_secret RAZORPAY_API_BASE=http://localhost:3202 RAZORPAY_API_BASE_ALLOW=1
import http from "node:http";
import { createHmac } from "node:crypto";

const B = "http://localhost:3100";
const KEY_SECRET = "local_key_secret";
const HOOK_SECRET = "local_webhook_secret";
const seen = [];
let n = 0;
const mock = http
  .createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ url: req.url, auth: req.headers.authorization, body: JSON.parse(body || "{}") });
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ id: `order_LOCAL${++n}`, amount: JSON.parse(body).amount, currency: "INR", status: "created" }));
    });
  })
  .listen(3202);

const results = [];
const check = async (name, fn) => {
  try {
    results.push(["PASS", name, (await fn()) || ""]);
  } catch (e) {
    results.push(["FAIL", name, String(e.message || e).slice(0, 160)]);
  }
};
const post = async (path, body, headers = {}) => {
  const r = await fetch(B + path, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return [r.status, await r.json().catch(() => ({}))];
};
const billing = { fullName: "Rzp Test", address: "1 Road", city: "Jaipur", zip: "302019", country: "India", state: "Rajasthan", mobile: "9000000011", email: "rzp@example.com" };
const assert = (c, m) => {
  if (!c) throw new Error(m);
};

let o1, o2;
await check("Order created through Razorpay Orders API", async () => {
  const [s, j] = await post("/api/orders", { itemId: "consultation", billing });
  o1 = j;
  assert(s === 200 && j.kind === "client" && j.provider === "razorpay", JSON.stringify(j));
  assert(j.payload.key === "rzp_test_local" && j.payload.order_id === "order_LOCAL1" && j.payload.amount === 50000, "payload");
  assert(!JSON.stringify(j).includes(KEY_SECRET) && !JSON.stringify(j).includes(HOOK_SECRET), "secret leaked to browser");
  assert(seen[0].auth === `Basic ${Buffer.from("rzp_test_local:" + KEY_SECRET).toString("base64")}` && seen[0].body.amount === 50000, "API call");
  return "server price ₹500 sent with server-side basic auth; browser gets only the public key id";
});
await check("Forged checkout signature rejected", async () => {
  const [s] = await post("/api/payments/verify", { razorpay_order_id: o1.payload.order_id, razorpay_payment_id: "pay_FAKE", razorpay_signature: "deadbeef" });
  const st = await (await fetch(B + o1.statusUrl.replace("/payment/status?order=", "/api/orders/").replace("&t=", "?t="))).json();
  assert(s === 400 && st.status === "pending", `${s} ${st.status}`);
  return "400, order stays pending";
});
await check("Valid checkout signature verified on the server", async () => {
  const sig = createHmac("sha256", KEY_SECRET).update(`${o1.payload.order_id}|pay_LOCAL1`).digest("hex");
  const [s, j] = await post("/api/payments/verify", { razorpay_order_id: o1.payload.order_id, razorpay_payment_id: "pay_LOCAL1", razorpay_signature: sig });
  const st = await (await fetch(B + o1.statusUrl.replace("/payment/status?order=", "/api/orders/").replace("&t=", "?t="))).json();
  assert(s === 200 && j.verified && st.status === "paid" && st.paymentRef === "pay_LOCAL1", JSON.stringify([s, j, st]));
  return "paid, payment reference pay_LOCAL1 saved";
});
await check("Webhook signature enforced; paid order not downgraded", async () => {
  const ev = JSON.stringify({ event: "payment.failed", payload: { payment: { entity: { id: "pay_LATE", order_id: o1.payload.order_id } } } });
  const [bad] = await post("/api/payments/webhook", ev, { "x-razorpay-signature": "0".repeat(64) });
  const [ok, j] = await post("/api/payments/webhook", ev, { "x-razorpay-signature": createHmac("sha256", HOOK_SECRET).update(ev).digest("hex") });
  assert(bad === 401 && ok === 200 && j.status === "paid" && j.changed === false, JSON.stringify([bad, ok, j]));
  return "bad signature 401; a later failure event leaves the verified payment as paid";
});
await check("payment.captured webhook marks a second order paid", async () => {
  [, o2] = await post("/api/orders", { itemId: "tarot", qty: 2, billing });
  const ev = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_LOCAL2", order_id: o2.payload.order_id } } } });
  const [s, j] = await post("/api/payments/webhook", ev, { "x-razorpay-signature": createHmac("sha256", HOOK_SECRET).update(ev).digest("hex") });
  assert(s === 200 && j.status === "paid" && j.changed && o2.payload.amount === 100000, JSON.stringify([s, j]));
  return "tarot × 2 = ₹1,000 paid via verified webhook";
});
await check("Test gateway is unavailable when the mock provider is not selected", async () => {
  const r = await fetch(B + "/payment/test-gateway");
  const html = await r.text();
  const [s] = await post("/api/payments/test-complete", { ref: "x", outcome: "paid" });
  // The page streams Next's not-found screen (HTTP status can be 200 while streaming); the controls must be absent.
  assert(!html.includes("Approve payment") && html.includes("noindex") && s === 404, `${r.status} ${s}`);
  return "page renders not-found (no controls, noindex); completion API 404";
});

mock.close();
for (const [s, n2, d] of results) console.log(`  ${s}  ${n2.padEnd(60)} ${d}`);
console.log(`\n${results.filter((r) => r[0] === "PASS").length}/${results.length} passed`);
