// Run node scripts/cloud.mjs first. Local browser test with real PostgreSQL and a simulated identity provider.
import { readFileSync as read, existsSync } from "node:fs";
import { homedir } from "node:os";
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
if (
  process.platform === "win32" &&
  existsSync(homedir() + "/AppData/Local/ms-playwright")
)
  process.env.PLAYWRIGHT_BROWSERS_PATH =
    homedir() + "/AppData/Local/ms-playwright";
const { chromium } = await import("playwright");
const browser = await chromium.launch({ channel: "chromium" });
const db = new PGlite();
try {
  for (const f of [
    "supabase/tests/stub.sql",
    "supabase/migrations/202612140003_community.sql",
    "supabase/catalog.sql",
  ])
    await db.exec(read(f, "utf8"));
  const uid = "00000000-0000-4000-8000-000000000001";
  await db.exec(
    "create table auth.identities(user_id uuid,provider text,provider_id text,identity_data jsonb);insert into auth.users values ('" +
      uid +
      "');insert into auth.identities values ('" +
      uid +
      "','github','1','{\"user_name\":\"Ada\"}')",
  );
  const page = await browser.newPage();
  const errors = [];
  page.setDefaultTimeout(4500);
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(err.message);
  });
  const site = "https://playrunbit.pages.dev/";
  await page.route("**/*", async (r) => {
    const req = r.request(),
      url = new URL(req.url());
    if (url.origin + "/" === site) {
      const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      return r.fulfill({ path: "artifacts/cloud/" + name });
    }
    if (url.pathname === "/auth/v1/authorize") {
      assert.equal(url.searchParams.get("code_challenge").length, 43);
      return r.fulfill({
        status: 302,
        headers: { location: site + "?code=test" },
      });
    }
    if (url.pathname === "/auth/v1/token") {
      assert.equal(req.postDataJSON().code_verifier.length, 64);
      return r.fulfill({ json: { access_token: "test", expires_in: 3600 } });
    }
    if (url.pathname === "/rest/v1/rpc/runbit") {
      const user = req.headers().authorization === "Bearer test";
      const { action, payload } = req.postDataJSON();
      try {
        const json = await db.transaction(async (tx) => {
          await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [
            user ? uid : "",
          ]);
          await tx.exec("set local role " + (user ? "authenticated" : "anon"));
          return (
            await tx.query("select public.runbit($1,$2) res", [
              action,
              JSON.stringify(payload),
            ])
          ).rows[0].res;
        });
        return r.fulfill({ json });
      } catch (err) {
        console.error(action, err.message);
        return r.fulfill({
          status: 400,
          json: { code: "P0001", message: err.message },
        });
      }
    }
    return r.abort();
  });
  const act = (a) =>
    page
      .locator('[data-a="' + a + '"]:visible')
      .first()
      .click();
  const submit = () =>
    page.locator("dialog form button.primary").last().click();
  await page.goto(site + "#/projects/earthtojake25d");
  await page.locator("#comments").waitFor();
  await act("submit");
  await act("github-login");
  await act("create");
  await page.fill("dialog [name=title]", "My example");
  await page.fill("dialog [name=description]", "Examples");
  await page.setInputFiles("dialog [name=shots]", {
    name: "example.png",
    mimeType: "image/png",
    buffer: await page.screenshot(),
  });
  await submit();
  await page.locator("[data-a=publish]").waitFor();
  await page.locator("img[data-photo][src]").first().waitFor();
  await act("publish");
  await page.fill("#comments textarea", "Details?");
  await page.locator("#comments form button").click();
  await act("reply");
  await page.fill("dialog textarea", "More info");
  await submit();
  await page.getByText("More info", { exact: true }).waitFor();
  await page.reload();
  await page.getByText("More info", { exact: true }).waitFor();
  assert.equal(errors.length, 0);
  console.log(
    "PASS cloud browser: OAuth simulation, private draft, WebP, publish, comments, nested reply, reload",
  );
} finally {
  await browser.close();
  await db.close();
}
