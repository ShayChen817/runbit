# Runbit vs Dropday: self-check (2026-12-13)

Dropday (dropday.ai) is the closest product: a daily, AI-curated feed of things
people make with AI. This is an honest scorecard, written after reading
Dropday's home page, About page, a creation page and its terms on 2026-12-13.
Runbit should win where it matters for its own goal (playing real work and
discussing what each model can do), and say plainly where it does not.

## Scorecard

| What a visitor wants           | Dropday                                                                                                                           | Runbit                                                                                                                                                      | Who leads                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Lots of things to look at      | 7,042 builds, many sources (X, YouTube, GitHub)                                                                                   | 73 linked creations, GitHub only                                                                                                                            | **Dropday**, by about 100×                   |
| Play it now                    | Most entries are videos or posts; play links when found                                                                           | 68 of 73 open a live demo straight from the card cover                                                                                                      | **Runbit**                                   |
| Trust the model credit         | Tags and credits are AI-generated and "can be incomplete or wrong" (their wording, paraphrased); shows a Strong / Moderate rating | Every entry quotes the creator's own repo text, re-checked by `npm run verify:catalog`; list-only attributions are labeled                                  | **Runbit**                                   |
| See how strong the evidence is | Two words (Build, Models)                                                                                                         | Five-cell Proof meter on every card and a breakdown on the page: creator statement, public source, open license, playable demo, pinned commit; "Proof" sort | **Runbit**                                   |
| Reuse the code                 | Links out; no license check                                                                                                       | License read from GitHub; "No license" shown as not open source                                                                                             | **Runbit**                                   |
| Organized by model release     | "Model drops" category                                                                                                            | One community per release (m/claude-opus-5.5 …) with release notes from the official English announcement, official videos, creations, discussions, prompts | **Runbit**                                   |
| Talk about it                  | None on pages read                                                                                                                | Reddit-style threads, votes, nested replies, reports (needs the hosted backend to accept posts)                                                             | **Runbit** in design; not live until hosting |
| Share your own work            | "Claim this page"                                                                                                                 | One-command skill, GitHub import, private drafts; "Claim or correct it" link on each page                                                                   | **Runbit** in design; not live until hosting |
| Come back daily                | Daily edition with an editorial headline and themes; email digest                                                                 | RSS feed of creations and model drops; no daily edition, no email                                                                                           | **Dropday**                                  |
| Follow people                  | Follow creators and builds, "How it grew" timeline                                                                                | Not yet                                                                                                                                                     | **Dropday**                                  |
| Formats beyond the browser     | Films, music, art, tools                                                                                                          | Browser creations and code; some films made in code                                                                                                         | **Dropday**                                  |
| Open source, self-hostable     | No public source found                                                                                                            | AGPL app, Apache skill, public repo                                                                                                                         | **Runbit**                                   |
| Identity                       | Clean editorial look                                                                                                              | 8-bit arcade: pixel logo, corner tiles, proof meter, cartridge art                                                                                          | Taste; Runbit is more distinctive            |

## Verdict

Runbit leads on the things its brief is about: playing the real thing, trusting
the model credit, checking reuse rights, and a home per model release. Dropday
leads on breadth and habit: two orders of magnitude more entries, a daily
edition, email and follows.

Runbit has not "surpassed Dropday" overall. Closing the breadth gap honestly
means more verified creations, not scraped tags.

## Next steps that would close the gap

1. Grow the catalog with the same rule (creator's own statement plus a working
   demo). The GitHub search used tonight found 828 repositories naming the new
   models; most are lists, tools or have no demo. A weekly re-run will add more.
2. Ship the hosted backend (Supabase + Vercel or Cloudflare) so discussions,
   votes and one-command sharing go live. This is the biggest product gap.
3. A weekly "drop report" per model, written from the creations themselves.
4. Follow a creator or a model community (RSS per community first, accounts later).

## Not copied

Dropday was used only to find leads. None of its text, images, tags or model
credits are in Runbit. Each project was checked at the creator's own repository.
