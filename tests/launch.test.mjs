import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { catalog } from "../db/catalog.mjs";
import { expanded, inspectPages, readIndex } from "../db/discovery.mjs";
import { validateFounders, badgeSvg } from "../public/founders.js";
import { reviewIssue, permalink } from "../public/community.js";
test("Separate works have distinct routes, demo paths and source evidence", () => {
  assert.equal(new Set(catalog.map((p) => p.id)).size, catalog.length);
  const labs = catalog.filter((p) => p.collection);
  assert.equal(new Set(labs.map((p) => p.demo)).size, labs.length);
  for (const p of labs) {
    assert(
      p.fileUrl.endsWith(".html") &&
        p.fileUrl.replace(/\.html$/, ".txt") === p.promptsUrl,
    );
    assert(p.image.includes(p.commit));
    assert.equal(new URL(p.demo).hostname, "miaai-lab.github.io");
  }
  const j = catalog.find((p) => p.id === "earthtojake25d");
  assert.equal(j.demo, "https://25d.earthtojake.com/");
  assert.equal(j.repo, "https://github.com/earthtojake/2.5d");
  assert.equal(j.license, "MIT");
  assert(j.image.includes(j.commit));
  assert.match(permalink(j), /runbit\/p\/earthtojake25d\/$/);
});
test("Only promote matching public HTML pages. Drop duplicate repos and decline redirects.", async () => {
  const rows = readIndex().slice(0, 3),
    items = expanded([], rows.concat(rows));
  assert.equal(items.length, 3);
  const injected = [...rows[0]];
  injected[2] = "https://example.com/";
  assert.throws(() => expanded([], [injected]));
  let calls = 0;
  await inspectPages(items, async (url, options) => {
    assert.equal(options.redirect, "error");
    return new Response(
      ["<html>hello", "<title>Page not found</title>", "<html>"][calls++],
      {
        status: calls === 3 ? 404 : 200,
        headers: { "content-type": "text/html" },
      },
    );
  });
  assert.deepEqual(
    items.map((p) => Boolean(p.demo)),
    [true, false, false],
  );
});
test("Founding slots are numbered, capped, unique and cannot be recycled", () => {
  const list = Array.from({ length: 100 }, (_, i) => ({
    number: i + 1,
    issue: i + 1,
    handle: "artist" + i,
  }));
  validateFounders(list);
  assert.throws(() => validateFounders([...list, list[0]]));
  assert.throws(() =>
    validateFounders([list[0], { ...list[1], handle: "Artist0" }]),
  );
  assert.throws(() =>
    validateFounders([{ ...list[0], handle: "other" }], [list[0]]),
  );
  assert.throws(() =>
    validateFounders([list[0]], [{ ...list[0], handle: null }]),
  );
  assert.match(badgeSvg(1), /FOUNDER #001/);
  assert.doesNotMatch(badgeSvg(101), /FOUNDER/);
});
test("Public composer rejects private details and unsafe destinations", () => {
  const d = {
    title: "Loop",
    description: "Synth",
    repo: "https://github.com/example/loop",
  };
  assert.match(reviewIssue(d).url, /ShayChen817\/runbit\/issues\/new/);
  assert.throws(() => reviewIssue({ ...d, prompt: "password=supersecret" }));
  assert.throws(() => reviewIssue({ ...d, demo: "javascript:alert(1)" }));
});
test("Agent public draft excludes logs, blocks stale approval and includes a README badge", () => {
  mkdirSync("artifacts", { recursive: true });
  const cwd = mkdtempSync(resolve("artifacts/publish-"));
  const cmd = (...args) =>
    execFileSync(
      process.execPath,
      [resolve("skills/runbit-share/publish.mjs"), ...args],
      { cwd, encoding: "utf8", stdio: "pipe" },
    ).trim();
  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify({ scripts: { dev: "vite" }, description: "Test build" }),
  );
  const f = cmd("prepare"),
    abs = join(cwd, f);
  const draft = JSON.parse(readFileSync(abs, "utf8"));
  assert.equal(draft.run, "npm run dev");
  draft.repo = "https://github.com/example/loop";
  writeFileSync(abs, JSON.stringify(draft));
  const text = cmd("review", f),
    hash = text.match(/SHA256 (\w{64})/)[1];
  assert.match(text, /badges\/project.svg/);
  assert.doesNotMatch(text, /private.json|report_id|session-log/);
  assert.throws(() => cmd("submit", f));
  writeFileSync(abs, JSON.stringify({ ...draft, title: "Changed" }));
  assert.throws(() => cmd("submit", f, "--approved", hash));
  writeFileSync(abs, JSON.stringify({ ...draft, prompt: "token=example" }));
  assert.throws(() => cmd("review", f));
});
