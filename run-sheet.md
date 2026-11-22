# Run Sheet – Demo Day Agentic SDLC (Session 3)

Instructor script for the 180-minute live-demo session. Taught in Hebrew, this sheet is in English. Taught from the terminal, in `demo-day-sdlc/`.

> **Status: in progress.** Part 4 is filled from real rehearsal runs (prompts, transcripts, hook-log entries). Parts 1–3 and 5–7 are drafted from the repo. Timings are per part only (see the table); the 50-minute feature part is tight for nine steps, so expect to use the `⏩ If slow` fallbacks.
> Names, tags and paths follow `_course/manifest.md`.

**How to read a step**
- Tour stops (Part 2): where it is on `main`, commits that added it (GitHub links), what to show, what to point out, what it prevents. No prompts, no checkouts.
- Feature steps (Part 4): exact prompt, expected output (with a link to the rehearsal transcript), `⏩ If slow`, what to point out.
- `Status:` marker on each step: `TODO(rehearsal)` until filled, then `done`.

**Branches.** Parts 1–3 (start, tour) run on `main`, which holds the whole infrastructure (tags `00`–`06`, the hook PATH fix and the final `code-reviewer` text) and none of the feature. Part 4 runs on a `live` branch created from `main` at the break. Never commit on `main` and never reset it.

---

## Timing

| # | Part | Min |
|---|---|---|
| 1 | The starting point and goal | 20 |
| 2 | Infrastructure tour | 30 |
| 3 | Break (create `live`) | 10 |
| 4 | The feature, full cycle | 50 |
| 5 | Break | 10 |
| 6 | "Now you" practice | 45 |
| 7 | Recap and handout | 15 |
| | **Total** | **180** |

Only the parts are timed, not the steps inside them. Overview of the whole session: [`README.md`](README.md).

---

## 0. Before class

### Pre-flight checklist

- [ ] Node 22.12 or later (`node -v`)
- [ ] PostgreSQL running locally (no Docker); dev DB and `demoday_test` exist
- [ ] Root `.env` has `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET`
- [ ] `npm install` done in `server/` and `client/`; Playwright Chromium installed
- [ ] `claude` is on the PATH and logged in (the hook runs `claude -p`)
- [ ] `git config core.hooksPath .githooks` set in `demo-day-sdlc/`
- [ ] Ports 3000 and 5173 free (E2E starts its own servers and does not reuse running ones)
- [ ] `gh` installed and authenticated (only if you show `code-reviewer` in `pr` mode)
- [ ] A second terminal ready for `tail -f .git/update-docs.log`
- [ ] Working tree clean; on `main`, up to date with `origin/main`
- [ ] Tags are fetched (`git fetch --tags`; `git tag` lists `00`–`11`) and branch `winner-selection-feature-1` is available locally or on `origin`

### Set up the live branch

Do this at the break (section 3), from `demo-day-sdlc/`:

```bash
git switch -C live main
```

`-C` recreates `live` from `main` if it is left over from an earlier run. Run all of Part 4 on `live`. Jumping to a tag is then a reset of this branch, not a detached HEAD, and commits made during Part 4 still trigger the hook.

### Tag map

Tags `00`–`06` are history only: they mark the state after each preparation step and are used here for the commit links in Part 2. Tags `07`–`11` are the fallback targets in Part 4. They are on the `winner-selection-feature-1` branch, not on `main`.

| Tag | State | Used in |
|---|---|---|
| `00-baseline` | Existing app, untouched | 1 (`git ls-tree`) |
| `01-claude-md` | ESLint + CLAUDE.md | 2.1 |
| `02-docs` | architecture, flows, design brief | 2.2 |
| `03-skills` | `product`, `dev`, `qa` | 2.3 |
| `04-subagents` | `plan-reviewer`, `code-reviewer` (first version) | 2.4 |
| `05-hook` | hook + `update-docs.sh` (first version, before the PATH fix) | 2.5 |
| `06-test-baseline` | Jest, Supertest, Playwright, test DB | 2.6 |
| `07-feature-spec` | spec written | 4.1 |
| `08-feature-e2e-tests` | failing E2E tests | 4.2 |
| `09-feature-plan-reviewed` | plan reviewed and revised (includes the `code-reviewer` rewrite) | 4.4 |
| `10-feature-implemented` | implementation + tests + docs follow-up, before review fixes | 4.6 |
| `11-feature-done` | review fixes, tests pass, test report | 4.9 |

Commit `7c55d17` (review fixes) has no tag. It sits between `10` and `11`.

### Recovery playbook

**Jump to a tag** (discards everything uncommitted on `live`; run it only on `live`, in `demo-day-sdlc/`, never on `main`):

```bash
git reset --hard <tag> && git clean -fd
```

**Back to the start of Part 4:** `git reset --hard main && git clean -fd`.

Stop any dev servers first. A jump doesn't clear `.git/update-docs.log`; it is not tracked, so it keeps the rehearsal entries plus anything the class adds.

**Tags `07` and `08` carry the first version of `code-reviewer`.** The final text was committed on `main` and is also in tag `09`. It does not matter for 4.2 and 4.3 (the reviewer is not used there). From `09` on, the final text is there.

**Slow or stalled agent.** Give it a short time limit, then switch to the fallback: show the saved prompt and the real report (linked from the step), say what the agent would be doing, and jump to the next tag. Each feature step has an `⏩ If slow` line with the exact tag.

**Hook did not run or logged an error.** Check `git config core.hooksPath` and that `claude` is on the PATH (the log's first rehearsal entry shows `claude: command not found`).

**Known noise in the log.** After a docs commit, the log can show `error: unknown option 'detach'` with `git maintenance` usage text. It comes from git, not from the hook; the docs commit still succeeds. Say so if it appears.

---

## 1. The starting point and goal (20 min) — on `main`

Status: TODO(rehearsal)

- **Description:** show Demo Day as it is: a working app. State what we will add and why, in the order of the adoption path.
- **Show:**
  - The running app (admin login, create an event, scoring summary page). The additions in this course are an overlay and do not change the application code, so the app on `main` is the original app.
  - The original repo, without checking anything out: `git ls-tree --name-only 00-baseline`. It lists only `client/`, `server/`, `.env.example` and `.gitignore`: no CLAUDE.md, no `docs/`, no skills, no tests.
- **Point out:** this is a real, existing project, not a scaffold. Everything we add next is an overlay that students can copy to their own repo.
- **State the goal:** add an agentic SDLC to an existing project, then run a full feature through it. Say what students do in the practice part and what they leave with (the handout).
- **Fallback:** none needed.

---

## 2. Infrastructure tour (30 min, prebuilt, on `main`)

Stay on `main`. Each stop: open the files as they are on `main`, explain why each instruction exists, what it prevents, and what to customize. No prompts and no checkouts in this part. The **Added in** links go to the commits on GitHub; open one if you want to show the exact diff. Don't commit anything on `main`.

### 2.1 CLAUDE.md

Status: TODO(rehearsal)

- **Where it is:** `CLAUDE.md` at the root; ESLint config in `server/` and `client/`.
- **Added in:**
  - ESLint: [`6e47751`](https://github.com/nirch/demo-day-sdlc/commit/6e47751) Add ESLint to client and server
  - CLAUDE.md: [`0518c4b`](https://github.com/nirch/demo-day-sdlc/commit/0518c4b) first version, [`baf3f14`](https://github.com/nirch/demo-day-sdlc/commit/baf3f14) clearer, more consistent, [`8ad9c52`](https://github.com/nirch/demo-day-sdlc/commit/8ad9c52) detailed conventions (tag `01-claude-md`)
  - Later edits: [`06c3144`](https://github.com/nirch/demo-day-sdlc/commit/06c3144) point to flow docs, [`2c538de`](https://github.com/nirch/demo-day-sdlc/commit/2c538de) contribution guidelines
- **Show:** `CLAUDE.md` (Overview, the marked `## Stack` section, Commands, Conventions, SDLC workflow) and the ESLint addition (`npm run lint` in `server/` and `client/`).
- **Point out:**
  - Lean on purpose: it points to `docs/`, the design brief and the skills instead of copying them. One source per fact.
  - The `<!-- Why: ... -->` comments explain each rule. Claude strips them before loading, so they cost no tokens.
  - Students change the `## Stack` and `## Commands` sections (`CUSTOMIZE` comments).
- **Prevents:** wrong-library suggestions, `import` in a CommonJS server, running commands from the wrong folder.

### 2.2 `/docs`

Status: TODO(rehearsal)

- **Where it is:** `docs/README.md` (index), `docs/architecture.md`, `docs/flows/`, `docs/design-brief.md`.
- **Added in:** [`a07dffd`](https://github.com/nirch/demo-day-sdlc/commit/a07dffd) architecture doc and per-flow docs, [`fcadf81`](https://github.com/nirch/demo-day-sdlc/commit/fcadf81) UI design brief (tag `02-docs`)
- **Show:** `docs/README.md`, `docs/architecture.md`, one file in `docs/flows/`, and `docs/design-brief.md`.
- **Point out:**
  - Bootstrapped once, by an interactive prompt with explore subagents (one per flow), then reviewed by a human before commit.
  - Wrong docs mislead every later agent, so review generated docs.
  - `design-brief.md` is human-owned; the hook never edits it.
  - CLAUDE.md and the `dev` skill reference these docs.
- **Prevents:** agents re-exploring the whole codebase every time, and guessing at flows.

### 2.3 Skills

Status: TODO(rehearsal)

- **Where it is:** `.claude/skills/product/SKILL.md`, `.claude/skills/dev/SKILL.md`, `.claude/skills/qa/SKILL.md`.
- **Added in:** [`5db70a6`](https://github.com/nirch/demo-day-sdlc/commit/5db70a6) the three SKILL.md files (tag `03-skills`)
- **Show:** the three files above.
- **Point out (per skill):** responsibility, inputs it reads, output file, what it must not do.
  - `product`: spec with acceptance criteria and a UI contract, written to `specs/features/<timestamp>-<name>.md`.
  - `qa`: Playwright tests written before implementation from the UI contract; after implementation it may fix locators only, never assertions.
  - `dev`: plan file `<timestamp>-<name>.plan.md`, then implementation, unit tests (Jest) and integration tests (Supertest). Ends with "leave changes uncommitted".
- **Customize:** the framework names live in CLAUDE.md, so the skills stay framework-agnostic.

### 2.4 Subagents

Status: TODO(rehearsal)

- **Where it is:** `.claude/agents/plan-reviewer.md`, `.claude/agents/code-reviewer.md`.
- **Added in:** [`39c3a82`](https://github.com/nirch/demo-day-sdlc/commit/39c3a82) both subagents (tag `04-subagents`). Final `code-reviewer` text and the matching `CLAUDE.md` lines: [`36f793a`](https://github.com/nirch/demo-day-sdlc/commit/36f793a) usage line and targets.
- **Show:** both files (tools line and output format).
- **Point out:**
  - Both are read-only. A reviewer that edits code hides what it changed.
  - `plan-reviewer` returns `Verdict: approve | revise` plus numbered issues.
  - `code-reviewer` returns Critical / Major / Minor findings, a plan-alignment note and a test-coverage note, and reviews the diff only (no backfill of old untested code).
  - `code-reviewer` takes a target: `pr <number>`, `commit <sha>`, `commit <name>` or `last commit` (skips `docs:` commits), and starts its report with what it reviewed. You use it in 4.7.
  - The human invokes them explicitly; the `dev` skill does not call them.

### 2.5 Hook

Status: TODO(rehearsal)

- **Where it is:** `.githooks/post-commit`, `scripts/update-docs.sh`, `.githooks/README.md`.
- **Added in:** [`3da0c0e`](https://github.com/nirch/demo-day-sdlc/commit/3da0c0e) post-commit hook and update-docs.sh, [`a0e1f43`](https://github.com/nirch/demo-day-sdlc/commit/a0e1f43) README for the hook (tag `05-hook`). Later fix: [`09b2503`](https://github.com/nirch/demo-day-sdlc/commit/09b2503) PATH setup, so the hook works from Git GUIs.
- **Show:**
  - The three files above.
  - `git config core.hooksPath .githooks` (git hooks are not versioned, so each clone needs this).
  - **Log:** open `.git/update-docs.log` (or `tail -f` it in the second terminal). It is a real capture from the rehearsal; see the entries listed in section 4 for the decisions the hook made.
- **Point out:**
  - One sentence on why it's a git hook, not a Claude Code hook: it catches every commit, not just Claude's.
  - It maintains docs; it does not create them from nothing (if `docs/` is missing, it logs and skips).
  - Safety layers: headless Claude gets Read, Grep, Glob and Edit/Write under `docs/` only, no Bash. `design-brief.md` is restored after every call. Timeout 300 s (`UPDATE_DOCS_TIMEOUT`). Recursion guard skips `docs:` commits.
  - Output is a separate commit `docs: update for <short-sha>`.
- **Note:** the hook runs for real in 4.1–4.9 on `live`. Don't make a commit on `main` to show it.

### 2.6 Test baseline

Status: TODO(rehearsal)

- **Where it is:** `server/` Jest config and smoke test, Supertest smoke test, `client/playwright.config.js`, `client/e2e/` smoke test, `npm run test:db:setup`, and the test commands in CLAUDE.md.
- **Added in:** [`bd32b68`](https://github.com/nirch/demo-day-sdlc/commit/bd32b68) Jest, Supertest and Playwright smoke tests (tag `06-test-baseline`)
- **Show:** the files above.
- **Point out:**
  - One smoke test per level, nothing more. Existing code is not backfilled with tests; tests start with the new feature.
  - Test DB is separate (`demoday_test`). Rule from CLAUDE.md: if `DATABASE_URL_TEST` is unset, the test config falls back to the dev DB.
  - E2E starts its own servers, so stop dev servers first. Failure screenshots and traces are kept for `/qa` to read.
  - Project-specific: the baseline is not part of the adoption kit.

---

## 3. Break (10 min)

Before the feature.

- Stop any running dev servers (ports 3000 and 5173 must be free for E2E).
- Create the live branch from `main` and stay on it for Part 4:

```bash
git switch -C live main
```

- Second terminal: `tail -f .git/update-docs.log`.

---

## 4. The feature, full cycle (50 min, live)

**Feature:** winner selection. On the admin scoring summary page the admin selects one team as the event's winner. The event page shows a badge on that team's row. The admin can return to the summary and pick another team. Out of scope: ties, incomplete-scoring warning, podium, reveal step. Stored on its own field; event `status` is unchanged.

**Hook log:** keep `tail -f .git/update-docs.log` open. Commits in this part show two kinds of result: *no doc change* (spec, E2E tests, plan, review fixes, test report) and *docs updated* (the implementation commit).

### 4.1 `/product` writes the spec — start: `main` (on `live`), end: `07-feature-spec`

Status: done

- **Prompt:**

```
/product Winner selection. On the admin scoring summary page, the admin can select one team as the event's winner. The event page then shows a "Winner" badge on that team's row. The admin can return to the summary at any time and select a different winner; there is only ever one winner per event. Keep it minimal: no tie handling, no incomplete-scoring warning, no podium, no reveal step, and no change to the event status.
```

- **Expected output:** `/product` first reads `docs/` and the summary page code (no crawl), then writes `specs/features/20261115-1728-winner-selection.md` (summary, user stories, acceptance criteria, UI contract, out of scope, open questions) and does not commit. Full session (prompt, steps, all three turns): [`rehearsal/4.1-product.md`](rehearsal/4.1-product.md). Real report of the first run (about 1 min):

  > The spec is written at `specs/features/20261115-1728-winner-selection.md`. I wrote no code and didn't commit.
  >
  > Nothing blocked the spec, so I didn't stop to ask. The summary page and event page are clear in the code, and your scope cuts settled the rest. The open questions below are all decisions I defaulted.
  >
  > **Open questions (each has a default in the spec):**
  > 1. **Judges and the badge:** Judges see the "Winner" badge on the event page, read-only. Hiding it from judges would be a reveal feature, which you ruled out.
  > 2. **Clearing the winner:** There is no "remove winner" action. You said only "select a different winner".
  > 3. **Teams with no scores:** A team with no scores can be selected, as long as its row is visible. The summary only lists teams once at least one team has scores. In the empty state there is nothing to select, and I recorded that as a consequence of the existing page, not something to fix.
  > 4. **Badge style:** It reuses the accent-subtle pill used for "Scored", and the text is exactly "Winner".
  > 5. **Error copy:** "Couldn't select winner. Try again." I followed the design brief's tone. E2E tests will assert this text, so change it now if you want different wording.
  >
  > **Choices in the UI contract:**
  > - Each non-winner summary row gets a "Select as Winner" control, with the accessible name "Select <team name> as winner". The current winner's row shows the badge instead of the control.
  > - There is no confirmation dialog, since the action is reversible.
  > - If the winning team is removed, the event simply has no winner (AC12). Teams can still be removed because events never leave `draft`.
  > - The API cases (403 for a judge, 401 unauthenticated, 404 for an unknown team or one from another event) are covered by AC8 and AC9.
  >
  > Next step is `/dev` for the plan, or `/qa` for test-first E2E tests.

  **The tagged spec differs from this report.** In rehearsal the instructor then answered the five questions and asked for a confirmation dialog when the picked team is not the top scorer (AC15–AC18, "Select <team name> as winner?"), and approved two more defaults (dialog wording, rounding). The `07-feature-spec` file is the final result of those follow-up turns, so it has 18 acceptance criteria and a dialog. Live: either answer the open questions and add the dialog the same way, or tell students the file at the tag is the reviewed version.
- **Commit, then show the hook log:** `no doc changes`. Real rehearsal entry for `83bd416`: the commit only adds a feature spec, no code or behavior, so no docs are affected.
- **⏩ If slow:** show the prompt and report above, then `git reset --hard 07-feature-spec && git clean -fd`
- **Point out:** the UI contract (routes and roles, visible labels, key states, test data) is what lets `/qa` write tests before the pages exist. Read the acceptance criteria out loud. Also point out what `/product` read first: the docs (`docs/flows/*.md`, `docs/design-brief.md`), not a crawl of the code. This is the payoff of the `02-docs` step.

### 4.2 `/qa` writes the E2E tests — end: `08-feature-e2e-tests`

Status: done

- **Prompt:**

```
/qa phase 1: write e2e test for @../specs/features/20261115-1728-winner-selection.md  spec. Note that this is before implementation so the tests currently should failed. Phase 2 (running the tests, maybe fixing them) will be done after implementation.
```

- **Expected output:** `/qa` writes `client/e2e/winner-selection.spec.js`, runs it, and reports which tests fail and why. It does not commit. Full session and report: [`rehearsal/4.2-qa.md`](rehearsal/4.2-qa.md).
- **Commit, then show the hook log:** `no doc changes` (real entry for `bb6abb0`: Playwright tests for an unimplemented feature change no documented behavior).
- **⏩ If slow:** show the prompt above and the report in the transcript, then `git reset --hard 08-feature-e2e-tests && git clean -fd`
- **Point out:** shift-left. Tests fail now, and `/qa` checks that they fail for the right reason (missing feature, not a typo). Role/label locators only.

### 4.3 `/dev` writes the plan — no tag

Status: done

- **Model and mode (important):** do **not** use plan mode. Stay in regular mode, and switch to Opus manually for the plan (`/model`). After the plan is reviewed and revised (4.4), switch back to Sonnet before the implementation in 4.5. The rehearsal ran the plan on Opus 5.5.
- **Prompt:**

```
/dev plan @../specs/features/20261115-1728-winner-selection.md
```

- **Expected output:** `/dev` reads the spec, `CLAUDE.md`, `docs/` and the code, then writes the plan to `specs/features/20261115-1728-winner-selection.plan.md`. It changes no application code and asks for approval before implementing. Full session and report: [`rehearsal/4.3-dev-plan.md`](rehearsal/4.3-dev-plan.md).
- **⏩ If slow:** show the prompt above and the report in the transcript, then continue to 4.4 with the plan from `09-feature-plan-reviewed` (`git reset --hard 09-feature-plan-reviewed && git clean -fd`) and skip the review run.
- **Point out:** the plan is a separate file next to the spec, so the review has something concrete to check.

### 4.4 `plan-reviewer`, then `/dev` revises — end: `09-feature-plan-reviewed`

Status: done

- **Model:** still on Opus, same session as 4.3. Switch back to Sonnet only after this step, before 4.5.
- **Prompt 1 (review):**

```
run the plan-reviewer on the plan
```

- **Prompt 2 (revise, after reading the verdict):**

```
yes, apply all six do not re-run the reviewer
```

- **Expected output:** the `plan-reviewer` runs as a subagent and returns `Verdict: revise` with numbered issues (plan section, problem, violated reference) and notes. Claude relays them and proposes six revisions. After the second prompt `/dev` edits the plan file only and does not re-run the reviewer. Full session and both reports: [`rehearsal/4.4-plan-review.md`](rehearsal/4.4-plan-review.md).
- **Commit, then show the hook log:** `no doc changes`. Real rehearsal entry for the plan commit `a30506f`: Claude notes the plan adds a column, an endpoint and a badge, and that docs will need updating once the code lands. No edit yet.
- **⏩ If slow:** show the prompts above and the reports in the transcript, then `git reset --hard 09-feature-plan-reviewed && git clean -fd`
- **Point out:** a second pair of eyes before any code is written; the verdict is advice, and the human decides.

### 4.5 `/dev` implements and tests — before `10-feature-implemented`

Status: done

- **Model (reminder):** the plan and its review ran on Opus (4.3, 4.4). **Switch back to Sonnet before this step**, in regular mode, not plan mode. The rehearsal did it with `/model sonnet` in a fresh session.

```
/model sonnet
```

- **Prompt:**

```
/dev implement @specs/features/20261115-1728-winner-selection.plan.md
```

- **Expected output:** `/dev` implements the plan: migration, server route, service and validators, client badge and selection UI, plus Jest and Supertest tests and a lint run. It leaves everything uncommitted and ends with a report of what it built, test and lint results, and deviations from the plan. Full session and report: [`rehearsal/4.5-dev-implement.md`](rehearsal/4.5-dev-implement.md).
- **⏩ If slow:** show the prompt above and the report in the transcript, then `git reset --hard 10-feature-implemented && git clean -fd` and carry on from 4.6 (skip the commit).
- **Point out:** unit tests (Jest) and integration tests (Supertest) cover the new and changed code only. `dev` leaves changes uncommitted on purpose.

### 4.6 Commit, then the hook updates the docs — end: `10-feature-implemented`

Status: done

- **Prompt:** none. This step is not a Claude prompt: the instructor commits the uncommitted changes from step 4.5 by hand (terminal or Git GUI). Rehearsal commit message:

```
winner selection implementation
```

- **Expected output:** the commit returns immediately (18 files). About 30 seconds later the hook adds a second commit, `docs: update for <short-sha>`, with 5 changed doc files. No transcript: there is no Claude session in this step, only the hook log below.
- **Show the hook log. Real rehearsal entries for `59fc870`:**
  - `claude:` lists what changed: `docs/flows/select-winner.md` (new), `docs/README.md`, `docs/architecture.md`, `docs/flows/admin-views-results.md`, `docs/flows/event-list-detail-delete.md`.
  - `committed docs: update for 59fc870 (5 file(s): ...)`
  - Then `3f100f6: docs: commit, skipping`: the recursion guard skips the hook's own commit.
  - Possible `git maintenance ... unknown option 'detach'` noise (see playbook).
- **Show:** `git show --stat HEAD` and the diff of the docs follow-up commit; the new flow doc is added to `docs/README.md`.
- **⏩ If slow (hook takes long):** show the log excerpt above and the docs commit diff, then `git reset --hard 10-feature-implemented && git clean -fd`
- **Point out:** contrast with 4.1, 4.2 and 4.4, where the same hook decided *no change*. The hook prefers updating existing docs to creating new ones, and here it created a new flow doc.

### 4.7 `code-reviewer` — no tag

Status: done

- **Prompt:**

```
@.claude/agents/code-reviewer.md last commit (winner selection)
```

- **Expected output:** the `code-reviewer` subagent runs on the last non-`docs:` commit and returns a report that starts with `Reviewed: ...`, then findings grouped by severity, a plan-alignment note and a test-coverage note. It changes no files. Full session and both reports (the subagent's and Claude's relay): [`rehearsal/4.7-code-review.md`](rehearsal/4.7-code-review.md).
- **⏩ If slow:** show the prompt above and the reports in the transcript, then continue to 4.8 using the fix state.
- **Point out:** the reviewer reads the committed diff, not the working tree. It skips hook commits (`docs: update for ...`) when asked for `last commit`.

### 4.8 `/dev` fixes the findings, separate commit — no tag (commit `7c55d17`)

Status: done

- **Prompt:** same session as 4.7, so Claude already has the review in context. No skill call needed.

```
yes, fix the two Major items
```

- **Expected output:** Claude fixes only the two Major findings (re-indents the JSX block in `TeamSummaryRow.jsx`, replaces the invalid mock UUID in the unit test), runs lint and the affected unit test, and leaves everything uncommitted. It offers to commit; per `CLAUDE.md` the fixes go in their own commit. Then ask for a commit message and commit by hand:

```
give me a short commit message (I will commit)
```

  Rehearsal message: `Fix review findings: indent TeamSummaryRow, use valid UUID in test`. In rehearsal there was also an optional side question (whether the `TeamSummaryRow.jsx` change was whitespace only); it is in the transcript. Full session: [`rehearsal/4.8-dev-fixes.md`](rehearsal/4.8-dev-fixes.md).
- **Commit, then show the hook log:** `no doc changes` (real entry for `7c55d17`: only a JSX re-indent and a test fixture UUID changed).
- **⏩ If slow:** show the prompts above and the report in the transcript, then `git reset --hard 7c55d17 && git clean -fd` (no tag exists for this commit).
- **Point out:** fixes in their own commit keep the review visible in history.

### 4.9 `/qa` runs all tests, final commit — end: `11-feature-done`

Status: done

- **Prompt:**

```
/qa @specs/features/20261115-1728-winner-selection.md feature is fully implemented.
```

- **Expected output:** `/qa` runs the server tests (Jest and Supertest), the Playwright E2E suite and lint, then writes the test report `specs/features/20261115-1728-winner-selection.test-report.md` with an acceptance-criteria-to-test table. It reports any locator fix it had to make; in rehearsal none was needed. It does not commit, so commit the report by hand (rehearsal message: `winner selection test report`). Full session and report: [`rehearsal/4.9-qa-run.md`](rehearsal/4.9-qa-run.md).
- **Commit, then show the hook log:** `no doc changes` (real entry for `9c9b350`: the report adds nothing the docs describe).
- **⏩ If slow:** show the prompt above and the report in the transcript, then `git reset --hard 11-feature-done && git clean -fd`
- **Point out:** locators may change, assertions never; an assertion change goes back through the spec.

---

## 5. Break (10 min)

- Nothing to set up. Tell students to fork the repo and run steps 1–4 of "Before you start" in `PRACTICE.md` (fork, hooks path, run the app, test DB) so practice starts on a working baseline.

---

## 6. "Now you" practice (45 min)

Status: TODO(rehearsal)

- **Material:** [`PRACTICE.md`](demo-day-sdlc/PRACTICE.md) (feature: export an event's scores as CSV). Give students the handout ([`HANDOUT.md`](demo-day-sdlc/HANDOUT.md)) now: it has the per-step prompts that the practice brief leaves out.
- **Format:** individual or pairs, student's choice. Each student runs the nine-step cycle on their own fork, branched from `main`.
- **Instructor role:** circulate; do not drive. Help with setup problems (hooks path, test DB, ports, `claude` on the PATH) first.
- **Check:** do they judge what each step produces and catch what the agents miss (review findings, assertions that change)? The client-side auth catch of downloading a file (JWT in `localStorage`) is deliberate and not in the brief; let them find it.
- **Expectation:** not everyone finishes the nine steps. The goal is running the cycle, not the feature.
- **Fallback:** none needed.

---

## 7. Recap and handout (15 min)

Status: TODO(rehearsal)

- Map each step of the demo back to the session 1–2 topics. Use the slides in `slides/recap.md`.
- Point students to the adoption kit and the handout (`HANDOUT.md`, in the demo repo on `main`, linked from its `README.md`), and to `PRACTICE.md` to finish at home.
- **Fallback:** none needed; no live step.
