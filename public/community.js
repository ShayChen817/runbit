import { e } from "./ui.js";
export const SITE = globalThis.RUNBIT_CLOUD
  ? "https://playrunbit.pages.dev/"
  : "https://shaychen817.github.io/runbit/";
export const board = "https://github.com/ShayChen817/runbit/issues";
export const issueLink = (title, body = "") =>
  board + "/new?" + new URLSearchParams({ title, body });
export const permalink = (p) => SITE + "p/" + p.id + "/";
export const badgeCode = (url, n) =>
  "[![Runbit" +
  (n ? " Founding Creator #" + String(n).padStart(3, "0") : "") +
  "](" +
  SITE +
  "badges/" +
  (n ? "founder-" + n : "project") +
  ".svg)](" +
  url +
  ")";
const publicAPI = "https://api.github.com/repos/ShayChen817/runbit/issues";
const issueCache = new Map();
async function issues(url) {
  const old = issueCache.get(url);
  if (old && Date.now() - old.at < 60000) return old.value;
  const res = await fetch(url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) throw Error("GitHub unavailable");
  const value = await res.json();
  issueCache.set(url, { value, at: Date.now() });
  return value;
}
export function forum(scope, title = "") {
  const tag = "[Discuss" + (scope ? " " + scope : "") + "]";
  const url = issueLink(tag + " " + title, "");
  return `<section class="panel stack" id="comments"><div class="row bar"><h2>Community discussion</h2><a class="btn primary" href="${e(url)}" rel="noopener noreferrer" target="_blank">Post on GitHub ↗</a></div><p class="meta">Public threads and replies use GitHub. Keep the bracketed tag to appear here.</p><div data-forum="${e(scope)}" class="stack" aria-live="polite">Loading recent threads…</div></section>`;
}
export async function hydrateBoard(root) {
  const target = root.querySelector("[data-forum],[data-submission]");
  if (!target) return;
  const id = target.dataset.submission;
  const link = (num, txt) =>
    '<a href="' +
    board +
    "/" +
    Number(num) +
    '" target="_blank" rel="noopener noreferrer">' +
    e(txt) +
    " ↗</a>";
  const body = (x) =>
    '<p class="prose">' +
    e((x.body || "").slice(0, 1200)) +
    "</p><small>@" +
    e(x.user?.login || "deleted") +
    " · " +
    e(x.created_at?.slice(0, 10)) +
    "</small>";
  try {
    if (id && /^\d{1,10}$/.test(id)) {
      const x = await issues(publicAPI + "/" + id);
      if (!x.pull_request && x.title.startsWith("[Creation] "))
        target.innerHTML =
          "<h1>" +
          e(x.title.slice(11)) +
          "</h1>" +
          body(x) +
          link(x.number, "View submission");
      else target.textContent = "Submission not found.";
      return;
    }
    const scope = target.dataset.forum;
    const list = (
      await issues(publicAPI + "?state=open&per_page=100&sort=updated")
    ).filter(
      (x) =>
        !x.pull_request &&
        /^\[Discuss(?: [\w.-]+)?\] /.test(x.title) &&
        (!scope || x.title.startsWith("[Discuss " + scope + "] ")),
    );
    target.innerHTML =
      list
        .slice(0, 20)
        .map(
          (x) =>
            '<article class="notice stack"><b>' +
            link(x.number, x.title.replace(/^\[Discuss[^\]]*\] /, "")) +
            "</b>" +
            body(x) +
            (x.comments
              ? '<div data-replies="' + Number(x.number) + '"></div>'
              : "") +
            link(x.number, "Reply · " + x.comments) +
            "</article>",
        )
        .join("") ||
      "<p>No recent threads here yet. Start one with a question or a build tip.</p>";
    for (const el of [...target.querySelectorAll("[data-replies]")].slice(
      0,
      3,
    )) {
      if (!el.isConnected) break;
      const replies = await issues(
        publicAPI + "/" + el.dataset.replies + "/comments?per_page=5",
      ).catch(() => []);
      el.innerHTML = replies
        .map((r) => "<blockquote>" + body(r) + "</blockquote>")
        .join("");
    }
  } catch {
    target.innerHTML =
      '<p>Couldn’t load the public feed. <a target="_blank" rel="noopener noreferrer" href="' +
      board +
      '">Open GitHub Issues ↗</a></p>';
  }
}
export function reviewIssue(fields) {
  const repo = fields.repo?.trim(),
    demo = fields.demo?.trim();
  if (!repo && !demo) throw Error("Add a public repository or demo.");
  if (repo && !/^https:\/\/github\.com\/[a-z\d-]+\/[\w.-]+\/?$/i.test(repo))
    throw Error("Check the GitHub repository URL.");
  if (demo && !/^https:\/\/[a-z\d.-]+\.[a-z]{2,}(?:\/[^?\s]*)?$/i.test(demo))
    throw Error("Use a clean public HTTPS demo URL.");
  const title = "[Creation] " + fields.title.trim();
  const body =
    "Runbit submission · public review\n\n" +
    ["description", "repo", "demo", "model", "agent", "run", "prompt"]
      .filter((k) => fields[k]?.trim())
      .map((k) => "### " + k + "\n" + fields[k].trim())
      .join("\n\n");
  if (
    /(?:gh[pousr]_|github_pat_|sk-[\w-]{10,}|(?:secret|token|password|api[_-]?key)\s*[:=]|PRIVATE KEY|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i.test(
      title + body,
    )
  )
    throw Error("Remove private details before continuing.");
  const url = issueLink(title, body);
  if (url.length > 7000) throw Error("Shorten the prompt or use Runbit Share.");
  return { title, body, url };
}
