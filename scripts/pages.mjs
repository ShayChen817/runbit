import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { catalog } from "../db/catalog.mjs";
import { inspectPages } from "../db/discovery.mjs";
import { founders, validateFounders, badgeSvg } from "../public/founders.js";
import { permalink } from "../public/community.js";
validateFounders(founders);
const SITE = "https://shaychen817.github.io/runbit/";
const esc = (s) =>
  String(s ?? "").replace(/[<>&'"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
// Check each gallery once, instead of hitting one creator with 1,676 requests.
const verifiedLinks = new Set();
async function checkGalleries() {
  const names = [
    ...new Set(catalog.filter((p) => p.collection).map((p) => p.collection)),
  ];
  for (const name of names) {
    const url = "https://miaai-lab.github.io/" + name + "/";
    try {
      const r = await fetch(url, {
        redirect: "error",
        signal: AbortSignal.timeout(9000),
      });
      if (!r.ok || !r.headers.get("content-type")?.includes("text/html"))
        throw Error("HTTP " + r.status);
      const html = await r.text();
      for (const p of catalog.filter((p) => p.collection === name)) {
        const file = p.demo.slice(url.length);
        if (html.includes('href="' + file + '"')) verifiedLinks.add(p.id);
        else delete p.demo;
      }
    } catch (error) {
      // Transport failures leave the original, pinned creator links available.
      console.warn("Gallery not checked", name, error.message);
    }
  }
  console.log("Live gallery links:", verifiedLinks.size);
}
if (process.env.GITHUB_ACTIONS === "true" || process.argv.includes("--online"))
  await Promise.all([inspectPages(catalog), checkGalleries()]);
const html = readFileSync("artifacts/Runbit.html", "utf8");
const marker = "globalThis.RUNBIT_PREVIEW=",
  start = html.indexOf(marker) + marker.length,
  finish = html.indexOf(";const I=icon;", start);
if (start < marker.length || finish < start) throw Error("Missing catalog");
const data = JSON.parse(html.slice(start, finish));
const lookup = new Map(catalog.map((p) => [p.id, p]));
for (const p of data.posts) {
  if (!p.external || !lookup.has(p.id))
    throw Error("Unexpected public content");
  if (p.discovered) Object.assign(p, lookup.get(p.id), { created: p.created });
  if (p.collection && !lookup.get(p.id).demo) delete p.demo;
}
const out = (
  html.slice(0, start - marker.length) +
  "globalThis.RUNBIT_PUBLIC=true;" +
  marker +
  JSON.stringify(data).replaceAll("<", "\\u003c") +
  html.slice(finish)
)
  .replace(
    "Runbit · Offline arcade",
    "Runbit · Play AI creations and explore model releases",
  )
  .replace(
    "Runbit · Offline arcade",
    "Runbit · Play AI creations and explore model releases",
  )
  .replace(
    '<meta name="robots" content="noindex">',
    '<link rel="canonical" href="' +
      SITE +
      '"><meta name="description" content="Browse AI-built games, tools and experiments. Open a demo, read the prompt and compare models."><link rel="alternate" type="application/rss+xml" title="Runbit" href="feed.xml">',
  );
mkdirSync("_site/badges", { recursive: true });
writeFileSync("_site/index.html", out);
writeFileSync("_site/.nojekyll", "");
writeFileSync(
  "_site/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + SITE + "sitemap.xml\n",
);
writeFileSync("_site/badges/project.svg", badgeSvg());
for (const f of founders)
  if (f.handle)
    writeFileSync(
      "_site/badges/founder-" + f.number + ".svg",
      badgeSvg(f.number),
    );
const stats = {
  total: catalog.length,
  collections: catalog.filter((p) => p.collection).length,
  independent: catalog.filter((p) => !p.collection).length,
  demos: catalog.filter((p) => p.demo).length,
  discoveryChecks: catalog.filter((p) => p.linkChecked).length,
  liveGalleryLinks: verifiedLinks.size,
  creators: new Set(catalog.map((p) => p.creator.toLowerCase())).size,
  build: process.env.GITHUB_SHA || "local",
};
console.log(stats);
if (process.env.GITHUB_ACTIONS === "true")
  console.log(
    "RUNBIT_LINKS " +
      JSON.stringify(
        Object.fromEntries(
          catalog
            .filter((p) => p.linkChecked)
            .map((p) => [p.id, p.linkChecked]),
        ),
      ),
  );
writeFileSync("_site/stats.json", JSON.stringify(stats));
// Public-domain lists, loaded by the app after the first paint.
writeFileSync(
  "_site/lists.json",
  readFileSync("db/imported.json", "utf8").replace(/\s*\n\s*/g, ""),
);
const urls = [SITE];
for (const p of data.posts) {
  if (!/^[a-z0-9_-]+$/i.test(p.id)) throw Error("Invalid public path");
  const url = permalink(p),
    to = SITE + "#/projects/" + p.id,
    title = esc(
      p.title +
        " · " +
        (data.models.find((m) => m.id === p.model)?.name ||
          p.reportedModel ||
          p.agent ||
          "Runbit"),
    ),
    desc = esc(p.description);
  urls.push(url);
  const dir = "_site/p/" + p.id;
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    dir + "/index.html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="canonical" href="${url}"><meta name="description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">${p.image ? '<meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="' + esc(p.image) + '">' : ""}<script>location.replace("${to}")</script></head><body><h1>${title}</h1><p>By ${esc(p.creator)}</p><p>${desc}</p><a href="${to}">View project on Runbit</a></body></html>`,
  );
}
writeFileSync(
  "_site/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + esc(u) + "</loc></url>").join("") +
    "</urlset>",
);

const models = Object.fromEntries(data.models.map((m) => [m.id, m]));
const items = data.posts
  .filter((p) => !p.collection)
  .map((p) => ({
    title: p.title + (models[p.model] ? " · " + models[p.model].name : ""),
    link: permalink(p),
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
