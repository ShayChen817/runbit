// Release briefs: Runbit's own short summaries of each official launch post,
// with links back to the source. Numbers are the provider's own claims, not
// Runbit measurements. Videos are only those the provider published or
// embedded in its launch post. Checked 2026-12-13.
const yt = (id, title, channel) => ({
  title,
  channel,
  url: "https://www.youtube.com/watch?v=" + id,
  thumb: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg",
});
const onPage = (url, title, channel) => ({ title, channel, url, page: true });
const ASTRA63 = "https://openai.com/index/introducing-gpt-6-3-astra/";
const ARGON =
  "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/";
const NEON =
  "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/";
const FABLE52 = "https://www.anthropic.com/claude-fable-and-mythos-5-2";
const FABLE5 = "https://www.anthropic.com/news/claude-fable-5-mythos-5";
const OPUS55 = "https://www.anthropic.com/news/claude-opus-5-5";
const GPT62 = "https://openai.com/index/introducing-gpt-6-2-astra-sol/";
const GPT6 = "https://openai.com/index/gpt-6-astra/";

export const briefs = {
  astra: {
    summary:
      "OpenAI's December flagship. It hears audio and watches video directly instead of going through transcripts and still frames, and it can keep working on one task for up to a day in Persistent mode.",
    highlights: [
      {
        t: "Frontend and games",
        d: "Reviewers preferred its websites over GPT-6.2 Astra's in close to four of five comparisons. Pocket Arcade is the playable example.",
        url: ASTRA63 + "#software-and-hardware-engineering",
      },
      {
        t: "Physical engineering",
        d: "Turns 3D models into 2D technical drawings, places and routes circuit boards, and works through dense assemblies and simulations.",
        url: ASTRA63 + "#physical-engineering",
      },
      {
        t: "Audio and video understanding",
        d: "Rebuilt a tennis rally in 3D from one camera angle by listening for each racket hit and following the ball.",
        url: ASTRA63 + "#visual-and-audio-intelligence",
      },
      {
        t: "Persistent mode",
        d: "Long-running work that continues for many hours on a single goal.",
        url: ASTRA63 + "#persistent-mode",
      },
      {
        t: "Code migration",
        d: "OpenAI reports 89.6% on the Vals AI Code Migration benchmark, which rewrites programs into another language without changing behavior.",
        url: ASTRA63 + "#software-and-hardware-engineering",
      },
    ],
    videos: [
      onPage(
        ASTRA63 + "#physical-engineering",
        "PCB placement and routing, technical drawings, complex parts",
        "OpenAI launch page",
      ),
      onPage(
        ASTRA63 + "#visual-and-audio-intelligence",
        "Reconstructing a tennis rally from audio and video",
        "OpenAI launch page",
      ),
      onPage(
        ASTRA63 + "#creating-and-communicating-with-video",
        "Creating and editing video and animation",
        "OpenAI launch page",
      ),
    ],
  },
  gpt62: {
    summary:
      "A pair: Astra for the hardest projects and Sol for everyday work. OpenAI says both reach better results with fewer output tokens, and that Astra's slides, sheets and documents follow your templates more closely.",
    highlights: [
      {
        t: "Professional deliverables",
        d: "Workbooks, memos and slideshows that read less like AI and follow the conventions of the field.",
        url: GPT62,
      },
      {
        t: "Interactive web and 3D",
        d: "Cleaner code and better frontends, with a driving simulation and a CAD-to-paper-lamp example on the launch page.",
        url: GPT62,
      },
      {
        t: "Science",
        d: "OpenAI reports a new high on Terminal-Bench-Science 0.1, nine points above GPT-6 Astra at under a third of the cost.",
        url: GPT62,
      },
    ],
    videos: [],
  },
  gpt6: {
    summary:
      "The first model of OpenAI's sixth generation. OpenAI presents it as state of the art across computer use, browsing, coding, science and professional work.",
    highlights: [
      {
        t: "Computer use",
        d: "Billed by OpenAI as its best model for operating a computer and a browser end to end.",
        url: GPT6,
      },
      {
        t: "Reasoning",
        d: "OpenAI reports 98% on FrontierMath Tier 4 and 99.9% on ARC-AGI-3.",
        url: GPT6,
      },
      {
        t: "Availability",
        d: "Rolled out to organizations first, then ChatGPT paid plans, the API, Azure and AWS Bedrock.",
        url: GPT6,
      },
    ],
    videos: [],
  },
  opus55: {
    summary:
      "Anthropic's Opus upgrade that it says matches much of Fable 5.1 while costing about 40% less to run than Opus 5. It also writes more plainly and generates output over 30% faster.",
    highlights: [
      {
        t: "Coding at scale",
        d: "An early tester finished a 680,000-line code migration in under a day.",
        url: OPUS55,
      },
      {
        t: "Games from one prompt",
        d: "In one tester's comparison of Claude models building a game from a single prompt, Opus 5.5 scored highest for graphics and polish.",
        url: OPUS55,
      },
      {
        t: "Price",
        d: "$4 input and $20 output per million tokens, with cache reads at $0.20 per million.",
        url: OPUS55,
      },
      {
        t: "Safety",
        d: "Anthropic reports its best result yet on its automated behavioral audit and better resistance to prompt injection.",
        url: OPUS55,
      },
    ],
    videos: [],
  },
  sonnet55: {
    summary:
      "The faster, cheaper member of Anthropic's 5.5 family, aimed at well-scoped everyday work, bug fixes and polished documents, with a sharp eye for design.",
    highlights: [
      {
        t: "Agentic coding",
        d: "Anthropic reports 70.6% on Terminal-Bench 4.0, up from 10.3% for Sonnet 5.",
        url: "https://www.anthropic.com/news/claude-sonnet-5-5",
      },
      {
        t: "Vision and long tasks",
        d: "The first Sonnet model to beat Pokémon Red from screenshots alone, according to Anthropic.",
        url: "https://www.anthropic.com/news/claude-sonnet-5-5",
      },
      {
        t: "Price",
        d: "$2 input and $10 output per million tokens, the same as Sonnet 5.",
        url: "https://www.anthropic.com/news/claude-sonnet-5-5",
      },
    ],
    videos: [],
  },
  fable: {
    summary:
      "Anthropic's top generally available model, released with the restricted Mythos 5.2. Anthropic reports it ahead of Opus 5.5 on almost every benchmark it ran, and more token-efficient than Fable 5.1 at default effort.",
    highlights: [
      {
        t: "Agentic coding",
        d: "Anthropic reports 49.1% on FrontierCode 2.0 at extra-high effort, the highest of the released models it tested.",
        url: FABLE52,
      },
      {
        t: "Efficiency",
        d: "At High effort it scored about level with Opus 5.5 at Max effort, for roughly half the cost per task.",
        url: FABLE52,
      },
      {
        t: "Science and engineering",
        d: "Sections on theoretical physics, protein folding, mathematics, hardware and robotics.",
        url: FABLE52,
      },
    ],
    videos: [],
  },
  fable5: {
    summary:
      "Anthropic's first Mythos-class model made safe for general use. It launched with safeguards that hand some topics to Opus 4.8, and was briefly suspended in June before returning on July 1.",
    highlights: [
      {
        t: "Long tasks",
        d: "Anthropic says the longer and more complex the task, the larger its lead over its other models.",
        url: FABLE5,
      },
      {
        t: "Safeguards",
        d: "Conservative classifiers that Anthropic says trigger in under 5% of sessions.",
        url: FABLE5,
      },
    ],
    videos: [
      yt("6YPqoARpYuQ", "Claude Fable 5 plays Factorio", "Claude"),
      yt(
        "Ty_50J84fMY",
        "Claude Fable 5 beats Pokémon FireRed only using vision",
        "Claude",
      ),
      yt(
        "tpjJeH1pPws",
        "Claude Fable 5 designs a 3D-printable model in a Claude-built CAD editor",
        "Claude",
      ),
      yt(
        "xmP7bhigCWE",
        "Claude Fable 5 sets a fluid simulation to Beethoven",
        "Claude",
      ),
      yt(
        "5f5JYLZHdhw",
        "Claude Fable 5 simulates the solar system and predicts a solar eclipse",
        "Claude",
      ),
    ],
  },
  opus: {
    summary:
      "An Opus upgrade at the same price, launched with effort control in claude.ai, dynamic workflows in Claude Code and a cheaper fast mode.",
    highlights: [
      {
        t: "Judgment",
        d: "Early testers describe it asking better questions and pushing back on weak plans during agentic work.",
        url: "https://www.anthropic.com/news/claude-opus-4-8",
      },
    ],
    videos: [
      yt(
        "5HVPeux24WU",
        "Embrace long-running tasks with Opus 4.8 and Claude Code",
        "Claude",
      ),
    ],
  },
  neon: {
    summary:
      "Google's fast, high-judgment Gemini 4 model for production work. It reads spreadsheets, PDFs, charts, audio and video in a one-million-token context and can orchestrate parallel Hydrogen sub-agents in Antigravity.",
    highlights: [
      {
        t: "Business and analysis",
        d: "Google cites top results on AutomationBench and Vending-Bench 2, a long simulation of running a business.",
        url: NEON,
      },
      {
        t: "Science and math",
        d: "Google reports 70.5% on Terminal-Bench Science and 84.0% on RiemannBench.",
        url: NEON,
      },
      {
        t: "Long-running agents",
        d: "Built to keep its quality through long, tool-heavy workflows.",
        url: NEON,
      },
      {
        t: "Builder showcase",
        d: "Google's follow-up post shows five outside builders' 3D projects, including a pendulum wave and a black-hole shader.",
        url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-neon-builders/",
      },
    ],
    videos: [
      yt("xhG-jNObuz4", "Chamonix Ski Simulator: Gemini 4 Neon", "Google"),
      yt("KgLLa4WhMSo", "Turing Machine 1936: Gemini 4 Neon", "Google"),
      yt("xW3OcKd1G5E", "Gemini Elements 3D: Gemini 4 Neon", "Google"),
      yt("vPsBbuz9IbE", "Sheets CV Lab: Gemini 4 Neon", "Google"),
    ],
  },
  argon: {
    summary:
      "Google's most capable Gemini 4 model for hard engineering and science. The launch post shows games, 3D scenes and heritage reconstructions it built end to end in Antigravity.",
    highlights: [
      {
        t: "Large codebases",
        d: "Helped the Chrome team split a roughly six-million-line feature folder out of Chromium, finishing months of refactoring in weeks.",
        url: ARGON,
      },
      {
        t: "Games and 3D",
        d: "Desk Racer, Wizard Chess 3D and Chaco Canyon 3D are playable in Google AI Studio, and the ray-tracer source is public.",
        url: ARGON,
      },
      {
        t: "Overnight optimization",
        d: "Working alone overnight, it found optimizations now shipped in Google's open-source Agent Development Kit.",
        url: ARGON,
      },
      {
        t: "Robotics and science",
        d: "Sections on teaching a humanoid robot, reading long chemistry patents and cyber defense.",
        url: ARGON,
      },
    ],
    videos: [
      yt("zvoNbz_0q3k", "Race car demo: Gemini 4 Argon", "Google"),
      yt("LJJ3zXx-ptU", "Chess: Gemini 4 Argon", "Google"),
      yt("q2gcdeZsXpM", "Ancient Ruins: Gemini 4 Argon", "Google"),
      yt("WwDApkotwy0", "Pagoda demo: Gemini 4 Argon", "Google"),
      yt("h2Dk1TlEX-U", "3D Room Python demo: Gemini 4 Argon", "Google"),
      yt("uht7LT3LrQk", "Gothic architecture demo: Gemini 4 Argon", "Google"),
      yt(
        "9PICEmtfpWU",
        "Teaching a humanoid robot to play cornhole with Gemini 4 Argon",
        "Google DeepMind",
      ),
      yt(
        "LVEfFyijQ2c",
        "Applying Gemini 4 for large-scale codebase maintenance in Chromium",
        "Google DeepMind",
      ),
    ],
  },
};
