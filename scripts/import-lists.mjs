// Imports creations from public-domain (CC0) community lists at pinned
// commits into db/imported.json. Every entry links the creator's own post,
// which names the model in the creator's words; the list is credited as the
// source of the attribution. Runbit stores no media: covers and videos stay
// on the creator's host (X/YouTube/their site).
//
// node scripts/import-lists.mjs            fetch the pinned lists and rebuild
// node scripts/import-lists.mjs --check    print counts only
import { writeFileSync } from "node:fs";

const LISTS = [
  {
    model: "astra",
    repo: "flowith-ai/awesome-gpt-6.3-astra",
    sha: "10b61db9a6c35a93a55c21bd0c6685c3e7dbd066",
    file: "data/projects.json",
    kind: "flowith",
  },
  {
    model: "fable",
    repo: "fengyiqicoder/awesome-fable-5.2",
    sha: "c2e9a245b002454aec45f6a9d781fc81af692f59",
    file: "data/works.json",
    kind: "works",
  },
  {
    model: "opus55",
    repo: "fengyiqicoder/awesome-opus-5.5",
    sha: "b59d0bce2352593401b6603340c433fdce8ea6bd",
    file: "data/works.json",
    kind: "works",
  },
];
// Minimum engagement for the very large Astra list, so the import favours
// work people actually watched. Curated lists are taken whole.
const MIN_LIKES = 30;
const SKIP_FLAGS = new Set(["needs-review", "link-broken", "post-unavailable"]);

const FLOWITH_CATEGORY = {
  av: "Films & Video",
  compare: "Model Comparisons",
  "3d": "3D Experiences",
  games: "Games",
  ui: "Websites",
  agents: "Developer Tools",
  visuals: "Art & Visuals",
  official: "Official Demos",
  engineering: "Engineering",
  dataviz: "Creative Coding",
  education: "Simulations",
  more: "Experimental Projects",
};
const WORKS_CATEGORY = {
  游戏: "Games",
  "3D 场景": "3D Experiences",
  网页与工具: "Websites",
  "视频与动画（附源码）": "Films & Video",
  "video-only": "Films & Video",
};
const clip = (s, n) => {
  s = String(s ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
};
const https = (u) =>
  typeof u === "string" && /^https:\/\//.test(u) ? u : null;
const isX = (u) => /^https:\/\/(x|twitter)\.com\//.test(u || "");
const handleOf = (post) =>
  post?.match(/^https:\/\/(?:x|twitter)\.com\/([^/]+)/)?.[1];

function fromFlowith(list, data) {
  const out = [];
  for (const p of data.projects) {
    if ((p.flags || []).some((f) => SKIP_FLAGS.has(f))) continue;
    if (!p.official && (p.stats?.likes ?? 0) < MIN_LIKES) continue;
    const post = https(p.x?.url);
    if (!post) continue;
    const links = (p.links || []).map((l) => https(l.url)).filter(Boolean);
    const repo = links.find((u) =>
      /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(u),
    );
    const demo = links.find(
      (u) => !isX(u) && !u.startsWith("https://github.com/"),
    );
    out.push({
      id: "fx-" + p.id.replace(/[^a-z0-9-]/gi, "").slice(0, 60),
      model: list.model,
      title: clip(p.title?.en, 90),
      creator: (p.x.handle || "").replace(/^@/, "") || handleOf(post),
      creatorUrl:
        "https://x.com/" +
        ((p.x.handle || "").replace(/^@/, "") || handleOf(post)),
      post,
      demo: demo || null,
      repo: repo || null,
      category: FLOWITH_CATEGORY[p.category] || "Experimental Projects",
      created: p.x.posted || p.added,
      image: https(p.media?.cover),
      video: https(p.media?.mp4)
        ? { mp4: p.media.mp4, seconds: p.video?.seconds ?? null }
        : null,
      stats: p.stats
        ? {
            views: p.stats.views ?? null,
            likes: p.stats.likes ?? null,
            at: p.stats.at,
          }
        : null,
      description: clip(p.what?.en || p.hook?.en || "", 280),
      quote: clip(p.proof, 200),
      tools: (p.tools || []).slice(0, 6),
      official: !!p.official,
      preRelease: (p.flags || []).includes("pre-release"),
    });
  }
  return out;
}
function fromWorks(list, data) {
  return data
    .filter((w) => https(w.post))
    .map((w) => {
      const url = https(w.url);
      const links = [url, ...(w.extra_links || []).map(https)].filter(Boolean);
      return {
        id: (list.model === "fable" ? "wf-" : "wo-") + w.id,
        model: list.model,
        title: clip(w.title, 90),
        creator: w.author,
        creatorUrl: "https://x.com/" + w.author,
        post: w.post,
        demo:
          links.find((u) => !isX(u) && !u.startsWith("https://github.com/")) ||
          null,
        repo: links.find((u) => u.startsWith("https://github.com/")) || null,
        category: WORKS_CATEGORY[w.section] || "Experimental Projects",
        created: w.added,
        image: w.preview
          ? `https://raw.githubusercontent.com/${list.repo}/${list.sha}/${w.preview}`
          : null,
        video: w.videos?.[0]?.url
          ? { mp4: w.videos[0].url, seconds: w.videos[0].duration_s ?? null }
          : null,
        stats:
          w.likes != null ? { views: null, likes: w.likes, at: w.added } : null,
        description: clip(w.description, 280),
        quote: "",
        tools: [],
        official: false,
        preRelease: false,
      };
    });
}

const all = [];
for (const list of LISTS) {
  const res = await fetch(
    `https://raw.githubusercontent.com/${list.repo}/${list.sha}/${list.file}`,
  );
  if (!res.ok) throw new Error(list.repo + " " + res.status);
  const data = await res.json();
  const items =
    list.kind === "flowith" ? fromFlowith(list, data) : fromWorks(list, data);
  for (const i of items)
    i.via = {
      list: `https://github.com/${list.repo}`,
      commit: list.sha,
      license: "CC0-1.0",
    };
  console.log(list.repo, items.length);
  all.push(...items);
}
// One entry per creator post.
const seen = new Set();
const unique = all.filter((i) => !seen.has(i.post) && seen.add(i.post));
console.log("total", unique.length);
if (!process.argv.includes("--check"))
  writeFileSync("db/imported.json", JSON.stringify(unique) + "\n");
