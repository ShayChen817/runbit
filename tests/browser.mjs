import { mkdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import assert from "node:assert/strict";
if (
  process.platform === "win32" &&
  existsSync(homedir() + "/AppData/Local/ms-playwright")
)
  process.env.PLAYWRIGHT_BROWSERS_PATH =
    homedir() + "/AppData/Local/ms-playwright";
process.env.PORT = "4196";
process.env.RUNBIT_DB = ":memory:";
// GitHub autofill is exercised against a stub; no network in tests.
globalThis.RUNBIT_GITHUB_FETCH = async (url) =>
  url.endsWith("/readme")
    ? Response.json({
        content: Buffer.from("Built with Claude Opus 5.5").toString("base64"),
      })
    : Response.json({
        name: "tiny-racer",
        description: "A tiny racing game",
        html_url: "https://github.com/qa/tiny-racer",
        homepage: "https://qa.example.test/",
        owner: { login: "qa" },
        license: { spdx_id: "MIT" },
        private: false,
      });
await import("../server.mjs");
const base = "http://127.0.0.1:4196";
mkdirSync("artifacts", { recursive: true });
const { chromium } = await import("playwright");
const b = await chromium.launch({ channel: "chromium" }),
  p = await b.newPage({ viewport: { width: 1440, height: 950 } });
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (err) => {
  errors.push(err.message);
  console.error(err.message);
});
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
const snap = (name) => p.screenshot({ path: "artifacts/" + name + ".png" });
const goto = async (url) => {
  await p.goto(base + url);
  await p.waitForSelector(".brand");
};
const click = (s) => p.locator(s).first().click();
const act = (a) => click('[data-a="' + a + '"]');
const field = (s, v) => p.fill('dialog [name="' + s + '"]', v);
const submit = () => click('dialog form button:not([type="button"])');
try {
  await goto("/");
  for (let width of [1440, 390, 375, 768, 1024]) {
    await p.setViewportSize({ width, height: 950 });
    await snap("home" + width);
    console.log(
      width,
      await p.evaluate(() => document.documentElement.scrollWidth),
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await p.setViewportSize({ width: 1440, height: 950 });
  await act("theme");
  await snap("light");
  await act("theme");
  await act("list");
  await snap("compact");
  await act("grid");
  await act("filter");
  await p.selectOption("dialog select[name=model]", "astra");
  await submit();
  assert.equal(await p.locator(".card").count(), 12);
  assert.equal(
    await p.locator('.card a[href="/models/openai/astra"]').count(),
    12,
  );
  await act("clear");
  // No built-in samples: each linked project has either a creator preview or an accessible pixel cartridge.
  const home = await p.locator("main").innerText();
  assert.doesNotMatch(home, /\bSample\b/);
  assert.equal(
    await p.locator(".card .cover img, .card .cover canvas[data-art]").count(),
    await p.locator(".card").count(),
  );
  // One click from a card cover to the creator's playable demo.
  const all = await p.locator(".card").count();
  await act("playonly");
  const playCovers = p.locator(".card a.cover.playable");
  assert.equal(await p.locator(".card").count(), await playCovers.count());
  assert((await playCovers.count()) > 0 && (await playCovers.count()) <= all);
  assert.match(await playCovers.first().getAttribute("href"), /^https:\/\//);
  assert.equal(await playCovers.first().getAttribute("target"), "_blank");
  await act("playonly");
  // Real demos open on the creator's site, isolated from Runbit.
  for (const a of await p.locator('.card a[target="_blank"]').all())
    assert.equal(await a.getAttribute("rel"), "noopener noreferrer");
  await goto("/projects/ghedinburgh");
  await snap("detail");
  assert.match(await p.locator("main").innerText(), /Model not stated/);
  // Model communities: tabs, sidebar and model-scoped thread starters.
  await goto("/models/anthropic/fable");
  assert.match(await p.locator(".handle").innerText(), /m\/claude-fable-5\.2/);
  await click('.ctabs a[href$="/discussions"]');
  await p.waitForSelector(".ctabs a.active >> text=Discussions");
  assert((await p.locator('[data-a="ask"]').count()) >= 4);
  await snap("community");
  // Release notes: provider claims with sources, and launch videos.
  await goto("/models/google/argon/release");
  assert.match(await p.locator("main").innerText(), /provider's own claims/i);
  assert((await p.locator(".vid").count()) >= 4);
  for (const v of await p.locator(".vid").all())
    assert.equal(await v.getAttribute("rel"), "noopener noreferrer");
  await snap("release");
  await goto("/models/openai/astra");
  assert.equal(await p.locator(".relstrip .hlc").count(), 3);
  // Official OpenAI links pin English so a saved locale cookie cannot
  // send visitors to a translated page.
  const openaiLinks = await p.$$eval('a[href*="openai.com/"]', (a) =>
    a.map((x) => x.href),
  );
  assert.ok(openaiLinks.length > 0);
  assert.ok(
    openaiLinks.every((h) => h.startsWith("https://openai.com/en-US/")),
  );
  // Proof meter and corners: five transparent checks per linked creation.
  await p.goto(base + "/projects/opfeltworld");
  await p.waitForSelector(".proofpanel");
  assert.match(await p.locator(".proofpanel").innerText(), /PROOF 5\/5/);
  assert.equal(await p.locator(".proofpanel li.ok").count(), 5);
  await p.goto(base + "/");
  await p.waitForSelector(".corner");
  await p.locator(".corner", { hasText: "Simulations" }).click();
  assert.ok(
    (await p.locator(".card .tag").allInnerTexts()).every((t) =>
      /simulations/i.test(t),
    ),
  );
  assert.equal(await p.locator('.railfoot a.rss[href="/feed.xml"]').count(), 1);
  await p.goto(base + "/models/openai/astra/release");
  // Releases show their provider's official mark, newest release first.
  assert.ok((await p.locator(".rail a.comm img.provider.logo").count()) >= 8);
  await goto("/models/anthropic/fable/nope");
  assert.match(await p.locator("main").innerText(), /Page unavailable/);
  await p.context().grantPermissions(["clipboard-write", "clipboard-read"]);
  for (let url of [
    "/models/openai/astra",
    "/prompts",
    "/discussions",
    "/skill",
  ]) {
    await goto(url);
    await snap(url.split("/").pop());
  }
  await act("login");
  await act("register");
  await field("name", "sampleqa");
  await field("password", "example-only");
  await submit();
  await p.waitForSelector(".account");
  await goto("/admin");
  await snap("admin");
  // Paste-a-link: fills the share form from public repo metadata.
  await act("submit");
  await p.fill("#ghurl", "https://github.com/qa/tiny-racer");
  await click('form[data-form="ghfill"] button');
  await p.waitForSelector(
    'dialog [name="repo"][value="https://github.com/qa/tiny-racer"]',
  );
  assert.equal(await p.inputValue('dialog [name="title"]'), "Tiny Racer");
  assert.equal(await p.inputValue('dialog [name="model"]'), "opus55");
  await snap("autofill");
  await act("close");
  await act("submit");
  await act("import");
  await snap("import");
  await field(
    "json",
    JSON.stringify({
      schema_version: "1.1.0",
      report_id: "browser-test",
      project: {
        title: "Test creation",
        description: "Original",
        category: "Games",
      },
      prompts: ["Make a loop"],
      usage: { input: 1200, output: 300 },
      active_seconds: 600,
      sources: { usage: "session-log", active_seconds: "session-log" },
      provenance: "session-log",
    }),
  );
  await submit();
  await field("description", "Reviewed");
  // Field-level review: remove token usage before the first upload.
  await p.waitForSelector("dialog fieldset.fields");
  await snap("fields");
  await p.check('dialog [name="drop:usage"]');
  await p.setInputFiles("[name=shots]", "artifacts/home375.png");
  await submit();
  await p.waitForSelector("[data-a=publish]");
  await p.waitForSelector(".showcase img");
  assert.match(await p.locator("main").innerText(), /Reviewed/);
  await snap("preview");
  await p.locator("#build summary").click();
  const facts = await p.locator("#build").innerText();
  assert.match(facts, /Input tokens\s+Unknown/);
  assert.match(facts, /Active agent time\s+10 min/);
  await act("publish");
  await p.waitForSelector("[data-a=up]");
  await act("copy");
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /Make a loop/,
  );
  await act("share");
  await p.waitForSelector("#download[href]");
  await snap("share");
  await act("close");
  await act("up");
  await p.waitForSelector("[data-a=up].on");
  await act("bookmark");
  await p.waitForSelector("[data-a=bookmark].on");
  await p.fill("main textarea", "first");
  await click("main form button");
  await p.waitForSelector(".thread");
  await act("reply");
  await field("body", "nested");
  await submit();
  await p.waitForSelector(".thread .thread");
  await snap("thread");
  await goto("/");
  await p.fill(".search input", "Test creation");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".compact");
  assert.equal(await p.locator(".compact").count(), 1);
  // Linked GitHub work: labeled, isolated links, no Runbit-hosted content.
  for (const width of [375, 1440]) {
    await p.setViewportSize({ width, height: 950 });
    await goto("/projects/ghstormrun");
    await snap("linked" + width);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  const linked = await p.locator("main").innerText();
  assert.match(linked, /not hosted by Runbit/);
  assert.match(linked, /No license/);
  for (const a of await p.locator('main a[target="_blank"]').all())
    assert.equal(await a.getAttribute("rel"), "noopener noreferrer");
  await goto("/models/openai/astra");
  assert((await p.locator(".badge.ext").count()) >= 6);
  await snap("astra-linked");
  // Keyboard: focus moves through controls and stays visible.
  await goto("/");
  for (let j = 0; j < 4; j++) await p.keyboard.press("Tab");
  const focus = await p.evaluate(() => {
    const el = document.activeElement,
      cs = getComputedStyle(el);
    return {
      tag: el.tagName,
      visible: cs.outlineStyle !== "none" || cs.boxShadow !== "none",
    };
  });
  assert(["A", "BUTTON", "INPUT"].includes(focus.tag), focus.tag);
  assert(focus.visible, "focus ring");
  const axeSource = (await import("node:fs")).readFileSync(
    "node_modules/axe-core/axe.min.js",
    "utf8",
  );
  for (const url of [
    "/",
    "/projects/ghcryptbound",
    "/models/openai/astra",
    "/models",
    "/discussions",
    "/projects/fbcinderwatch",
    "/models/anthropic/fable/discussions",
    "/models/google/argon/release",
  ]) {
    await goto(url);
    await p.evaluate(axeSource);
    assert.deepEqual(
      await p.evaluate(async () =>
        (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
      ),
      [],
      url,
    );
  }
  // Touch: a phone-sized touch context can tap navigation and play a demo.
  const phone = await b.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const t = await phone.newPage();
  await t.goto(base + "/");
  await t.waitForSelector(".brand");
  await t.tap('nav.mobile a[href="/models"]');
  await t.waitForURL(/\/models$/);
  await t.goto(base + "/");
  await t.waitForSelector(".card h3 a");
  await t.tap(".card h3 a");
  await t.waitForURL(/\/projects\//);
  await t.waitForSelector(".showcase img");
  await t.screenshot({ path: "artifacts/touch-detail.png" });
  await phone.close();
  assert.deepEqual(errors, []);
  console.log("PASS browser flows");
  await b.close();
  process.exit(0);
} catch (e) {
  console.error(e);
  await snap("error");
  await b.close();
  process.exit(1);
}
