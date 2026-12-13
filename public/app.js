import { icon as I, pixel, avatar, e, markdown } from "./ui.js";
import { scene } from "./art.js";
import { play } from "./play.js";
import { validate } from "./contract.mjs";
import { briefs } from "./briefs.js";
import { LOGOS } from "./logos.js";
import { founders, founderFor } from "./founders.js";
import {
  SITE,
  board,
  issueLink,
  permalink,
  badgeCode,
  forum,
  hydrateBoard,
  reviewIssue,
} from "./community.js";
const hosted = !!globalThis.RUNBIT_CLOUD;
let cloudError = "";
if (hosted)
  try {
    await cloud.init();
  } catch (err) {
    cloudError = err.message;
  }
const fixtures = globalThis.RUNBIT_PREVIEW;
const liveSite = !!globalThis.RUNBIT_PUBLIC;
const authorKey = (p) =>
  (p.social || p.listed) && !p.repo
    ? "x-" + p.handle
    : p.official
      ? "official-" + p.creator.replace(/[^\w-]/g, "")
      : p.repo?.split("/")[3] || p.creator;
const memberBadge = (n) =>
  '<span class="memberbadge">★ FOUNDING CREATOR #' +
  String(n).padStart(3, "0") +
  "</span>";
function authorCredit(p) {
  const handle = authorKey(p),
    founder = founderFor(handle);
  return (
    A(
      "/creators/" + encodeURIComponent(handle),
      "@" + e(p.handle || p.creator),
      "person",
    ) +
    (founder ? memberBadge(founder.number) : "") +
    '<span class="badge ext">' +
    (p.listed
      ? "X post · public list"
      : p.social
        ? "Creator post"
        : p.collection
          ? "HTML study"
          : "GitHub link") +
    "</span>"
  );
}
function creatorsPage(id, projects) {
  const items = projects.filter(
      (p) => p.external && authorKey(p).toLowerCase() === id.toLowerCase(),
    ),
    p = items[0],
    member = founderFor(id);
  if (!p && !member) return "<h1>Creator not found</h1>";
  const url = p?.creatorUrl || "https://github.com/" + id;
  return (
    '<div class="stack"><section class="panel stack"><div class="row">' +
    avatar(id) +
    "<h1>@" +
    e(p?.handle || p?.creator || id) +
    "</h1>" +
    (member ? memberBadge(member.number) : "") +
    "</div><p>" +
    items.length +
    " linked creations · " +
    items.filter(playable).length +
    " with a demo · " +
    ext(url, "Original profile") +
    "</p>" +
    (member
      ? B("badge", "Copy founder badge", "btn", id)
      : '<p class="meta">A directory of public work. Listing does not imply membership.</p>' +
        A("/founders", "Join the Founding 100", "on")) +
    "</section>" +
    feed(items, "Creations") +
    "</div>"
  );
}
function founding() {
  const last = founders.length,
    open = last < 100;
  return `<div class="stack founders"><section class="joinhero"><div><small class="pxl">RUNBIT / CREATOR PROGRAM</small><h1>Founding 100</h1><p>Give people something to play, open or remix. Help shape the community that collects it.</p><div class="actions wrap">${open ? ext(issueLink("[Founding 100] Creator application", "My project URL:\nMy role and proof of authorship:\nWhat I built and the model I used:\nRunbit project link (if listed):\nI would like to join the Founding 100 and display my public GitHub handle."), "Apply with GitHub", "btn primary") : memberBadge(100)}${A("/skill", "Publish with the skill", "btn")}</div></div><div class="ticket"><div class="pxl">★ RUNBIT ★</div><strong>${open ? "#" + String(last + 1).padStart(3, "0") : "100/100"}</strong><b>${open ? "NEXT AVAILABLE" : "ROSTER FULL"}</b><div class="slots" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => '<i class="' + (i < last ? "filled" : "") + '"></i>').join("")}</div><span>${last} of 100 numbers issued</span></div></section>
<div class="perks">${[
    [
      "Permanent number",
      "A pixel badge numbered #001–#100 on your projects, profile and README.",
    ],
    [
      "Your own arcade",
      "One shareable profile for your work across models and tools.",
    ],
    ["Early access", "Try new community features before wider release."],
    [
      "Homepage spotlights",
      "Selected builds get a featured slot on the home page.",
    ],
    [
      "Launch support",
      "Selected projects are eligible for reposts when Runbit’s official X account launches.",
    ],
    [
      "A voice in the roadmap",
      "Propose features and join design discussions with other creators.",
    ],
  ]
    .map(
      ([t, d], i) =>
        '<section class="panel"><small class="pxl">0' +
        (i + 1) +
        "</small><h2>" +
        t +
        "</h2><p>" +
        d +
        "</p></section>",
    )
    .join("")}</div>
<section class="panel stack"><h2>How to join</h2><p>Apply from the GitHub account that owns your public project. Include a working demo or reproducible source and describe your role. Applications are public. Moderators check authorship before assigning one permanent number per creator, in approval order. Numbers are never reused.</p>${A("/discussions", "Discuss the roadmap →", "on")}</section><h2>Founding creators</h2>${
    founders
      .filter((f) => f.handle)
      .map((f) =>
        A(
          "/creators/" + f.handle,
          memberBadge(f.number) + " @" + e(f.handle),
          "panel",
        ),
      )
      .join("") || '<p class="meta">The first number is still available.</p>'
  }</div>`;
}
function labs(projects, id) {
  const all = projects.filter((p) => p.collection);
  const entries = new Map(all.map((p) => [p.collection, p]));
  const active = entries.get(id);
  if (active)
    return (
      '<div class="stack">' +
      A("/labs", "← All collections", "on") +
      "<h1>" +
      e(modelname(active)) +
      "</h1><p>By " +
      authorCredit(active) +
      " · " +
      ext(active.sourcePage, "Original gallery index") +
      "</p>" +
      feed(
        all.filter((p) => p.collection === id),
        "HTML studies",
      ) +
      "</div>"
    );
  return (
    '<section class="stack"><h1>Model lab</h1><p>' +
    all.length +
    " standalone HTML studies across " +
    entries.size +
    " collections by MiaAI-Lab. Explore the prompt, inspect the source or compare interpretations of the same subject. Each tile opens a separate work.</p>" +
    A("/compare", "Try a blind comparison →", "btn primary") +
    '<div class="gallery">' +
    [...entries]
      .map(([key, p]) => {
        const works = all.filter((x) => x.collection === key);
        return A(
          "/labs/" + key,
          '<div class="thumbs n4">' +
            [0, 7, 17, 28].map((i) => cover(works[i] || p)).join("") +
            '</div><div class="inside"><h2>' +
            e(modelname(p)) +
            '</h2><span class="meta">' +
            works.length +
            " studies · " +
            date(p.created) +
            "</span></div>",
          "card labcard",
        );
      })
      .join("") +
    "</div></section>"
  );
}
function compare(projects, id, other) {
  const by = new Map();
  for (const p of projects)
    if (p.topic && p.image) {
      if (!by.has(p.topic)) by.set(p.topic, []);
      by.get(p.topic).push(p);
    }
  const pool = [...by.values()].filter((g) => g.length > 1);
  if (!pool.length) return "<p>No matching studies.</p>";
  const chosen = projects.find((p) => p.id === id && p.topic),
    pair = by.get(chosen?.topic);
  const a = chosen && pair.length > 1 ? chosen : pool[0][0],
    b =
      by.get(a.topic).find((p) => p.id === other && p.id !== a.id) ||
      by.get(a.topic).find((p) => p.id !== a.id);
  return `<section class="stack"><div class="row bar"><h1>Blind pick</h1>${B("shuffle", "Next pair", "btn")}${B("pairlink", "Copy challenge", "btn")}</div><p>Which take on <b>${e(a.title)}</b> would you try first? Pick a preview to reveal the models. The subject matches. Prompts can differ. Your choice stays on this device.</p><div class="duel" data-left="${a.id}" data-right="${b.id}">${[a, b].map((p, i) => '<article class="card"><button class="duelshot" data-a="pick" data-id="' + p.id + '">' + cover(p) + "<b>Pick " + (i ? "B" : "A") + '</b></button><div class="inside stack" hidden><h2>' + e(modelname(p)) + '</h2><div class="actions wrap">' + launch(p, true) + A(path(p), "Build details", "btn") + ext(p.promptsUrl, "Prompt") + "</div></div></article>").join("")}</div><p class="meta">Images and projects by MiaAI-Lab · ${pool.length} shared subjects</p></section>`;
}
function publicSubmit(modelId) {
  modal(
    "Share a creation",
    '<form data-form="propose">' +
      input("Title", "title", "", "text", 'required maxlength="90"') +
      input(
        "What did you build?",
        "description",
        "",
        "area",
        'required maxlength="1000"',
      ) +
      input("Public GitHub repository", "repo", "", "url") +
      input("Live demo", "demo", "", "url") +
      input("Model and version", "model", model(modelId)?.name) +
      input("Agent", "agent") +
      input("Run instructions", "run") +
      input("Optional public prompt", "prompt", "", "area") +
      send("Review submission") +
      A("/skill", "Use the agent skill instead", "on") +
      "</form>",
  );
}
function daily(projects) {
  const studies = projects.filter((p) => p.collection),
    works = projects.filter((p) => !p.collection && p.external);
  const day = Math.floor(Date.now() / 86400000),
    pick = studies[(day * 37) % studies.length];
  return (
    '<section class="growth"><div><strong>' +
    works.length +
    " linked projects</strong> · " +
    A("/labs", studies.length + " HTML studies", "on") +
    (pick ? " · " + A(path(pick), "Daily pick: " + e(pick.title)) : "") +
    '</div><div class="actions wrap">' +
    A("/compare", I("game") + "Blind pick", "btn") +
    A("/founders", I("star") + "Founding 100", "btn founderlink") +
    "</div></section>"
  );
}

let routeState = fixtures
  ? new URL(location.hash.slice(1) || "/", "https://offline.invalid")
  : location;
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog"),
  brand = "Runbit";
let db,
  user,
  slide = 0,
  sort = "Hot",
  view = localStorage.view || "grid",
  filters = {},
  timer,
  stop,
  report,
  commentSort = "Top",
  q =
    routeState.pathname === "/search"
      ? new URLSearchParams(routeState.search).get("q") || ""
      : "",
  page = 1;
const kinds = [
  "Games",
  "Websites",
  "Applications",
  "3D Experiences",
  "Simulations",
  "Creative Coding",
  "Music & Audio",
  "Engineering",
  "Developer Tools",
  "Experimental Projects",
  "Films & Video",
  "Art & Visuals",
  "Model Comparisons",
  "Official Demos",
];
const B = (a, t, cls = "", id = "", title = "") =>
  `<button type="button" class="${cls}" data-a="${a}" data-id="${e(id)}" ${title ? 'aria-label="' + e(title) + '" title="' + e(title) + '"' : ""}>${t}</button>`;
const A = (href, t, cls = "") => `<a class="${cls}" href="${e(href)}">${t}</a>`;
// openai.com follows a saved locale cookie unless the path pins a locale,
// so official links always pin English.
const english = (url) =>
  String(url).replace(
    /^https:\/\/openai\.com\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})*\/)?/,
    "https://openai.com/en-US/",
  );
const ext = (url, t, cls = "") =>
  `<a class="${cls}" href="${e(english(url))}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`;
const input = (label, name, value = "", type = "text", extra = "") =>
  `<label>${label}${type === "area" ? `<textarea name="${name}" ${extra}>${e(value)}</textarea>` : `<input name="${name}" type="${type}" value="${e(value)}" ${extra}>`}</label>`;
const select = (name, values, value, label) =>
  `<label>${label}<select name="${name}">${values
    .map((v) => {
      let [k, t] = Array.isArray(v) ? v : [v, v];
      return `<option value="${e(k)}" ${k === value ? "selected" : ""}>${e(t)}</option>`;
    })
    .join("")}</select></label>`;
const send = (t) => '<button class="btn primary">' + t + "</button>";
const date = (n) =>
  new Date(n).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const person = (n) =>
  n ? A("/u/" + n, avatar(n) + e(n), "person") : "[deleted]";
// Credit line. Linked GitHub work credits the real creator and is labeled as
// not hosted here. Built-in fixtures are labeled as samples everywhere.
const who = (p) =>
  p.official
    ? ext(p.creatorUrl, e(p.creator), "person") +
      '<span class="badge oss" title="Published by the model provider itself">Official demo</span>'
    : p.external
      ? authorCredit(p)
      : person(p.owner) +
        (p.fixture
          ? '<span class="badge sample" title="Illustrative built-in example, not community data">Sample</span>'
          : "");
const model = (id) => db.models.find((m) => m.id === id);
const path = (p) =>
  p.state === "draft" ? "/drafts/" + p.id : "/" + p.kind + "s/" + p.id;
const route = (m) =>
  "/models/" + m.provider.toLowerCase().replace(/[^a-z0-9]/g, "") + "/" + m.id;
const modelname = (p) =>
  model(p.model)?.name || p.reportedModel || "Model not stated";
// The provider's official mark, so every release is recognisable at a glance.
const provider = (m) =>
  LOGOS[m?.provider]
    ? '<img class="provider logo" src="' +
      LOGOS[m.provider] +
      '" alt="" title="' +
      e(m.provider) +
      '" width="20" height="20">'
    : '<span class="provider">◆</span>';
const isNew = (m) => Date.now() - Date.parse(m.day) < 21 * 864e5;
const byRelease = (a, b) => b.day.localeCompare(a.day);
const chip = (p) =>
  model(p.model)
    ? A(
        route(model(p.model)),
        provider(model(p.model)) + e(modelname(p)),
        "chip",
      )
    : e(
        p.agent && !p.reportedModel
          ? p.agent + " · model unstated"
          : modelname(p),
      );
const playable = (p) => p.art || p.demo;
const clock = (s) =>
  Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
const short = (n) =>
  n >= 1e6
    ? (n / 1e6).toFixed(1).replace(".0", "") + "M"
    : n >= 1e3
      ? (n / 1e3).toFixed(1).replace(".0", "") + "K"
      : String(n);
// Public numbers from X, with the date they were read. Runbit does not
// refresh them, so they are labelled as a snapshot.
const xstats = (p) =>
  p.stats
    ? `<span class="xstat" title="On X, as of ${e(date(Date.parse(p.stats.at)))}">♥ ${short(p.stats.likes || 0)}${p.stats.views ? " · " + short(p.stats.views) + " views" : ""}</span>`
    : "";
// Linked work plays on the creator's own site, one click from any card.
const PLAY_KINDS = [
  "Games",
  "3D Experiences",
  "Simulations",
  "Creative Coding",
];
const verb = (p) => (PLAY_KINDS.includes(p.category) ? "Play" : "Open");
const playLink = (p, long = false, cls = "btn primary") =>
  `<a class="${cls}" href="${e(english(p.demo))}" target="_blank" rel="noopener noreferrer">${I("play")}${long ? verb(p) + " now" : verb(p)}<span class="sr"> ${e(p.title)} on the creator's site, new tab</span> ↗</a>`;
const launch = (p, long = false) =>
  p.art
    ? B(
        "play",
        I("play") + (long ? "Play now" : ""),
        "btn primary " + (long ? "" : "tiny"),
        p.id,
        (long ? "Play now · " : "Play ") + p.title,
      )
    : p.demo
      ? playLink(p, long)
      : "";
const shot = (k, alt = "") =>
  '<img alt="' +
  alt +
  '" ' +
  (hosted ? 'data-photo="' + e(k) + '"' : 'src="/media/' + e(k) + '"') +
  ">";
const cover = (p, wide = false) =>
  p.images?.length
    ? shot(p.images[0])
    : p.image
      ? '<img alt="" loading="lazy" decoding="async" data-fallback="' +
        e("cart:" + p.category + ":" + p.id) +
        '" referrerpolicy="no-referrer" src="' +
        e(p.image) +
        '">'
      : '<canvas aria-hidden="true" data-art="' +
        e(p.art || (p.external ? "cart:" + p.category + ":" + p.id : "beats")) +
        '" ' +
        (wide ? "data-wide" : "") +
        "></canvas>";
const count = (p) => db.comments.filter((c) => c.post === p.id).length;
const save = (p) =>
  hosted && p.listed
    ? ""
    : B(
        "bookmark",
        I("save"),
        db.saved.includes(p.id) ? "on" : "",
        p.id,
        db.saved.includes(p.id) ? "Remove bookmark" : "Bookmark",
      );
const vote = (p) =>
  liveSite
    ? ""
    : `<span class="votes">${B("up", I("up"), p.mine === 1 ? "on" : "", p.id, "Upvote")}${p.score}${B("down", I("down"), p.mine === -1 ? "on" : "", p.id, "Downvote")}</span>`;
const comments = (p) =>
  A(
    path(p) + "#comments",
    I("chat") + (liveSite ? "Discuss" : count(p)),
    "muted",
  );
// Proof check: five things anyone can confirm by following the links.
// Runbit shows each one instead of a single opaque "verified" label.
const proofs = (p) =>
  p.external
    ? [
        [
          p.official
            ? "Provider's own demo"
            : p.via
              ? "A public list names the model"
              : "Creator names the model",
          p.via ? 0.5 : p.official || p.model || p.reportedModel ? 1 : 0,
        ],
        ["Source code is public", p.repo ? 1 : 0],
        ["Open-source license", p.license ? 1 : 0],
        ["Direct demo link", p.demo ? 1 : 0],
        ["Checked at a pinned commit", p.commit ? 1 : 0],
      ]
    : [];
const proofScore = (p) => proofs(p).reduce((n, [, v]) => n + v, 0);
const meter = (p) => {
  const list = proofs(p);
  if (!list.length) return "";
  const n = proofScore(p);
  return `<span class="proof" title="Proof ${n}/5: ${e(list.map(([t, v]) => (v === 1 ? "✓ " : v ? "½ " : "✗ ") + t).join(", "))}"><span class="sr">Proof ${n} of 5</span>${list.map(([, v]) => `<i class="${v === 1 ? "on" : v ? "half" : ""}"></i>`).join("")}</span>`;
};
const CORNER_ICONS = {
  Games: "game",
  "3D Experiences": "box",
  Simulations: "chip",
  "Creative Coding": "star",
  Websites: "home",
  Applications: "grid",
  "Developer Tools": "code",
  Engineering: "bolt",
  "Music & Audio": "hot",
  "Experimental Projects": "filter",
  "Films & Video": "play",
  "Art & Visuals": "sun",
  "Model Comparisons": "copy",
  "Official Demos": "user",
};
function corners() {
  const live = db.posts.filter(
    (p) => p.state === "public" && p.kind === "project",
  );
  const cats = kinds
    .map((k) => [k, live.filter((p) => p.category === k)])
    .filter(([, l]) => l.length);
  return `<section class="corners" aria-label="Browse by kind"><h2>${I("game")}Pick your corner</h2><div class="cgrid8">${cats
    .map(([k, l]) =>
      B(
        "corner",
        `<span class="cico">${I(CORNER_ICONS[k] || "star")}</span><b>${e(k)}</b><small>${l.length} ${l.length === 1 ? "creation" : "creations"} · ${l.filter((p) => p.demo).length} playable</small>`,
        "corner" + (filters.category === k ? " on" : ""),
        k,
      ),
    )
    .join("")}</div></section>`;
}
const card = (p) => `<article class="card">
${
  p.demo && !p.art
    ? `<a class="cover playable" href="${e(english(p.demo))}" target="_blank" rel="noopener noreferrer">${cover(p)}<span class="tag">${e(p.category)}</span><span class="go">${I("play")}${verb(p)} now ↗</span><span class="sr">${e(p.title)} on the creator's site, new tab</span></a>`
    : A(
        path(p),
        cover(p) +
          '<span class="tag">' +
          e(p.category) +
          "</span>" +
          (p.video
            ? '<span class="go">' +
              I("play") +
              "Watch " +
              clock(p.video.seconds) +
              "</span>"
            : ""),
        "cover",
      )
}
<div class="inside"><div class="row"><h3>${A(path(p), e(p.title))}</h3>${launch(p)}</div>
<div class="meta">${who(p)}<span>·</span>${chip(p)}</div>
<div class="meta stats">${p.listed ? xstats(p) : vote(p) + comments(p)}${meter(p)}<span class="push"></span>${p.prompt || p.promptsUrl ? A(path(p) + "#prompt-" + p.id, I("code") + "<span class=sr>View prompt</span>", "prompticon") : ""}${p.repo ? ext(p.repo, "GitHub") : ""}${save(p)}</div></div></article>`;
function compact(p) {
  if (p.state === "draft")
    return `<article class="compact"><div class="grow"><h3>${A(path(p), e(p.title))}</h3><div class="meta">Private · ${e(p.kind)} · ${date(p.created)}</div></div>${B("edit", "Edit", "btn", p.id)}${B("delete", "Delete", "", p.id)}</article>`;
  return `<article class="compact">${vote(p)}${p.kind === "project" ? A(path(p), cover(p) + "<span class=sr>" + e(p.title) + "</span>", "thumb") : ""}<div class="grow"><h3>${A(path(p), e(p.title))}</h3>
<div class="meta">${who(p)} ${p.model ? chip(p) : ""} ${date(p.created)} ${comments(p)}</div></div>${launch(p)}${save(p)}</article>`;
}
document.addEventListener(
  "error",
  ({ target }) => {
    if (!target?.dataset?.fallback) return;
    const key = target.dataset.fallback;
    delete target.dataset.fallback;
    if (target.closest(".duelshot")) {
      target.alt = "Preview unavailable. Try the next pair.";
      target.closest("button").disabled = true;
      return;
    }
    const canvas = scene(
      document.createElement("canvas"),
      key,
      !!target.closest(".hero"),
    );
    target.src = canvas.toDataURL();
    target.title = "Runbit placeholder · creator preview unavailable";
  },
  true,
);
function draw(root = document) {
  if (hosted) cloud.hydrate(root);
  root
    .querySelectorAll("canvas[data-art]")
    .forEach((c) => scene(c, c.dataset.art, c.hasAttribute("data-wide")));
}
function toast(t) {
  $("#toast").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3500);
}
async function api(action, payload) {
  if (hosted) return cloud.call(action, payload);
  let r = await fetch(
      "/api/v1/" + action,
      payload
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        : {},
    ),
    x = await r.json();
  if (!r.ok) throw Error(x.error);
  return x;
}
// Thousands of creations from public-domain lists load after the first
// paint, so the arcade opens fast and the bundle stays small.
let listed = [];
const safe = (u) => u == null || /^https:\/\/[^\s"<>]+$/.test(u);
const fromList = (x) => ({
  ...x,
  kind: "project",
  state: "public",
  external: true,
  listed: true,
  owner: null,
  imageFrom: "x",
  handle: x.official ? "" : x.creatorUrl.split("/").pop(),
  created: Date.parse(x.created),
  score: 0,
  mine: 0,
  demo: x.demo || null,
  sourcePage: x.post,
});
function withLists() {
  if (!listed.length || db.posts.some((p) => p.listed)) return;
  const norm = (u) => u.toLowerCase().replace(/\/$/, "");
  const seen = new Set(
    db.posts.flatMap((p) =>
      [p.demo, p.repo, p.sourcePage].filter(Boolean).map(norm),
    ),
  );
  db.posts.push(
    ...listed.filter(
      (p) => ![p.post, p.demo, p.repo].some((u) => u && seen.has(norm(u))),
    ),
  );
}
async function fetchLists() {
  if (!hosted && !liveSite) return;
  try {
    const res = await fetch(
      location.origin + location.pathname.replace(/[^/]*$/, "") + "lists.json",
    );
    if (!res.ok) return;
    listed = (await res.json())
      .filter(
        (x) =>
          /^[a-z0-9_-]+$/i.test(x.id) &&
          model(x.model) &&
          kinds.includes(x.category) &&
          [x.post, x.demo, x.repo, x.image, x.creatorUrl, x.video?.mp4].every(
            safe,
          ),
      )
      .map(fromList);
    withLists();
    if (!document.activeElement?.matches("input,textarea,select")) {
      const y = scrollY;
      render();
      scrollTo(0, y);
    }
  } catch {
    // The catalog still works without the lists.
  }
}
async function load() {
  db = hosted ? await cloud.feed(fixtures) : fixtures || (await api("feed"));
  db.models.sort(byRelease);
  withLists();
  if (liveSite) {
    try {
      const stored = JSON.parse(localStorage.runbitBookmarks || "[]");
      db.saved = Array.isArray(stored)
        ? stored.filter((x) => db.posts.some((p) => p.id === x))
        : [];
    } catch {
      db.saved = [];
    }
  }
  user = db.user;
}
function modal(title, body) {
  if (stop) stop();
  stop = null;
  dlg.innerHTML =
    '<div class="row"><h2 id="modal-title">' +
    e(title) +
    "</h2>" +
    B("close", I("close"), "", "", "Close") +
    "</div>" +
    body +
    '<p class="error" role="alert"></p>';
  if (!dlg.open) dlg.showModal();
  draw(dlg);
}
dlg.onclose = () => {
  stop?.();
  stop = null;
  dlg.className = "";
};
function login(reg = false) {
  if (hosted)
    return modal(
      "Join Runbit",
      "<p>Use your GitHub identity to publish, comment and save projects. Your GitHub username is public. Drafts stay private until you publish.</p>" +
        B("github-login", "Continue with GitHub", "btn primary") +
        A("/policy", "Privacy & community rules"),
    );
  if (fixtures)
    return modal(
      "Offline arcade",
      "<p>For local accounts, reports and publishing, open the full project and run npm start.</p>",
    );
  modal(
    reg ? "Create local account" : "Sign in",
    `${db.githubEnabled ? '<a class="btn primary" href="/auth/github" data-external>Continue with GitHub</a>' : ""}<p>Local workspace only. ${reg ? "The first account manages this demo." : "Use your local Runbit account."}</p><form data-form="${reg ? "register" : "login"}">${input("Username", "name", "", "text", 'required autocomplete="username"')}${input("Password · 8+ characters", "password", "", "password", 'required minlength="8" autocomplete="' + (reg ? "new" : "current") + '-password"')}${send(reg ? "Create account" : "Sign in")}${B(reg ? "login" : "register", reg ? "Back to sign in" : "Create local account")}</form>`,
  );
}
const linkNav = (url, ico, title) =>
  A(url, I(ico) + title, routeState.pathname === url ? "active" : "");
function shell() {
  let nav =
    linkNav("/", "home", "Home") +
    linkNav("/explore", "game", "Explore") +
    linkNav("/models", "box", "Model Drops") +
    linkNav("/discussions", "chat", "Discussions") +
    linkNav("/prompts", "code", "Prompts") +
    linkNav("/labs", "chip", "Model lab") +
    linkNav("/compare", "game", "Blind pick") +
    linkNav("/founders", "star", "Founding 100");
  $("header").innerHTML =
    `<div class="top">${A("/", '<img src="/icon.svg" alt="">' + pixel(brand), "brand")}
<form data-form="search" class="search">${I("search")}<input type="search" aria-label="Search Runbit" placeholder="Search creations, models, creators…" value="${e(q)}"><kbd>/</kbd></form>
<div class="actions">${B("theme", I(document.body.classList.contains("light") ? "moon" : "sun"), "", "", "Toggle theme")}${B("submit", I("plus") + "Submit", "btn primary")}${user ? B("account", avatar(user.name), "account", "", "Your account") : liveSite ? A("/skill", I("chip") + "Skill", "signin") : B("login", I("user") + "<span>Sign in</span>", "signin", "", "Sign in")}</div></div>
<nav class="rail">${nav}<hr><small title="Newest release first">Communities</small>${db.models
      .slice(0, 8)
      .map((m) =>
        A(
          route(m),
          provider(m) +
            "<span>" +
            e(m.name) +
            "</span>" +
            (isNew(m)
              ? '<em class="newtag">New</em>'
              : "<b>" +
                db.posts.filter((p) => p.model === m.id && p.state === "public")
                  .length +
                "</b>"),
          "comm" + (routeState.pathname.startsWith(route(m)) ? " active" : ""),
        ),
      )
      .join(
        "",
      )}${A("/models", "All model communities", "comm more")}<hr><small>Library</small>${linkNav("/bookmarks", "save", "Bookmarks")}${liveSite ? "" : linkNav("/drafts", "list", "My drafts")}${linkNav("/skill", "chip", "Install skill")}${user?.admin ? linkNav("/admin", "filter", "Admin") : ""}
<div class="railfoot">${A("/about", "About Runbit")}${A("/policy", "Community rules")}<a href="${fixtures ? "feed.xml" : "/feed.xml"}" class="rss" data-external>${I("bolt")}RSS: new drops and creations</a><a href="mailto:shay04817@gmail.com" data-external>Feedback: shay04817@gmail.com</a><span>${hosted ? "Community" : liveSite ? "Public beta" : fixtures ? "Read-only preview" : "Open source · AGPL"}</span></div></nav>
<nav class="mobile">${linkNav("/", "home", "Home")}${linkNav("/models", "box", "Drops")}${B("submit", I("plus") + "Submit")}${linkNav("/discussions", "chat", "Discuss")}${B("menu", I("list") + "More")}</nav>`;
  $("footer").innerHTML =
    "Runbit · Real AI-built projects, linked from their creators. Model attributions show their source. " +
    A("/about", "About") +
    A("/policy", "Privacy & terms") +
    A("/skill", "Install skill") +
    '<a href="mailto:shay04817@gmail.com" data-external>Contact</a>';
}
const made = (m) =>
  db.posts.filter(
    (p) => p.model === m.id && p.kind === "project" && p.state === "public",
  );
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
// Model drops as a showcase: each release with real covers of what was built.
let dropSort = "new",
  dropProv = "";
function dropGrid() {
  const n = (m) => made(m).length,
    play = (m) => made(m).filter((p) => p.demo).length,
    list = db.models
      .filter((m) => !dropProv || m.provider === dropProv)
      .sort(
        dropSort === "most"
          ? (a, b) => n(b) - n(a) || byRelease(a, b)
          : dropSort === "play"
            ? (a, b) => play(b) - play(a) || byRelease(a, b)
            : byRelease,
      );
  const provs = [...new Set(db.models.map((m) => m.provider))];
  return `<div class="row bar dropbar"><div class="tabs" role="group" aria-label="Sort releases">${[
    ["new", "bolt", "Newest"],
    ["most", "star", "Most creations"],
    ["play", "play", "Most playable"],
  ]
    .map(([k, ic, t]) =>
      B("dropsort", I(ic) + t, dropSort === k ? "on" : "", k),
    )
    .join(
      "",
    )}</div><div class="chips push" role="group" aria-label="Provider">${["", ...provs].map((p) => B("dropprov", p ? provider(db.models.find((m) => m.provider === p)) + e(p) : "All", "btn chip" + (dropProv === p ? " on" : ""), p)).join("")}</div></div>
<div class="dropgrid">${list
    .map((m) => {
      const items = made(m),
        shots = items.filter((p) => p.image || p.images?.length).slice(0, 4),
        playable = items.filter((p) => p.demo).length;
      return `<a class="dropcard" href="${route(m)}"><div class="thumbs n${shots.length}">${shots.map((p) => cover(p)).join("") || '<span class="empty">No creations yet. Be the first.</span>'}</div><div class="inside"><div class="row">${provider(m)}<div class="grow"><b>${e(m.name)}</b>${isNew(m) ? ' <em class="newtag">New</em>' : ""}<div class="meta">${e(m.provider)} · ${date(m.day)}</div></div></div><div class="row stats"><span><b>${items.length}</b> ${items.length === 1 ? "creation" : "creations"}</span><span><b>${playable}</b> playable</span></div></div></a>`;
    })
    .join("")}</div>`;
}
// Prompts to start a thread. They are questions, not posts: nothing appears
// in the feed until a member writes and publishes their own.
const STARTERS = [
  [
    "fable",
    "What is the most ambitious thing you built with Claude Fable 5.2?",
  ],
  [
    "astra",
    "GPT-6.3 Astra vs 6.2 Astra on the same prompt: what changed for you?",
  ],
  ["opus55", "Opus 5.5 for games: where does it still need a human?"],
  ["neon", "Gemini 4 Neon one-shots: share the prompt that worked best"],
  ["", "Single-file HTML games: which model handles physics best?"],
  ["", "How much did your last build really cost, and how did you measure it?"],
];
function starters() {
  return `<section class="panel stack"><div class="row bar"><h2>${I("chat")}Conversation starters</h2><span class="meta">Questions to start your own thread. They are not posts.</span></div><div class="chips">${STARTERS.map(([m, t], n) => B("topic", e(t), "btn chip", n)).join("")}</div></section>`;
}
// Each model release is a community, like a subreddit: m/<name>.
const handle = (m) => "m/" + m.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
function community(m, tab, projects, talk) {
  const items = projects.filter((p) => p.model === m.id),
    threads = talk.filter((p) => p.model === m.id),
    prompts = items.filter((p) => p.prompt || p.promptsUrl),
    playableN = items.filter(playable).length,
    banner = items.find((p) => p.image || p.images?.length),
    siblings = db.models.filter(
      (x) => x.provider === m.provider && x.id !== m.id,
    ),
    brief = briefs[m.id],
    tabs = [
      ["creations", "Creations", items.length, ""],
      ["discussions", "Discussions", threads.length, "/discussions"],
      ["prompts", "Prompts", prompts.length, "/prompts"],
      ...(brief
        ? [["release", "Release notes", brief.videos.length || "", "/release"]]
        : []),
    ],
    asks = [
      "What did you build with " + m.name + "?",
      "Where does " + m.name + " still struggle?",
      m.name + " vs the previous release: what changed for you?",
      "Share the " + m.name + " prompt that worked best",
    ];
  const body =
    tab === "release"
      ? releaseNotes(m, brief)
      : tab === "discussions"
        ? liveSite
          ? forum(m.id)
          : `<section class="panel stack"><div class="row bar"><h2>${I("chat")}Start a thread in ${e(handle(m))}</h2>${B("discuss", I("plus") + "New discussion", "btn primary", m.id)}</div><div class="chips">${asks.map((t) => B("ask", e(t), "btn chip", m.id)).join("")}</div></section>${feed(threads, "Threads", "discussion")}`
        : tab === "prompts"
          ? prompts.length
            ? feed(prompts, "Prompt sources", "prompt")
            : "" ||
              `<p class="panel">No public prompts on ${e(handle(m))} yet. Prompts appear when creators publish them with a creation.</p>`
          : (brief ? releaseStrip(m, brief) : "") + feed(items, "Creations");
  return `<section class="community">
<div class="cbanner">${banner ? cover(banner, true) : ""}<div class="shade"></div>
<div class="cinfo">${provider(m)}<div class="grow"><small class="handle">${e(handle(m))}</small><h1>${e(m.name)}</h1><div class="meta">${e(m.provider)} · released ${date(m.day)} · ${ext(m.url, "Official announcement")}</div></div>
<div class="actions">${B("submit", I("plus") + "Share a creation", "btn primary", m.id)}${B("discuss", I("chat") + "Discuss", "btn", m.id)}</div></div></div>
<nav class="ctabs" aria-label="${e(handle(m))} sections">${tabs.map(([k, label, n, suffix]) => A(route(m) + suffix, label + " <b>" + n + "</b>", tab === k ? "active" : "")).join("")}</nav>
<div class="cgrid"><div class="cmain">${body}</div>
<aside class="cside stack"><section class="panel stack"><h2>About ${e(handle(m))}</h2><p>A community for everything people build with ${e(m.name)} from ${e(m.provider)}. Post what you made, how you prompted it and where the model surprised you.</p>
<dl class="facts"><div><dt>Creations</dt><dd>${items.length}</dd></div><div><dt>Playable now</dt><dd>${playableN}</dd></div><div><dt>Threads</dt><dd>${threads.length}</dd></div><div><dt>Released</dt><dd>${e(m.day)}</dd></div></dl>
${ext(m.url, "Read the official announcement")}</section>
<section class="panel stack"><h2>Community rules</h2><ol class="rules"><li>Credit the model only as the creator states it.</li><li>Link to work you made or that its creator shared.</li><li>Criticism of models and providers is welcome. Be kind to people.</li><li>No fake votes, no spam, no private data.</li></ol>${A("/policy", "Full rules")}</section>
${siblings.length ? `<section class="panel stack"><h2>Other ${e(m.provider)} releases</h2>${siblings.map((x) => A(route(x), provider(x) + "<span>" + e(handle(x)) + "</span>", "sib")).join("")}</section>` : ""}</aside></div></section>`;
}
// The provider's own launch claims, summarized and linked. Never Runbit data.
const videoCard = (v) =>
  `<a class="vid" href="${e(english(v.url))}" target="_blank" rel="noopener noreferrer">${v.thumb ? `<img alt="" loading="lazy" referrerpolicy="no-referrer" src="${e(v.thumb)}">` : `<span class="vidph">${I("play")}</span>`}<span class="vt"><b>${e(v.title)}</b><small>${e(v.channel)}${v.page ? "" : " · YouTube"} ↗</small></span></a>`;
function releaseStrip(m, b) {
  return `<section class="panel stack relstrip"><div class="row bar"><h2>${I("bolt")}What ${e(m.provider)} says ${e(m.name)} can do</h2>${A(route(m) + "/release", "Release notes" + (b.videos.length ? " and " + plural(b.videos.length, "video") : ""), "btn tiny")}</div>
<div class="hl">${b.highlights
    .slice(0, 3)
    .map(
      (h) =>
        `<a class="hlc" href="${e(english(h.url))}" target="_blank" rel="noopener noreferrer"><b>${e(h.t)}</b><span>${e(h.d)}</span></a>`,
    )
    .join(
      "",
    )}</div><p class="meta note">Provider claims, summarized by Runbit with links to the source. Not measured by Runbit.</p></section>`;
}
function releaseNotes(m, b) {
  return `<section class="panel stack"><h2>${I("bolt")}${e(m.name)} release notes</h2><p class="lead">${e(b.summary)}</p>
<ol class="hls">${b.highlights.map((h) => `<li><b>${e(h.t)}.</b> ${e(h.d)} ${ext(h.url, "Source")}</li>`).join("")}</ol>
<p class="meta note">Summarized by Runbit from ${ext(m.url, "the official announcement")}. Figures are the provider's own claims.</p></section>
${b.videos.length ? `<section class="stack"><h2>${I("play")}Launch videos</h2><p class="meta">Published or embedded by ${e(m.provider)} in its launch post. They open on the provider's site or YouTube.</p><div class="vids">${b.videos.map(videoCard).join("")}</div></section>` : ""}`;
}
function drops(models = db.models) {
  return models
    .map(
      (m) =>
        `<a class="drop" href="${route(m)}">${provider(m)}<div class="grow"><b>${e(m.name)}</b><div class="meta">${e(m.provider)} · ${plural(made(m).length, "creation")}</div></div><time>${date(m.day)}</time></a>`,
    )
    .join("");
}
function airtimeStrip(projects) {
  if (!hosted && !liveSite) return "";
  const games = projects
    .filter((p) => p.airtime)
    .sort((a, b) => a.airtime - b.airtime);
  if (!games.length) return "";
  return (
    '<a data-external class="airstrip" href="https://playrunbit.pages.dev/airtime/"><span class="airtag">AIRTIME</span><span class="airthumbs">' +
    games
      .slice(0, 3)
      .map(
        (p) =>
          '<img alt="" referrerpolicy="no-referrer" src="' + e(p.image) + '">',
      )
      .join("") +
    '</span><span class="grow">Six ways to leave the ground</span><b>Play the set →</b></a>'
  );
}
function related(p) {
  const rank = (x) =>
    (p.airtime && x.airtime ? 16 : 0) +
    (x.category === p.category ? 4 : 0) +
    (p.model && x.model === p.model ? 2 : 0) +
    (x.demo ? 1 : 0);
  return db.posts
    .filter(
      (x) =>
        x.id !== p.id &&
        x.state === "public" &&
        x.kind === "project" &&
        (x.category === p.category || (p.model && x.model === p.model)),
    )
    .sort((a, b) => rank(b) - rank(a) || (a.airtime || 99) - (b.airtime || 99))
    .slice(0, 3)
    .map(compact)
    .join("");
}
function hero() {
  let collection = db.posts
      .filter((p) => p.featured && p.state === "public")
      // The current editorial pick leads, followed by official demos.
      .sort(
        (a, b) =>
          !!b.spotlight - !!a.spotlight ||
          (a.airtime || 99) - (b.airtime || 99) ||
          !!b.official - !!a.official ||
          !!b.external - !!a.external ||
          b.created - a.created,
      )
      .slice(0, 8),
    p = collection[slide % collection.length];
  return p
    ? `<section class="hero">${cover(p, true)}<div class="heroText"><small>${I("star")} Featured creation</small>
<h1>${A(path(p), p.fixture || p.external ? pixel(p.title) : e(p.title))}</h1>
<div class="meta">${who(p)} · ${chip(p)}</div>
<div class="actions">${launch(p, true)}${A(path(p), "View project", "btn translucent")}</div></div>
<div class="slides">${collection.map((f, n) => B("slide", "", p.id === f.id ? "current" : "", n, "Show " + f.title)).join("")}</div>
<div class="arrows">${B("prev", I("left"), "", "", "Previous creation")}${B("next", I("right"), "", "", "Next creation")}</div></section>`
    : "";
}
// Home "drop alert": the newest verified release and what is real on it.
function dropAlert() {
  const m = db.models[0];
  if (!m) return "";
  const on = db.posts.filter(
      (p) => p.model === m.id && p.kind === "project" && p.state === "public",
    ),
    real = on.filter((p) => p.external).length,
    playable = on.filter((p) => p.external && p.demo).length;
  return `<section class="alert" aria-label="Latest model drop"><span class="live">${I("bolt")}New drop</span>
<div class="grow"><b>${provider(m)} ${e(m.name)}</b><span class="meta">${e(m.provider)} · ${date(m.day)} · ${real} real creations linked${playable ? " · " + playable + " playable now" : ""}</span></div>
${A(route(m), I("play") + "Explore the drop", "btn primary")}${B("submit", "Share yours", "btn", m.id)}</section>`;
}
// A scrolling row of real projects, linked from their creators.
function realStrip() {
  const real = db.posts
    .filter((p) => p.external && p.state === "public")
    .sort((a, b) => !!b.official - !!a.official || !!b.demo - !!a.demo);
  if (!real.length) return "";
  return `<section class="strip" aria-label="Real creations"><div class="row bar"><h2>${I("star")}Real creations</h2><span class="meta">Linked from their creators · not hosted by Runbit</span></div>
<div class="rail-x">${real
    .map(
      (p) =>
        `<article class="mini">${A(path(p), cover(p) + '<span class="sr">' + e(p.title) + "</span>", "cover")}<div class="inside"><h3>${A(path(p), e(p.title))}</h3><div class="meta">${who(p)}</div><div class="row">${chip(p)}${p.demo ? ext(p.demo, "Play", "btn primary tiny") : p.repo ? ext(p.repo, "Code", "btn tiny") : ""}</div></div></article>`,
    )
    .join("")}</div></section>`;
}
function filterPane() {
  modal(
    "Filter creations",
    `<form data-form="filter">${select("model", [["", "All releases"], ...db.models.map((m) => [m.id, m.name])], filters.model, "Model version")}${select("agent", ["", ...new Set(db.posts.map((p) => p.agent).filter(Boolean))], filters.agent, "Agent")}${select("category", ["", ...kinds], filters.category, "Category")}${select(
      "period",
      [
        ["", "All time"],
        ["1", "Today"],
        ["7", "This week"],
        ["30", "This month"],
      ],
      filters.period,
      "Posted",
    )}${["playable", "prompt", "repo"].map((k, j) => '<label class="check"><input type="checkbox" name="' + k + '" ' + (filters[k] ? "checked" : "") + ">" + ["Playable", "Prompt available", "GitHub repository"][j] + "</label>").join("")}${send("Apply filters")}${B("clear", "Clear filters")}</form>`,
  );
}
function feed(posts, title = "Community arcade", mode = "project") {
  const hit = (p) =>
    [
      p.title,
      p.description,
      p.owner,
      p.creator,
      p.handle,
      p.repo,
      p.collection,
      p.agent,
      p.category,
      p.prompt,
      modelname(p),
    ]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase());
  // Transparent hot rank: votes, comments, a small boost for anything you
  // can play right away and for moderator-featured work, decayed by age.
  const hot = (p) =>
    (p.score +
      count(p) * 0.5 +
      1 +
      (playable(p) ? 1 : 0) +
      (p.featured ? 2 : 0)) /
    (2 + Math.max(0, Date.now() - p.created) / 3600000) ** 1.5;
  let arr = posts.filter(
    (p) =>
      hit(p) &&
      (!filters.model || p.model === filters.model) &&
      (!filters.agent || p.agent === filters.agent) &&
      (!filters.category || p.category === filters.category) &&
      (!filters.playable || playable(p)) &&
      (!filters.prompt || p.prompt || p.promptsUrl) &&
      (!filters.repo || p.repo) &&
      (!filters.period || Date.now() - p.created < filters.period * 86400000),
  );
  const likes = (p) => p.stats?.likes || 0;
  arr.sort((a, b) =>
    sort === "New"
      ? b.created - a.created
      : sort === "Top"
        ? b.score - a.score || likes(b) - likes(a)
        : sort === "Proof"
          ? proofScore(b) - proofScore(a) || hot(b) - hot(a)
          : hot(b) - hot(a),
  );
  // A bulk import cannot displace independent projects from the default feed.
  if (sort === "Hot" && mode === "project") {
    const studies = arr
        .filter((p) => p.collection || p.listed)
        .sort((a, b) => likes(b) - likes(a)),
      regular = arr.filter((p) => !p.collection && !p.listed);
    regular.sort(
      (a, b) =>
        Number(!!b.demo && !!b.image) - Number(!!a.demo && !!a.image) ||
        Number(!!a.indexed) - Number(!!b.indexed),
    );
    const mixed = [];
    let idx = 0;
    for (const x of regular) {
      mixed.push(x);
      if (mixed.length % 6 === 5 && idx < studies.length)
        mixed.push(studies[idx++]);
    }
    arr = mixed.concat(studies.slice(idx));
  }
  let active = Object.values(filters).some(Boolean),
    grid = mode === "project" && view === "grid";
  return `<section class="feedsec"><div class="row bar"><h2>${I(mode === "discussion" ? "chat" : mode === "prompt" ? "code" : "game")}${e(title)} <small class="meta">${arr.length}</small></h2>
<div class="tabs">${(mode === "project" ? ["Hot", "New", "Top", "Proof"] : ["Hot", "New", "Top"]).map((k, n) => B("sort", I(["hot", "bolt", "star", "chip"][n]) + k, sort === k ? "on" : "", k, k === "Proof" ? "Proof: most checks passed first" : "")).join("")}</div>
<div class="actions push">${mode === "project" ? B("playonly", I("play") + "<span>Playable</span>", filters.playable ? "on" : "", "", "Show only playable creations") : ""}${B("filter", I("filter") + "<span>Filters</span>", active ? "on" : "", "", "Filters")}${mode === "project" ? '<div class="view">' + B("grid", I("grid"), grid ? "on" : "", "", "Gallery view") + B("list", I("list"), !grid ? "on" : "", "", "Compact view") + "</div>" : ""}</div></div>
${active ? B("clear", "Clear filters ×", "on") : ""}
<div class="${grid ? "gallery" : "stack"}">${
    arr
      .slice(0, page * 12)
      .map(mode === "prompt" ? promptCard : grid ? card : compact)
      .join("") ||
    '<p class="panel">No results yet. ' +
      B("clear", "Reset search and filters", "on") +
      "</p>"
  }</div>${arr.length > page * 12 ? B("more", "Show more", "btn") : ""}</section>`;
}
function promptCard(p) {
  if (!p.prompt && p.promptsUrl)
    return `<article class="panel row bar"><div class="grow"><h3>${A(path(p), e(p.title))}</h3><div class="meta">${who(p)} ${chip(p)}</div></div>${ext(p.promptsUrl, "Read prompt", "btn")}</article>`;
  return `<section id="prompt-${p.id}" class="panel"><div class="row"><h3>${A(path(p), e(p.title))}</h3>${B("copy", I("copy") + "Copy prompt", "btn", p.id)}</div><div class="meta">${who(p)} ${chip(p)} · ${p.fixture ? "Sample" : p.state === "draft" ? "Draft" : "Creator-approved"}</div><pre>${e(p.prompt)}</pre>${B("remix", "Use in a creation", "on", p.id)}</section>`;
}

function thread(p) {
  if (liveSite) return forum(p.id, p.title);
  const kids = new Map();
  for (let c of db.comments.filter((c) => c.post === p.id)) {
    if (!kids.has(c.parent)) kids.set(c.parent, []);
    kids.get(c.parent).push(c);
  }
  function tree(id, depth = 0) {
    return (kids.get(id) || [])
      .sort((a, b) =>
        commentSort === "New" ? b.created - a.created : b.score - a.score,
      )
      .map(
        (c) =>
          `<details open class="${depth < 3 ? "thread" : ""}"><summary>${e(c.owner || "deleted")} · ${date(c.created)}</summary><div class="prose">${markdown(c.body)}</div><div class="meta">${vote(c)}${B("reply", "Reply", "", c.id)}${B("flag", "Report", "", c.id)}</div>${tree(c.id, depth + 1)}</details>`,
      )
      .join("");
  }
  return `<section class="panel" id="comments"><div class="row"><h2>Discussion (${count(p)})</h2>${B("csort", commentSort + " ▾", "btn")}</div>${user ? replyForm(p.id) : B("login", "Sign in to comment", "btn")}${tree(null)}</section>`;
}
const replyForm = (id) =>
  `<form data-form="comment" data-id="${id}">${input("Comment", "body", "", "area", 'required maxlength="3000" placeholder="Share your thoughts…"')}${send("Post comment")}</form>`;
function detail(p) {
  let draft = p.state === "draft",
    mine = user?.name === p.owner;
  return `<div class="narrow stack">${draft ? '<div class="panel row"><b>Private draft preview</b>' + B("publish", "Publish now", "btn primary", p.id) + "</div>" : ""}
<section class="panel stack"><h1>${e(p.title)}</h1><div class="meta">${who(p)} · ${chip(p)} · ${date(p.created)}</div>${p.fixture ? '<p class="notice">Sample project built into this demo. The creator name, model attribution and prompt are illustrative, not real community data.</p>' : ""}
${p.video ? '<div class="showcase"><video controls playsinline preload="none" poster="' + e(p.image) + '" src="' + e(p.video.mp4) + '"></video></div>' : p.art || p.external || p.images?.length ? '<div class="showcase">' + cover(p, true) + "</div>" : ""}
${(p.images || [])
  .slice(1)
  .map((k) => shot(k, "Additional screenshot"))
  .join("")}
${p.airtime ? '<div class="airtip"><b>' + e(p.input) + "</b> " + e(p.tip) + (hosted || liveSite ? ' <a class="on" data-external href="https://playrunbit.pages.dev/airtime/">All six games →</a>' : "") + "</div>" : ""}
<div class="actions wrap">${launch(p, true)}${p.post ? ext(p.post, "Original post on X", "btn") : ""}${p.repo ? ext(p.repo, "GitHub", "btn") : ""}${p.prompt ? B("copy", I("copy") + "Copy prompt", "btn", p.id) : ""}
${p.promptsUrl ? '<span id="prompt-' + p.id + '">' + ext(p.promptsUrl, "Read prompt", "btn") + "</span>" : ""}${p.fileUrl ? ext(p.fileUrl, "View HTML", "btn") : ""}${draft ? "" : (p.listed ? xstats(p) : vote(p)) + save(p) + B("share", "Share", "btn", p.id) + (liveSite ? ext(issueLink("[Report] " + p.id, "Please describe the issue without including private information."), "Report") : B("flag", "Report", "", p.id))}
${mine ? B("edit", "Edit", "btn", p.id) + B("delete", "Delete", "", p.id) : ""}${user?.admin && !draft && p.kind === "project" ? B("feature", p.featured ? "Unfeature" : "Feature", "", p.id) : ""}</div>
${
  p.demo || p.image
    ? '<p class="meta note">' +
      (p.demo
        ? "The demo is a third-party site and opens in a new tab without Runbit cookies. "
        : "") +
      (p.image
        ? "Image " +
          (p.imageFrom === "x"
            ? "from the post on X"
            : p.imageFrom === "list"
              ? "from the public-domain list that features it"
              : p.imageFrom === "video"
                ? "is a frame from " + e(p.creator) + "'s launch video"
                : p.official || p.imageFrom === "site"
                  ? "from " + e(p.creator) + "'s demo site"
                  : "from " + e(p.creator) + "'s repository") +
          ", shown as a link preview and not stored by Runbit."
        : "") +
      "</p>"
    : ""
}
<div class="prose">${markdown(p.description)}</div>
${p.external ? proofPanel(p) + linkedNotice(p) : ""}
${p.kind === "project" && !p.listed ? buildDetails(p) : ""}</section>
${p.prompt ? promptCard(p) : ""}${draft ? "" : p.listed ? listTalk(p) : thread(p)}
${
  !draft && p.kind === "project"
    ? "<h2>Related creations</h2>" + related(p)
    : ""
}</div>`;
}
function edit(p = {}, kind = "project") {
  kind = p.kind || kind;
  modal(
    kind === "discussion" ? "Start a discussion" : "Share a creation",
    `<form data-form="save" data-id="${p.id || ""}"><input type="hidden" name="kind" value="${kind}">
${input("Title", "title", p.title, "text", 'required maxlength="90"')}${input("Description", "description", p.description, "area", 'required maxlength="4000"')}
${select("category", kinds, p.category, "Category")}${select("model", [["", "Unknown / unlisted"], ...db.models.map((m) => [m.id, m.name])], p.model, "Model release")}
${p.reportedModel ? input("Reported model", "reportedModel", p.reportedModel) : ""}
${kind === "project" ? input("Agent", "agent", p.agent) + input("Public prompt", "prompt", p.prompt, "area") + input("Public GitHub repository", "repo", p.repo, "url") + input("External demo · HTTPS", "demo", p.demo, "url") + input("Screenshots · up to five", "shots", "", "file", 'accept="image/png,image/webp,image/jpeg" multiple') + (p.images || []).map((k, j) => B("unimage", "Remove image " + (j + 1), "", k)).join("") : ""}
${reportFields(p)}
${send(p.state === "public" ? "Update public post" : "Save private draft & preview")}</form>`,
  );
}
// Field-level review of imported measurements. Ticked fields are deleted on
// the server and are never re-sent or restored by later edits.
const REPORT_FIELDS = [
  ["usage", "Token usage"],
  ["elapsed", "Elapsed seconds"],
  ["active", "Active agent seconds"],
  ["effort", "Reasoning effort"],
  ["models", "Reported models"],
  ["cost", "Cost"],
  ["agentVersion", "Agent version"],
  ["sources", "Field sources"],
  ["provenance", "Measurement origin"],
];
const SCHEMA_KEY = {
  elapsed: "elapsed_seconds",
  active: "active_seconds",
  effort: "reasoning_effort",
  agentVersion: "agent_version",
};
function reportFields(p) {
  if (hosted)
    return "<p class=meta>Only the fields above and selected screenshots will be saved. Usage logs and cost records stay on your device.</p>";
  const rows = REPORT_FIELDS.filter(([k]) => p[k] != null);
  if (!rows.length) return "";
  return (
    '<fieldset class="fields"><legend>Imported report fields</legend><p class="meta">Tick a field to remove it from this post. Removed fields are deleted from the draft and are not uploaded again.</p>' +
    rows
      .map(
        ([k, label]) =>
          '<label class="check field"><input type="checkbox" name="drop:' +
          k +
          '"><span><b>' +
          e(label) +
          "</b> · " +
          e(fieldSource(p, SCHEMA_KEY[k] || k)) +
          "<code>" +
          e(JSON.stringify(p[k])) +
          "</code></span></label>",
      )
      .join("") +
    "</fieldset>"
  );
}
const SOURCE_LABEL = {
  "session-log": "Session log",
  "user-reported": "Creator reported",
  "provider-billing": "Provider billing record",
  git: "Git metadata",
  "local-command": "Local command output",
  "agent-inferred": "Agent inferred",
  estimate: "Calculated estimate",
  unavailable: "Unavailable",
};
const fieldSource = (p, k) =>
  SOURCE_LABEL[p.sources?.[k] || p.provenance] || "Creator supplied";
const REPO = "https://github.com/ShayChen817/runbit";
function proofPanel(p) {
  const n = proofScore(p);
  return `<div class="proofpanel"><div class="row"><b class="pxl">PROOF ${n === 0.5 ? "½" : String(n).replace(".5", "½")}/5</b>${meter(p)}<span class="push"></span>${ext(REPO + "/issues/new?labels=claim&title=" + encodeURIComponent("Claim or correct: " + p.title), "Is this yours? Claim or correct it")}</div><ul>${proofs(
    p,
  )
    .map(
      ([t, v]) =>
        `<li class="${v === 1 ? "ok" : v ? "half" : "no"}"><i></i>${e(t)}</li>`,
    )
    .join("")}</ul></div>`;
}
function listTalk(p) {
  const m = model(p.model);
  return `<section class="panel row bar" id="comments"><div class="grow"><h2>Talk about it</h2><p class="meta">Replies live on the creator's post. Compare notes with other builders in ${m ? e(handle(m)) : "the model community"}.</p></div>${p.post ? ext(p.post, "Reply on X", "btn") : ""}${m ? A(route(m) + "/discussions", "Open " + e(handle(m)), "btn primary") : ""}</section>`;
}
function linkedNotice(p) {
  if (p.listed)
    return (
      '<div class="notice stack"><b>' +
      (p.official
        ? "Shared by the model provider"
        : "Shared by the creator on X") +
      "</b>" +
      (p.quote
        ? '<blockquote class="prose">“' +
          e(p.quote) +
          "” " +
          ext(p.post, "Original post") +
          "</blockquote>"
        : "<span>" + ext(p.post, "Original post") + "</span>") +
      '<span><span class="badge sample">Listed, not re-checked</span> Found in ' +
      ext(
        p.via.list + "/tree/" + p.via.commit,
        p.via.list.split("/").slice(3).join("/"),
      ) +
      ", a public-domain (" +
      e(p.via.license) +
      ") list that names the model. Runbit links to the post and has not verified the model independently." +
      (p.preRelease
        ? " Made with early access before the public release."
        : "") +
      "</span>" +
      (p.stats
        ? "<span class=meta>" +
          (p.stats.views ? short(p.stats.views) + " views · " : "") +
          short(p.stats.likes || 0) +
          " likes on X, as of " +
          e(date(Date.parse(p.stats.at))) +
          "</span>"
        : "") +
      "</div>"
    );
  if (p.airtime && !p.social)
    return (
      '<div class="notice stack"><b>Creator notes</b><span>' +
      e(p.claim) +
      ". " +
      ext(p.sourcePage, "Read the original") +
      "</span><span>" +
      ext(p.repo + "/tree/" + p.commit, "Pinned source") +
      " · " +
      (p.license
        ? e(p.license) + " license"
        : "No license identified. Ask before reusing.") +
      "</span></div>"
    );
  if (p.social)
    return (
      '<div class="notice stack"><b>Linked from the creator’s post</b><span>' +
      e(p.claim) +
      " " +
      ext(p.sourcePage, "Original post") +
      "</span><span>" +
      ext(p.repo + "/tree/" + p.commit, "Pinned source") +
      " · MIT covers the code and paintings. Character assets have separate terms." +
      "</span><span>" +
      e(p.playNote) +
      "</span></div>"
    );
  if (p.collection || p.discovered)
    return (
      '<div class="notice stack"><b>' +
      ext(
        p.sourcePage,
        p.collection ? "Creator’s gallery" : "Creator’s README",
      ) +
      "</b><span>" +
      e(p.claim) +
      " · " +
      ext(p.repo + "/tree/" + p.commit, "Pinned source") +
      "</span><span>" +
      (p.linkChecked
        ? "Demo returned HTML on " + e(p.linkChecked) + ". "
        : p.collection
          ? "Creator-listed demo. "
          : "") +
      "Check usage rights with the creator.</span>" +
      (p.collection
        ? A("/labs/" + p.collection, "Browse collection", "on") +
          (db.posts.some(
            (x) => x.topic === p.topic && x.id !== p.id && x.state === "public",
          )
            ? A("/compare/" + p.id, "Compare this subject →", "on")
            : "")
        : "") +
      "</div>"
    );
  if (p.official)
    return (
      '<div class="notice stack"><b>Official provider demo · not hosted by Runbit</b><span>' +
      e(p.claim) +
      ". " +
      ext(p.sourcePage, "Source: launch announcement") +
      "</span><span>" +
      (p.repo
        ? (p.license
            ? '<span class="badge oss">' + e(p.license) + "</span> "
            : "") + "Source code is public in the provider's repository."
        : '<span class="badge sample">No public source</span> Play it on the provider\'s site. There is no repository or license to reuse.') +
      (p.playNote ? " " + e(p.playNote) : "") +
      "</span><span class=meta>Checked " +
      e(p.checked) +
      "</span></div>"
    );
  const lic = p.license
    ? '<span class="badge oss">' +
      e(p.license) +
      "</span> Open-source license detected by GitHub"
    : '<span class="badge sample">No license</span> Source is public but no license file was found, so it is not open source. Ask the creator before reusing code.';
  return (
    '<div class="notice stack"><b>Linked GitHub project · not hosted by Runbit</b><span>' +
    (p.via
      ? '<span class="badge sample">Attributed by a list</span> ' +
        e(p.claim) +
        ". " +
        ext(p.via.list, "The list") +
        " · " +
        ext(p.via.post, "Creator's post") +
        ". Runbit has not verified the model independently."
      : "Creator's statement: " +
        e(p.claim) +
        ". Runbit has not verified the model or agent independently.") +
    "</span><span>" +
    lic +
    "</span><span class=meta>Checked " +
    e(p.checked) +
    " at commit " +
    ext(p.repo + "/tree/" + p.commit, "<code>" + e(p.commit) + "</code>") +
    (p.promptsUrl
      ? " · " + ext(p.promptsUrl, "Prompts in the repository")
      : "") +
    "</span></div>"
  );
}
// Unknown values stay "Unknown", never zero. Every row names its origin.
function buildDetails(p) {
  const fmt = (v) =>
    v == null || v === ""
      ? "Unknown"
      : typeof v === "number"
        ? v.toLocaleString("en-US")
        : e(String(v));
  const u = p.usage || {};
  const origin = (k) =>
    p.fixture
      ? "Synthetic fixture"
      : p.external
        ? p.social
          ? "Creator post"
          : p.collection
            ? "Creator gallery"
            : "Creator's public README"
        : fieldSource(p, k);
  const cost = p.cost
    ? {
        billed: "Actual billed",
        estimate: "Estimated API-equivalent",
        subscription: "Subscription usage · no per-project charge",
        unknown: "Unknown",
      }[p.cost.kind] +
      (p.cost.amount != null
        ? " · " + p.cost.currency + " " + p.cost.amount
        : "") +
      (p.cost.note ? " · " + p.cost.note : "")
    : null;
  const rows = [
    ["Category", p.category, "Creator"],
    [
      "Model",
      modelname(p),
      p.external
        ? origin("model")
        : p.model
          ? "Release registry"
          : origin("reportedModel"),
    ],
    ["Reported models", p.models?.join(", "), origin("models")],
    [
      "Agent",
      [p.agent, p.agentVersion].filter(Boolean).join(" "),
      origin("agent"),
    ],
    ["Reasoning effort", p.effort, origin("reasoning_effort")],
    ["Input tokens", u.input, origin("usage")],
    ["Output tokens", u.output, origin("usage")],
    ["Cached tokens", u.cached, origin("usage")],
    ["Reasoning tokens", u.reasoning, origin("usage")],
    ["Total tokens", u.total, origin("usage")],
    [
      "Elapsed time",
      p.elapsed != null
        ? Math.round(p.elapsed / 60) + " min (includes pauses)"
        : null,
      origin("elapsed_seconds"),
    ],
    [
      "Active agent time",
      p.active != null ? Math.round(p.active / 60) + " min" : null,
      origin("active_seconds"),
    ],
    ["Cost", cost, origin("cost")],
    ["License", p.license, p.external ? "GitHub license API" : "Creator"],
  ];
  return (
    '<details id="build"><summary>Build details</summary><dl class="facts">' +
    rows
      .map(
        ([k, v, src]) =>
          "<dt>" +
          k +
          "</dt><dd>" +
          fmt(v) +
          (v == null || v === "" ? "" : " <small>" + e(src) + "</small>") +
          "</dd>",
      )
      .join("") +
    "</dl><p class=meta>Locally collected logs are not independently verified. Estimates are never charges.</p></details>"
  );
}
function submit(m) {
  if (!user) return login();
  modal(
    "Submit",
    `<form data-form="ghfill" class="quick stack"><label for="ghurl"><b>Fastest: paste your GitHub link</b><span class="meta">Runbit reads the public repo name, description and demo link, and looks for a model named in your README. You review everything before a private draft.</span></label><div class="row"><input id="ghurl" name="url" type="url" required placeholder="https://github.com/you/your-project" autocomplete="off">${send("Fill")}</div></form><div class="stack">${B("create", I("game") + "Share a creation", "btn primary", m)}${B("import", I("box") + "Import project report", "btn")}${B("discuss", I("chat") + "Start a discussion", "btn", m)}${A("/drafts", "View private drafts")}</div>`,
  );
}
const command = "npx skills add ShayChen817/runbit --skill runbit-share";
function skill() {
  return `<section class="panel narrow stack"><h1>Runbit Share</h1><p>Turn the project in your editor into a public submission. Review every field before it leaves your computer.</p><h2>1. Install in your project</h2><pre>${command}</pre>${B("install", "Copy command", "btn primary")}<p>Choose Codex or Claude Code. Requires Node 24. For manual installation, ${ext(REPO + "/tree/main/skills/runbit-share", "open the skill directory")}.</p><h2>2. Ask your agent</h2><pre>Publish this project to Runbit.</pre><p>Review the title, demo, model, run instructions, public screenshots and selected prompts. No session logs are included in a public submission.</p><h2>3. Confirm and share</h2><p>Review submission.json with your agent. On the community site, choose Submit → Import project report and paste the reviewed JSON. Attach any screenshots, save a private draft and select Publish now when ready. Use Share to copy your README badge. GitHub Issues remain available for editorial review.</p><div><img width="206" height="32" src="${SITE}badges/project.svg" alt="Runbit project badge"></div>${A("/founders", "Join the Founding 100 →", "on")}${fixtures ? "" : B("import", "Import local report", "btn") + (user ? B("revoke", "Revoke draft access", "btn") : "")}</section>`;
}
function admin() {
  if (!user?.admin) return "<p>Admin access required.</p>";
  return `<div class="stack narrow"><h1>Administration</h1><section class="panel"><h2>Reported items</h2>${
    db.flags
      .map((f) => {
        let c = db.comments.find((x) => x.id === f.target),
          p = db.posts.find((x) => x.id === (c?.post || f.target));
        return (
          "<p>" +
          e(f.reason) +
          " · " +
          (p ? A(path(p), e(c?.body || p.title)) : "Removed") +
          B("remove", "Remove", "btn", f.target) +
          B("dismiss", "Dismiss", "btn", f.target) +
          B("suspend", "Suspend author", "", c?.owner || p?.owner) +
          "</p>"
        );
      })
      .join("") || "Queue empty"
  }</section>
<form class="panel" data-form="release"><h2>Register a model release</h2>${input("Provider", "provider")}${input("Exact name", "name")}${input("Release date", "day", "", "date")}${input("Official source", "url", "", "url")}<label class="check"><input type="checkbox" required name="verified"> I verified the official announcement</label>${send("Add release")}</form><details><summary>Audit log</summary><pre>${e(JSON.stringify(db.audit, null, 2))}</pre></details></div>`;
}
function content() {
  const pathname = routeState.pathname,
    [section, id, version, tab] = pathname.split("/").slice(1);
  const posts = db.posts.filter((p) => p.state === "public"),
    projects = posts.filter((p) => p.kind === "project"),
    talk = posts.filter((p) => p.kind === "discussion");
  const missing = "<h1>Page unavailable</h1>" + A("/", "Return home", "btn");
  if (section === "founders") return founding();
  if (section === "creators" && id) return creatorsPage(id, projects);
  if (section === "labs") return labs(projects, id);
  if (section === "compare") return compare(projects, id, version);
  if (section === "submissions" && /^\d+$/.test(id))
    return (
      '<section class="panel stack" data-submission="' +
      id +
      '">Loading submission…</section>'
    );
  if (section === "r" && id && version) {
    const repo = "https://github.com/" + id + "/" + version;
    const p = projects.find(
      (x) => x.repo?.toLowerCase() === repo.toLowerCase(),
    );
    return p
      ? detail(p)
      : '<section class="panel stack"><h1>Awaiting listing</h1>' +
          ext(
            board + "?q=" + encodeURIComponent('is:issue "' + repo + '"'),
            "Find the submission",
          ) +
          "</section>";
  }
  if (!section)
    return `${dropAlert()}<div class="spot">${hero()}<section class="panel drops"><div class="row"><h2>${I("bolt")}Model drops</h2>${A("/models", "View all " + I("right"))}</div>${drops(db.models.slice(0, 3))}</section></div>${airtimeStrip(projects)}${daily(projects)}${corners()}${feed(projects, "Real creations")}`;
  if (section === "models") {
    if (!id)
      return `<div class="stack"><div class="row bar"><h1>${I("bolt")}Model drops</h1><span class="meta">Every release with an official source. Covers are real work linked from creators.</span></div>${dropGrid()}</div>`;
    const m = model(version);
    if (!m || (tab && !["discussions", "prompts", "release"].includes(tab)))
      return missing;
    return community(m, tab || "creations", projects, talk);
  }
  if (
    (section === "drafts" && !user) ||
    (section === "bookmarks" && !user && !liveSite) ||
    (section === "authorize" && !user)
  )
    return B("login", "Sign in to continue", "btn primary");
  if (section === "drafts" && !id)
    return feed(
      db.posts.filter((p) => p.state === "draft"),
      "Private drafts",
      "all",
    );
  if (section === "bookmarks")
    return feed(
      posts.filter((p) => db.saved.includes(p.id)),
      "Bookmarks",
      "all",
    );
  if (liveSite && section === "discussions" && !id)
    return "<h1>Discussions</h1>" + forum("") + starters();
  if (section === "discussions" && !id)
    return (
      `<div class="row bar"><h1>${I("chat")}Discussions</h1>${B("discuss", "Start a discussion", "btn primary")}</div>` +
      `<nav class="chips" aria-label="Model communities">${db.models.map((m) => A(route(m) + "/discussions", provider(m) + e(handle(m)), "btn chip")).join("")}</nav>` +
      starters() +
      feed(talk, "Latest threads", "discussion")
    );
  if (["projects", "discussions", "drafts"].includes(section)) {
    const p = db.posts.find((x) => path(x) === pathname);
    return p ? detail(p) : missing;
  }
  if (section === "explore") return feed(projects, "Explore");
  if (section === "prompts")
    return feed(
      projects.filter((p) => p.prompt || p.promptsUrl),
      "Prompts",
      "prompt",
    );
  if (section === "search") return feed(posts, "Search results", "all");
  if (section === "skill") return skill();
  if (section === "admin") return admin();
  if (hosted && section === "authorize") return skill();
  if (section === "authorize")
    return (
      '<div class="panel"><h1>Authorize Runbit Share</h1><p>Check this code against your terminal. Grant permission to create private drafts for 15 minutes. No publish access.</p><pre>' +
      e(new URLSearchParams(routeState.search).get("code")) +
      "</pre>" +
      B("approve", "Approve draft access", "btn primary") +
      "</div>"
    );
  if (section === "u") {
    const u = db.profiles.find((x) => x.name === id);
    if (!u) return missing;
    return (
      "<h1>" +
      person(id) +
      "</h1><p>" +
      e(u.bio) +
      "</p>" +
      (user?.name === id ? B("bio", "Edit profile", "btn") : "") +
      feed(
        posts.filter((p) => p.owner === id),
        "Posts",
        "all",
      ) +
      "<h2>Comments</h2>" +
      db.comments
        .filter((c) => c.owner === id)
        .map(
          (c) =>
            "<p>" +
            A(path(posts.find((p) => p.id === c.post)), e(c.body)) +
            "</p>",
        )
        .join("")
    );
  }
  if (section === "about")
    return (
      '<section class="panel narrow"><h1>New models. New creations.</h1><p>Runbit is where people go when a new AI model drops, to play what others built with it, borrow a prompt and talk about it. Every model page links its official release. Linked projects credit their creators and say where the model attribution comes from. Runbit hosts none of them, and there are no sample users, votes or comments.</p>' +
      A("/skill", "Share your session", "btn") +
      "</section>"
    );
  if (hosted && section === "policy")
    return '<section class="panel narrow stack"><h1>Community rules & privacy</h1><p>Credit creators. Only publish content you have permission to share. No impersonation, spam, harassment, private information or credentials. Report abuse from the post or comment.</p><p>Cloudflare serves this site. Supabase handles GitHub sign-in and stores account information including your email. Runbit shows your handle, bio, public posts, prompts and comments. Drafts, bookmarks and reports are private to your account and site operators. Delete your own projects on the detail page. Sign out on shared devices.</p><p>External previews and demos connect to their hosts. GitHub Issues, including program applications, are public.</p></section>';
  if (liveSite && section === "policy")
    return (
      '<section class="panel stack"><h1>Community rules & privacy</h1><p>Credit creators. Share only public material you have permission to publish. No spam, impersonation, harassment or secrets. Submit, claim and discuss through GitHub. All issues and comments are public. Runbit reads recent public threads from GitHub and loads previews from external hosts. Bookmarks and theme preferences stay in your browser.</p><p>Third-party demos open separately. Check licenses before reusing work. Report a broken link, ask for a correction or request removal through ' +
      ext(board, "GitHub Issues") +
      ".</p></section>"
    );
  if (section === "policy")
    return '<section class="panel narrow"><h1>Community rules & privacy</h1><p>This local preview stores profiles, hashed passwords, contributions and activity on this computer. Drafts are private to your account. Published content is visible to other users of this instance. Delete posts from their detail pages or delete your account in the account menu.</p><p>Share work you have permission to publish. You retain ownership. Only submit prompts you agree others may copy. Check repository licenses. No harassment, impersonation, malicious links, secrets or spam. Critique tools freely. Use Report on posts and comments to notify the local moderator.</p><p>Third-party demos open outside Runbit. Review their privacy terms before use. Public terms and operator contact are pending review.</p></section>';
  return missing;
}
function render() {
  document.body.classList.toggle("light", localStorage.theme === "light");
  shell();
  main.innerHTML =
    (liveSite
      ? '<div class="panel row bar"><b>Runbit Community</b><a class="btn primary" href="https://playrunbit.pages.dev/' +
        e(location.hash.startsWith("#/") ? location.hash : "#/") +
        '" rel="noopener noreferrer" data-external>Sign in &amp; publish →</a></div>'
      : "") + content();
  draw(main);
  if (liveSite || (hosted && routeState.pathname.startsWith("/submissions/")))
    void hydrateBoard(main);
  document.title =
    (main.querySelector("h1")?.textContent.trim() ||
      "New models. New creations.") +
    " · " +
    brand;
  if (liveSite || hosted)
    for (const a of document.querySelectorAll(
      'a[href^="/"]:not([data-external])',
    ))
      a.setAttribute("href", "#" + a.getAttribute("href"));
  if (routeState.hash)
    document.getElementById(routeState.hash.slice(1))?.scrollIntoView();
}
function go(url) {
  history.replaceState(
    { filters, page, q, sort, slide, scroll: window.scrollY },
    "",
  );
  dlg.close();
  if (fixtures) {
    routeState = new URL(url, routeState);
    history.pushState(null, "", "#" + url);
  } else history.pushState(null, "", url);
  filters = {};
  page = 1;
  q =
    routeState.pathname === "/search"
      ? new URLSearchParams(routeState.search).get("q") || ""
      : "";
  render();
  if (!routeState.hash) scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
window.onpopstate = (event) => {
  if (fixtures)
    routeState = new URL(
      location.hash.slice(1) || "/",
      "https://offline.invalid",
    );
  dlg.close();
  const back = event.state || {};
  filters = back.filters || {};
  page = back.page || 1;
  sort = back.sort || "Hot";
  slide = back.slide || 0;
  q =
    routeState.pathname === "/search"
      ? new URLSearchParams(routeState.search).get("q") || ""
      : "";
  render();
  if (Number.isFinite(back.scroll)) scrollTo(0, back.scroll);
};
document.addEventListener("keydown", (ev) => {
  if (ev.key === "/" && !dlg.open && !ev.target.matches("input,textarea")) {
    ev.preventDefault();
    $(".search input").focus();
  }
});

const shareURL = (p) =>
  hosted
    ? p.airtime
      ? location.origin + "/p/" + p.id + "/"
      : location.origin + "/#" + path(p)
    : p.external
      ? permalink(p)
      : routeState.origin + path(p);
async function share(p) {
  modal(
    "Share project",
    '<canvas id="buildcard" width="1200" height="630"></canvas><div class="actions wrap">' +
      B("link", "Copy project link", "btn primary", p.id) +
      (p.external || hosted
        ? B("badge", "Copy README badge", "btn", p.id) +
          ext(
            "https://twitter.com/intent/tweet?" +
              new URLSearchParams({
                text: p.title + " · " + modelname(p) + " on Runbit",
                url: shareURL(p),
              }),
            "Share on X",
            "btn",
          )
        : "") +
      '<a class="btn" id="download" download="runbit.png">Save card</a></div>',
  );
  let el = $("#buildcard"),
    c = el.getContext("2d"),
    img = scene(
      document.createElement("canvas"),
      p.art || (p.external ? "cart:" + p.category + ":" + p.id : "beats"),
      true,
    );
  if (p.images?.length) {
    img = new Image();
    img.src = hosted ? await cloud.photo(p.images[0]) : "/media/" + p.images[0];
    await img.decode();
  }
  c.imageSmoothingEnabled = false;
  c.fillStyle = "#141520";
  c.fillRect(0, 0, 1200, 630);
  let scale = Math.max(1200 / img.width, 350 / img.height);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1200, 350);
  c.clip();
  c.drawImage(
    img,
    (1200 - img.width * scale) / 2,
    (350 - img.height * scale) / 2,
    img.width * scale,
    img.height * scale,
  );
  c.restore();
  c.fillStyle = "#b5e853";
  c.fillRect(0, 350, 1200, 9);
  c.font = "bold 54px monospace";
  c.fillText(p.title, 42, 438, 1100);
  c.fillStyle = "white";
  c.font = "30px monospace";
  c.fillText(
    "@" +
      (p.handle || p.creator || p.owner) +
      " · " +
      modelname(p) +
      (p.agent ? " · " + p.agent : ""),
    42,
    506,
    1100,
  );
  c.font = "23px monospace";
  c.fillText(brand + " / " + shareURL(p), 42, 583, 1100);
  $("#download").href = el.toDataURL();
}
function error(err) {
  if (dlg.open && dlg.querySelector(".error"))
    dlg.querySelector(".error").textContent = err.message;
  else toast(err.message);
}
document.addEventListener("click", async (ev) => {
  try {
    let a = ev.target.closest("a");
    if (
      a &&
      !a.hasAttribute("data-external") &&
      (a.getAttribute("href")?.startsWith("/") ||
        ((liveSite || hosted) && a.getAttribute("href")?.startsWith("#/"))) &&
      !ev.ctrlKey &&
      !ev.metaKey
    ) {
      ev.preventDefault();
      return go(a.getAttribute("href").replace(/^#\//, "/"));
    }
    let btn = ev.target.closest("[data-a]");
    if (!btn) return;
    let { a: act, id } = btn.dataset,
      p =
        db.posts.find((x) => x.id === id) ||
        db.comments.find((x) => x.id === id);
    if (act === "shuffle") {
      const other = db.posts.filter(
        (x) => x.topic && x.state === "public" && x.image,
      );
      const groups = new Map();
      for (const x of other) {
        if (!groups.has(x.topic)) groups.set(x.topic, []);
        groups.get(x.topic).push(x);
      }
      const pool = [...groups.values()].filter((g) => g.length > 1);
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      const g = pick(pool),
        left = pick(g),
        right = pick(g.filter((x) => x !== left));
      return go("/compare/" + left.id + "/" + right.id);
    }
    if (act === "pairlink") {
      const d = $(".duel").dataset;
      await navigator.clipboard.writeText(
        SITE + "#/compare/" + d.left + "/" + d.right,
      );
      return toast("Challenge link copied");
    }
    if (act === "pick") {
      for (const el of main.querySelectorAll(".duelshot")) {
        el.disabled = true;
        el.querySelector("b").textContent =
          el.dataset.id === id ? "★ Your pick" : "Other take";
        el.closest("article").querySelector(".inside").hidden = false;
      }
      return;
    }
    if (act === "badge") {
      const member = founderFor(id);
      await navigator.clipboard.writeText(
        member
          ? badgeCode(SITE + "#/creators/" + id, member.number)
          : badgeCode(shareURL(p)),
      );
      return toast("README badge copied");
    }
    if (liveSite) {
      if (act === "submit") return publicSubmit(id);
      if (act === "bookmark") {
        db.saved = db.saved.includes(id)
          ? db.saved.filter((k) => k !== id)
          : [...db.saved, id];
        localStorage.runbitBookmarks = JSON.stringify(db.saved);
        return render();
      }
      if (["topic", "ask", "discuss"].includes(act)) {
        const [scope, t] =
          act === "topic"
            ? STARTERS[Number(id)]
            : [id, act === "ask" ? btn.textContent.trim() : ""];
        return modal(
          "Start a public thread",
          "<p>GitHub hosts replies. Keep the bracketed tag so Runbit can find the thread.</p>" +
            ext(
              issueLink("[Discuss" + (scope ? " " + scope : "") + "] " + t),
              "Continue on GitHub",
              "btn primary",
            ),
        );
      }
    }

    if (act === "close") {
      sessionStorage.removeItem("pendingSubmit");
      return dlg.close();
    }
    if (act === "theme") {
      localStorage.theme = document.body.classList.contains("light")
        ? "dark"
        : "light";
      return render();
    }
    if (hosted && act === "github-login") return await cloud.signIn();
    if (act === "login" || act === "register") return login(act === "register");
    if (act === "menu")
      return modal(
        "Menu",
        '<div class="stack">' +
          $(".rail").innerHTML +
          B("theme", "Toggle theme") +
          "</div>",
      );
    if (act === "account")
      return modal(
        user.name,
        '<div class="stack">' +
          A("/u/" + user.name, "View profile", "btn") +
          A("/drafts", "Private drafts", "btn") +
          A("/bookmarks", "Bookmarks", "btn") +
          db.notices
            .map((n) =>
              A(path(db.posts.find((x) => x.id === n.post)), e(n.body)),
            )
            .join("") +
          (hosted ? "" : B("revoke", "Revoke skill access")) +
          B("logout", "Sign out") +
          (hosted ? "" : B("delete-account", "Delete account")) +
          "</div>",
      );
    if (act === "sort") {
      sort = id;
      return render();
    }
    if (act === "csort") {
      commentSort = commentSort === "New" ? "Top" : "New";
      return render();
    }
    if (act === "more") {
      page++;
      return render();
    }
    if (act === "grid" || act === "list") {
      localStorage.view = view = act;
      return render();
    }
    if (act === "filter") return filterPane();
    if (act === "corner") {
      filters = filters.category === id ? {} : { category: id };
      page = 1;
      render();
      return $(".feedsec")?.scrollIntoView({ block: "start" });
    }
    if (act === "dropsort" || act === "dropprov") {
      if (act === "dropsort") dropSort = id;
      else dropProv = id;
      return render();
    }
    if (act === "playonly") {
      filters = { ...filters, playable: filters.playable ? "" : "on" };
      page = 1;
      return render();
    }
    if (act === "clear") {
      filters = {};
      page = 1;
      if (routeState.pathname === "/search") return go("/explore");
      q = "";
      dlg.close();
      return render();
    }
    if (["slide", "next", "prev"].includes(act)) {
      let n = $(".slides").children.length;
      slide =
        act === "slide" ? +id : (slide + (act === "next" ? 1 : -1) + n) % n;
      $(".hero").outerHTML = hero();
      draw($(".hero"));
      return;
    }
    if (act === "play") {
      modal(p.title, '<div id="game"></div>');
      dlg.className = "playing";
      stop = play($("#game"), p.art);
      return;
    }
    if (["install", "copy", "link"].includes(act)) {
      await navigator.clipboard.writeText(
        act === "install" ? command : act === "copy" ? p.prompt : shareURL(p),
      );
      btn.textContent = "Copied!";
      setTimeout(() => {
        if (btn.isConnected)
          btn.textContent =
            act === "install"
              ? "Copy command"
              : act === "copy"
                ? "Copy prompt"
                : "Copy project link";
      }, 1400);
      return;
    }
    if (act === "share") return await share(p);
    if (!user) {
      if (act === "submit") sessionStorage.setItem("pendingSubmit", id || "");
      return login();
    }
    if (act === "submit") return submit(id);
    if (act === "ask") {
      if (!user) return login();
      return edit(
        { title: ev.target.closest("button").textContent.trim(), model: id },
        "discussion",
      );
    }
    if (act === "topic") {
      if (!user) return login();
      const [m, t] = STARTERS[Number(id)] || ["", ""];
      return edit({ title: t, model: m }, "discussion");
    }
    if (["create", "discuss", "edit", "remix"].includes(act)) {
      report = null;
      return edit(
        act === "edit"
          ? p
          : act === "remix"
            ? { prompt: p.prompt, model: p.model, category: p.category }
            : { model: id },
        act === "discuss" ? "discussion" : "project",
      );
    }
    if (act === "import")
      return modal(
        "Import reviewed report",
        '<form data-form="import">' +
          input(
            hosted
              ? "Paste reviewed submission.json or proposed.json"
              : "Paste public JSON only",
            "json",
            "",
            "area",
            "required",
          ) +
          send("Review details") +
          "</form>",
      );
    if (act === "reply")
      return modal("Reply to " + (p.owner || "comment"), replyForm(id));
    if (act === "flag")
      return modal(
        "Report item",
        '<form data-form="flag" data-id="' +
          id +
          '">' +
          input("Reason", "reason", "", "area", 'required maxlength="400"') +
          send("Send report") +
          "</form>",
      );
    if (act === "bio")
      return modal(
        "Edit profile",
        '<form data-form="profile">' +
          input("Bio", "bio", user.bio, "area", "required") +
          send("Update") +
          "</form>",
      );
    if (
      ["delete", "delete-account", "remove", "suspend", "unimage"].includes(
        act,
      ) &&
      !confirm("Confirm " + act + "? This action cannot be undone.")
    )
      return;
    if (act === "unimage") {
      const form = dlg.querySelector("form");
      await api(act, { key: id, id: form.dataset.id });
      await load();
      edit(db.posts.find((x) => x.id === form.dataset.id));
      return;
    }
    if (["feature", "remove", "dismiss", "suspend"].includes(act))
      await api("moderate", { id, task: act });
    else if (["up", "down"].includes(act)) {
      let v = act === "up" ? 1 : -1;
      await api("vote", { id, value: v === p.mine ? 0 : v });
    } else
      await api(act, {
        id,
        confirm: user.name,
        code: new URLSearchParams(routeState.search).get("code"),
      });
    dlg.close();
    await load();
    if (act === "publish") return go("/" + p.kind + "s/" + id);
    if (
      ["delete", "logout", "delete-account", "approve", "remove"].includes(act)
    ) {
      go("/");
      toast(
        act === "approve" ? "Access granted. Return to your terminal." : "Done",
      );
      return;
    }
    if (act === "revoke") toast("Skill access revoked");
    render();
  } catch (err) {
    error(err);
  }
});
async function upload(file, id) {
  if (
    file.size > 10000000 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Use PNG, JPEG or WebP under 10 MB.");
  let img = await createImageBitmap(file),
    c = document.createElement("canvas"),
    s = Math.min(1, 1440 / Math.max(img.width, img.height));
  c.width = img.width * s;
  c.height = img.height * s;
  let ctx = c.getContext("2d", { alpha: false });
  ctx.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  await api("upload", {
    id,
    webp: c.toDataURL("image/webp", 0.81).split(",")[1],
  });
}
document.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  let form = ev.target,
    { form: f, id } = form.dataset;
  if (f === "search") {
    const term = form.querySelector("input").value.trim();
    go(term ? "/search?" + new URLSearchParams({ q: term }) : "/explore");
    return;
  }
  let btn = ev.submitter;
  if (btn) btn.disabled = true;
  try {
    let raw = Object.fromEntries(new FormData(form)),
      files = [...(form.shots?.files || [])];
    delete raw.shots;
    const drop = Object.keys(raw)
      .filter((k) => k.startsWith("drop:"))
      .map((k) => k.slice(5));
    for (const k of Object.keys(raw)) if (k.startsWith("drop:")) delete raw[k];
    if (f === "filter") {
      filters = raw;
      page = 1;
      dlg.close();
      return render();
    }
    if (f === "propose") {
      const draft = reviewIssue(raw);
      return modal(
        "Review public submission",
        "<h3>" +
          e(draft.title) +
          "</h3><pre>" +
          e(draft.body) +
          "</pre><p>Anyone can read the issue after you submit it on GitHub. A moderator reviews listings.</p>" +
          ext(draft.url, "Continue to GitHub", "btn primary"),
      );
    }
    if (f === "ghfill") {
      const g = await api("github-preview", { url: raw.url });
      edit({
        kind: "project",
        title: g.title,
        description: g.description,
        repo: g.repo,
        demo: g.demo,
        model: g.model,
        category: g.category || undefined,
      });
      toast(
        g.model
          ? "Filled from GitHub. Your README names " +
              (db.models.find((m) => m.id === g.model)?.name || "a model") +
              ": please confirm it."
          : "Filled from GitHub. Pick the model you used.",
      );
      return;
    }
    if (f === "import") {
      let o = JSON.parse(raw.json),
        p =
          hosted && Array.isArray(o?.screenshots)
            ? cloud.submission(o)
            : validate(o);
      report = hosted ? null : o;
      return edit({
        ...p,
        model: db.models.find((m) => m.name === o.model)?.id,
      });
    }
    let out = await api(f, {
      ...raw,
      id,
      drop: f === "save" ? drop : undefined,
      checked: !!raw.verified,
      report:
        f === "save" && !id && report
          ? {
              ...report,
              project: {
                title: raw.title,
                description: raw.description,
                category: raw.category,
              },
              prompts: [],
              model: raw.reportedModel || undefined,
              agent: raw.agent || undefined,
            }
          : undefined,
    });
    if (f === "save") {
      let failure;
      try {
        for (let file of files) await upload(file, out.id);
      } catch (err) {
        failure = err.message;
      }
      report = null;
      await load();
      go(path(db.posts.find((p) => p.id === out.id)));
      if (failure) toast("Saved. Image failed. " + failure);
      return;
    }
    dlg.close();
    await load();
    render();
    if (f === "flag") toast("Report sent");
    if (
      ["login", "register"].includes(f) &&
      sessionStorage.getItem("pendingSubmit") !== null
    ) {
      const pending = sessionStorage.getItem("pendingSubmit");
      sessionStorage.removeItem("pendingSubmit");
      submit(pending);
    }
  } catch (err) {
    error(err);
  } finally {
    if (btn) btn.disabled = false;
  }
});
try {
  await load();
} catch (err) {
  if (!hosted) throw err;
  db = fixtures;
  user = null;
  cloudError =
    "Community unavailable. Showing the catalog only. Reload to reconnect.";
}
render();
void fetchLists();
if (hosted && cloudError) toast(cloudError);
if (hosted && user && sessionStorage.getItem("pendingSubmit") !== null) {
  const pending = sessionStorage.pendingSubmit;
  sessionStorage.removeItem("pendingSubmit");
  submit(pending);
}
