import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
export const readIndex = () =>
  JSON.parse(
    readFileSync(new URL("./discoveries.json", import.meta.url), "utf8"),
  );
export function expanded(core, rows = readIndex()) {
  const seen = new Set(
    core.flatMap((p) =>
      [p.repo, p.demo]
        .filter(Boolean)
        .map((x) => x.toLowerCase().replace(/\/$/, "")),
    ),
  );
  const out = [];
  for (const [
    slug,
    sha,
    demo,
    claim,
    agent,
    category,
    model,
    title,
    image,
  ] of rows) {
    const [creator, name] = slug.split("/"),
      repo = "https://github.com/" + slug,
      key = repo.toLowerCase(),
      url = demo.toLowerCase().replace(/\/$/, "");
    if (
      !/^[a-z0-9-]+\/[\w.-]+$/i.test(slug) ||
      !/^[a-f0-9]{40}$/.test(sha) ||
      url !== "https://" + slug.toLowerCase().replace("/", ".github.io/") ||
      !claim ||
      (image &&
        (!/^[\w./-]+\.(png|jpe?g|webp)$/i.test(image) || image.includes("..")))
    )
      throw Error("Invalid public record " + slug);
    if (seen.has(key) || seen.has(url)) continue;
    seen.add(key);
    seen.add(url);
    const tool =
      /^(Claude Code|Codex|GitHub Copilot|Cursor|Google AI Studio|Gemini CLI)$/i.test(
        agent,
      );
    out.push({
      id: "rb" + createHash("sha256").update(key).digest("hex").slice(0, 14),
      repo,
      creator,
      commit: sha,
      sourcePage: repo + "/blob/" + sha + "/README.md",
      model: model || null,
      agent: tool ? agent : "",
      reportedModel: !tool && !model ? agent : "",
      title,
      category,
      claim,
      discovered: true,
      candidate: demo,
      checked: "2026-12-14",
      created: "2026-12-13T17:20:00Z",
      indexed: true,
      description: title + " by " + creator + ". " + claim + ".",
      ...(image
        ? {
            image:
              "https://raw.githubusercontent.com/" +
              slug +
              "/" +
              sha +
              "/" +
              image,
          }
        : {}),
    });
  }
  return out;
}
export async function inspectPages(items, request = fetch) {
  let cursor = 0,
    passed = 0;
  const queue = items.filter((p) => p.discovered);
  async function job() {
    while (cursor < queue.length) {
      const p = queue[cursor++];
      delete p.demo;
      delete p.linkChecked;
      const target = new URL(p.candidate);
      if (
        target.origin !== "https://" + p.creator.toLowerCase() + ".github.io" ||
        target.username ||
        target.password ||
        !target.pathname
          .toLowerCase()
          .startsWith("/" + p.repo.split("/").pop().toLowerCase() + "/")
      )
        throw Error("Untrusted host");
      try {
        const response = await request(target.href, {
          method: "GET",
          redirect: "error",
          signal: AbortSignal.timeout(6000),
          headers: {
            "User-Agent":
              "Runbit catalog link check (+https://github.com/ShayChen817/runbit)",
          },
        });
        const html =
          response.ok &&
          /^text\/html\b/i.test(response.headers.get("content-type") || "");
        const reader = response.body?.getReader();
        let text = "";
        if (html && reader)
          while (text.length < 6000) {
            let { done, value } = await reader.read();
            if (done) break;
            text += new TextDecoder().decode(value);
          }
        await reader?.cancel().catch(() => {});
        if (
          html &&
          /<(?:html|title|body|canvas|script|!doctype)\b/i.test(text) &&
          !/(?:<title>\s*(?:404|Page not found|Site not found)|http-equiv=["']?refresh)/i.test(
            text,
          )
        ) {
          p.demo = p.candidate;
          p.linkChecked = new Date().toISOString().slice(0, 10);
          passed++;
        }
      } catch {
        /* Keep the pinned source when the external site is unavailable. */
      }
    }
  }
  await Promise.all(Array.from({ length: 12 }, job));
  console.log(
    "Runbit checked",
    queue.length,
    "project URLs,",
    passed,
    "returned HTML",
  );
  return passed;
}
