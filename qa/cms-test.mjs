const BASE = process.env.BASE ?? "http://localhost:3100";
let failed = 0;
const check = (name, ok, extra = "") => {
  if (!ok) failed++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name} ${ok ? "" : extra}`);
};

async function login(username, password) {
  const res = await fetch(`${BASE}/api/admin/session`, { method: "POST", body: new URLSearchParams({ username, password }), redirect: "manual" });
  return (res.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
}
const api = (cookie, method, body) =>
  fetch(`${BASE}/api/admin/cms/faqs`, { method, headers: { "Content-Type": "application/json", cookie }, body: body && JSON.stringify(body) });
const home = async () => (await fetch(`${BASE}/`, { cache: "no-store" })).text();

const owner = await login("owner", "local-test-only-pw");
const staff = await login("priya", "staff-test-pass-1");
const item = { id: "t1", q: "Can I change my callback time?", a: "Yes, tell us when we call you.", enabled: true };

check("Signed-out request is refused", (await api("", "GET")).status === 401);
check("Staff role cannot edit content", (await api(staff, "PUT", { items: [item] })).status === 401);
check("Invalid FAQ rejected", (await api(owner, "PUT", { items: [{ ...item, q: "" }] })).status === 422);
check("Duplicate ids rejected", (await api(owner, "PUT", { items: [item, item] })).status === 422);
check("Owner saves a draft", (await api(owner, "PUT", { items: [item] })).status === 200);
check("Draft is not public", !(await home()).includes(item.q));
check("Owner publishes", (await api(owner, "POST", { action: "publish" })).status === 200);
check("Published FAQ appears on the home page", (await home()).includes(item.q));
await api(owner, "PUT", { items: [{ ...item, enabled: false }] });
await api(owner, "POST", { action: "publish" });
check("Disabled FAQ is hidden", !(await home()).includes(item.q));
check("Restore loads an older version into the draft", (await api(owner, "POST", { action: "restore", index: 1 })).status === 200 &&
  (await (await api(owner, "GET")).json()).draft[0].enabled === true);
check("Unknown version returns 404", (await api(owner, "POST", { action: "restore", index: 99 })).status === 404);
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
