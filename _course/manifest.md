# Course Manifest v2 (single source of truth for names and decisions)

Update this file in the same change as any rename or decision. All deliverables must match it. Where it differs from `brief.md`, the manifest wins.

## Naming

**Skills** (`.claude/skills/<name>/SKILL.md`): `product`, `dev`, `qa`
**Subagents** (`.claude/agents/<name>.md`): `plan-reviewer`, `code-reviewer`
**Hook:** `.githooks/post-commit` → calls `scripts/update-docs.sh`
**Hook install:** `git config core.hooksPath .githooks`
**Hook log:** `.git/update-docs.log` (never tracked; view live with `tail -f .git/update-docs.log`)
**Docs follow-up commit message:** `docs: update for <short-sha>`
**Working copy repo:** `demo-day-sdlc`

## Adoption kit structure

```
CLAUDE.md
.claude/
  skills/product/SKILL.md
  skills/dev/SKILL.md
  skills/qa/SKILL.md
  agents/plan-reviewer.md
  agents/code-reviewer.md
.githooks/post-commit
scripts/update-docs.sh
docs/
  README.md          hook-maintained
  architecture.md    hook-maintained
  flows/<flow>.md    hook-maintained
  design-brief.md    human-owned
specs/features/      <timestamp>-<name>.md        (spec, written by /product)
                     <timestamp>-<name>.plan.md   (plan, written by /dev)
```

The test baseline (Jest, Supertest, Playwright configs, test DB setup) is project-specific and not part of the kit.

## Checkpoint tags

Tag after the hook's docs follow-up commit lands, so each tag includes updated docs.

| Tag | State |
|---|---|
| `00-baseline` | Existing Demo Day, untouched (no tests, no CLAUDE.md, no docs) |
| `01-claude-md` | ESLint added; CLAUDE.md added (lint command included) |
| `02-docs` | `architecture.md` and `flows/*.md` bootstrapped and reviewed; `design-brief.md` drafted and reviewed |
| `03-skills` | `product`, `dev`, `qa` added |
| `04-subagents` | `plan-reviewer`, `code-reviewer` added |
| `05-hook` | Hook + `update-docs.sh` installed and tested. Infrastructure complete. |
| `06-test-baseline` | Jest (server, already installed), Supertest (already installed), Playwright (added), minimal `demoday_test` DB; one smoke test per level (Jest unit, Supertest, Playwright); commands in CLAUDE.md. No client unit tests. |
| `07-feature-spec` | Feature spec (with acceptance criteria and UI contract) written by `/product` |
| `08-feature-e2e-tests` | E2E tests written by `/qa` (failing, pre-implementation) |
| `09-feature-plan-reviewed` | Plan file written and revised after `plan-reviewer`. Includes the `code-reviewer` / CLAUDE.md description rewrite (`cf25dd8`), so the reviewer matches the rehearsal |
| `10-feature-implemented` | Implementation + unit and integration tests, before `code-reviewer` fixes. Sits on the docs follow-up commit `3f100f6` (retagged from the fix commit `7c55d17`) |
| `11-feature-done` | Review fixes applied, all tests pass, committed, docs follow-up commit present |

Tags `00`–`06` are built in order during preparation. Tags `07`–`11` come from a real rehearsal of the feature. Never create a tag by hand-editing files to fake a stage.

## Placeholders (do not invent; ask)

| Placeholder | Value |
|---|---|
| `[APP_NAME]` | Demo Day |
| `[APP_DESCRIPTION]` | A judging platform for Full-Stack bootcamp demo days, allowing admins to set up events, judges to score team demos on configurable criteria, and viewers to follow results |
| Roles | admin, judge (viewer: not implemented in the app, may come later) |
| Frontend (existing) | React (Vite) |
| Backend (existing) | Node.js, Express |
| Database (existing) | PostgreSQL (local install, no Docker) + Sequelize |
| `[UNIT_TEST_FRAMEWORK]` | Jest (server only, CommonJS). No client unit tests. |
| `[INTEGRATION_TEST_FRAMEWORK]` | Supertest. Owned by `/dev`. |
| `[E2E_FRAMEWORK]` | Playwright |
| `[FEATURE]` | Winner selection (see Decisions made) |

## Decisions made

- **Direction:** retrofit. Take the existing Demo Day project and add the agentic SDLC. No scaffold step, no "later stage", no Feature 2, no extra features.
- **Infrastructure is prebuilt** and reviewed in class (default). The feature cycle is live.
- **Hook maintains, does not bootstrap:** initial docs come from a separate one-time bootstrap. If `docs/` is missing, the hook logs and skips.
- **Hook may create new flow docs:** maintenance includes creating a new `docs/flows/<name>.md` when a commit introduces a flow no existing flow doc covers. Per changed area the headless Claude decides: update an existing doc, create a new flow doc, or no change (refactors, tests, config, styling, small tweaks). It prefers updating over creating, follows the structure and naming of existing flow docs, and must add any new flow doc to the index in `docs/README.md`. It may update `architecture.md` if the overall structure changed. Single `claude -p` call, no separate classification step.
- **Hook model and timeout:** `claude -p` runs with the model unset (inherits the default). The call is wrapped in a timeout (default 300 seconds, overridable through an environment variable); on timeout the script logs it and exits without committing. Portable implementation: `timeout`/`gtimeout` if present, otherwise a shell watchdog (macOS has no `timeout` by default).
- **Hook safety layers:** headless Claude gets Read, Grep, Glob, and Edit/Write under `docs/` only, no Bash. The prompt forbids touching `docs/design-brief.md`, and the script also restores it after the call and stages `docs/` without it.
- **Tests start with the new feature:** existing code is not backfilled. `code-reviewer` checks test coverage of the diff only.
- **Unit frameworks (revised at step 8):** one unit runner, server only: Jest (the server is CommonJS, and Vitest's `vi.mock` does not intercept `require()`; Jest 30 is already in `server/package.json`). No client unit tests and no Vitest: UI behavior is covered by Playwright. This supersedes the earlier two-runner decision and the discovery report's "Vitest replaces Jest". `dev` and `qa` skills stay framework-agnostic: they use the frameworks and commands listed in CLAUDE.md. Integration: Supertest, owned by `/dev` and written with the unit tests. `/qa` runs all three levels (Jest, Supertest, Playwright).
- **Test baseline scope (step 8):** minimal setup, no app-code changes, no refactors. Showcase = dev tests (Jest + Supertest) and QA tests (Playwright E2E).
- **Playwright location (step 8):** inside `client/`: `@playwright/test` as a client devDependency, `client/playwright.config.js`, specs in `client/e2e/`, command `npm run test:e2e` run from `client/`. No new package, no root `package.json`. Chromium only, one worker, `reuseExistingServer: false` on ports 3000 and 5173 (a running dev server must be stopped first). Config sets `screenshot: 'only-on-failure'` and `trace: 'retain-on-failure'` so `/qa` has failure artifacts to read. `playwright-report/`, `test-results/`, `blob-report/` added to `.gitignore`.
- **No Playwright MCP server (step 8):** E2E runs through the Playwright CLI (`npm run test:e2e`), which is the deterministic gate. The MCP server is not in the baseline or the kit; it may appear in the handout as an optional "going further" note. Playwright's own agent definitions (planner, generator, healer) are not used, so they do not compete with `/qa`.
- **Test database (step 8):** minimal separate `demoday_test` DB. One-time setup uses the existing scripts (`createdb`, then `db:migrate` and `db:seed` with `NODE_ENV=test` and `DATABASE_URL_TEST`), wrapped in one npm script. `DATABASE_URL_TEST` added to `.env.example`. No reset/truncate script, no `_test` name guard, no change to `server/src/config/database.js`. Tests create their own uniquely named data (e.g. timestamp suffix) and never assume an empty DB. Playwright starts the API with `NODE_ENV=test` plus Vite through its `webServer` config. Known risk, documented in CLAUDE.md as a rule: if `DATABASE_URL_TEST` is unset, the `test` config falls back to the dev DB.
- **Plan storage:** `/dev` saves the plan as a separate file next to its spec: `specs/features/<timestamp>-<name>.plan.md`.
- **E2E before implementation:** `/product` adds a UI contract (routes and role access, visible labels/messages, key states, assumed test data) to every spec. `/qa` writes Playwright tests against it using role/label locators (`data-testid` only where the contract names it), checks that tests are collected and fail for the expected reason, and after implementation may fix locators only, never assertions (reporting each change). `plan-reviewer` checks the plan against the contract.
- **Hook log:** `.git/update-docs.log`.
- **Teaching surface:** terminal.
- **PostgreSQL:** local install, not Docker. The handout does not list it (it is the demo app's requirement, not the kit's); it is in the demo `CLAUDE.md`.
- **Working copy name:** `demo-day-sdlc` (confirmed).
- **Lint:** ESLint will be added to the working copy (the existing app has no linter). The lint command goes into CLAUDE.md. ESLint is added inside `01-claude-md`, in the same step as CLAUDE.md (no separate tag).
- **Deployment:** not mentioned anywhere (CLAUDE.md, docs, materials). The old Render reference in the deleted CLAUDE.md is ignored.
- **Node version:** Node 22 (22.12 or later) for the working copy. Vite 8 and the seeder's `require` of uuid 13 need it.
- **Docs bootstrap mechanism:** an interactive prompt in Claude Code with explore subagents (one per flow), reviewed by the instructor before commit. Not a headless `update-docs.sh --bootstrap` mode, so the hook stays maintain-only. `docs/design-brief.md` was drafted by a second prompt. The old reference material used for it is kept outside the repo and is not committed.
- **No `docs/use-cases.md`.** It would only restate the flow docs (drafted from the same code, never updated by the hook, so it would drift). `product` reads `docs/flows/*.md` and `docs/design-brief.md` instead. `docs/design-brief.md` stays: human-owned, drafted from the existing UI and reviewed by the instructor.
- **Subagent invocation:** the human or main session invokes `plan-reviewer` and `code-reviewer` explicitly. The `dev` skill does not call them (the `03-skills` files stay unchanged). `CLAUDE.md`'s SDLC workflow section gets one line per reviewer, added in `04-subagents`.
- **Subagent tools and model:** both are read-only. `plan-reviewer`: `Read, Grep, Glob`. `code-reviewer`: `Read, Grep, Glob, Bash` (Bash limited by its prompt to read-only commands: `git status`, `git diff`, `git log`, `git show`, `git rev-parse`, `gh pr view`, `gh pr diff`). `model` unset (inherits).
- **Subagent output formats:** `plan-reviewer` returns `Verdict: approve | revise` plus numbered issues (plan section, problem, violated reference). `code-reviewer` returns findings grouped Critical / Major / Minor (`file:line`, problem, suggested fix), then a plan-alignment note and a test-coverage note. The first line of every `code-reviewer` report is a `Reviewed: ...` header stating what was reviewed (see "Review after commit").
- **Review after commit (supersedes the "before commit" wording in `brief.md`):** the flow is `/dev` implements and tests, the human commits (explicit ask), `code-reviewer` reviews that commit, `/dev` fixes the findings, the human commits again (separate fix commit), then final `/qa`. This keeps the review fixes visible in history. Tags stay as planned: `10-feature-implemented` is the implementation before the review fixes, `11-feature-done` is after the fix commit and the docs follow-up commit.
  - **`code-reviewer` targets** (free text after `@code-reviewer`): `pr <number>`, `commit <sha>`, `commit <name>`, `last commit`. No argument: uncommitted changes if there are any, otherwise `last commit`. There is no explicit `uncommitted` keyword.
  - **`last commit`** skips hook commits whose subject starts with `docs: update for `.
  - **`commit <name>`** matches the commit subject (`git log --grep`, fixed string). With several matches it reviews the newest and says so in the header.
  - **No stop-and-ask:** a subagent cannot ask the user questions mid-run (`AskUserQuestion` is removed from subagents). Instead the report's first line states what was reviewed, for example `Reviewed: commit a1b2c3d "Add winner selection" (3 files)` or `Reviewed: uncommitted changes (14 files)`. If there is nothing to review, the header says why (`nothing in scope`, no matching commit, or `gh` failure) and the agent stops.
  - **PR mode** uses `gh pr view` and `gh pr diff` (read-only; needs `gh` installed and authenticated; the demo repo has a remote). If `gh` fails, the header says so and nothing is reviewed.
  - **Surrounding code** is read from the reviewed commit (`git show <sha>:<path>`), not the working tree, so already-fixed code is not flagged. For uncommitted changes it reads the working tree.
  - **Plan and spec:** the newest `*.plan.md` in `specs/features/` and its sibling spec, unless the user names one, for every target.
  - **Usage hint:** subagents have no `argument-hint` frontmatter field (unknown fields are ignored), so the usage line is the start of the agent's `description` and is repeated in the SDLC workflow section of the demo `CLAUDE.md`. Whether the `@` picker shows the description is unverified.
  - **`dev` and `qa` skills are unchanged** (`dev` still ends with "Leave changes uncommitted"; the human does the committing).
- **The feature: winner selection.** On the admin scoring summary page, the admin selects one team as the event's winner. The event page then shows a badge on that team's row. The admin can return to the summary at any time and select a different winner. Scope limits: no tie handling, no incomplete-scoring warning, no podium, no reveal step. Stored on its own field; it does not change the event `status` (the missing status transition stays a documented limitation).

- **Run sheet structure:** tour segments (tags `00`–`06`) have no prompt/response cycle: each stop has only a description, what to show, what to point out, why/what it prevents/what to customize, and the fallback tag. The prompt, expected-output report, timing and `⏩ If slow` cycle appears only in the feature cycle (from `07`). Every live feature step has a fallback line: show the saved prompt and the real report from the run sheet, then `git checkout` the next tag. Hook stops open `.git/update-docs.log` (real entries: skipped docs for spec/E2E/plan commits, `3f100f6` recursion-guard skip, `59fc870` docs update). Timings are set per part only, not per step (see next entry). Run sheet is filled step by step from the instructor's rehearsal prompts and reports; progress is tracked in the sheet itself (status marker per step).
- **Run sheet: no explore step (dropped):** the brief's "Explore with `/docs`" step was removed from the feature cycle. It had no commit, tag or output feeding the next step, and `/product` already reads `docs/` first, which is pointed out in 4.1. Feature steps are 4.1 `/product` through 4.9 `/qa` final run.
- **Run sheet: tour on `main`, feature on `live` (supersedes the tour-segment and fallback-tag wording above):** the infrastructure tour (2.1–2.6) is shown on `main`, which holds tags `00`–`06` plus the hook PATH fix (`09b2503`) and the final `code-reviewer` / CLAUDE.md text (`36f793a`), and none of the feature. No checkouts in the tour; each stop lists the GitHub commit links that added its files. The starting point (section 1) runs the app on `main` and shows the original repo with `git ls-tree --name-only 00-baseline`. At the break the instructor creates `live` with `git switch -C live main` and runs Part 4 on it; tags `07`–`11` (on `winner-selection-feature-1`) are the fallback targets. Tags `07` and `08` carry the first `code-reviewer` text; it is final from `09` on. Never commit on or reset `main`.
- **Tag moves (step 10 prep):** `10-feature-implemented` moved from `7c55d17` to `3f100f6`; `09-feature-plan-reviewed` moved from `a30506f` to `cf25dd8`.

- **Known limitations of the existing app are documented, not fixed:** the missing event-status transition (nothing moves an event out of `draft`) and the missing role check on the criteria write routes.

- **Practice exercise (post-handout):** `PRACTICE.md` in the demo repo root, committed on `main` as `docs: add practice exercise` (the `docs:` prefix makes the hook skip it), with one line added to `README.md`. Students fork `github.com/nirch/demo-day-sdlc`, branch from `main`, and run the nine-step cycle on a new feature: **CSV export of an event's scores**. It is a brief, not a walkthrough: acceptance-level content, a checklist mapped to the nine steps, no per-step prompts (the handout has them) and no solution. Agreed CSV scope: one row per team; columns are team name, one column per criterion (average across judges), total, judge count. Includes a "Before you start" section (fork, hooks path, `gh` against the fork, test DB) and a short "set up some data" note (manual setup through the UI; no seed script is added to the kit). The client-side auth catch of downloading a file (JWT in `localStorage`) is deliberately **not** mentioned: students discover it. Like the handout, it is not on tags `07`–`11` or on `winner-selection-feature-1`.

- **Session structure and timing (180 min):** 1 Starting point and goal 20; 2 Infrastructure tour 30; 3 Break 10 (create `live`); 4 Feature full cycle 50; 5 Break 10 (students fork and set up); 6 "Now you" practice 45 (`PRACTICE.md`, individual or pairs, handout given at its start); 7 Recap and handout 15. Only parts are timed, no per-step minutes in the run sheet. The 50-minute feature part is tight, so `⏩ If slow` fallbacks are expected. Instructor overview: root `README.md`. Slides (`intro`, `transitions`, `recap`) follow this flow; each has a PDF exported from the Marp markdown. Speaker notes are `<!-- -->` comments in the markdown (run-sheet links, Show / Point out / Prevents, If slow); `transitions.md` has one slide per cycle step. A combined editable deck, `slides/session-3.pptx`, is built from the three files with `cd slides && npm install && node build-pptx.mjs` (notes included; for upload to Google Slides).

## Open decisions

- **CLAUDE.md update at `06-test-baseline`** (`demo-day-sdlc/CLAUDE.md`, same commit as the Playwright setup; do not edit earlier): (1) tech stack Testing row adds Playwright (already names Jest and supertest); (2) commands section lists the server test command, the E2E command, and the one-time test DB setup command, and drops the "No tests found" note once smoke tests exist; (3) testing policy covers server tests (Jest + Supertest in `server/src/__tests__/`), E2E, and the `DATABASE_URL_TEST` rule.
- **What is shown live** in the infrastructure tour, if anything (e.g. generating one flow doc).
- **How students get the kit:** the handout lists the files to copy, with links to the worked example on `main` of `github.com/nirch/demo-day-sdlc` (not tag `05-hook`, which lacks the hook PATH fix and the final `code-reviewer` text).
- **Handout (step 11):** `HANDOUT.md` and a thin `README.md` live in the demo repo (`demo-day-sdlc`) root on `main`, committed once as `docs: add README and handout` (`00588e2`; the `docs:` prefix makes the hook skip it). There is no copy in the authoring workspace: edit it in the demo repo, on `main`, before class and before `git switch -C live main`. `main` therefore holds tags `00`–`06`, the two fixes and this commit. The branch `winner-selection-feature-1` and tags `07`–`11` do not contain it. The README only points to the handout, `CLAUDE.md`, the hook README and `docs/`. Section 1 is the infrastructure adoption path (one block per component, in adoption order, with example links and what to customize); section 2 is the nine-step feature cycle with generic prompts and the Opus/Sonnet switch points. Prerequisites list only what the kit itself needs (`claude` on the PATH, a POSIX shell, `gh` for PR review), not the demo app's Node or PostgreSQL. The docs bootstrap appears as a generic starter prompt derived from the two rehearsal prompts (docs + architecture + flows; separate `design-brief` prompt), not the Demo Day originals.

## Discovery questions (answered by the read-only discovery step)

Repo layout (monorepo or separate folders), versions, module system (ESM/CJS, which affects Vitest on the backend), how roles and auth work, Sequelize setup (migrations, seeds), how to run locally, lint setup, existing README or docs, git history state, major flows worth documenting.

## Deliverable status

Order of work. One at a time.

1. [x] Discovery report (Claude Code, read-only): `_course/discovery-report.md`
2. [x] Working copy set up, `00-baseline`
3. [x] ESLint + CLAUDE.md (`01-claude-md`)
4. [x] Docs: bootstrap + design-brief (`02-docs`)
5. [x] Skills (`03-skills`)
6. [x] Subagents (`04-subagents`)
7. [x] Hook + `update-docs.sh` (`05-hook`)
8. [x] Test baseline (`06-test-baseline`)
9. [x] Rehearsal of the feature + tags `07`–`11`
10. [x] Run sheet — in progress: skeleton written (`run-sheet.md`). Feature steps 4.1–4.9 await prompt + report from rehearsal (each step has a `Status:` marker; `TODO(rehearsal)` = not yet filled)
11. [x] Student handout (`HANDOUT.md` in the demo repo)
12. [x] Slides (intro, transitions, recap): Marp markdown in `slides/`, with PDFs; updated for the 7-part flow; speaker notes, per-step cycle slides and the combined `session-3.pptx`
    - Instructor `README.md` at the repo root: session overview and links
13. [x] Practice exercise (`PRACTICE.md` in the demo repo, CSV export of event scores). Added after the original order; not part of the rehearsal.
