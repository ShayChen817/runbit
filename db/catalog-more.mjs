// Real public projects built with frontier models other than GPT-6.3 Astra.
// Checked 2026-12-13: repository, license and latest commit through the
// GitHub REST API, an HTTPS request to each demo, and the model attribution.
//
// Attribution comes in two strengths, and the page says which:
// - claimRx: the creator's own repository (README or description) names the
//   model. `npm run verify:catalog` re-checks that the text is still there.
// - via: the creator's repository does not name the model; a curated public
//   list attributes it and links the creator's own post. Runbit shows the list
//   and the post and does not present the attribution as verified.
// Covers come from the creator's repository or site at a pinned commit, or
// from the public-domain (CC0) list that features the work. Runbit stores none.
const R = (repo, sha, path) =>
  `https://raw.githubusercontent.com/${repo}/${sha}/${path}`;
const FABLE_LIST = "https://github.com/fengyiqicoder/awesome-fable-5.2";
const OPUS_LIST = "https://github.com/fengyiqicoder/awesome-opus-5.5";
const ASTRA_LIST = "https://github.com/MartinDelophy/awesome-gpt-6-astra";
const FL = (gif) =>
  R(
    "fengyiqicoder/awesome-fable-5.2",
    "c2e9a245b002454aec45f6a9d781fc81af692f59",
    "assets/gifs/" + gif,
  );
const OL = (gif) =>
  R(
    "fengyiqicoder/awesome-opus-5.5",
    "b59d0bce2352593401b6603340c433fdce8ea6bd",
    "assets/gifs/" + gif,
  );
const ARGON_POST =
  "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/";
// Frame from the provider's own launch video on YouTube.
const YT = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
const AL = (path) =>
  R(
    "MartinDelophy/awesome-gpt-6-astra",
    "2a8175d7631bf9bea4e87d212d32d476fe6aaab4",
    "assets/screenshots/" + path,
  );
const gh = (slug) => "https://github.com/" + slug;

export const more = [
  // ---------------- Claude Fable 5.2 ----------------
  {
    id: "fbxraymirror",
    model: "fable",
    featured: true,
    title: "X-Ray Mirror",
    creator: "Hashem-Al-Ghaili",
    repo: gh("Hashem-Al-Ghaili/xray-mirror"),
    commit: "ffc9ead78c09",
    demo: "https://hashem-al-ghaili.github.io/xray-mirror/",
    license: "MIT",
    category: "Creative Coding",
    created: "2026-11-10T18:34:31Z",
    claimRx: "fable 5\\.2",
    claim: "Repository description: built with Claude Fable 5.2",
    image: FL("205.gif"),
    imageFrom: "list",
    description:
      "Point your webcam at your face and see a tracked skull, brain and muscles move with you, live in the browser. Uses the camera only on your device.",
  },
  {
    id: "fbfpsrepro",
    model: "fable",
    title: "One-prompt 3D FPS, reproduced",
    creator: "wquguru",
    repo: gh("wquguru/fable52-fps-repro"),
    commit: "a7e1df3ce32e",
    demo: "https://wquguru.github.io/fable52-fps-repro/",
    license: "MIT",
    category: "Games",
    created: "2026-11-11T04:58:58Z",
    claimRx: "fable 5\\.2",
    claim:
      "Repository README: four single-file FPS experiments generated with Fable 5.2, with prompts and the cache-billed cost published",
    image: R(
      "wquguru/fable52-fps-repro",
      "a7e1df3ce32eb2bb05e23ae457fe5fe2bffab961",
      "docs/screens/04-fps-330.jpg",
    ),
    description:
      "Four playable single-file 3D shooters, each from one prompt, published with the exact prompts and what the runs cost. A rare reproducible model test.",
  },
  {
    id: "fbunoescada",
    model: "fable",
    featured: true,
    title: "Uno com Escada",
    creator: "viktorkav",
    repo: gh("viktorkav/uno-com-escada"),
    commit: "fe6295303cbc",
    demo: "https://viktorkav.com.br/apoio/uno-com-escada/fable/",
    license: null,
    category: "Games",
    created: "2026-11-16T16:06:01Z",
    claimRx: "fable 5\\.2",
    claim:
      "Repository README: three versions of the same request, by Claude Fable 5.2, Claude Opus 5.5 and GPT-6.x Astra. This entry links the Fable 5.2 build",
    image: R(
      "viktorkav/uno-com-escada",
      "fe6295303cbc50fcfb04f3b045cca2f23766cdb5",
      ".github/screenshots/fable-largada.jpg",
    ),
    description:
      "Drive a 1996 Fiat Uno with a ladder on the roof around a race circuit. WebGPU, no engine, no textures; car, forest and engine sound all come from code. The repo has the other models' versions of the same prompt.",
  },
  {
    id: "fbcinderwatch",
    model: "fable",
    featured: true,
    title: "Cinderwatch",
    creator: "kevintngo",
    repo: gh("kevintngo/cinderwatch"),
    commit: "6640b81286df",
    demo: "https://kevintngo.github.io/cinderwatch/",
    license: "MIT",
    category: "Games",
    created: "2026-11-24T06:19:17Z",
    via: {
      list: FABLE_LIST,
      post: "https://x.com/kevin_t_ngo/status/2125119969109418333",
    },
    claim:
      "Listed as a Claude Fable 5.2 work by the awesome-fable-5.2 list, which links the creator's post. The repository does not name the model",
    image: R(
      "kevintngo/cinderwatch",
      "6640b81286df8b1fd2e5a745b48211c4a9323f83",
      "media/screenshot.jpg",
    ),
    description:
      "A 3D isometric tower defense in one HTML file, with an optional built-in AI commander that plays the defense for you.",
  },
  {
    id: "fbbrushwild",
    model: "fable",
    title: "Brushwild",
    creator: "kevintngo",
    repo: gh("kevintngo/procedural-rpg"),
    commit: "941a4008cf7b",
    demo: "https://kevintngo.github.io/procedural-rpg/",
    license: "MIT",
    category: "Games",
    created: "2026-11-24T07:50:54Z",
    via: {
      list: FABLE_LIST,
      post: "https://x.com/kevin_t_ngo/status/2125321244686029289",
    },
    claim:
      "Listed as a Claude Fable 5.2 work by the awesome-fable-5.2 list, which links the creator's post. The repository does not name the model",
    image: R(
      "kevintngo/procedural-rpg",
      "941a4008cf7bc64f50de5932458c148a7cbf927d",
      "docs/fight.jpg",
    ),
    description:
      "A procedural open-world action RPG in a single ~300 kB HTML file, every pixel drawn by shaders in a pen-and-coloured-pencil style.",
  },
  {
    id: "fbhollowcore",
    model: "fable",
    title: "HOLLOWCORE",
    creator: "kevintngo",
    repo: gh("kevintngo/hollowcore"),
    commit: "7d97fb5ec718",
    demo: "https://kevintngo.github.io/hollowcore/",
    license: "MIT",
    category: "Games",
    created: "2026-12-06T01:21:56Z",
    via: {
      list: FABLE_LIST,
      post: "https://x.com/kevin_t_ngo/status/2129620714445844975",
    },
    claim:
      "Listed as a Claude Fable 5.2 work (with fal for art) by the awesome-fable-5.2 list, which links the creator's post. The repository does not name the model",
    image: "https://kevintngo.github.io/hollowcore/og.jpg",
    imageFrom: "site",
    description:
      "An anime bullet-hell shooter with procedural levels, so every run plays differently.",
  },
  {
    id: "fbpapertrails",
    model: "fable",
    featured: true,
    title: "Papertrails",
    creator: "xikhar",
    repo: gh("xikhar/papertrails"),
    commit: "5a284f71164e",
    demo: "https://xikhar.github.io/papertrails/",
    license: "MIT",
    category: "3D Experiences",
    created: "2026-11-17T14:35:37Z",
    via: {
      list: FABLE_LIST,
      post: "https://x.com/xikhar/status/2122682962647122403",
    },
    claim:
      "Listed as a Claude Fable 5.2 work by the awesome-fable-5.2 list, which links the creator's post. The repository does not name the model",
    image: R(
      "xikhar/papertrails",
      "5a284f71164ea3bd54ee788553e21f7f21a1b7b7",
      "screenshots/hero.png",
    ),
    description:
      "Walk a paper figure through an endless pop-up book world while trees, houses and hills fold up from the ground.",
  },
  {
    id: "fblittlecity",
    model: "fable",
    title: "Little City",
    creator: "yaoderek",
    repo: gh("yaoderek/littlecity.io"),
    commit: "dc6db1187aa2",
    demo: "https://littlecity.io",
    license: "MIT",
    category: "Games",
    created: "2026-11-21T10:22:19Z",
    via: {
      list: FABLE_LIST,
      post: "https://x.com/sprezzyyy/status/2125321545665192054",
    },
    claim:
      "Listed as a Claude Fable 5.2 work by the awesome-fable-5.2 list, which links the creator's post. The repository does not name the model",
    image: R(
      "yaoderek/littlecity.io",
      "dc6db1187aa241887afb423b1ba26b76fdf4d4b1",
      "docs/readme/welcome.jpg",
    ),
    description:
      "A tiny hand-drawn sandbox city builder: place a few blocks and watch them become a town.",
  },
  {
    id: "fbcloudsurf",
    model: "fable",
    title: "Cloud Surfing",
    creator: "Aureliengmz",
    repo: gh("Aureliengmz/cloud-surfing"),
    commit: "3a86fb12e9c0",
    demo: "https://aureliengmz.github.io/cloud-surfing/",
    license: "MIT",
    category: "3D Experiences",
    created: "2026-12-03T17:38:21Z",
    via: {
      list: FABLE_LIST,
      post: "https://x.com/Aurelien_Gz/status/2128890930107208027",
    },
    claim:
      "Listed as a Claude Fable 5.2 work by the awesome-fable-5.2 list, which links the creator's post. The repository does not name the model",
    image: R(
      "Aureliengmz/cloud-surfing",
      "3a86fb12e9c078fe390b53e751409460f8a959d6",
      "media/sunset.jpg",
    ),
    description: "Surf across a sea of clouds at sunset, in the browser.",
  },
  {
    id: "fbvaquitas",
    model: "fable",
    title: "Vaquitas de Bloque",
    creator: "ivolivares",
    repo: gh("ivolivares/vaquitas-de-bloque"),
    commit: "48ed6e350cee",
    demo: "https://vaquitas-de-bloque.vercel.app",
    license: "MIT",
    category: "Games",
    created: "2026-11-12T19:03:17Z",
    claimRx: "fable 5\\.2",
    claim: "Repository description: a just-for-fun Claude Fable 5.2 game",
    image: "https://vaquitas-de-bloque.vercel.app/og-image.png",
    imageFrom: "site",
    description: "A small, just-for-fun block game made with Fable 5.2.",
  },
  // ---------------- Claude Fable 5 ----------------
  {
    id: "fblaas",
    model: "fable5",
    featured: true,
    title: "Laas",
    creator: "Braffolk",
    repo: gh("Braffolk/fable5-world-demo"),
    commit: "fd75fdb71899",
    demo: "https://dc5fzrbo8ssfx.cloudfront.net/laas/",
    license: "MIT",
    category: "3D Experiences",
    created: "2026-06-12T08:37:32Z",
    claimRx: "fable 5",
    claim:
      "Repository README: built to test the capabilities of Claude Fable 5",
    image: R(
      "Braffolk/fable5-world-demo",
      "fd75fdb718996908aad3d22b59dfa297dc94298d",
      "docs/readme-hero.jpg",
    ),
    description:
      "A walkable three.js world built in the week Fable 5 launched, as a public test of what the model could do.",
  },
  // ---------------- Claude Opus 5.5 ----------------
  {
    id: "optidewater",
    model: "opus55",
    featured: true,
    title: "Tidewater",
    creator: "dgreenheck",
    repo: gh("dgreenheck/tidewater"),
    commit: "4811ba48d795",
    demo: "https://dgreenheck.github.io/tidewater/",
    license: "MIT",
    category: "Games",
    created: "2026-09-23T21:40:29Z",
    claimRx: "opus 5\\.5",
    claim: "Repository description: coastal town built with Opus 5.5",
    image: R(
      "dgreenheck/tidewater",
      "4811ba48d795197de5621985f404e765c0b7c0ef",
      "docs/screenshot.jpg",
    ),
    description:
      "A cozy fishing game grown from a coastal-town demo: catch fish, sell them, upgrade tackle and boat.",
  },
  {
    id: "opqqspeed",
    model: "opus55",
    title: "One-prompt 3D games",
    creator: "riba2534",
    repo: gh("riba2534/claude-opus-5-5-demo"),
    commit: "54adc1fb6415",
    demo: "https://claude-opus-5-5-qqfeiche3d.pages.dev/",
    license: null,
    category: "Games",
    created: "2026-09-23T06:31:00Z",
    claimRx: "opus[ -]?5[.-]5",
    claim:
      "Repository README: one-prompt browser 3D games made with Claude Opus 5.5",
    image: OL("062.gif"),
    imageFrom: "list",
    description:
      "Three browser 3D games from one prompt each, including a kart racer and a shooter map, with the prompts in the repo.",
  },
  {
    id: "opclearwater",
    model: "opus55",
    featured: true,
    title: "Clearwater",
    creator: "Aureliengmz",
    repo: gh("Aureliengmz/clearwater"),
    commit: "4bc826134321",
    demo: "https://aureliengmz.github.io/clearwater/",
    license: "MIT",
    category: "Simulations",
    created: "2026-09-23T13:20:08Z",
    via: {
      list: OPUS_LIST,
      post: "https://x.com/Aurelien_Gz/status/2102786378282987591",
    },
    claim:
      "Listed as a Claude Opus 5.5 work by the awesome-opus-5.5 list, which links the creator's post. The repository does not name the model",
    image: R(
      "Aureliengmz/clearwater",
      "4bc826134321043a25df3c2b6fed16fb7b9241e8",
      "media/landscape.png",
    ),
    description:
      "Real-time, photoreal shallow water in a single HTML file: WebGL2, no libraries, no build step.",
  },
  {
    id: "oppixelplays",
    model: "opus55",
    title: "Pixel Plays",
    creator: "amirmushichge",
    repo: gh("amirmushichge/pixel-plays"),
    commit: "b2202ba144cf",
    demo: "https://pixel-plays-ruby.vercel.app/",
    license: "MIT",
    category: "Games",
    created: "2026-10-31T12:09:29Z",
    via: {
      list: OPUS_LIST,
      post: "https://x.com/AmirMushich/status/2116509069477621819",
    },
    claim:
      "Listed as a Claude Opus 5.5 work by the awesome-opus-5.5 list, which links the creator's post. The repository does not name the model",
    image: OL("018.gif"),
    imageFrom: "list",
    description:
      "Small browser games as isometric pixel dioramas, with no build step and no dependencies.",
  },
  {
    id: "opvoxelmusou",
    model: "opus55",
    title: "Voxel Musou",
    creator: "mike007jd",
    repo: gh("mike007jd/voxel-musou"),
    commit: "aba5fb8f43b7",
    demo: "https://bubucn.com/en/ai-model-evals/voxel-musou",
    license: "MIT",
    category: "Games",
    created: "2026-09-24T04:10:40Z",
    via: {
      list: OPUS_LIST,
      post: "https://x.com/BubuStd/status/2102991290568954264",
    },
    claim:
      "Listed as a Claude Opus 5.5 work by the awesome-opus-5.5 list, which links the creator's post. The repository does not name the model",
    image: R(
      "mike007jd/voxel-musou",
      "aba5fb8f43b713e88e8ac3a3105e48f01941dc7f",
      "media/title.jpg",
    ),
    description:
      "A voxel musou action game in three.js: one hero against 300 soldiers, with combos and crowd fights.",
  },
  {
    id: "oppixelfx",
    model: "opus55",
    title: "pixelfx",
    creator: "patch-gg",
    repo: gh("patch-gg/pixelfx"),
    commit: "5294518ce7c7",
    demo: "https://patch-gg.github.io/pixelfx/",
    license: "MIT",
    category: "Developer Tools",
    created: "2026-10-30T06:43:25Z",
    via: {
      list: OPUS_LIST,
      post: "https://x.com/rehan_shei/status/2116062680121540611",
    },
    claim:
      "Listed as a Claude Opus 5.5 work by the awesome-opus-5.5 list, which links a post about it. The repository does not name the model",
    image: R(
      "patch-gg/pixelfx",
      "5294518ce7c72e48b6100a744596e0acf57f2826",
      "docs/readme/montage.gif",
    ),
    description:
      "244 pixel-art effects, each a small piece of code with no images, plus a Claude Code skill for making your own.",
  },
  // ---------------- GPT-6 Astra ----------------
  {
    id: "a6mosswing",
    model: "gpt6",
    title: "Mosswing",
    creator: "Ayi1337",
    repo: gh("Ayi1337/gpt6-astra-one-shot-games"),
    commit: "4178b08d5693",
    demo: "https://mosswing-quiet-flight.jack-514.chatgpt.site/",
    license: null,
    category: "Games",
    created: "2026-09-05T02:05:10Z",
    claimRx: "gpt-6 astra",
    claim:
      "Repository README: GPT-6 Astra one-shot game tests, with the original prompts kept",
    image: AL("mosswing/gameplay.jpg"),
    imageFrom: "list",
    description:
      "A 3D tap-to-flap flier designed for phones, made in one shot; the repo keeps the prompt and a single-file build.",
  },
  {
    id: "a6astrafloor",
    model: "gpt6",
    title: "Astra Floor",
    creator: "BEROCHLU",
    repo: gh("BEROCHLU/astrafloor"),
    commit: "28cf7b24729a",
    demo: "https://astrafloor.berochlu.workers.dev/",
    license: "MIT",
    category: "Games",
    agent: "Antigravity 2.0",
    created: "2026-09-12T16:10:30Z",
    claimRx: "gpt-6 astra",
    claim:
      "Repository description: created with ChatGPT Plus (GPT-6 Astra) and Antigravity 2.0",
    image: R(
      "BEROCHLU/astrafloor",
      "28cf7b24729a09742112bae12c2dcfb787f350b3",
      ".github/image1.png",
    ),
    description:
      "A 3D zombie survival FPS in the browser with wave combat, an upgradeable arsenal and a supply shop.",
  },
  {
    id: "a6stillmoving",
    model: "gpt6",
    title: "Still Moving",
    creator: "ozansozuozgit",
    repo: gh("ozansozuozgit/still-moving"),
    commit: "1f438a338105",
    demo: "https://still-moving.ozansozuoz.chatgpt.site/",
    license: null,
    category: "Simulations",
    created: "2026-09-06T12:14:50Z",
    claimRx: "gpt-6 astra",
    claim:
      "Repository description: a physics playground built with GPT-6 Astra",
    image: R(
      "ozansozuozgit/still-moving",
      "1f438a338105231ad626595ba4aa64c0eb193b4a",
      "docs/media/still-moving-poster.png",
    ),
    description:
      "Build a mechanical creature from seven kinds of hardware, then watch the physics pull it apart.",
  },
  {
    id: "a6openeng",
    model: "gpt6",
    title: "OpenEngineering",
    creator: "gulnoorCheema",
    repo: gh("gulnoorCheema/OpenEngineering"),
    commit: "b92f78dda457",
    demo: "https://gulnoorcheema.github.io/OpenEngineering/",
    license: "MIT",
    category: "Websites",
    created: "2026-09-12T07:18:28Z",
    claimRx: "gpt-6 astra",
    claim:
      "Repository description: interactive 3D engineering stories built with GPT-6 Astra",
    image: "https://gulnoorcheema.github.io/OpenEngineering/social/home.png",
    imageFrom: "site",
    description:
      "Scroll-driven, interactive 3D explanations of how machines work, plus a free lab to take them apart.",
  },
  {
    id: "a6sandline",
    model: "gpt6",
    title: "SANDLINE",
    creator: "xilinnihao-afk",
    repo: gh("xilinnihao-afk/sandline-threejs-fps"),
    commit: "cab1248956b0",
    demo: "https://ihca.cn/sandline/",
    license: "MIT",
    category: "Games",
    created: "2026-09-26T02:00:11Z",
    via: {
      list: ASTRA_LIST,
      post: "https://github.com/MartinDelophy/awesome-gpt-6-astra/issues/109",
    },
    claim:
      "Listed as a GPT-6 Astra work by the awesome-gpt-6-astra list from a submission. The repository does not name the model",
    image: R(
      "xilinnihao-afk/sandline-threejs-fps",
      "cab1248956b0b8557f62b1f770ffffa7b0098e01",
      "docs/screenshots/desert-rifle.webp",
    ),
    description:
      "A tactical three.js FPS with five maps, bot matches, a bounty mode and phone controls.",
  },
  {
    id: "a6within",
    model: "gpt6",
    title: "WITHIN",
    creator: "fatasia",
    repo: gh("fatasia/within"),
    commit: "fd3ebf1b6068",
    demo: "https://fatasia.github.io/within/",
    license: "MIT",
    category: "3D Experiences",
    created: "2026-10-15T15:42:05Z",
    via: {
      list: ASTRA_LIST,
      post: "https://github.com/MartinDelophy/awesome-gpt-6-astra/issues/126",
    },
    claim:
      "Listed as a GPT-6 Astra work by the awesome-gpt-6-astra list from the creator's statement. The repository does not name the model",
    image: R(
      "fatasia/within",
      "fd3ebf1b6068dd8c6954057be54fdfa58e0fda6b",
      "public/showcase/poster.jpg",
    ),
    description:
      "A walkable 3D gallery of Chinese landscape paintings: step inside each scroll and explore it.",
  },
  {
    id: "a6amagiri",
    model: "gpt6",
    title: "AMAGIRI",
    creator: "mafeis",
    repo: gh("mafeis/amagiri"),
    commit: "b50e37f7fe0f",
    demo: "https://mafeis.github.io/amagiri/",
    license: null,
    category: "Games",
    created: "2026-10-28T09:45:12Z",
    via: {
      list: ASTRA_LIST,
      post: "https://github.com/MartinDelophy/awesome-gpt-6-astra/issues/137",
    },
    claim:
      "Listed as a GPT-6 Astra work by the awesome-gpt-6-astra list from the creator's submission. The repository does not name the model",
    image: AL("amagiri/gameplay.jpg"),
    imageFrom: "list",
    description:
      "Single-file 2D sword combat in a rain-soaked shrine: parry, build Focus and choose technique upgrades between acts.",
  },
  {
    id: "a6starrynight",
    model: "gpt6",
    title: "Starry Night Stroll",
    creator: "summerness",
    repo: gh("summerness/explore_painting"),
    commit: "db9aba0eafd0",
    demo: "https://painting.deepmatrix.cn/",
    license: null,
    category: "3D Experiences",
    created: "2026-12-13T02:53:56Z",
    via: {
      list: ASTRA_LIST,
      post: "https://github.com/MartinDelophy/awesome-gpt-6-astra/issues/147",
    },
    claim:
      "Listed as a GPT-6 Astra work by the awesome-gpt-6-astra list from the creator's statement. The repository does not name the model",
    image: AL("starry-night-stroll/gameplay.jpg"),
    imageFrom: "list",
    description:
      "Carry a lantern along the path into a famous painting's village and explore it in 3D.",
  },
  {
    id: "a6fruitdojo",
    model: "gpt6",
    title: "Fruit Ninja Dojo",
    creator: "yongqixue99-hue",
    repo: gh("yongqixue99-hue/fruit-ninja-dojo"),
    commit: "63d0af190618",
    demo: "https://fruit-ninja-dojo-20260905.yongqixue666.chatgpt.site/",
    license: null,
    category: "Games",
    created: "2026-09-05T09:46:31Z",
    via: { list: ASTRA_LIST, post: "https://linux.do/t/topic/2857340" },
    claim:
      "Listed as a GPT-6 Astra work by the awesome-gpt-6-astra list, which links the creator's forum post. The repository does not name the model",
    image: AL("fruit-ninja-dojo/gameplay.jpg"),
    imageFrom: "list",
    description:
      "A canvas fruit-slicing game with classic, arcade and zen modes, smooth gestures, combos and missed-fruit alarms.",
  },
  // ---------------- Several Astra versions + Gemini 4 Neon ----------------
  {
    id: "a6pku3d",
    model: "gpt62",
    featured: true,
    title: "PKU 3D",
    creator: "sldyns",
    repo: gh("sldyns/PKU-3D"),
    commit: "e489e8a68404",
    demo: "https://sldyns.github.io/PKU-3D/",
    license: "MIT",
    category: "3D Experiences",
    created: "2026-09-13T09:02:51Z",
    claimRx: "gpt-6\\.2 astra",
    claim:
      "Repository README: created with GPT-6 Astra, GPT-6.2 Astra, GPT-6.3 Astra and Gemini 4 Neon over several releases",
    image: R(
      "sldyns/PKU-3D",
      "e489e8a6840418bf336d20cc06c047c14196caf4",
      "docs/media/weiming.jpg",
    ),
    description:
      "Peking University in 3D through four seasons, rebuilt from public data and grown across four model releases.",
  },
  // ---------------- Gemini 4 Neon / Argon ----------------
  {
    id: "gmkissa",
    model: "neon",
    title: "Kissa Neon",
    creator: "BigAL1486",
    repo: gh("BigAL1486/kissa-neon"),
    commit: "3e1fbf3a0373",
    demo: "https://bigal1486.github.io/kissa-neon/",
    license: null,
    category: "3D Experiences",
    created: "2026-12-08T23:51:49Z",
    claimRx: "gemini 4 neon",
    claim:
      "Repository description: an interactive 3D diorama made with Gemini 4 Neon and Nano Banana 3",
    image: "https://bigal1486.github.io/kissa-neon/preview.jpg",
    imageFrom: "site",
    description: "An interactive 3D diorama of a small neon-lit café scene.",
  },
  {
    id: "gmtickettear",
    model: "argon",
    featured: true,
    title: "Ticket Tear",
    creator: "Sam1983Aing",
    repo: gh("Sam1983Aing/ticket-tear"),
    commit: "164d070f928b",
    demo: "https://sam1983aing.github.io/ticket-tear/",
    license: null,
    category: "Creative Coding",
    agent: "Google Antigravity",
    created: "2026-10-22T12:43:31Z",
    claimRx: "gemini 4 argon",
    claim:
      "Repository README: built on the first try with Gemini 4 Argon, set to High, in Google Antigravity",
    image: R(
      "Sam1983Aing/ticket-tear",
      "164d070f928b534788521dca9246acaa80e1b5db",
      "media/tear.gif",
    ),
    description:
      "A 3D ticket you can bend, flip and tear off: Verlet paper physics, holographic foil shader and a rip sound made in code.",
  },
  // ---------------- Model not stated ----------------
  {
    id: "xportals",
    model: null,
    title: "Portals: Endless Worlds",
    creator: "emollick",
    repo: gh("emollick/ai-portals"),
    commit: "210133f4e718",
    demo: "https://portals-endless-worlds.netlify.app/",
    license: null,
    category: "3D Experiences",
    agent: "Claude",
    created: "2026-11-09T18:59:43Z",
    claim:
      "Repository README: the build was left to Claude agents; it does not say which Claude version. Some lists attribute it to Fable 5.2",
    image: R(
      "emollick/ai-portals",
      "210133f4e718acb7b461f2a40c90661a40a2397f",
      "readme/portal.jpg",
    ),
    description:
      "Hundreds of code-only 3D worlds inspired by books, art and places, linked by portals you drift through. Built by a swarm of agents.",
  },
  // Claude Opus 5.5: playable games whose own repository names the model.
  {
    id: "oplongwind",
    model: "opus55",
    featured: true,
    title: "Long Wind",
    creator: "jbang2004",
    repo: gh("jbang2004/long-wind"),
    commit: "2f0755c275ec",
    demo: "https://jbang2004.github.io/long-wind/",
    license: null,
    category: "Games",
    created: "2026-09-26T00:41:09Z",
    claimRx: "opus 5\\.5",
    claim:
      "Repository description: every line of code written by Claude Opus 5.5",
    image: R(
      "jbang2004/long-wind",
      "2f0755c275ecfc43472fdcab95c6f30922493926",
      "docs/media/steppe.jpg",
    ),
    description:
      "A three-chapter, third-person wuxia action game in three.js with parries, bosses and synthesized audio. The first playable version took about a day.",
  },
  {
    id: "opturbokart",
    model: "opus55",
    featured: true,
    title: "Turbo Kart Rally",
    creator: "bridge-mind",
    repo: gh("bridge-mind/turbo-kart-rally"),
    commit: "c52aca3f10c7",
    demo: "https://bridge-mind.github.io/turbo-kart-rally/",
    license: "MIT",
    category: "Games",
    created: "2026-09-22T17:36:26Z",
    claimRx: "opus 5\\.5",
    claim:
      "Repository description: built by five Claude Opus 5.5 sub-agents from one prompt",
    image: R(
      "bridge-mind/turbo-kart-rally",
      "c52aca3f10c7995884c316810cac6514daa40e9c",
      "docs/screenshots/race.jpg",
    ),
    description:
      "An arcade kart racer in three.js with items, rivals and fully procedural assets, made from one prompt by a team of sub-agents.",
  },
  {
    id: "opnovalancer",
    model: "opus55",
    title: "Nova Lancer",
    creator: "tanuu5",
    repo: gh("tanuu5/nova-lancer"),
    commit: "63b639532999",
    demo: "https://tanuu5.github.io/nova-lancer/",
    license: "MIT",
    category: "Games",
    created: "2026-09-23T18:07:18Z",
    claimRx: "opus 5\\.5",
    claim: "Repository description: built with Claude Code and Claude Opus 5.5",
    image: R(
      "tanuu5/nova-lancer",
      "63b63953299994baa05ac27c15c6b836fff0179b",
      "docs/screenshots/canyon.jpg",
    ),
    description:
      "A 3D rail shooter through ocean, canyon and fortress stages. Terrain, ships, music and sound effects are all procedural.",
  },
  {
    id: "oplastcourier",
    model: "opus55",
    title: "Last Courier",
    creator: "tanuu5",
    repo: gh("tanuu5/last-courier"),
    commit: "b0fec7887d0b",
    demo: "https://tanuu5.github.io/last-courier/",
    license: "MIT",
    category: "Games",
    created: "2026-09-30T10:16:12Z",
    claimRx: "opus 5\\.5",
    claim: "Repository README: made with Claude Opus 5.5 (extra-high effort)",
    image: R(
      "tanuu5/last-courier",
      "b0fec7887d0b68a3d1f765ee6b251109c25a4910",
      "docs/screenshots/hero.jpg",
    ),
    description:
      "A delivery robot carries cargo across an empty land to reconnect silent outposts. Balance your load and outrun corrosive rain.",
  },
  {
    id: "opneonbay",
    model: "opus55",
    title: "NEON BAY",
    creator: "L1vsun",
    repo: gh("L1vsun/NEONBAY"),
    commit: "baac38fecd16",
    demo: "https://l1vsun.github.io/NEONBAY/",
    license: "MIT",
    category: "Games",
    created: "2026-09-29T12:40:48Z",
    claimRx: "opus 5\\.5",
    claim: "Repository README: Claude Opus 5.5 wrote it in Claude Code",
    image: R(
      "L1vsun/NEONBAY",
      "baac38fecd1698c67dcf75ccffb1a82592798e9c",
      "screenshots/drift.jpg",
    ),
    description:
      "An open-world coastal city in the browser with simulation-grade car physics, traffic and police chases. No build step and no install.",
  },
  {
    id: "optithe",
    model: "opus55",
    title: "The Tithe",
    creator: "miguelsolorio",
    repo: gh("miguelsolorio/the-tithe"),
    commit: "da42501c6188",
    demo: "https://miguelsolorio.github.io/the-tithe/",
    license: null,
    category: "Games",
    created: "2026-09-25T03:12:36Z",
    claimRx: "opus 5\\.5",
    claim:
      "Repository description: a first-person horror game built with Opus 5.5",
    image: R(
      "miguelsolorio/the-tithe",
      "da42501c6188fd897567b82d28695eb8d947c03c",
      "docs/screenshots/chapel.jpg",
    ),
    description:
      "First-person horror in three.js: descend through a flooded cult house. Models and sound are procedural.",
  },
  {
    id: "opfishslop",
    model: "opus55",
    title: "Fishslop",
    creator: "vasu-devs",
    repo: gh("vasu-devs/FishSlop_Opus5.5"),
    commit: "55de15091c78",
    demo: "https://vasu-devs.github.io/FishSlop_Opus5.5/",
    license: null,
    category: "Games",
    created: "2026-09-22T20:06:26Z",
    claimRx: "opus ?5\\.5",
    claim: "Repository README and name: built with Claude Opus 5.5",
    image: R(
      "vasu-devs/FishSlop_Opus5.5",
      "55de15091c789585a5d4ece952f841e6006af138",
      "docs/screens/06-night.png",
    ),
    description:
      "Keep a reef alive from a bathyscaphe: procedural fish, sonar, night dives and an upgrade economy, in three.js.",
  },
  {
    id: "opovernight",
    model: "opus55",
    title: "Four overnight builds",
    creator: "Nipale-ai",
    repo: gh("Nipale-ai/opus-5-5-overnight-builds"),
    commit: "8d35d834bc3d",
    demo: "https://nipale-ai.github.io/opus-5-5-overnight-builds/",
    license: null,
    category: "3D Experiences",
    created: "2026-09-23T19:27:34Z",
    claimRx: "opus 5\\.5",
    claim:
      "Repository description: four overnight builds by Claude Opus 5.5 in Claude Code, with every prompt",
    image: R(
      "Nipale-ai/opus-5-5-overnight-builds",
      "8d35d834bc3d62cb772ae9f75b95b89c9600ab82",
      "vorschau-fall-line.jpg",
    ),
    description:
      "Unattended overnight runs in headless Claude Code: a freeride ski game, a voxel diorama, a city block across five decades and a pirate ship. Every brief is published.",
  },
  // Gemini 4 Argon: Google's own launch demos, linked from the announcement.
  {
    id: "goodeskracer",
    model: "argon",
    featured: true,
    official: true,
    title: "Desk Racer",
    creator: "Google",
    creatorUrl: "https://blog.google/",
    sourcePage: ARGON_POST,
    repo: "",
    commit: null,
    demo: "https://aistudio.google.com/apps/bundled/desk-racer",
    license: null,
    category: "Games",
    created: "2026-09-30T00:00:00Z",
    claim:
      "Google's Gemini 4 Argon announcement shows it as a game the model built from photos of a real desk",
    image: YT("zvoNbz_0q3k"),
    imageFrom: "video",
    playNote: "Opens in Google AI Studio. Google may ask you to sign in.",
    description:
      "Photos of a real desk turned into a playable miniature racing game, with physics, custom shaders and engine audio in three.js.",
  },
  {
    id: "goowizardchess",
    model: "argon",
    featured: true,
    official: true,
    title: "Wizard Chess 3D",
    creator: "Google",
    creatorUrl: "https://blog.google/",
    sourcePage: ARGON_POST,
    repo: "",
    commit: null,
    demo: "https://aistudio.google.com/apps/bundled/wizard-chess-3d",
    license: null,
    category: "Games",
    created: "2026-09-30T00:00:00Z",
    claim:
      "Google's Gemini 4 Argon announcement shows it as a 3D game the model sculpted, rigged and animated",
    image: YT("LJJ3zXx-ptU"),
    imageFrom: "video",
    playNote: "Opens in Google AI Studio. Google may ask you to sign in.",
    description:
      "Chess where the pieces fight and shatter. Procedurally sculpted, rigged and PBR-baked models, GLSL shaders and a single-player AI.",
  },
  {
    id: "goochaco",
    model: "argon",
    official: true,
    title: "Chaco Canyon 3D",
    creator: "Google",
    creatorUrl: "https://blog.google/",
    sourcePage: ARGON_POST,
    repo: "",
    commit: null,
    demo: "https://aistudio.google.com/apps/bundled/chaco-canyon-3d",
    license: null,
    category: "3D Experiences",
    created: "2026-09-30T00:00:00Z",
    claim:
      "Google's Gemini 4 Argon announcement shows it as a reconstruction the model built from LiDAR, GIS and archive data",
    image: YT("q2gcdeZsXpM"),
    imageFrom: "video",
    playNote: "Opens in Google AI Studio. Google may ask you to sign in.",
    description:
      "An explorable reconstruction of the Chaco Canyon heritage sites, synthesized from about 50 GB of airborne LiDAR, GIS vectors and archive drawings.",
  },
  {
    id: "goovanilla3d",
    model: "argon",
    official: true,
    title: "Vanilla 3D ray tracer",
    creator: "google-gemini",
    creatorUrl: "https://github.com/google-gemini",
    sourcePage: ARGON_POST,
    repo: gh("google-gemini/gemini-4-demo-vanilla-3D"),
    commit: "15515edc1f6a",
    demo: "",
    license: "Apache-2.0",
    category: "Creative Coding",
    created: "2026-10-12T13:50:33Z",
    claimRx: "gemini 4 argon",
    claim:
      "Repository README: written by Gemini 4 Argon. Google's announcement links it as the source of its ray-tracing demo",
    image: R(
      "google-gemini/gemini-4-demo-vanilla-3D",
      "15515edc1f6a882a780cf0b44043078658aee9a5",
      "renders/sunlit_library_1600x1200.png",
    ),
    description:
      "A 3D ray-tracing engine in pure Python with zero libraries, written by the model to render and narrate a sunlit library. Source is public.",
  },
  // Found through Dropday (dropday.ai), then checked at the creator's own
  // repository. Dropday's text, images and model tags are not used.
  {
    id: "snbrickworld",
    model: "sonnet55",
    featured: true,
    title: "Brick World",
    creator: "StarKnightt",
    repo: gh("StarKnightt/brick-world"),
    commit: "7606c4f59ff9",
    demo: "https://starknightt.github.io/brick-world/",
    license: "MIT",
    category: "3D Experiences",
    created: "2026-12-07T18:16:20Z",
    claimRx: "sonnet 5\\.5",
    claim:
      "Repository README: Claude Sonnet 5.5 built it in Claude Code from a short written brief",
    image: R(
      "StarKnightt/brick-world",
      "7606c4f59ff92ff171ac850288306b37fcf3976f",
      "media/03-lake-road.webp",
    ),
    description:
      "A toy-brick town by a lake that assembles itself around you, in three.js on WebGPU. Every brick is made in code.",
  },
  {
    id: "optesseract",
    model: "opus55",
    title: "Tesseracting",
    creator: "erenciracioglu-dotcom",
    repo: gh("erenciracioglu-dotcom/Tesseracting"),
    commit: "0de78d5d13e2",
    demo: "https://erenciracioglu-dotcom.github.io/Tesseracting/",
    license: "MIT",
    category: "Simulations",
    created: "2026-09-26T23:44:44Z",
    claimRx: "opus 5\\.5",
    claim: "Repository README: made by the author with Claude Opus 5.5",
    image: R(
      "erenciracioglu-dotcom/Tesseracting",
      "0de78d5d13e2f789e8df6cd68f3db0ca93a508fb",
      "screenshot.png",
    ),
    description:
      "Feel your way around four dimensions: a ball bounces inside a turning tesseract, seen from outside and through its own eyes.",
  },
  {
    id: "opopentowork",
    model: "opus55",
    title: "Open to Work",
    creator: "mattezell",
    repo: gh("mattezell/open-to-work"),
    commit: "c116010dde1c",
    demo: "https://opentowork.immatt.com/",
    license: null,
    category: "Games",
    created: "2026-09-24T20:46:43Z",
    claimRx: "opus 5\\.5",
    claim:
      "Repository description: built by Claude Opus 5.5 in 14 hours, with the author directing and playtesting",
    image: "https://opentowork.immatt.com/og.png",
    imageFrom: "site",
    description:
      "A 16-bit co-op beat 'em up about the job hunt, with three stages playable end to end. The whole build process is in the repo.",
  },
];
