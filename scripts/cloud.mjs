// Run npm run build and node scripts/pages.mjs before this step.
import {
  mkdirSync,
  readFileSync as read,
  writeFileSync as write,
  copyFileSync,
  readdirSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { buildAirtime } from "./airtime.mjs";
import { createHash } from "node:crypto";
const out = "artifacts/cloud/";
mkdirSync(out + "badges", { recursive: true });
const source = read("_site/index.html", "utf8");
const begin = source.indexOf('<script type="module">');
const end = source.lastIndexOf("</script>");
const start =
  source.indexOf("globalThis.RUNBIT_PREVIEW=") +
  "globalThis.RUNBIT_PREVIEW=".length;
const finish = source.indexOf(";const I=icon;", start);
if (begin < 0 || finish < start || end < finish)
  throw Error("Missing build marker");
const data = JSON.parse(source.slice(start, finish));
const stats = JSON.parse(read("_site/stats.json"));
if (process.argv[2]) {
  const checks = JSON.parse(read(process.argv[2]));
  for (const p of data.posts)
    if (p.discovered && p.candidate && /^\d{4}-\d\d-\d\d$/.test(checks[p.id])) {
      p.demo = p.candidate;
      p.linkChecked = checks[p.id];
    }
}
stats.demos = data.posts.filter((p) => p.demo).length;
stats.discoveryChecks = data.posts.filter((p) => p.linkChecked).length;
const contract = read("skills/runbit-share/contract.mjs", "utf8").replace(
  /^export /gm,
  "",
);
const js =
  "globalThis.RUNBIT_CLOUD=true;\nconst {validate,link,sensitive}=(()=>{\n" +
  contract +
  "\nreturn {validate,link,sensitive}})();\n" +
  read("public/cloud.js", "utf8") +
  "\n;globalThis.RUNBIT_PREVIEW=" +
  JSON.stringify(data) +
  source.slice(finish, end);
const filename =
  "runbit-" +
  createHash("sha256").update(js).digest("hex").slice(0, 12) +
  ".js";
const html = (
  source.slice(0, begin) +
  '<script type="module" src="/' +
  filename +
  '"></script>' +
  source.slice(end + 9)
).replace(
  "https://shaychen817.github.io/runbit/",
  "https://playrunbit.pages.dev/",
);
write(out + filename, js);
execFileSync(process.execPath, ["--check", out + filename]);
write(out + "index.html", html);
write(out + "stats.json", JSON.stringify(stats));
write(
  out + "_headers",
  [
    "/*",
    "  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; media-src https://video.twimg.com; connect-src 'self' https://vreovipajzyfnojhnusb.supabase.co https://api.github.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    "  Referrer-Policy: no-referrer",
    "  X-Content-Type-Options: nosniff",
    "  Permissions-Policy: microphone=(), camera=(), geolocation=()",
    "",
  ].join("\n"),
);
copyFileSync("_site/lists.json", out + "lists.json");
const assets = [
  "feed.xml",
  "lists.json",
  ...readdirSync("_site/badges")
    .filter((f) => /^(project|founder-\d+)\.svg$/.test(f))
    .map((f) => "badges/" + f),
];
for (const file of assets) copyFileSync("_site/" + file, out + file);
assets.push(...buildAirtime(out, data.posts, data.models));
const ids = data.posts.map((p) => p.id).sort();
if (!ids.every((id) => /^[a-zA-Z0-9_-]+$/.test(id)))
  throw Error("Invalid catalog ID");
const sql =
  "-- Generate with scripts/cloud.mjs. Only registered catalog entries accept community interactions.\ninsert into rb_live.posts(id,owner,state,created,data)\nselect rtrim(id,chr(13)),null,'public',0,'{}' from regexp_split_to_table($ids$" +
  ids.join("\n") +
  "$ids$, E'\\n') id\non conflict (id) do nothing;\n";
write("supabase/catalog.sql", sql);
execFileSync("tar", [
  "-a",
  "-cf",
  "artifacts/runbit-cloud.zip",
  "-C",
  out,
  "index.html",
  filename,
  "stats.json",
  "_headers",
  ...assets,
]);
console.log("Cloudflare package", filename, stats);
