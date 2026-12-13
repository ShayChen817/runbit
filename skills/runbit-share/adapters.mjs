// Only allowlisted events are inspected. No assistant content or raw log leaves this module.
import { sensitive } from "./contract.mjs";
const safe = (n) => Number.isSafeInteger(n) && n >= 0;
export function parse(text) {
  const models = new Set(),
    agents = new Set(),
    requests = new Map(),
    prompts = [],
    times = [];
  let usage = {},
    invalid = 0,
    blocked = 0;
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
    let message, model;
    if (t.type === "turn_context") {
      model = p?.model;
      agents.add("Codex");
    }
    if (t.type === "event_msg" && p?.type === "user_message") {
      message = p.message;
      agents.add("Codex");
    }
    if (t.type === "event_msg" && p?.type === "token_count") {
      agents.add("Codex");
      let u = p.info?.total_token_usage;
      if (u)
        for (let [k, f] of Object.entries({
          input: "input_tokens",
          output: "output_tokens",
          total: "total_tokens",
          cached: "cached_input_tokens",
          reasoning: "reasoning_output_tokens",
        }))
          if (safe(u[f])) usage[k] = Math.max(usage[k] ?? 0, u[f]);
    }
    if (
      t.type === "user" &&
      m?.role === "user" &&
      !t.isMeta &&
      !t.toolUseResult &&
      typeof m.content === "string"
    ) {
      message = m.content;
      agents.add("Claude Code");
    }
    if (t.type === "assistant" && m?.role === "assistant") {
      agents.add("Claude Code");
      model = m.model;
      if (m.id && m.usage) requests.set(m.id, m.usage);
    }
    if (
      typeof model === "string" &&
      /^[\w.:-]{1,90}$/.test(model) &&
      !sensitive(model)
    )
      models.add(model);
    if (typeof message === "string") {
      if (sensitive(message) || message.length > 5000 || /^\s*</.test(message))
        blocked++;
      else prompts.push(message);
    }
    if (
      typeof t.timestamp === "string" &&
      Number.isFinite(Date.parse(t.timestamp))
    )
      times.push(Date.parse(t.timestamp));
  }
  if (agents.size > 1) throw Error("Use one session file per report");
  for (const u of requests.values())
    for (const [k, f] of Object.entries({
      input: "input_tokens",
      output: "output_tokens",
      cached: "cache_read_input_tokens",
    }))
      if (safe(u[f])) usage[k] = (usage[k] ?? 0) + u[f];
  times.sort((a, b) => a - b);
  return {
    agent: [...agents][0],
    models: [...models],
    usage,
    prompts,
    invalid,
    blocked,
    elapsed_seconds:
      times.length > 1 ? Math.floor((times.at(-1) - times[0]) / 1000) : null,
  };
}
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
