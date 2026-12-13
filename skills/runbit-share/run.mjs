import {
  readFileSync as read,
  writeFileSync as write,
  existsSync,
  mkdirSync,
  cpSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";
import { homedir } from "node:os";
import { readdirSync, statSync, openSync, readSync, closeSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { parse } from "./adapters.mjs";
import { validate, sensitive } from "./contract.mjs";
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
// Lists candidate session files for the current project, newest first.
// Reads only the first records of each file to match the working directory.
function head(path, bytes = 65536) {
  const fd = openSync(path, "r"),
    buf = Buffer.alloc(bytes),
    n = readSync(fd, buf, 0, bytes, 0);
  closeSync(fd);
  return buf.toString("utf8", 0, n).split(/\r?\n/).slice(0, -1);
}
function walk(dir, depth, out) {
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory() && depth > 0) walk(p, depth - 1, out);
    else if (e.isFile() && p.endsWith(".jsonl")) out.push(p);
  }
  return out;
}
function sessions(all) {
  const cwd = process.cwd(),
    since = Date.now() - 30 * 86400000,
    same = (x) =>
      typeof x === "string" && resolve(x).toLowerCase() === cwd.toLowerCase();
  const found = [];
  const codexHome = process.env.CODEX_HOME || join(homedir(), ".codex");
  for (const f of walk(join(codexHome, "sessions"), 3, [])) {
    const st = statSync(f);
    if (st.mtimeMs < since) continue;
    let meta;
    try {
      meta = JSON.parse(head(f)[0] || "{}");
    } catch {
      continue;
    }
    if (meta.type !== "session_meta") continue;
    if (!all && !same(meta.payload?.cwd)) continue;
    found.push({ agent: "Codex", id: meta.payload?.id, file: f, st });
  }
  const claudeHome =
    process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
  for (const f of walk(join(claudeHome, "projects"), 1, [])) {
    const st = statSync(f);
    if (st.mtimeMs < since) continue;
    let rec;
    for (const l of head(f)) {
      try {
        const t = JSON.parse(l);
        if (typeof t.cwd === "string") {
          rec = t;
          break;
        }
      } catch {}
    }
    if (!rec || (!all && !same(rec.cwd))) continue;
    found.push({ agent: "Claude Code", id: rec.sessionId, file: f, st });
  }
  found.sort((a, b) => b.st.mtimeMs - a.st.mtimeMs);
  if (!found.length)
    console.log(
      "No session files for this folder in the last 30 days. Use partial mode.",
    );
  found
    .slice(0, 10)
    .forEach((s, n) =>
      console.log(
        (n === 0 ? "* " : "  ") +
          s.agent.padEnd(12) +
          new Date(s.st.mtimeMs).toISOString().slice(0, 16) +
          "  " +
          Math.ceil(s.st.size / 1024) +
          " KB  " +
          s.file,
      ),
    );
  if (found.length)
    console.log(
      "\n* = most recently written. Confirm with the user which one is this session before collecting.",
    );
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
        "publish.mjs",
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
    const fromLog = (v) => (v == null ? undefined : "session-log");
    const report = {
      schema_version: "1.1.0",
      report_id: id,
      project,
      agent: m.agent,
      agent_version: m.agentVersion,
      model: m.models.length === 1 ? m.models[0] : undefined,
      models: m.models.length ? m.models : undefined,
      reasoning_effort: m.efforts.length === 1 ? m.efforts[0] : undefined,
      prompts: [],
      usage: m.usage,
      elapsed_seconds: m.elapsed_seconds,
      active_seconds: m.active_seconds ?? undefined,
      // Cost is never inferred from a log. The creator may edit this to
      // "subscription", or add a billed record or a dated price estimate.
      cost: { kind: "unknown" },
      provenance: m.agent ? "session-log" : "unavailable",
      sources: Object.fromEntries(
        Object.entries({
          agent: fromLog(m.agent),
          agent_version: fromLog(m.agentVersion),
          models: fromLog(m.models[0]),
          model: fromLog(m.models[0]),
          reasoning_effort: fromLog(m.efforts[0]),
          usage: Object.keys(m.usage).length ? "session-log" : "unavailable",
          elapsed_seconds: fromLog(m.elapsed_seconds) || "unavailable",
          active_seconds: fromLog(m.active_seconds) || "unavailable",
          cost: "unavailable",
        }).filter(([, v]) => v),
      ),
    };
    for (const k of Object.keys(report))
      if (report[k] === undefined) delete report[k];
    validate(report);
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const save = (name, body) =>
      write(dir + "/" + name, body, { mode: 0o600, flag: "wx" });
    save(
      "private.json",
      json({
        ...m,
        cwd: undefined,
        prompts: m.prompts.map((text, n) => ({ n: n + 1, text })),
      }),
    );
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
        "Agent version · " + (m.agentVersion || "Unknown"),
        "Reasoning effort · " + (m.efforts.join(", ") || "Unknown"),
        "Active agent seconds · " + (m.active_seconds ?? "Unknown"),
        "Prompt candidates · " +
          m.prompts.length +
          " (none selected; use `select " +
          dir +
          " 1,2`)",
        "Blocked · " + m.blocked + " / malformed · " + m.invalid,
      ].join("\n\n"),
    );
    save("summary.txt", project.title + " — " + project.description);
    console.log(dir);
    return;
  }
  if (cmd === "sessions") return sessions(file === "--all");
  if (cmd === "select") {
    // select <report-dir> 1,3 : copy chosen prompt candidates into proposed.json
    const priv = jsonFile(join(file, "private.json")),
      target = join(file, "proposed.json"),
      report = jsonFile(target);
    const picks = String(log || "")
      .split(",")
      .map(Number)
      .filter(Boolean);
    const chosen = picks.map((n) => {
      const c = priv.prompts.find((x) => x.n === n);
      if (!c) throw Error("No prompt candidate " + n);
      if (sensitive(c.text)) throw Error("Prompt " + n + " looks sensitive");
      return c.text;
    });
    report.prompts = chosen;
    if (report.schema_version === "1.1.0")
      report.sources = {
        ...report.sources,
        prompts: chosen.length ? "session-log" : "unavailable",
      };
    validate(report);
    write(target, json(report), { mode: 0o600 });
    console.log("Selected " + chosen.length + " prompt(s). Review again.");
    return;
  }
  if (cmd === "omit") {
    // omit <proposed.json> usage,elapsed_seconds : remove fields before review
    const report = jsonFile(file),
      keys = String(log || "")
        .split(",")
        .filter(Boolean),
      allowed = [
        "usage",
        "elapsed_seconds",
        "active_seconds",
        "model",
        "models",
        "agent",
        "agent_version",
        "reasoning_effort",
        "cost",
        "prompts",
        "repo",
        "demo",
      ];
    for (const k of keys) {
      if (!allowed.includes(k)) throw Error("Cannot omit " + k);
      if (k === "usage") report.usage = {};
      else if (k === "prompts") report.prompts = [];
      else if (k === "repo" || k === "demo") delete report.project[k];
      else delete report[k];
      if (report.sources) delete report.sources[k];
    }
    validate(report);
    write(file, json(report), { mode: 0o600 });
    console.log("Omitted " + keys.join(", ") + ". Review again.");
    return;
  }
  if (!["review", "share"].includes(cmd))
    throw Error(
      "Use install, sessions, example, collect, select, omit, review or share",
    );
  let report = jsonFile(file);
  validate(report);
  const digest = createHash("sha256")
    .update(url + json(report))
    .digest("hex");
  if (cmd === "review") {
    const src = (k) => report.sources?.[k] || report.provenance;
    const rows = [
      ["title", report.project.title, "user-reported"],
      ["repo", report.project.repo, "user-reported"],
      ["demo", report.project.demo, "user-reported"],
      ["model", report.model, src("model")],
      ["models", report.models?.join(", "), src("models")],
      ["agent", report.agent, src("agent")],
      ["agent_version", report.agent_version, src("agent_version")],
      ["reasoning_effort", report.reasoning_effort, src("reasoning_effort")],
      ["prompts", report.prompts.length + " selected", src("prompts")],
      [
        "usage",
        Object.keys(report.usage).length
          ? JSON.stringify(report.usage)
          : undefined,
        src("usage"),
      ],
      ["elapsed_seconds", report.elapsed_seconds, src("elapsed_seconds")],
      ["active_seconds", report.active_seconds, src("active_seconds")],
      ["cost", report.cost && JSON.stringify(report.cost), src("cost")],
    ];
    console.log(
      "Destination " +
        url +
        "\n\nField-level preview (omit with `omit <file> field,...`):",
    );
    for (const [k, v, s] of rows)
      console.log(
        "  " +
          k.padEnd(17) +
          (v == null || v === "" ? "— not sent" : String(v) + "  [" + s + "]"),
      );
    console.log(
      "\nExact payload:\n" + json(report) + "\nFingerprint " + digest,
    );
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
