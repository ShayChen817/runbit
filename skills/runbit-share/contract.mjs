const bad = (message) => Object.assign(Error(message), { status: 400 });
export const sensitive = (s) =>
  /(?:\b(?:sk-|gh[pousr]_|github_pat_|AKIA|xox[baprs]-)[\w-]{8,}|(?:password|secret|api[_-]?key|token|authorization)\s*[:=]\s*\S+|Bearer\s+\S+|PRIVATE KEY|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b[A-Z]:[\\/]|\/(?:home|Users|root)\/|https?:\/\/[^/\s]+@|git@)/i.test(
    s,
  );
export function link(s, repo = false) {
  if (s === undefined || s === "") return "";
  if (typeof s !== "string" || s.length > 600 || sensitive(s))
    throw bad("Invalid link");
  let u;
  try {
    u = new URL(s);
  } catch {
    throw bad("Invalid link");
  }
  if (
    u.protocol !== "https:" ||
    u.port ||
    u.username ||
    u.password ||
    !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(u.hostname) ||
    /\.(local|internal|localhost)$/.test(u.hostname) ||
    (repo &&
      (u.hostname !== "github.com" ||
        !/^\/[\w.-]+\/[\w.-]+\/?$/.test(u.pathname) ||
        u.search ||
        u.hash))
  )
    throw bad("Use a public HTTPS link");
  return u.href;
}
export function validate(o) {
  const strict = (v, keys) => {
    if (
      !v ||
      typeof v !== "object" ||
      Array.isArray(v) ||
      Object.keys(v).some((k) => !keys.includes(k))
    )
      throw bad("Unexpected report fields");
  };
  const str = (s, max) => {
    if (typeof s !== "string" || !s.trim() || s.length > max || sensitive(s))
      throw bad("Missing, oversized or sensitive report field");
  };
  strict(o, [
    "schema_version",
    "report_id",
    "project",
    "prompts",
    "model",
    "agent",
    "usage",
    "elapsed_seconds",
    "provenance",
  ]);
  if (
    o.schema_version !== "1.0.0" ||
    !/^[-a-z0-9]{8,64}$/i.test(o.report_id) ||
    typeof o.report_id !== "string"
  )
    throw bad("Invalid report version or ID");
  const p = o.project;
  strict(p, ["title", "description", "category", "repo", "demo"]);
  str(p.title, 90);
  str(p.description, 4000);
  str(p.category, 50);
  link(p.repo, true);
  link(p.demo);
  if (!Array.isArray(o.prompts) || o.prompts.length > 20)
    throw bad("Invalid prompts");
  o.prompts.forEach((x) => str(x, 5000));
  for (let x of [o.model, o.agent]) if (x !== undefined) str(x, 90);
  strict(o.usage, ["input", "output", "cached", "reasoning", "total"]);
  for (let n of [...Object.values(o.usage), o.elapsed_seconds])
    if (n != null && (!Number.isSafeInteger(n) || n < 0))
      throw bad("Invalid measurement");
  if (!["session-log", "user-reported", "unavailable"].includes(o.provenance))
    throw bad("Invalid origin");
  return {
    ...p,
    agent: o.agent || "",
    reportedModel: o.model || "",
    prompt: o.prompts.join("\n\n"),
    usage: o.usage,
    elapsed: o.elapsed_seconds,
    provenance: o.provenance,
    reportId: o.report_id,
  };
}
