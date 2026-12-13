import { readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
for (let dir of [
  "public",
  "db",
  "scripts",
  "tests",
  "skills/runbit-share",
  ".",
]) {
  for (let file of readdirSync(dir).filter((x) => /\.m?js$/.test(x)))
    execFileSync(process.execPath, ["--check", join(dir, file)]);
}
JSON.parse(readFileSync("skills/runbit-share/schema.json"));
await import("./preview.mjs");
console.log("Syntax, schema JSON and offline bundle OK");
