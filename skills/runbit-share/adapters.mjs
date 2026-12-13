// Only allowlisted events are inspected. No assistant content, tool output,
// reasoning or raw log leaves this module. Formats checked against Codex
// (session_meta / turn_context / token_usage_record / task_complete, CLI
// 0.16x-0.17x) and Claude Code (user / assistant records, 2026 builds).
import { sensitive } from "./contract.mjs";
const safe = (n) => Number.isSafeInteger(n) && n >= 0;
const CODEX_USAGE = {
  input: "input_tokens",
  output: "output_tokens",
  total: "total_tokens",
  cached: "cached_input_tokens",
  cache_write: "cache_write_input_tokens",
  reasoning: "reasoning_output_tokens",
};
// Injected context, slash commands, wake tags and reminders all start with "<".
const injected = (s) => /^\s*</.test(s) || /^#\s*AGENTS\.md/i.test(s);
export function parse(text) {
  const models = new Set(),
    agents = new Set(),
    efforts = new Set(),
    sessions = new Set(),
    requests = new Map(),
    threads = new Map(),
    eventPrompts = [],
    itemPrompts = [],
    times = [];
  let usage = {},
    invalid = 0,
    blocked = 0,
    active = 0,
    activeSeen = false,
    agentVersion,
    cwd;
  const take = (message, list) => {
    if (typeof message !== "string" || !message.trim()) return;
    if (injected(message)) return;
    if (sensitive(message) || message.length > 5000) blocked++;
    else list.push(message);
  };
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let t;
    try {
      t = JSON.parse(line);
    } catch {
      invalid++;
      continue;
    }
    if (!t || typeof t !== "object") {
      invalid++;
      continue;
    }
    const p = t.payload,
      m = t.message;
    let model;
    // ---- Codex ----
    if (t.type === "session_meta" && p) {
      agents.add("Codex");
      if (typeof p.id === "string" && !sessions.size) sessions.add(p.id);
      if (typeof p.cli_version === "string") agentVersion ??= p.cli_version;
      if (typeof p.cwd === "string") cwd ??= p.cwd;
    }
    if (t.type === "turn_context") {
      model = p?.model;
      agents.add("Codex");
      if (typeof p?.effort === "string" && /^[a-z_-]{1,20}$/.test(p.effort))
        efforts.add(p.effort);
    }
    if (t.type === "event_msg" && p?.type === "user_message") {
      agents.add("Codex");
      take(p.message, eventPrompts);
    }
    if (
      t.type === "response_item" &&
      p?.type === "message" &&
      p.role === "user" &&
      Array.isArray(p.content)
    )
      for (const c of p.content)
        if (c?.type === "input_text") take(c.text, itemPrompts);
    if (t.type === "event_msg" && p?.type === "token_count") {
      agents.add("Codex");
      const u = p.info?.total_token_usage;
      if (u && !threads.size)
        for (const [k, f] of Object.entries(CODEX_USAGE))
          if (safe(u[f])) usage[k] = Math.max(usage[k] ?? 0, u[f]);
    }
    if (t.type === "token_usage_record" && p?.thread_token_usage) {
      // Cumulative per thread. Sub-agent threads are summed, snapshots are not.
      agents.add("Codex");
      const id = typeof p.thread_id === "string" ? p.thread_id : "main",
        prev = threads.get(id) || {};
      for (const [k, f] of Object.entries(CODEX_USAGE))
        if (safe(p.thread_token_usage[f]))
          prev[k] = Math.max(prev[k] ?? 0, p.thread_token_usage[f]);
      threads.set(id, prev);
    }
    if (t.type === "event_msg" && p?.type === "task_complete") {
      if (safe(p.duration_ms)) {
        active += p.duration_ms;
        activeSeen = true;
      }
    }
    // ---- Claude Code ----
    if (
      t.type === "user" &&
      m?.role === "user" &&
      !t.isMeta &&
      !t.isSidechain &&
      !t.toolUseResult &&
      typeof m.content === "string"
    ) {
      agents.add("Claude Code");
      take(m.content, eventPrompts);
    }
    if ((t.type === "user" || t.type === "assistant") && m) {
      if (typeof t.version === "string") agentVersion ??= t.version;
      if (typeof t.sessionId === "string") sessions.add(t.sessionId);
      if (typeof t.cwd === "string") cwd ??= t.cwd;
    }
    if (t.type === "assistant" && m?.role === "assistant") {
      agents.add("Claude Code");
      model = m.model;
      if (typeof t.effort === "string" && /^[a-z_-]{1,20}$/.test(t.effort))
        efforts.add(t.effort);
      if (m.id && m.usage) requests.set(m.id, m.usage);
    }
    if (
      typeof model === "string" &&
      /^[\w.:\[\]-]{1,90}$/.test(model) &&
      model !== "<synthetic>" &&
      !sensitive(model)
    )
      models.add(model);
    if (
      typeof t.timestamp === "string" &&
      Number.isFinite(Date.parse(t.timestamp))
    )
      times.push(Date.parse(t.timestamp));
  }
  if (agents.size > 1) throw Error("Use one session file per report");
  if (sessions.size > 1)
    throw Error("This file mixes several sessions. Choose one session file.");
  if (threads.size) {
    usage = {};
    for (const u of threads.values())
      for (const [k, v] of Object.entries(u)) usage[k] = (usage[k] ?? 0) + v;
  }
  for (const u of requests.values())
    for (const [k, f] of Object.entries({
      input: "input_tokens",
      output: "output_tokens",
      cached: "cache_read_input_tokens",
      cache_write: "cache_creation_input_tokens",
    }))
      if (safe(u[f])) usage[k] = (usage[k] ?? 0) + u[f];
  times.sort((a, b) => a - b);
  return {
    agent: [...agents][0],
    agentVersion:
      typeof agentVersion === "string" && /^[\w.+-]{1,40}$/.test(agentVersion)
        ? agentVersion
        : undefined,
    sessionId: [...sessions][0],
    cwd,
    models: [...models],
    efforts: [...efforts],
    usage,
    // Codex Desktop logs carry prompts only as response items. Use them only
    // when no explicit user-message events exist, to avoid duplicates.
    prompts: eventPrompts.length ? eventPrompts : itemPrompts,
    invalid,
    blocked,
    active_seconds: activeSeen ? Math.round(active / 1000) : null,
    elapsed_seconds:
      times.length > 1 ? Math.floor((times.at(-1) - times[0]) / 1000) : null,
  };
}
// Claude Code bills cache reads and writes separately from ordinary input, and
// Codex reports cached input inside input. Callers pass which convention
// applies; unknown conventions return null rather than a guess.
export function estimate(usage, rate) {
  const { input, output, cached } = usage;
  if (
    ![input, output, cached].every(safe) ||
    cached > input ||
    !rate?.source ||
    !rate?.date ||
    ![rate.input, rate.output, rate.cached].every(
      (n) => Number.isFinite(n) && n >= 0,
    )
  )
    return null;
  return (
    ((input - cached) * rate.input +
      cached * rate.cached +
      output * rate.output) /
    1e6
  );
}
