import {
  readFileSync as read,
  writeFileSync as write,
  existsSync,
  mkdirSync,
  cpSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { parse } from "./adapters.mjs";
import { validate } from "./contract.mjs";
const [cmd, file, log, proof] = process.argv.slice(2),
  src = fileURLToPath(new URL(".", import.meta.url));
const json = (x) => JSON.stringify(x, null, 2);
const url = "http://127.0.0.1:" + Number(process.env.PORT || 4173);
const jsonFile = (f) => JSON.parse(read(f, "utf8").replace(/^\uFEFF/, ""));
async function post(path, payload, headers = {}) {
  const response = await fetch(url + "/api/v1/" + path, {
    method: "POST",
    redirect: "error",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json();
  if (!response.ok)
    throw Error("Request rejected. Check permissions and input.");
  return result;
}
function open(link) {
  if (!link.startsWith(url + "/") || process.env.RUNBIT_NO_OPEN) return;
  const child = spawn(
    process.platform === "win32"
      ? "rundll32.exe"
      : process.platform === "darwin"
        ? "open"
        : "xdg-open",
    process.platform === "win32"
      ? ["url.dll,FileProtocolHandler", link]
      : [link],
    { stdio: "ignore", windowsHide: true, detached: true },
  );
  child.on("error", () => {});
  child.unref();
}
async function main() {
  if (cmd === "install") {
    for (const folder of [".agents", ".claude"]) {
      const target = resolve(folder, "skills", "runbit-share");
      if (existsSync(target)) {
        console.log("Skipped existing " + folder + " skill");
        continue;
      }
      mkdirSync(target, { recursive: true });
      for (const name of [
        "run.mjs",
        "adapters.mjs",
        "contract.mjs",
        "SKILL.md",
        "schema.json",
        "LICENSE",
      ])
        cpSync(resolve(src, name), resolve(target, name), {
          errorOnExist: true,
          force: false,
        });
      console.log("Installed " + folder + " project skill");
    }
    return;
  }
  if (cmd === "example" || cmd === "collect") {
    let project =
      cmd === "example"
        ? {
            title: "Sky loop",
            description: "A tiny canvas prototype.",
            category: "Games",
          }
        : jsonFile(file);
    const m = parse(log ? read(log, "utf8") : ""),
      id = randomUUID(),
      dir = ".runbit/" + id;
    const report = {
      schema_version: "1.0.0",
      report_id: id,
      project,
      agent: m.agent,
      model: m.models.length === 1 ? m.models[0] : undefined,
      prompts: [],
      usage: m.usage,
      elapsed_seconds: m.elapsed_seconds,
      provenance: m.agent ? "session-log" : "unavailable",
    };
    validate(report);
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const save = (name, body) =>
      write(dir + "/" + name, body, { mode: 0o600, flag: "wx" });
    save("private.json", json(m));
    save("proposed.json", json(report));
    save(
      "report.md",
      [
        "# " + project.title,
        project.description,
        "Agent · " + (m.agent || "Unknown"),
        "Models · " + (m.models.join(", ") || "Unknown"),
        "Elapsed seconds · " + (m.elapsed_seconds ?? "Unknown"),
        "Usage (session log) · " +
          (Object.keys(m.usage).length ? json(m.usage) : "Unknown"),
        "Active time, billed and estimated cost · Unknown",
        "Prompt candidates · " + m.prompts.length + " (none selected)",
        "Blocked · " + m.blocked + " / malformed · " + m.invalid,
      ].join("\n\n"),
    );
    save("summary.txt", project.title + " — " + project.description);
    console.log(dir);
    return;
  }
  if (!["review", "share"].includes(cmd))
    throw Error("Use install, example, collect, review or share");
  let report = jsonFile(file);
  validate(report);
  const digest = createHash("sha256")
    .update(url + json(report))
    .digest("hex");
  if (cmd === "review") {
    console.log(url, json(report), "\nFingerprint", digest);
    return;
  }
  if (log !== "--approved" || proof !== digest)
    throw Error("Review the exact payload and obtain approval first");
  let d = await post("device", {});
  console.log("Check code", d.code, d.url);
  open(d.url);
  for (let n = 0; n < 99; n++) {
    await wait(3000);
    let r = await post("exchange", { secret: d.secret });
    if (r.pending) continue;
    let draft = await post("reports", report, {
      Authorization: "Bearer " + r.token,
      "Idempotency-Key": report.report_id,
    });
    console.log("Private draft", draft.url);
    open(draft.url);
    return;
  }
  throw Error("Request expired");
}
main().catch((err) => {
  console.error(err instanceof SyntaxError ? "Invalid JSON" : err.message);
  process.exitCode = 1;
});
