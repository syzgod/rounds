# Progress log

Kept short. Read this at the start of a session and update it at the end. Milestone details are in [PLAN.md](PLAN.md).

## Last session (2026-11-29)

- **Netlify move shipped** (#50, #52; releases #51, #53). Details in "Netlify move".
- The deploy preview of the release found a bug: Netlify's function stub loaded as CommonJS (`SyntaxError: Unexpected token 'export'`). Fix: the root `package.json` (`"type": "module"`) is in `included_files` (#52).
- Checked on Netlify: six patients, Amelia's record with High/Low badges, deep link reload, `/graphql` 150–440 ms, no console errors.
- Cleanup: worktrees `rounds-wt-contrast`, `rounds-wt-ranges` and `rounds-wt-netlify` removed; merged local branches deleted.

## Session 2026-11-22

- **Shipped:**
  - M3 timeline and M4 FHIR source viewer
  - English/German UI in clinical wording
  - measurement trends: API plus a compact, collapsible chart strip
  - needs-attention triage: an "abnormal" badge and active diagnoses
- **Quality:**
  - GitHub Actions CI: peers check, typecheck, lint, unit and e2e tests, build, stale-schema check
  - Playwright keyboard-only demo in German, plus axe scans in light and dark mode
  - a WCAG AA contrast fix found by axe
- **Live demo:** https://rounds-demo.netlify.app (Netlify; was on Render, see "Netlify move" below).
- **Docs:** README with a demo script, PRODUCT.md, AI-WORKFLOW.md.

- **Charts revised:** normal ranges, min/max and date labels on the cards, and a "Details" dialog with labelled axes and a value table (#19, #20).

- **Favicon** (#22). #19–#22 are merged into `main`.
- **Branching:** work goes into `develop`. Only `main` deploys to Netlify.
- **Agent setup:** removed unused skills; added `vercel-react-best-practices` and `vercel-composition-patterns`.

## Netlify move

- **Why:** the Render free API slept when idle and the first load took about 30 seconds.
- **How:** `netlify.toml` builds the API, bundles it with esbuild into the function file (`pnpm --filter api run bundle:netlify`), then builds the web app. The API runs as the Netlify Function `graphql` (`apps/api/src/serverless.ts`, wrapped with `serverless-http`). `/graphql` is rewritten to it. The web app uses `/graphql` on the same origin.
- **Serverless settings** (set in the function entry, not in the Netlify UI): in-memory GraphQL schema (read-only disk), `FHIR_TIMEOUT_MS=8000` (limit is 10 s), `FHIR_DATA_DIR` from `data/fhir/**` in `included_files`.
- **Site:** `rounds-demo` on Netlify, production branch `main`.
- `render.yaml` removed. Nothing links the Render services any more (the portfolio and both CVs use the Netlify URL).
- **Deploy previews** build only for PRs into `main`, so the release PR (`develop` → `main`) is the first test on Netlify. Check its preview before you merge it.

## Start here (next session)

1. **MVP list done**, plus the acknowledge feature. Next ideas: real auth for the audit log, persistence.
2. **Delete the Render services** `rounds-api` and `rounds-web` in the Render dashboard (user task).
3. **Local clone** is on `feat/web-tab-style` (merged in #48). Switch to `develop` before new work.

## Next

1. Optional: persist acknowledgements (needs a store; a database is a non-goal) and verify who acknowledged (needs auth).

## Bugs found (open)

- On Windows, stopping a background `pnpm dev` task leaves the API and Vite running on :3000/:5173. A new `pnpm dev` then serves old code (EADDRINUSE). **Workaround:** after stopping, stop the project's processes that still listen on those ports.
- Agent worktree isolation fails on Windows (`d:` vs `D:`). **Workaround:** manual `git worktree add` to `D:/Developer/Projects/rounds-wt-*`.
- On Windows, deleting a folder can follow the junctions that pnpm puts in `node_modules`. **Workaround:** before `git worktree remove`, delete each `node_modules` with `cmd /c rmdir /s /q <path>` (it removes junctions without following them). Never link `node_modules` between folders.

## Fixed

- Record tabs for large records: Übersicht (open results with dates, pinned charts), Verlauf (timeline search over shown and recorded names), Messwerte (all charts, search, pin per LOINC code). The chart show/hide toggle is gone.
- Live FHIR source: switch "Demo-Patienten | Testserver" reads 8 Synthea patients from the SMART sandbox (read-only, 10-min cache, `live-` ids). The sandbox has no flags or normal ranges, so live badges stay empty.
- Acknowledge open results (user-approved write): initials asked once, in-memory store with an append-only audit log (`Patient.auditLog`), badge counts only open results, button only on the latest flagged reading per measurement.
- Agent docs trimmed: CLAUDE.md + rules 2,191 → 1,291 words, one source per rule, ASD-STE100 style.
- GraphQL Code Generator: web operation types come from `schema.gql` (`pnpm --filter web codegen`, `typescript-operations` only, no runtime code). CI fails when they are stale.
- Chart dialog: round y-axis ticks, flag diamonds, hover tooltip, and a hovered table row marks its point on the chart.
- German timeline: measurement names, categories and encounter classes are translated from codes (`code`, `categoryCode` on TimelineEvent). Visit names and SNOMED diagnoses stay as recorded.
- Visual check done (dark mode, chart dialog, source viewer, phone/tablet/desktop). Fixed: alert Retry covered German text; JSON overflowed the dialog at 375 px; timeline filters overflowed; offline header overflowed on phones.
- API coverage pass (M5): 51 → 71 unit tests; 99.6% lines, 94.8% branches. Notes for untested branches in PLAN.md.
- Readability: root text grows with the screen (100/112.5/125%), A/A+/A++ text size control, two columns from 1024 px, patient names wrap instead of truncating.
- Bundle: libraries split into react/apollo/ui chunks; app code is 58 kB. No size warning.
- Polish: "Sep" not "Sept"; theme toggle has a text label; dialog close label is translated; header tagline hidden on phones (it overflowed).
- Error boundaries around the chart strip and the app (#24).
- A stacked PR merged into its base branch, not `main` (#4). Auto-delete of merged branches is now on.
- A release PR was merged before its fix reached `develop` (#51 before #52). A follow-up release (#53) shipped the fix. Merge fixes into `develop` first, then the release.
- The "Visits" wording was replaced by EHR terms after research.
- The Render setup with `yarn` and hard-coded URLs was replaced by the Blueprint, with `sync: false` cross-service URLs.
- The Playwright CI hang: plain `node` servers in CI, plus job and step timeouts.
- Light-mode muted text contrast: 4.34:1 raised to 4.98:1 (#17).

## Suggestions

- A long diagnosis list is untested: the fixtures have at most 2 active diagnoses.
- Have a German clinician sanity-check the terms (Verlauf, Befunde, Erhöht/Erniedrigt, auffällig, Vitalwerte vs. Vitalzeichen, Behandlungsdiagnose).
- Index resources by subject, or add DataLoader, if the data grows.
- For Netlify previews of `develop` before a release, enable branch deploys for `develop` in the Netlify UI (same origin, so no CORS change).
