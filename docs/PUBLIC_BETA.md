# Runbit public beta

## What's public

GitHub Pages serves the arcade, creator directories, model lab, challenge links, RSS and shareable project pages. GitHub Issues stores public creations awaiting review, corrections, Founding 100 applications and discussions. Writing requires a GitHub account. Browsing does not. Bookmarks stay in the current browser. No private accounts, private media or local passwords are deployed. Do not send sensitive information through a public issue.

The board reads the latest 100 updated open issues. It shows at most 20 matching threads and previews up to five replies on each of the first three threads. Open the thread on GitHub for its full history. On rate limits use the GitHub fallback. Issue headers are plain text. Replies and reactions are moderated in GitHub.

## Publishing and moderation

- Use Submit, review the exact text and finish on GitHub. Alternatively, use the [agent workflow](../skills/runbit-share/SKILL.md) with Node 24 and authenticated GitHub CLI. Only the public submit command creates an issue. The local report workflow is separate. Prepared files under .runbit must stay out of version control.
- Review each [creation](https://github.com/ShayChen817/runbit/issues?q=is%3Aissue+%22%5BCreation%5D%22) from its public source. Check authorship, model evidence, link destination, media rights and duplicate repositories. Add accepted work in a reviewed change to the catalog. For an existing listing update its stable ID in place. Never run submissions. GitHub projects with only agent evidence do not get assigned to a specific model.
- For a Founding 100 request, verify the applicant owns the listed project, then run `node scripts/nominate.mjs HANDLE ISSUE_NUMBER --reviewed`. Review the registry diff and merge. The next Pages build makes the numbered badge and profile available. Numbers are assigned in approval order. For withdrawal set only the handle to null. Never reuse that number. The program opens with zero members. Early access and editorial selections are maintainer responsibilities. Social posts are manual.
- Use `[Discuss]` or `[Discuss PROJECT_ID]` / `[Discuss MODEL_ID]` followed by a space and a subject. Close abusive threads in GitHub. Reports and correction requests are public.

## Source and release checks

The lab combines a creator's distinct HTML projects. The manifest contains the repository name, commit, model attribution, snapshot date and category-prefixed filename stems. Categories are editorial estimates. Previous imports were checked against gallery links and repository trees. Repeated HTML blobs were excluded. Blind pick groups matching subject slugs and makes no claim that prompts or run settings were identical. The daily pick rotates deterministically in UTC. No popularity, membership or voting data is seeded.

Run `npm test`, `npm run qa`, `npm run qa:pages` and `node tests/offline.mjs`. Public tests use fixture network responses and exercise navigation, responsive layouts, bookmarks, public issue review and clipboard links. To check upstream sources use `npm run verify:catalog` with a GitHub token. In the Pages build, the 58 new independent GitHub Pages candidates get direct links only when they return HTML. The lab checks each gallery index once. A missing file link in a reachable index removes the demo. When a gallery is unreachable the pinned records remain. Inspect stats.json for liveGalleryLinks and discoveryChecks. Neither metric measures successful gameplay.

The public site builds from a fresh in-memory database. Only the local app includes password accounts, private drafts, uploads, votes and delegated device grants. The proposed Postgres migrations have no live connection to the public site.
