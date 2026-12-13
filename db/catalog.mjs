// Public GitHub projects whose creators state they were built with GPT-6.3 Astra.
// Checked on 2026-12-13 with the GitHub REST API (repository, license, latest
// commit) and an HTTPS request to each demo. Runbit hosts none of this work:
// entries link out, copy no screenshots, prompts or code, and carry no votes.
// Descriptions are Runbit's own one-line summaries. Re-check with
// `npm run verify:catalog` before relying on them; remove an entry on request.
export const CHECKED = "2026-12-13";
export const catalog = [
  {
    // Official: shown by OpenAI itself on the GPT-6.3 Astra launch page.
    id: "oaipocketarcade",
    featured: true,
    title: "Pocket Arcade",
    official: true,
    creator: "OpenAI",
    creatorUrl: "https://openai.com/",
    sourcePage: "https://openai.com/index/introducing-gpt-6-3-astra/",
    repo: "",
    commit: null,
    demo: "https://pocket.openai.chatgpt.site/",
    license: null,
    category: "Games",
    agent: "",
    created: "2026-12-11T00:00:00Z",
    claim:
      "OpenAI's GPT-6.3 Astra launch page shows it as an example built with the model",
    description:
      "A blueprint-style handheld console in the browser with a carousel of ten small arcade games. Published by OpenAI as a launch example; no source code is public.",
  },
  {
    id: "ghstormrun",
    featured: true,
    title: "Storm Run",
    creator: "StarKnightt",
    repo: "https://github.com/StarKnightt/storm-run",
    commit: "10ef3e2073a7",
    demo: "https://starknightt.github.io/storm-run/",
    license: null,
    category: "Games",
    agent: "Codex",
    created: "2026-12-12T18:09:47Z",
    claim: "Repository description: built by GPT-6.3 Astra in Codex",
    description:
      "Steer a wooden fishing boat through a night squall and into a lighthouse harbour. A Three.js browser game.",
  },
  {
    id: "ghfruitblade",
    featured: true,
    title: "Fruit Blade",
    creator: "asv3nd3r",
    repo: "https://github.com/asv3nd3r/fruit-blade",
    commit: "43ec66db8cec",
    demo: "https://asv3nd3r.github.io/fruit-blade/",
    license: null,
    category: "Games",
    agent: "",
    created: "2026-12-12T10:32:28Z",
    claim: "README: built with GPT-6.3 Astra and Three.js",
    description:
      "An endless first-person arcade game on a rainy mountain road. Slice fruit in midair and avoid cursed ones. Needs WebGL 2.",
  },
  {
    id: "ghcryptbound",
    title: "Cryptbound",
    creator: "keijiro",
    repo: "https://github.com/keijiro/astra-cryptbound",
    commit: "fe53527ab679",
    demo: null,
    license: null,
    category: "Games",
    agent: "Codex",
    created: "2026-12-13T06:44:18Z",
    claim:
      "README: Codex built it in one session with GPT-6.3 Astra, reasoning effort persistent",
    promptsUrl:
      "https://github.com/keijiro/astra-cryptbound/blob/main/Docs/Prompts.md",
    description:
      "A third-person Unity dungeon crawler with parries and eight guardians. Open the project in Unity to play; there is no web build.",
    usage: {
      input: 104942905,
      cached: 104188672,
      output: 226770,
      total: 105169675,
    },
    elapsed: 7742,
    cost: {
      kind: "estimate",
      amount: 56.78,
      currency: "USD",
      note: "Creator's API-equivalent estimate. Built on a ChatGPT subscription allowance.",
    },
  },
  {
    id: "ghtangzhang",
    featured: true,
    title: "Trip / Ledger (趟账)",
    creator: "Yaremo",
    repo: "https://github.com/Yaremo/tangzhang",
    commit: "5d587b911b83",
    demo: "https://yaremo.github.io/tangzhang/",
    license: "MIT",
    category: "Applications",
    agent: "Codex CLI",
    agentVersion: "0.177.3",
    created: "2026-12-12T02:57:46Z",
    claim:
      "README: GPT-6.3 Astra in Codex CLI 0.177.3 (high reasoning) built the core app under a reviewing coordinator",
    description:
      "An offline-first operating ledger for independent long-haul truck drivers. Installable PWA with no runtime dependencies.",
  },
  {
    id: "ghunbuiltempires",
    title: "Unbuilt Empires",
    creator: "ashlikesai",
    repo: "https://github.com/ashlikesai/unbuilt-empires",
    commit: "0e39894a591c",
    demo: null,
    license: "MIT",
    category: "3D Experiences",
    agent: "",
    created: "2026-12-12T20:19:19Z",
    claim: "README: everything was made with GPT-6.3 Astra on persistent mode",
    description:
      "A thirty-second procedural 3D triptych generated with Python and Blender, from geometry and rigs to foley and render.",
  },
  {
    id: "ghsixteenpoints",
    title: "Sixteen Points",
    creator: "bargerwb",
    repo: "https://github.com/bargerwb/sixteen-points",
    commit: "83d5be82cfef",
    demo: null,
    license: null,
    category: "Creative Coding",
    agent: "Codex",
    created: "2026-12-12T18:34:29Z",
    claim:
      "README: GPT-6.3 Astra in Codex wrote a custom C++ and Metal renderer for the film",
    promptsUrl:
      "https://github.com/bargerwb/sixteen-points/blob/main/PROMPTS.md",
    description:
      "A 25-second animated short in which a child's drawing of a stag comes alive, rendered by purpose-built code.",
  },
  {
    id: "ghlunch",
    title: "L(a)unch",
    creator: "gbo-dev",
    repo: "https://github.com/gbo-dev/lunch",
    commit: "62795c02628a",
    demo: null,
    license: "MIT",
    category: "Developer Tools",
    agent: "",
    created: "2026-12-11T22:01:05Z",
    claim: "Repository description: built with GPT-6.3 Astra",
    description:
      "A low-latency keyboard launcher for Linux and Wayland with no daemon or background indexer. Written in C.",
  },
];
export const CATALOG_OWNER = "github_links";
export function seedCatalog(db) {
  db.prepare("insert or ignore into users(name,bio) values(?,?)").run(
    CATALOG_OWNER,
    "Links to public GitHub projects. Not a person and not a Runbit member. Creators are credited on each post.",
  );
  for (const c of catalog) {
    const { id, created, featured, ...rest } = c;
    db.prepare(
      "insert or ignore into posts values(?,?,'project','astra',?,'public',?,?,null)",
    ).run(
      id,
      CATALOG_OWNER,
      Date.parse(created),
      JSON.stringify({ ...rest, external: true, checked: CHECKED }),
      featured ? 1 : 0,
    );
  }
}
