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
  await p.selectOption("dialog select[name=model]", "neon");
  await submit();
  assert.equal(await p.locator(".card").count(), 2);
  await act("clear");
  for (let id of [
    "ember",
    "orbit",
    "isle",
    "cafe",
    "beats",
    "forest",
    "drift",
  ]) {
    await click("[data-a=play][data-id=" + id + "]");
    await p.locator("#game canvas").click();
    if (id === "ember") await snap("play");
    await act("close");
  }
  await p.context().grantPermissions(["clipboard-write", "clipboard-read"]);
  await goto("/projects/ember");
  await snap("detail");
  await act("copy");
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /runner/,
  );
  await act("share");
  await p.waitForSelector("#download[href]");
  await snap("share");
  await act("close");
  for (let url of [
    "/models/openai/astra",
    "/prompts",
    "/discussions/input",
    "/skill",
    "/u/arcade",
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
  await act("submit");
  await act("import");
  await snap("import");
  await field(
    "json",
    JSON.stringify({
      schema_version: "1.0.0",
      report_id: "browser-test",
      project: {
        title: "Test creation",
        description: "Original",
        category: "Games",
      },
      prompts: ["Make a loop"],
      usage: {},
      provenance: "unavailable",
    }),
  );
  await submit();
  await field("description", "Reviewed");
  await p.setInputFiles("[name=shots]", "artifacts/home375.png");
  await submit();
  await p.waitForSelector("[data-a=publish]");
  await p.waitForSelector(".showcase img");
  assert.match(await p.locator("main").innerText(), /Reviewed/);
  await snap("preview");
  await act("publish");
  await p.waitForSelector("[data-a=up]");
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
  await goto("/");
  await p.evaluate(
    (await import("node:fs")).readFileSync(
      "node_modules/axe-core/axe.min.js",
      "utf8",
    ),
  );
  assert.deepEqual(
    await p.evaluate(async () =>
      (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
    ),
    [],
  );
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
