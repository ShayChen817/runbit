// Public GitHub projects whose creators state they were built with GPT-6.3 Astra.
// Checked on 2026-12-13 with the GitHub REST API (repository, license, latest
// commit) and an HTTPS request to each demo. Runbit hosts none of this work:
// entries link out and copy no code or prompts. Cover images are loaded from
// the creator's own repository or site at a pinned commit, credited on the
// page, and never stored by Runbit. Entries carry no seeded votes.
// Descriptions are Runbit's own one-line summaries. Re-check with
// `npm run verify:catalog` before relying on them; remove an entry on request.
import { airtimeGames } from "./airtime.mjs";
import { studies } from "./series.mjs";
import { expanded } from "./discovery.mjs";
import { more } from "./catalog-more.mjs";
export const CHECKED = "2026-12-13";
const astra = [
  {
    // Added at the owner's request. The repository, README and project page
    // do not name an AI model, so none is attributed.
    id: "ghedinburgh",
    image:
      "https://raw.githubusercontent.com/w1379/Edinburgh-Through-the-Lens/bc4d6501532825e0e4084b5fcfa266bb7bd1f307/docs/gallery/01-waverley-bridge.webp",
    featured: true,
    model: null,
    title: "Edinburgh Through the Lens",
    creator: "w1379",
    repo: "https://github.com/w1379/Edinburgh-Through-the-Lens",
    commit: "bc4d65015328",
    demo: "https://w1379.com/works/edinburgh/",
    license: null,
    category: "3D Experiences",
    agent: "",
    created: "2026-12-12T10:04:47Z",
    claim:
      "Repository: a procedural Blender and Python reconstruction of Edinburgh's Old Town with the full 3D build public. The creator does not name the AI model used",
    description:
      "Rain-soaked Edinburgh Old Town rebuilt in Blender from real street and elevation data: fourteen stills, a 44-second film and two interactive panoramas, with the build scripts public.",
  },
  {
    // Official: shown by OpenAI itself on the GPT-6.3 Astra launch page.
    id: "oaipocketarcade",
    image:
      "https://pocket.openai.chatgpt.site/assets/pocket-blueprint-796af200fb05.jpg",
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
    image:
      "https://raw.githubusercontent.com/StarKnightt/storm-run/10ef3e2073a7b21bedb528dfca7e6f42fd109c94/checks/round-4/hero.jpg",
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
    image:
      "https://raw.githubusercontent.com/asv3nd3r/fruit-blade/43ec66db8ceca587ee70897e7e531749443d6ecd/preview.jpg",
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
    image:
      "https://raw.githubusercontent.com/keijiro/astra-cryptbound/fe53527ab67982daf9c11952a1c032a65549b8fb/Docs/Screenshots/Guardian.jpg",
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
    id: "ghunbuiltempires",
    image:
      "https://raw.githubusercontent.com/ashlikesai/unbuilt-empires/0e39894a591ca36cb069308c418ce84389f6ab27/assets/preview-01-raising-helios.jpg",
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
    image:
      "https://raw.githubusercontent.com/bargerwb/sixteen-points/83d5be82cfef45262ad9efa112e2eb0f0dc06c64/stills/touch.jpg",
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
    image:
      "https://raw.githubusercontent.com/gbo-dev/lunch/62795c02628a3c026bf04bf494c0f89237cf3e10/docs/images/applications.png",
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
const direct = {
  id: "earthtojake25d",
  title: "2.5D",
  creator: "earthtojake",
  featured: true,
  spotlight: true,
  airtime: 1,
  move: "Swing",
  input: "Keyboard",
  tip: "Hold W and E to start swinging. Try to reach the next rooftop without touching the street.",
  handle: "earthtojake",
  model: "astra",
  social: true,
  creatorUrl: "https://github.com/earthtojake",
  sourcePage: "https://x.com/earthtojake/status/2131870709098107222",
  demo: "https://25d.earthtojake.com/",
  repo: "https://github.com/earthtojake/2.5d",
  commit: "63b6f61dc763188418847ab95e6dc231be4a226a",
  license: "MIT",
  image:
    "https://raw.githubusercontent.com/earthtojake/2.5d/63b6f61dc763188418847ab95e6dc231be4a226a/docs/screenshot.jpg",
  category: "Games",
  created: "2026-12-12T21:55:00Z",
  claim:
    "Jake Fitzgerald credits GPT-6.3 Astra in his launch post and links the game in the reply.",
  description:
    "Swing across Brooklyn at sunset, ride a train or race through 16 checkpoints. Hold W and E to start swinging. Move with WASD, sprint with Shift and jump with Space. Press Esc for all controls.",
  playNote: "If the game won’t load, try switching networks.",
  checked: "2026-12-14",
};
const core = [direct, ...airtimeGames, ...astra, ...more];
export const catalog = [...core, ...expanded(core), ...studies()];
export const CATALOG_OWNER = "github_links";
export function seedCatalog(db) {
  db.prepare("insert or ignore into users(name,bio) values(?,?)").run(
    CATALOG_OWNER,
    "Links to independent and public GitHub projects. Not a person and not a Runbit member. Creators are credited on each post.",
  );
  for (const c of catalog) {
    const { id, created, featured, model = "astra", ...rest } = c;
    db.prepare(
      // Curated fields refresh on every start; moderator choices (featured,
      // removed) and community votes and comments are kept.
      "insert into posts values(?,?,'project',?,?,'public',?,?,null) on conflict(id) do update set data=excluded.data,model=excluded.model where posts.owner='github_links'",
    ).run(
      id,
      CATALOG_OWNER,
      model,
      Date.parse(created),
      JSON.stringify({
        ...rest,
        external: true,
        checked: rest.checked || CHECKED,
      }),
      featured ? 1 : 0,
    );
  }
  // Entries dropped from the curated list leave the site too, unless people
  // already voted or commented on them (then a moderator decides).
  const keep = new Set(catalog.map((c) => c.id));
  for (const { id } of db
    .prepare("select id from posts where owner=?")
    .all(CATALOG_OWNER))
    if (
      !keep.has(id) &&
      !db.prepare("select 1 from votes where target=? limit 1").get(id) &&
      !db.prepare("select 1 from comments where post=? limit 1").get(id)
    )
      db.prepare("delete from posts where id=? and owner=?").run(
        id,
        CATALOG_OWNER,
      );
}
