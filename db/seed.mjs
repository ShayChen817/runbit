import { seedCatalog } from "./catalog.mjs";
export function seed(db) {
  const models = [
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
  if (db.prepare("select 1 from users where name='arcade'").get()) return;
  const demos = [
    [
      "drift",
      "Neon Overdrive",
      "neon",
      "pixelpilot",
      "Games",
      "Dodge traffic on a neon highway.",
      "Make a synthwave lane-switching racer with a city skyline, touch steering and a rising tempo.",
    ],
    [
      "isle",
      "Skybound Isles",
      "fable",
      "mossbyte",
      "Simulations",
      "Grow a forest above the clouds.",
      "Build a floating island garden where every tap plants a different tree. Add a waterfall and a windmill.",
    ],
    [
      "orbit",
      "Orbital Echoes",
      "astra",
      "nova",
      "Simulations",
      "Bend the paths of tiny moons.",
      "Simulate little moons orbiting a ringed planet. Let me launch them by clicking anywhere.",
    ],
    [
      "cafe",
      "Cat Café",
      "opus",
      "bean",
      "Games",
      "Remember the orders at a tiny café.",
      "Make a cozy memory game with a ginger shop cat and a growing sequence of drink orders.",
    ],
    [
      "forest",
      "Moonlit Trail",
      "neon",
      "mossbyte",
      "Creative Coding",
      "Paint the night with fireflies.",
      "Draw a moonlit forest that responds to pointer motion with glowing fireflies.",
    ],
    [
      "beats",
      "Bitwave Studio",
      "gpt55",
      "osc",
      "Music & Audio",
      "Compose loops on a pocket synth.",
      "Create an eight-step audio sequencer with a pixel grid, five pitches and a play toggle.",
    ],
    [
      "ember",
      "Emberfall",
      "astra",
      "arcade",
      "Games",
      "Chase the last light through a fading wilderness.",
      "Build an endless pixel runner at sunset. Jump over rocks with one tap, speed up slowly and track distance.",
    ],
    [
      "input",
      "How do you tune one-tap controls for mobile?",
      "astra",
      "arcade",
      "Games",
      "I tried triggering jumps on pointer down. What feels best on a small screen?",
    ],
    [
      "sound",
      "What makes a good eight-bit soundtrack?",
      null,
      "osc",
      "Music & Audio",
      "How do you keep short loops from getting repetitive?",
    ],
  ];
  for (let [
    n,
    [id, title, m, user, category, description, prompt],
  ] of demos.entries()) {
    db.prepare("insert or ignore into users(name) values(?)").run(user);
    db.prepare("insert into posts values(?,?,?,?,?,'public',?,?,null)").run(
      id,
      user,
      prompt ? "project" : "discussion",
      m,
      Date.now() - 3600000 * (n + 1),
      JSON.stringify({
        title,
        category,
        description,
        prompt,
        art: prompt ? id : null,
        fixture: true,
        agent:
          m === "astra"
            ? "Codex"
            : m === "neon"
              ? "Gemini CLI"
              : m === "gpt55"
                ? "Codex"
                : "Claude Code",
      }),
      ["ember", "drift", "isle"].includes(id) ? 1 : 0,
    );
  }
}
