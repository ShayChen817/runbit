import { seedCatalog } from "./catalog.mjs";
export function seed(db) {
  const models = [
    [
      "gpt62",
      "GPT-6.2 Astra",
      "OpenAI",
      "2026-11-17",
      "https://openai.com/index/introducing-gpt-6-2-astra-sol/",
    ],
    [
      "argon",
      "Gemini 4 Argon",
      "Google",
      "2026-09-30",
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/",
    ],
    [
      "sonnet55",
      "Claude Sonnet 5.5",
      "Anthropic",
      "2026-09-28",
      "https://www.anthropic.com/news/claude-sonnet-5-5",
    ],
    [
      "opus55",
      "Claude Opus 5.5",
      "Anthropic",
      "2026-09-22",
      "https://www.anthropic.com/news/claude-opus-5-5",
    ],
    [
      "gpt6",
      "GPT-6 Astra",
      "OpenAI",
      "2026-09-03",
      "https://openai.com/index/gpt-6-astra/",
    ],
    [
      "fable5",
      "Claude Fable 5",
      "Anthropic",
      "2026-06-09",
      "https://www.anthropic.com/news/claude-fable-5-mythos-5",
    ],
    [
      "astra",
      "GPT-6.3 Astra",
      "OpenAI",
      "2026-12-11",
      "https://openai.com/index/introducing-gpt-6-3-astra/",
    ],
    [
      "neon",
      "Gemini 4 Neon",
      "Google",
      "2026-11-18",
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/",
    ],
    [
      "fable",
      "Claude Fable 5.2",
      "Anthropic",
      "2026-11-09",
      "https://www.anthropic.com/claude-fable-and-mythos-5-2",
    ],
    [
      "opus",
      "Claude Opus 4.8",
      "Anthropic",
      "2026-05-28",
      "https://www.anthropic.com/news/claude-opus-4-8",
    ],
    [
      "gpt55",
      "GPT-5.5",
      "OpenAI",
      "2026-04-23",
      "https://openai.com/index/introducing-gpt-5-5/",
    ],
  ];
  for (const m of models)
    db.prepare("insert or ignore into models values(?,?,?,?,?,1)").run(...m);
  seedCatalog(db);
  // Built-in sample projects were removed on 2026-12-13. Purge them from
  // databases created before that, together with their passwordless authors.
  db.exec(
    "delete from posts where json_extract(data,'$.fixture')=1;" +
      "delete from users where pass is null and name<>'github_links' and name not like 'gh\\_%' escape '\\' and not exists(select 1 from posts where owner=users.name) and not exists(select 1 from comments where owner=users.name);",
  );
}
