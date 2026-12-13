// Public submission is separate from local measurement reports. No automatic uploads.
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  lstatSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { basename, dirname } from "node:path";
import { link, sensitive, validate } from "./contract.mjs";
const target = "ShayChen817/runbit",
  site = "https://shaychen817.github.io/runbit/";
const run = (bin, args, options = {}) =>
  execFileSync(bin, args, {
    encoding: "utf8",
    windowsHide: true,
    stdio: ["pipe", "pipe", "pipe"],
    ...options,
  }).trim();
function git(...args) {
  try {
    return run("git", args);
  } catch {
    return "";
  }
}
const json = (f) => JSON.parse(readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
function prepare(report) {
  const pkg =
    existsSync("package.json") && !lstatSync("package.json").isSymbolicLink()
      ? json("package.json")
      : {};
  const fields = report ? validate(json(report)) : {};
  const remote = git("config", "--get", "remote.origin.url").match(
    /^(?:https:\/\/github\.com\/|git@github\.com:)([\w-]+\/[\w.-]+?)(?:\.git)?$/i,
  );
  const repo = fields.repo || (remote ? "https://github.com/" + remote[1] : "");
  const commit = git("rev-parse", "HEAD");
  const images = git("ls-files", "--", "*.png", "*.webp", "*.jpg")
    .split("\n")
    .filter((p) =>
      /^(?:(?:docs|assets|public|images|screenshots)\/){0,3}(?:screenshot|preview|cover|demo|hero|home)[\w.-]*\.(?:png|webp|jpg)$/i.test(
        p,
      ),
    );
  const screenshots =
    repo &&
    remote &&
    repo === "https://github.com/" + remote[1] &&
    /^[a-f0-9]{40}$/.test(commit)
      ? images.slice(0, 3).map((p) => repo + "/blob/" + commit + "/" + p)
      : [];
  const title =
    fields.title || remote?.[1].split("/")[1] || basename(process.cwd());
  const command = pkg.scripts?.dev
    ? "npm run dev"
    : pkg.scripts?.start
      ? "npm start"
      : existsSync("index.html")
        ? "Open index.html in your browser."
        : "";
  const draft = {
    title,
    description: fields.description || pkg.description || "",
    category: fields.category || "",
    repo,
    demo: fields.demo || "",
    model: fields.reportedModel || fields.models?.join(", ") || "",
    agent: fields.agent || "",
    prompt: fields.prompt || "",
    run: command,
    screenshots,
  };
  const dir = ".runbit/" + randomUUID();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  writeFileSync(
    dir + "/submission.json",
    JSON.stringify(draft, null, 2) + "\n",
    { flag: "wx", mode: 0o600 },
  );
  console.log(dir + "/submission.json");
}
function format(d) {
  const limits = {
    title: 90,
    description: 4000,
    category: 50,
    repo: 600,
    demo: 600,
    model: 180,
    agent: 90,
    prompt: 5000,
    run: 600,
  };
  if (
    !d ||
    Object.keys(d).some(
      (k) => !(Object.hasOwn(limits, k) || k === "screenshots"),
    )
  )
    throw Error("Unexpected public field");
  for (const [k, max] of Object.entries(limits)) {
    const v = d[k] ?? "";
    if (
      typeof v !== "string" ||
      v.length > max ||
      sensitive(v) ||
      /[\x00-\x08\x0b-\x1f\x7f]/.test(v) ||
      /\x60{3}/.test(v)
    )
      throw Error("Review " + k + " for sensitive, invalid or oversized text");
  }
  if (
    !d.title?.trim() ||
    d.title.includes("\n") ||
    !d.description?.trim() ||
    (!d.repo && !d.demo)
  )
    throw Error("Provide a title, description and public repository or demo");
  link(d.repo, true);
  link(d.demo);
  if (!Array.isArray(d.screenshots) || d.screenshots.length > 5)
    throw Error("Use up to five public screenshot links");
  for (const u of [d.repo, d.demo, ...d.screenshots].filter(Boolean)) {
    const parsed = new URL(link(u));
    if (parsed.search || /[()<>\s]/.test(u))
      throw Error("Use clean public URLs without query strings");
  }
  const title = "[Creation] " + d.title.trim();
  const body =
    "Runbit submission · public review\n\n" +
    [
      ...Object.keys(limits)
        .filter((k) => k !== "title" && d[k]?.trim())
        .map(
          (k) =>
            "### " +
            k +
            "\n" +
            (["repo", "demo"].includes(k)
              ? d[k]
              : "```text\n" + d[k] + "\n```"),
        ),
      d.screenshots.length
        ? "### screenshots\n" + d.screenshots.join("\n")
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  const digest = createHash("sha256")
    .update(JSON.stringify([target, title, body]))
    .digest("hex");
  return { title, body, digest };
}
const [action, file, flag, hash] = process.argv.slice(2);
try {
  if (action === "prepare") prepare(file);
  else if (action === "review" || action === "submit") {
    const d = json(file),
      { title, body, digest } = format(d);
    const badge = (href) =>
      "[![View on Runbit](" + site + "badges/project.svg)](" + href + ")";
    const dest = d.repo
      ? site + "#/r/" + new URL(d.repo).pathname.slice(1).replace(/\/$/, "")
      : site + "#/explore";
    const receipt = dirname(file) + "/submitted-" + digest + ".json";
    if (action === "review")
      console.log(
        "Public GitHub issue in " +
          target +
          " · moderated before listing\n" +
          title +
          "\n\n" +
          body +
          "\n\nSHA256 " +
          digest +
          "\nREADME after listing\n" +
          badge(dest),
      );
    else if (flag !== "--approved" || hash !== digest)
      throw Error(
        "Review the exact public payload and approve its SHA256 first",
      );
    else if (existsSync(receipt)) console.log(json(receipt));
    else {
      const gh = (...args) => run("gh", args);
      if (d.repo) {
        const slug = new URL(d.repo).pathname.slice(1).replace(/\/$/, "");
        if (gh("api", "repos/" + slug, "--jq", ".visibility") !== "public")
          throw Error("Repository is not public");
      }
      const url = run(
        "gh",
        [
          "issue",
          "create",
          "--repo",
          target,
          "--title",
          title,
          "--body-file",
          "-",
        ],
        { input: body },
      );
      if (
        !/^https:\/\/github\.com\/ShayChen817\/runbit\/issues\/\d+$/.test(url)
      )
        throw Error("Check GitHub Issues before trying again");
      const result = {
        url,
        readme: badge(
          d.repo ? dest : site + "#/submissions/" + url.split("/").pop(),
        ),
      };
      writeFileSync(receipt, JSON.stringify(result, null, 2), {
        flag: "wx",
        mode: 0o600,
      });
      console.log(url + "\n" + result.readme);
    }
  } else
    throw Error(
      "Use prepare [proposed.json], review submission.json, or submit submission.json --approved SHA256",
    );
} catch (err) {
  console.error(
    err.cmd
      ? "GitHub CLI failed. Check sign-in and existing issues before retrying."
      : err.message,
  );
  process.exitCode = 1;
}
