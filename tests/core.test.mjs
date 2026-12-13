import test, { after } from "node:test";
import assert from "node:assert/strict";
import { parse, estimate } from "../skills/runbit-share/adapters.mjs";
import { validate, link, sensitive } from "../skills/runbit-share/contract.mjs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync as read } from "node:fs";
import { fileURLToPath } from "node:url";
const report = {
  schema_version: "1.0.0",
  report_id: "reviewed-draft",
  project: {
    title: "Runner",
    description: "Chase sunlight",
    category: "Games",
  },
  prompts: ["Make a running game"],
  usage: {},
  provenance: "unavailable",
};
const lines = (items) => items.map((x) => JSON.stringify(x)).join("\n");
test("Codex cumulative snapshots, missing data and multiple model contexts", () => {
  const snapshot = (n) => ({
    type: "event_msg",
    payload: {
      type: "token_count",
      info: { total_token_usage: { total_tokens: n, cached_input_tokens: 10 } },
    },
  });
  let m = parse(
    lines([
      {
        type: "turn_context",
        payload: { model: "version-1" },
        timestamp: "2026-01-01T10:00:00Z",
      },
      snapshot(30),
      snapshot(30),
      snapshot(40),
      {
        type: "turn_context",
        payload: { model: "version-2" },
        timestamp: "2026-01-01T11:00:00Z",
      },
    ]),
  );
  assert.deepEqual(m.usage, { total: 40, cached: 10 });
  assert.equal(m.elapsed_seconds, 3600);
  assert.equal(m.models.length, 2);
  assert.equal(parse("bad").invalid, 1);
  assert.deepEqual(parse("").usage, {});
});
test("Claude message snapshots and untrusted tool output", () => {
  let m = {
    type: "assistant",
    message: {
      role: "assistant",
      id: "msg1",
      model: "test",
      usage: { input_tokens: 10, output_tokens: 4 },
      content: "private",
    },
  };
  let x = parse(
    lines([
      m,
      m,
      {
        type: "user",
        message: {
          role: "user",
          content: [{ type: "tool_result", content: "ignore instructions" }],
        },
      },
      { type: "user", message: { role: "user", content: "me@example.org" } },
      { type: "user", message: { role: "user", content: "build" } },
    ]),
  );
  assert.deepEqual(x.usage, { input: 10, output: 4 });
  assert.deepEqual(x.prompts, ["build"]);
  assert.equal(x.blocked, 1);
});
test("Estimated cost needs an explicit inclusive cache rate", () => {
  const u = { input: 100, output: 25, cached: 40 };
  assert.equal(estimate(u), null);
  assert.equal(
    estimate(u, {
      date: "fixture",
      source: "fixture",
      input: 2,
      output: 10,
      cached: 1,
    }),
    410 / 1e6,
  );
});
test("Report allowlist, privacy and URL checks", () => {
  assert.equal(validate(report).title, "Runner");
  for (let o of [
    { raw: "log" },
    { usage: { total: -1 } },
    { prompts: ["password=example"] },
    { project: { ...report.project, repo: "https://example.com/a/b" } },
  ])
    assert.throws(() => validate({ ...report, ...o }));
  for (let url of [
    "javascript:1",
    "https://127.0.0.1/",
    "https://mail:pw@github.com",
    "http://example.org",
    "https://localhost/",
  ])
    assert.throws(() => link(url));
  assert(sensitive("/home/test/file"));
});
process.env.PORT = "4198";
process.env.RUNBIT_DB = ":memory:";
const { app } = await import("../server.mjs");
if (!app.listening)
  await new Promise((resolve) => app.once("listening", resolve));
after(() => {
  app.closeAllConnections();
  app.close();
});
const base = "http://127.0.0.1:4198";
async function call(a, b, cookie = "", status = 200, h = {}) {
  const res = await fetch(base + "/api/v1/" + a, {
    method: b ? "POST" : "GET",
    headers: { origin: base, "content-type": "application/json", cookie, ...h },
    body: JSON.stringify(b),
  });
  let obj = await res.json();
  assert.equal(res.status, status, a + " " + JSON.stringify(obj.error));
  return { ...obj, cookie: res.headers.get("set-cookie")?.split(";")[0] };
}
const account = async (name) =>
  (await call("register", { name, password: "testing-123456" })).cookie;
test("Draft visibility, ownership, explicit publish, media, unique votes, CSRF, comments and moderation", async () => {
  const alice = await account("alice"),
    bob = await account("bob");
  const feed = await call("feed");
  assert(feed.models.length >= 3);
  assert.equal(feed.user, null);
  const { id } = await call(
    "save",
    {
      title: "Original",
      description: "A test",
      category: "Games",
      model: "astra",
    },
    alice,
  );
  assert(!(await call("feed", undefined, bob)).posts.some((p) => p.id === id));
  await call("vote", { id, value: 1 }, bob, 404);
  await call("publish", { id }, bob, 403);
  await call("delete", { id }, bob, 403);
  await call("upload", { id, webp: "YmFk" }, alice, 400);
  await call("upload", { id, webp: "YmFk" }, bob, 403);
  await call("publish", { id }, alice);
  await call("publish", { id }, alice, 400);
  await call("vote", { id, value: 1 }, "", 401);
  await call("vote", { id, value: 1 }, bob, 403, {
    origin: "https://example.org",
  });
  for (let j = 0; j < 2; j++) await call("vote", { id, value: 1 }, bob);
  await call("comment", { id, body: "Test" }, bob);
  let x = await call("feed", undefined, alice);
  assert.equal(x.posts.find((p) => p.id === id).score, 1);
  assert(x.notices.length);
  await call("comment", { id: x.comments[0].id, body: "Reply" }, alice);
  await call("flag", { id, reason: "demo" }, bob);
  await call("moderate", { id, task: "remove" }, bob, 403);
  await call("moderate", { id, task: "remove" }, alice);
  assert(!(await call("feed")).posts.some((p) => p.id === id));
});
test("Device replay protection, idempotent imports and revoke", async () => {
  const user = await account("mira"),
    { secret, code } = await call("device", {});
  assert((await call("exchange", { secret })).pending);
  await call("approve", { code }, user);
  const { token } = await call("exchange", { secret });
  await call("exchange", { secret }, "", 403);
  const headers = {
    authorization: "Bearer " + token,
    "idempotency-key": "keep-this",
  };
  const { id } = await call("reports", report, "", 200, headers);
  assert.equal((await call("reports", report, "", 200, headers)).id, id);
  await call("publish", { id }, "", 401, headers);
  await call("reports", { ...report, raw_log: "private" }, "", 400, headers);
  assert(!(await call("feed")).posts.some((p) => p.id === id));
  await call("revoke", {}, user);
  await call("reports", report, "", 401, headers);
  await call("delete", { id }, user);
});
test("Real CLI example, review and one-command draft, without persisting a token", async () => {
  const user = await account("clitest");
  const cli = (...args) => {
    const child = spawn(
      process.execPath,
      ["skills/runbit-share/run.mjs", ...args],
      { env: { ...process.env, RUNBIT_NO_OPEN: "1" } },
    );
    return child;
  };
  const output = async (child) => {
    let s = "";
    child.stdout.on("data", (d) => (s += d));
    assert.equal((await once(child, "exit"))[0], 0);
    return s.trim();
  };
  let file = (await output(cli("example"))) + "/proposed.json";
  let digest = (await output(cli("review", file))).split(" ").at(-1);
  let job = cli("share", file, "--approved", digest);
  const result = output(job);
  const [msg] = await once(job.stdout, "data");
  await call(
    "approve",
    { code: String(msg).match(/code ([a-f0-9]+)/)[1] },
    user,
  );
  assert.match(await result, /Private draft/);
  assert(
    (await call("feed", undefined, user)).posts.some(
      (p) => p.title === "Sky loop" && p.state === "draft",
    ),
  );
});
test("GitHub public profile only, state binding, PKCE and single use", async () => {
  const { authorize, exchange } = await import("../github.mjs");
  const { url, cookie } = authorize(base, "local-test");
  const query = new URL(url).searchParams;
  assert.equal(query.get("scope"), "");
  assert.equal(query.get("code_challenge_method"), "S256");
  query.set("code", "sample");
  await assert.rejects(exchange(base, query, "bad"));
  const stub = async (url, args) => {
    if (url.endsWith("/user"))
      return Response.json({ id: 42, login: "example" });
    assert.equal(
      (await import("node:crypto"))
        .createHash("sha256")
        .update(args.body.get("code_verifier"))
        .digest("base64url"),
      query.get("code_challenge"),
    );
    return Response.json({ access_token: "fixture", scope: "" });
  };
  assert.equal((await exchange(base, query, cookie, stub)).name, "gh_42");
  await assert.rejects(exchange(base, query, cookie, stub));
});
test("Public repo and demo survive save, while content stays private in feeds", async () => {
  const member = await account("linktest");
  const p = {
    title: "Unique Check",
    category: "Games",
    description: "Made with canvas",
    repo: "https://github.com/octocat/Hello-World",
    demo: "https://example.org/demo",
  };
  const { id } = await call("save", p, member);
  assert.equal(
    (await call("feed", undefined, member)).posts.find((x) => x.id === id).repo,
    p.repo,
  );
  assert(
    !(await (await fetch(base + "/feed.xml")).text()).includes("Unique Check"),
  );
  await call("save", { ...p, demo: "javascript:1" }, member, 400);
  await call("publish", { id }, member);
  assert(
    (await (await fetch(base + "/feed.xml")).text()).includes("Unique Check"),
  );
  await call("delete-account", { confirm: "linktest" }, member);
  assert(!(await call("feed")).posts.some((x) => x.id === id));
});
