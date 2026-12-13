import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import assert from "node:assert/strict";
if (
  process.platform === "win32" &&
  existsSync(homedir() + "/AppData/Local/ms-playwright")
)
  process.env.PLAYWRIGHT_BROWSERS_PATH =
    homedir() + "/AppData/Local/ms-playwright";
const { chromium } = await import("playwright");
const b = await chromium.launch({ channel: "chromium" });
const p = await b.newPage({
  permissions: ["clipboard-read", "clipboard-write"],
});
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (err) => errors.push(err.message));
const origin = "https://shaychen817.github.io/runbit/";
await p.route("**/*", (r) => {
  const u = r.request().url();
  if (u === origin)
    return r.fulfill({ path: "_site/index.html", contentType: "text/html" });
  if (u.startsWith(origin + "badges/"))
    return r.fulfill({
      path: "_site/badges/project.svg",
      contentType: "image/svg+xml",
    });
  if (u.startsWith(origin + "p/"))
    return r.fulfill({
      path: "_site/" + u.slice(origin.length) + "index.html",
      contentType: "text/html",
    });
  if (u.startsWith("https://api.github.com/"))
    return r.fulfill({
      json: [
        {
          title: "[Discuss earthtojake25d] Test thread",
          number: 1,
          body: "<script>test</script>",
          user: { login: "example" },
          comments: 0,
        },
      ],
    });
  if (r.request().resourceType() === "image")
    return r.fulfill({ path: "public/icon.svg", contentType: "image/svg+xml" });
  return r.abort();
});
const goto = async (route) => {
  await p.goto(origin + "#/" + route);
  await p.waitForSelector("main h1,main .feedsec");
  await p.waitForFunction((path) => location.hash === "#/" + path, route);
};
const click = (a) =>
  p
    .locator('[data-a="' + a + '"]')
    .first()
    .click();
try {
  const stats = JSON.parse(readFileSync("_site/stats.json", "utf8"));
  for (const width of [1440, 390, 375, 768, 1024]) {
    await p.setViewportSize({ width, height: 900 });
    for (const path of [
      "",
      "founders",
      "labs",
      "compare",
      "projects/earthtojake25d",
      "skill",
      "creators/MiaAI-Lab",
      "discussions",
      "prompts",
    ]) {
      await goto(path);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " " + path,
      );
      if (width === 390 || width === 1440)
        await p.screenshot({
          path:
            "artifacts/pages-" +
            (path || "home").split("/")[0] +
            "-" +
            width +
            ".png",
        });
    }
  }
  await goto("founders");
  assert.equal(await p.locator(".slots i").count(), 100);
  assert.match(
    await p.locator(".joinhero a").first().getAttribute("href"),
    /issues\/new/,
  );
  await goto("labs");
  assert.equal(await p.locator(".labcard").count(), 17);
  await p.locator(".labcard").first().click();
  await p.waitForSelector(".card h3");
  await goto("compare");
  await click("pick");
  assert.equal(await p.locator(".duel h2:visible").count(), 2);
  await click("shuffle");
  await click("pairlink");
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /runbit\/#\/compare\/lab/,
  );
  await p.goto(origin + "p/earthtojake25d/");
  await p.waitForSelector("[data-forum] article");
  assert.equal(await p.locator("main h1").innerText(), "2.5D");
  assert.equal(await p.locator("[data-forum] script").count(), 0);
  assert.match(await p.locator("main").innerText(), /switching networks/);
  await click("bookmark");
  await click("share");
  await p.waitForSelector("#download[href]");
  await click("link");
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    origin + "p/earthtojake25d/",
  );
  await click("badge");
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /badges\/project.svg/,
  );
  await click("close");
  await goto("bookmarks");
  assert.match(await p.locator("main").innerText(), /2.5D/);
  await click("submit");
  await p.fill("dialog [name=title]", "Test project");
  await p.fill("dialog [name=description]", "Test text");
  await p.fill("dialog [name=repo]", "https://github.com/example/demo");
  await p.locator("dialog form button").first().click();
  assert.match(
    await p.locator("dialog a").first().getAttribute("href"),
    /issues\/new\?title=/,
  );
  assert.deepEqual(errors, []);
  console.log("PASS public pages", stats);
} finally {
  await b.close();
}
