// Re-checks every linked GitHub project in db/catalog.mjs. Needs network.
// Reads public data only. Optional GITHUB_TOKEN raises the API rate limit and
// is never printed. Exits non-zero when any entry drifted.
import { catalog } from "../db/catalog.mjs";
const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "runbit-catalog-check",
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
    : {}),
};
const gh = async (path) => {
  const r = await fetch("https://api.github.com/repos/" + path, {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  return r.ok ? r.json() : null;
};
let failed = 0;
const checked = new Map();
for (const c of catalog) {
  const problems = [];
  if (c.collection) {
    if (!checked.has(c.collection)) {
      const tree = await gh(
        "MiaAI-Lab/" + c.collection + "/git/trees/" + c.commit + "?recursive=1",
      );
      checked.set(c.collection, new Set((tree?.tree || []).map((x) => x.path)));
    }
    const files = checked.get(c.collection);
    for (const url of [c.fileUrl, c.promptsUrl, c.image, c.sourcePage]) {
      if (!files.has(url.split(c.commit + "/")[1]))
        problems.push("Missing " + url);
    }
    if (problems.length) {
      failed++;
      console.log("DRIFT", c.title, problems);
    }
    continue;
  }
  if (c.official) {
    const page = await fetch(c.sourcePage, {
      headers: { "User-Agent": "Mozilla/5.0 runbit-catalog-check" },
      signal: AbortSignal.timeout(10000),
    }).catch(() => null);
    const html = page?.ok ? await page.text() : "";
    // The provider page must still link this exact demo or repository.
    const u = new URL(c.demo || c.repo);
    const needle = c.demo
      ? u.pathname.split("/").filter(Boolean).pop() || u.hostname
      : u.pathname.split("/")[2];
    if (!page?.ok) problems.push("source page unreachable, try again later");
    else if (!html.includes(needle))
      problems.push("no longer linked from the source page");
  }
  const slug = c.repo ? new URL(c.repo).pathname.slice(1) : c.id;
  const repo = c.repo ? await gh(slug) : true;
  if (!repo) problems.push("repository unavailable");
  else if (c.repo) {
    const spdx = repo.license?.spdx_id;
    const license = spdx && spdx !== "NOASSERTION" ? spdx : null;
    if (!c.discovered && license !== c.license)
      problems.push("license now " + (license || "none"));
    if (repo.private || repo.archived) problems.push("private or archived");
    const readme = await gh(slug + "/readme");
    const text =
      (repo.description || "") +
      (readme ? Buffer.from(readme.content, "base64").toString() : "");
    const rx = c.discovered
      ? c.agent || c.reportedModel || null
      : (c.claimRx ?? (c.model === "astra" ? "astra" : null));
    if (rx && !c.social && !new RegExp(rx, "i").test(text))
      problems.push("model claim no longer found in the repository");
  }
  if (c.via) {
    // The list that attributes the model must still feature this work.
    const list = await gh(new URL(c.via.list).pathname.slice(1) + "/readme");
    const text = list ? Buffer.from(list.content, "base64").toString() : "";
    if (!text.includes(c.repo) && !text.includes(new URL(c.demo).hostname))
      problems.push("no longer featured by the attributing list");
  }
  if (c.image) {
    const r = await fetch(c.image, { method: "HEAD" }).catch(() => null);
    if (!r?.ok || !/^image\//.test(r.headers.get("content-type") || ""))
      problems.push("Cover image unavailable: " + (r?.status ?? "network"));
  }
  if (c.demo) {
    const r = await fetch(c.demo, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    }).catch(() => null);
    if (!r?.ok || new URL(r.url).protocol !== "https:")
      problems.push("demo unreachable");
  }
  if (problems.length) failed++;
  console.log(
    (problems.length ? "DRIFT " : "OK    ") + slug,
    problems.join("; "),
  );
}
process.exitCode = failed ? 1 : 0;
