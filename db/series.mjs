import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const categories = {
  C: "Creative Coding",
  G: "Games",
  A: "Applications",
  M: "Music & Audio",
  S: "Simulations",
  D: "3D Experiences",
  W: "Websites",
};
const known = new Set([
  "astra",
  "opus55",
  "fable",
  "gpt6",
  "argon",
  "sonnet55",
  "gpt62",
  "neon",
]);
export const series = JSON.parse(
  readFileSync(new URL("./collections.json", import.meta.url)),
);
// Only independently addressable works. No HTML, image or prompt is bundled.
// The two leading characters are the category and thumbnail availability.
export function studies(groups = series) {
  const out = [],
    seen = new Set();
  for (const { repo: name, sha, date, model, works } of groups) {
    if (
      !/^[a-z0-9.-]+$/i.test(name) ||
      !/^[a-f0-9]{40}$/.test(sha) ||
      !Number.isFinite(Date.parse(date))
    )
      throw Error("Invalid collection");
    const slug = "MiaAI-Lab/" + name,
      repo = "https://github.com/" + slug,
      base = repo + "/blob/" + sha + "/",
      url = "https://miaai-lab.github.io/" + name + "/";
    for (const row of works) {
      const stem = row.slice(2),
        topic = stem.slice(4),
        category = categories[row[0]],
        demo = url + stem + ".html";
      if (!category || !/^\d{3}-[\w.-]+$/.test(stem) || seen.has(demo))
        throw Error("Invalid or duplicate study " + stem);
      seen.add(demo);
      const title = topic
        .replace(/[-_]+/g, " ")
        .replace(/\b[a-z]/g, (x) => x.toUpperCase())
        .replace(/\b3d\b/gi, "3D");
      const thumb = name.startsWith("MiMo")
        ? "screenshots/" + stem.slice(0, 3) + ".jpg"
        : name.startsWith("Haiku")
          ? "screenshots/" + stem + ".jpg"
          : name.includes("Terra")
            ? "screenshots/" + stem + ".png"
            : "thumbs/" + stem + ".jpg";
      out.push({
        id:
          "lab" + createHash("sha256").update(demo).digest("hex").slice(0, 14),
        creator: "MiaAI-Lab",
        collection: name,
        topic,
        title,
        category,
        repo,
        commit: sha,
        created: date,
        checked: "2026-12-14",
        model: known.has(model) ? model : null,
        reportedModel: known.has(model) ? "" : model,
        sourcePage: base + "index.html",
        fileUrl: base + stem + ".html",
        promptsUrl: base + stem + ".txt",
        demo,
        image:
          row[1] === "+"
            ? "https://raw.githubusercontent.com/" +
              slug +
              "/" +
              sha +
              "/" +
              thumb
            : undefined,
        claim:
          "The creator identifies the model in the gallery title. The source and prompt are linked at the same commit.",
        description:
          "Study " +
          stem.slice(0, 3) +
          " in " +
          name
            .replace(/-100-HTML-Files|-HTML-Files/i, "")
            .replaceAll("-", " ") +
          " by MiaAI-Lab. Open the standalone page, then inspect the prompt and HTML behind it.",
      });
    }
  }
  return out;
}
