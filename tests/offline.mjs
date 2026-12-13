import { homedir } from "node:os";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
if (
  process.platform === "win32" &&
  existsSync(homedir() + "/AppData/Local/ms-playwright")
)
  process.env.PLAYWRIGHT_BROWSERS_PATH =
    homedir() + "/AppData/Local/ms-playwright";
const { chromium } = await import("playwright");
const b = await chromium.launch({ channel: "chromium" }),
  p = await b.newPage();
p.setDefaultTimeout(5000);
p.on("pageerror", console.error);
try {
  await p.goto(pathToFileURL("artifacts/Runbit.html").href);
  await p.click("[data-a=play][data-id=ember]");
  // The hero leads with real linked work; its demo opens externally.
  await p.waitForSelector(".hero a[target=_blank]");
  await p.click("#game canvas");
  await p.click("[data-a=close]");
  await p.click(".hero h1 a");
  await p.waitForSelector("#comments");
  console.log("PASS offline gameplay and route");
} finally {
  await b.close();
}
