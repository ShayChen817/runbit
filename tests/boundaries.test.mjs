// Security and data-boundary checks with two independent accounts.
// Runs against an in-memory database. Synthetic data only.
import test, { after } from "node:test";
import assert from "node:assert/strict";
process.env.PORT = "4199";
process.env.RUNBIT_DB = ":memory:";
const { app } = await import("../server.mjs");
after(() => {
  app.closeAllConnections();
  app.close();
});
const base = "http://127.0.0.1:4199";
async function call(a, b, cookie = "", status = 200, h = {}) {
  const res = await fetch(base + "/api/v1/" + a, {
    method: b ? "POST" : "GET",
    headers: { origin: base, "content-type": "application/json", cookie, ...h },
    body: JSON.stringify(b),
  });
  const obj = await res.json();
  assert.equal(res.status, status, a + " " + JSON.stringify(obj.error));
  return { ...obj, cookie: res.headers.get("set-cookie")?.split(";")[0] };
}
const media = async (key, cookie = "") =>
  (await fetch(base + "/media/" + key, { headers: { cookie } })).status;
const account = async (name) =>
  (await call("register", { name, password: "testing-123456" })).cookie;
// Smallest structurally valid lossy WebP accepted by the server parser.
function webp(w = 4, h = 4) {
  const frame = Buffer.alloc(18);
  frame.write("VP8 ", 0, "latin1");
  frame.writeUInt32LE(10, 4);
  frame.set([0x9d, 0x01, 0x2a], 11);
  frame.writeUInt16LE(w, 14);
  frame.writeUInt16LE(h, 16);
  const head = Buffer.alloc(12);
  head.write("RIFF", 0, "latin1");
  head.writeUInt32LE(4 + frame.length, 4);
  head.write("WEBP", 8, "latin1");
  return Buffer.concat([head, frame]).toString("base64");
}
const report = (id, extra = {}) => ({
  schema_version: "1.0.0",
  report_id: id,
  project: { title: "Boundary " + id, description: "Test", category: "Games" },
  prompts: [],
  usage: { input: 100, output: 20 },
  elapsed_seconds: 60,
  agent: "Codex",
  provenance: "session-log",
  ...extra,
});
async function grant(cookie) {
  const { secret, code } = await call("device", {});
  await call("approve", { code }, cookie);
  const { token } = await call("exchange", { secret });
  return token;
}
const bearer = (token, key) => ({
  authorization: "Bearer " + token,
  "idempotency-key": key,
});

const admin = await account("owner_admin");
const alice = await account("alice");
const bob = await account("bob");

test("anonymous visitors can read but never write or see drafts", async () => {
  const feed = await call("feed");
  assert.equal(feed.user, null);
  assert(feed.posts.every((p) => p.state === "public"));
  for (const a of [
    "save",
    "publish",
    "vote",
    "comment",
    "bookmark",
    "approve",
    "revoke",
    "delete-account",
    "moderate",
  ])
    await call(a, { id: "x" }, "", 401);
  assert.equal(
    (await fetch(base + "/api/v1/feed", { method: "PUT" })).status,
    405,
  );
});

test("images stay private to the draft owner, then follow publication and removal", async () => {
  const { id } = await call(
    "save",
    { title: "Pics", description: "d", category: "Games" },
    alice,
  );
  await call("upload", { id, webp: webp(4000, 4) }, alice, 400);
  await call("upload", { id, webp: webp() }, bob, 403);
  await call("upload", { id, webp: webp() }, alice);
  const key = (await call("feed", undefined, alice)).posts.find(
    (p) => p.id === id,
  ).images[0];
  assert.equal(await media(key, alice), 200);
  assert.equal(await media(key, bob), 404);
  assert.equal(await media(key), 404);
  await call("unimage", { id, key }, bob, 403);
  await call("publish", { id }, alice);
  assert.equal(await media(key), 200);
  await call("moderate", { id, task: "remove" }, admin);
  assert.equal(await media(key, alice), 404);
  await call(
    "save",
    { id, title: "x", description: "y", category: "z" },
    alice,
    403,
  );
});

test("device codes cannot be replayed, and grants are capped and revocable", async () => {
  const { secret, code } = await call("device", {});
  await call("approve", { code }, alice);
  await call("approve", { code }, bob, 400);
  const { token } = await call("exchange", { secret });
  await call("exchange", { secret }, "", 403);
  await call("reports", report("replay-1"), "", 200, bearer(token, "k1"));
  // Same key, different report: conflict instead of overwrite.
  await call("reports", report("replay-2"), "", 409, bearer(token, "k1"));
  // Grant tokens never act as browser sessions.
  await call("save", { title: "t", description: "d", category: "c" }, "", 401, {
    authorization: "Bearer " + token,
  });
  const more = [await grant(alice), await grant(alice), await grant(alice)];
  await call("reports", report("cap-old"), "", 401, bearer(token, "k2"));
  for (const t of more)
    await call(
      "reports",
      report("cap-" + t.slice(0, 8)),
      "",
      200,
      bearer(t, t),
    );
  await call("revoke", {}, alice);
  for (const t of more)
    await call("reports", report("after"), "", 401, bearer(t, "z"));
});

test("removed report fields are not restored by later saves", async () => {
  const token = await grant(bob);
  const { id } = await call(
    "reports",
    report("drop-check"),
    "",
    200,
    bearer(token, "drop"),
  );
  const find = async () =>
    (await call("feed", undefined, bob)).posts.find((p) => p.id === id);
  assert.deepEqual((await find()).usage, { input: 100, output: 20 });
  const form = { id, title: "Kept", description: "d", category: "Games" };
  await call("save", { ...form, drop: ["usage", "elapsed", "nonsense"] }, bob);
  let p = await find();
  assert.equal(p.usage, undefined);
  assert.equal(p.elapsed, undefined);
  await call("save", form, bob);
  p = await find();
  assert.equal(p.usage, undefined);
  // The same report retried with the same key returns the edited draft unchanged.
  await call("reports", report("drop-check"), "", 200, bearer(token, "drop"));
  assert.equal((await find()).usage, undefined);
  await call("delete", { id }, bob);
});

test("suspension ends sessions and grants immediately", async () => {
  const carol = await account("carol");
  const token = await grant(carol);
  await call("moderate", { id: "carol", task: "suspend" }, alice, 403);
  await call("moderate", { id: "owner_admin", task: "suspend" }, admin, 400);
  await call("moderate", { id: "carol", task: "suspend" }, admin);
  assert.equal((await call("feed", undefined, carol)).user, null);
  await call(
    "save",
    { title: "t", description: "d", category: "c" },
    carol,
    401,
  );
  await call("reports", report("suspended"), "", 401, bearer(token, "s"));
  await call("login", { name: "carol", password: "testing-123456" }, "", 401);
  const audit = (await call("feed", undefined, admin)).audit;
  assert(audit.some((a) => a.action === "suspend" && a.target === "carol"));
});

test("account deletion removes sessions, grants, drafts and media", async () => {
  const dave = await account("dave");
  const token = await grant(dave);
  const { id } = await call(
    "save",
    { title: "Gone", description: "d", category: "Games" },
    dave,
  );
  await call("upload", { id, webp: webp() }, dave);
  const key = (await call("feed", undefined, dave)).posts.find(
    (p) => p.id === id,
  ).images[0];
  const pub = await call(
    "save",
    { title: "Pub", description: "d", category: "Games" },
    alice,
  );
  await call("publish", { id: pub.id }, alice);
  await call("comment", { id: pub.id, body: "hello from dave" }, dave);
  await call("delete-account", { confirm: "wrong" }, dave, 400);
  await call("delete-account", { confirm: "dave" }, dave);
  assert.equal((await call("feed", undefined, dave)).user, null);
  assert.equal(await media(key, dave), 404);
  await call("reports", report("deleted"), "", 401, bearer(token, "d"));
  const c = (await call("feed")).comments.find((x) => x.post === pub.id);
  assert.equal(c.body, "[deleted]");
  assert.equal(c.owner, null);
});

test("sign-in attempts are limited per account name", async () => {
  for (let j = 0; j < 9; j++)
    await call("login", { name: "bob", password: "wrong-password" }, "", 401);
  await call("login", { name: "bob", password: "wrong-password" }, "", 429);
  // Other accounts are not locked out by attacks on bob.
  await call("login", { name: "alice", password: "testing-123456" });
});
