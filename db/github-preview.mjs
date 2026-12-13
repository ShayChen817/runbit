// "Paste a GitHub link" autofill. Reads only public repository metadata from
// api.github.com for a strictly validated owner/name, so it cannot be pointed
// at another host (no SSRF). Nothing is saved: the result only pre-fills the
// share form, and the creator reviews every field before a private draft.
const SLUG =
  /^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})\/?$/;
export function parseRepo(url) {
  const m =
    typeof url === "string" && SLUG.exec(url.trim().replace(/\.git$/, ""));
  return m && !/^\.+$/.test(m[2]) ? m[1] + "/" + m[2] : null;
}
// Model names are matched against the creator's own README and description.
// A match is a suggestion the creator must confirm, never a verified fact.
export function detectModel(text, models) {
  const t = text.toLowerCase();
  return (
    [...models]
      .sort((a, b) => b.name.length - a.name.length)
      .find((m) =>
        [m.name, m.name.replace(/^(Claude|Gemini) /, "")].some((n) =>
          t.includes(n.toLowerCase()),
        ),
      )?.id || ""
  );
}
const GAME = /\b(game|play|shooter|rpg|puzzle|arcade|racing|platformer)\b/i;
export async function preview(url, models, request = fetch) {
  const slug = parseRepo(url);
  if (!slug)
    return { error: "Paste a link like https://github.com/owner/repo" };
  const get = async (path) => {
    const r = await request("https://api.github.com/repos/" + slug + path, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "runbit-share-autofill",
      },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    return r.ok ? r.json() : null;
  };
  const repo = await get("");
  if (!repo || repo.private)
    return { error: "That repository is not public or does not exist" };
  const readme = await get("/readme").catch(() => null);
  const text =
    (repo.description || "") +
    "\n" +
    (readme?.content
      ? Buffer.from(readme.content, "base64").toString("utf8").slice(0, 60000)
      : "");
  const home =
    typeof repo.homepage === "string" && /^https:\/\//.test(repo.homepage)
      ? repo.homepage
      : repo.has_pages
        ? `https://${repo.owner.login.toLowerCase()}.github.io/${repo.name}/`
        : "";
  const spdx = repo.license?.spdx_id;
  return {
    title: repo.name
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    description: (repo.description || "").slice(0, 4000),
    repo: repo.html_url,
    demo: home,
    license: spdx && spdx !== "NOASSERTION" ? spdx : null,
    model: detectModel(text, models),
    category: GAME.test(text.slice(0, 4000)) ? "Games" : "",
    stars: repo.stargazers_count,
  };
}
