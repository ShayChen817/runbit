import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { seed } from "../db/seed.mjs";
const db = new DatabaseSync(":memory:");
db.exec(read("db/001.sql", "utf8"));
seed(db);
const rows = (s) => db.prepare("select * from " + s).all();
const data = {
  user: null,
  models: rows("models"),
  posts: rows("posts").map(({ data, ...p }) => ({
    ...p,
    ...JSON.parse(data),
    score: 0,
    mine: 0,
  })),
  profiles: rows("users").map(({ name, bio }) => ({ name, bio })),
  saved: [],
  comments: [],
  notices: [],
};
const get = (name) => read("public/" + name, "utf8");
let source = [
  "ui",
  "art",
  "play",
  "briefs",
  "logos",
  "founders",
  "community",
  "app",
]
  .map((n) =>
    get(n + ".js")
      .replace(/^import [^;]*;/gm, "")
      .replace(/^export /gm, ""),
  )
  .join("\n");
source = source.replaceAll("Local demo", "Offline preview");
let html = get("index.html")
  .replaceAll("@@TITLE@@", "Runbit · Offline arcade")
  .replace(
    '<link rel="stylesheet" href="/style.css">',
    () => "<style>" + get("style.css") + "</style>",
  )
  .replace(
    '<script type="module" src="/app.js"></script>',
    () =>
      '<script type="module">globalThis.RUNBIT_PREVIEW=' +
      JSON.stringify(data).replaceAll("<", "\\u003c") +
      ";const I=icon;\n" +
      source +
      "</script>",
  )
  .replaceAll(
    "/icon.svg",
    "data:image/svg+xml;base64," + read("public/icon.svg").toString("base64"),
  );
mkdirSync("artifacts", { recursive: true });
write("artifacts/Runbit.html", html);
