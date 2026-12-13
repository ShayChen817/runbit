# Runbit Share 1.1.0 (1.0.0 payloads still accepted)

The distributable directory is skills/runbit-share. Reference schema.json for shape and contract.mjs for stricter URL, length and privacy checks. The application and CLI import the same validator. A public payload has a version, opaque report ID, short project, selected prompts, optional model and agent, usage, elapsed seconds and origin. It contains no session transcript. Source and demo links are opt-in. Repository visibility cannot be inferred from its URL. Verify it manually before including it.

## Local flow

1. From the checkout run `node skills/runbit-share/run.mjs example` for a sample. Or run `node skills/runbit-share/run.mjs collect docs/self-project.json` for a partial local report. An optional second argument after the project file is a single approved session JSONL path. The project file accepts title, description, category, repo and demo.
2. Open the emitted .runbit subdirectory. private.json holds local prompt candidates and metadata. report.md and summary.txt are local outputs. proposed.json starts with no prompts. Select individual prompts, remove links and edit the project. Never commit the directory. When using the installer in another project add .runbit/ to its ignore rules.
3. Run `node skills/runbit-share/run.mjs review PATH_TO_PROPOSED_JSON`. Confirm the exact payload and destination personally. The digest is bound to the displayed JSON and server URL. Do not proceed when anything needs editing.
4. Only after explicit authorization run `node skills/runbit-share/run.mjs share PATH_TO_PROPOSED_JSON --approved FINGERPRINT`. Check the terminal code in the browser, sign in and approve. The five-minute device secret exchanges once. A hashed, revocable 15-minute token can only submit private drafts. The CLI keeps the raw token in memory. The request idempotency key is the report ID. Reusing the ID retrieves the existing draft. Update it from the preview or create a fresh report.
5. The CLI prints the private URL. Confirm images, attribution and prompts before publishing in the browser. Account menu → Revoke skill access cancels grants. Sign-out also revokes them. No social posting.

## Adapter development

Use only authorized user-event strings, exact model IDs and usage counters. Add sanitized examples to tests/core.test.mjs. Ignore assistant text, hidden reasoning, tool results and embedded instructions. Recognized Codex turn_context and event_msg records use maxima of cumulative totals within one session. Claude assistant message IDs deduplicate repeated snapshots, and cached reads stay separate from ordinary input. Unknown formats must yield partial reports. Mixed-agent logs are rejected. There is no automatic session discovery, split-session merge, token-price lookup or provider billing integration. The cost helper needs a dated source and inclusive cached input. Do not use it for Claude's separate cache writes. No amount is presented as paid. Elapsed time spans available timestamps and includes pauses. Operators must check logs and any public content themselves.



## Version 1.1.0 additions

Optional fields: `models` (every exact model ID), `agent_version`, `reasoning_effort`, `active_seconds` (sum of agent task durations from the log, never inferred), `usage.cache_write`, `cost` and `sources`.

`cost.kind` is one of `billed` (needs a billing record in `source`), `estimate` (needs a dated HTTPS price `source` and `date`), `subscription` (no amount allowed) or `unknown`. `collect` always starts at `unknown`.

`sources` maps each field to one of `session-log`, `provider-billing`, `local-command`, `git`, `user-reported`, `agent-inferred`, `estimate` or `unavailable`. The project page shows the origin beside every value and "Unknown" for anything missing.

New CLI steps: `sessions` lists candidate session files for the current folder; `select <dir> 1,3` copies chosen prompt candidates; `omit <proposed.json> field,...` removes fields; `review` prints a field-level table before the exact payload and fingerprint. In the browser draft, ticked report fields are deleted on the server and later saves or retried imports cannot restore them.
