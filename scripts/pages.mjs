// Builds the static, read-only GitHub Pages preview from the offline bundle.
// No accounts, writes or server: samples stay labeled, real projects link out.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { seed } from "../db/seed.mjs";
const SITE = "https://shaychen817.github.io/runbit/";
let html = readFileSync("artifacts/Runbit.html", "utf8")
  .replaceAll("Offline preview", "Read-only preview")
  // Samples are illustrative, so keep the preview out of search results
  // until real community content exists.
  .replace(
    "<head>",
    '<head><meta name="robots" content="noindex"><link rel="alternate" type="application/rss+xml" title="Runbit: new creations and model drops" href="feed.xml">',
  );
mkdirSync("_site", { recursive: true });
writeFileSync("_site/index.html", html);
writeFileSync("_site/.nojekyll", "");
writeFileSync("_site/robots.txt", "User-agent: *\nDisallow: /\n");
// RSS: every linked creation and model release, newest first. Links go to the
// creator's demo or repository and the provider's announcement.
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("db/001.sql", "utf8"));
seed(db);
const esc = (s) =>
  String(s ?? "").replace(/[<>&'"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
const models = Object.fromEntries(
  db
    .prepare("select * from models")
    .all()
    .map((m) => [m.id, m]),
);
const items = db
  .prepare("select * from posts where state='public'")
  .all()
  .map((p) => ({ ...p, ...JSON.parse(p.data) }))
  .filter((p) => p.external)
  .map((p) => ({
    title: p.title + (models[p.model] ? " · " + models[p.model].name : ""),
    link: p.demo || p.repo,
    date: new Date(p.created),
    text: p.description + " By " + p.creator + ".",
  }))
  .concat(
    Object.values(models).map((m) => ({
      title: "Model drop: " + m.name + " (" + m.provider + ")",
      link: m.url,
      date: new Date(m.day),
      text: "New release with an official source. See what people build with it on Runbit.",
    })),
  )
  .sort((a, b) => b.date - a.date);
writeFileSync(
  "_site/feed.xml",
  '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Runbit</title><link>' +
    SITE +
    "</link><description>New AI model releases and real creations people built with them.</description>" +
    items
      .map(
        (i) =>
          "<item><title>" +
          esc(i.title) +
          "</title><link>" +
          esc(i.link) +
          "</link><guid>" +
          esc(i.link) +
          "</guid><pubDate>" +
          i.date.toUTCString() +
          "</pubDate><description>" +
          esc(i.text) +
          "</description></item>",
      )
      .join("") +
    "</channel></rss>",
);
console.log("Pages preview written to _site/");
