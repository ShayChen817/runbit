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
for (const c of catalog) {
  const slug = new URL(c.repo).pathname.slice(1);
  const problems = [];
  const repo = await gh(slug);
  if (!repo) problems.push("repository unavailable");
  else {
    const spdx = repo.license?.spdx_id;
    const license = spdx && spdx !== "NOASSERTION" ? spdx : null;
    if (license !== c.license)
      problems.push("license now " + (license || "none"));
    if (repo.private || repo.archived) problems.push("private or archived");
    const readme = await gh(slug + "/readme");
    const text =
      (repo.description || "") +
      (readme ? Buffer.from(readme.content, "base64").toString() : "");
    if (!/astra/i.test(text)) problems.push("Astra claim no longer found");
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
