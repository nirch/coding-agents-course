# Run Sheet – Demo Day Agentic SDLC (Session 3)

Instructor script for the 180-minute live demo. Taught in Hebrew, this sheet is in English. Taught from the terminal, in `demo-day-sdlc/`.

> **Status: SKELETON.** Tour stops are drafted from the repo. Feature-cycle prompts and expected output are `TODO(rehearsal)` and are filled step by step from real rehearsal runs. Timings are the brief's defaults.
> Names, tags and paths follow `_course/manifest.md`.

**How to read a step**
- Tour stops (Part 2): description, what to show, what to point out, fallback tag. No prompts.
- Feature steps (Part 4): timing, exact prompt, expected output, `⏩ If slow`, what to point out.
- `Status:` marker on each step: `TODO(rehearsal)` until filled, then `done`.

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
- [ ] Working tree clean; on the `live` branch (see below)

### Set up the live branch

Do this once before class, from `demo-day-sdlc/`:

```bash
git switch -c live 00-baseline
```

Run the whole demo on `live`. Jumping to a tag is then a reset of this branch, not a detached HEAD, and commits made during the demo still trigger the hook.

### Tag map

| Tag | State | Segment |
|---|---|---|
| `00-baseline` | Existing app, untouched | 1. Starting point |
| `01-claude-md` | ESLint + CLAUDE.md | 2.1 |
| `02-docs` | architecture, flows, design brief | 2.2 |
| `03-skills` | `product`, `dev`, `qa` | 2.3 |
| `04-subagents` | `plan-reviewer`, `code-reviewer` | 2.4 |
| `05-hook` | hook + `update-docs.sh` (older script, before the PATH fix) | 2.5 |
| `06-test-baseline` | Jest, Supertest, Playwright, test DB | 2.6, start of Part 4 |
| `07-feature-spec` | spec written | 4.2 |
| `08-feature-e2e-tests` | failing E2E tests | 4.3 |
| `09-feature-plan-reviewed` | plan reviewed and revised (includes the `code-reviewer` rewrite) | 4.5 |
| `10-feature-implemented` | implementation + tests + docs follow-up, before review fixes | 4.7 |
| `11-feature-done` | review fixes, tests pass, test report | 4.10 |

Commit `7c55d17` (review fixes) has no tag. It sits between `10` and `11`.

### Recovery playbook

**Jump to a tag** (discards everything uncommitted on `live`; only ever run this in `demo-day-sdlc/`):

```bash
git reset --hard <tag> && git clean -fd
```

Stop any dev servers first. A jump doesn't clear `.git/update-docs.log`; it is not tracked, so it keeps the rehearsal entries plus anything the class adds.

**Slow or stalled agent.** Give it a short time limit, then switch to the fallback: show the saved prompt and the real report from this sheet, say what the agent would be doing, and jump to the next tag. Each feature step has an `⏩ If slow` line with the exact tag.

**Hook did not run or logged an error.** Check `git config core.hooksPath` and that `claude` is on the PATH (the log's first rehearsal entry shows `claude: command not found`).

**Known noise in the log.** After a docs commit, the log can show `error: unknown option 'detach'` with `git maintenance` usage text. It comes from git, not from the hook; the docs commit still succeeds. Say so if it appears.

---

## 1. The starting point (10 min) — `00-baseline`

Status: TODO(rehearsal)

- **Description:** show Demo Day as it is: a working app, no CLAUDE.md, no docs, no tests. State what we will add and why, in the order of the adoption path.
- **Show:**
  - The running app (admin login, create an event, scoring summary page).
  - `ls` of the repo: no CLAUDE.md, no `docs/`, no tests.
- **Point out:** this is a real, existing project, not a scaffold. Everything we add next is an overlay that students can copy to their own repo.
- **Fallback:** `git reset --hard 00-baseline && git clean -fd`

---

## 2. Infrastructure tour (75 min, prebuilt)

Each stop: check out the tag, open the files, explain why each instruction exists, what it prevents, and what to customize. No prompts in this part.

### 2.1 CLAUDE.md (10 min) — `01-claude-md`

Status: TODO(rehearsal)

- **Check out:** `git reset --hard 01-claude-md`
- **Show:** `CLAUDE.md` (Overview, the marked `## Stack` section, Commands, Conventions, SDLC workflow) and the ESLint addition (`npm run lint` in `server/` and `client/`).
- **Point out:**
  - Lean on purpose: it points to `docs/`, the design brief and the skills instead of copying them. One source per fact.
  - The `<!-- Why: ... -->` comments explain each rule. Claude strips them before loading, so they cost no tokens.
  - Students change the `## Stack` and `## Commands` sections (`CUSTOMIZE` comments).
- **Prevents:** wrong-library suggestions, `import` in a CommonJS server, running commands from the wrong folder.

### 2.2 `/docs` (15 min) — `02-docs`

Status: TODO(rehearsal)

- **Check out:** `git reset --hard 02-docs`
- **Show:** `docs/README.md` (index), `docs/architecture.md`, one file in `docs/flows/`, and `docs/design-brief.md`.
- **Point out:**
  - Bootstrapped once, by an interactive prompt with explore subagents (one per flow), then reviewed by a human before commit.
  - Wrong docs mislead every later agent, so review generated docs.
  - `design-brief.md` is human-owned; the hook never edits it.
  - CLAUDE.md and the `dev` skill reference these docs.
- **Prevents:** agents re-exploring the whole codebase every time, and guessing at flows.

### 2.3 Skills (20 min) — `03-skills`

Status: TODO(rehearsal)

- **Check out:** `git reset --hard 03-skills`
- **Show:** `.claude/skills/product/SKILL.md`, `.claude/skills/dev/SKILL.md`, `.claude/skills/qa/SKILL.md`.
- **Point out (per skill):** responsibility, inputs it reads, output file, what it must not do.
  - `product`: spec with acceptance criteria and a UI contract, written to `specs/features/<timestamp>-<name>.md`.
  - `qa`: Playwright tests written before implementation from the UI contract; after implementation it may fix locators only, never assertions.
  - `dev`: plan file `<timestamp>-<name>.plan.md`, then implementation, unit tests (Jest) and integration tests (Supertest). Ends with "leave changes uncommitted".
- **Customize:** the framework names live in CLAUDE.md, so the skills stay framework-agnostic.

### 2.4 Subagents (10 min) — `04-subagents`

Status: TODO(rehearsal)

- **Check out:** `git reset --hard 04-subagents`
- **Show:** `.claude/agents/plan-reviewer.md`, `.claude/agents/code-reviewer.md` (tools line and output format).
- **Point out:**
  - Both are read-only. A reviewer that edits code hides what it changed.
  - `plan-reviewer` returns `Verdict: approve | revise` plus numbered issues.
  - `code-reviewer` returns Critical / Major / Minor findings, a plan-alignment note and a test-coverage note, and reviews the diff only (no backfill of old untested code).
  - The human invokes them explicitly; the `dev` skill does not call them.
- **Note:** the reviewer text at `09` onward is a later rewrite of the `04` version (usage line, targets). If you want to show the final version, show it in Part 4.

### 2.5 Hook (15 min) — `05-hook`

Status: TODO(rehearsal)

- **Check out:** `git reset --hard 05-hook`
- **Show:**
  - `.githooks/post-commit`, `scripts/update-docs.sh`, `.githooks/README.md`.
  - `git config core.hooksPath .githooks` (git hooks are not versioned, so each clone needs this).
  - **Log:** open `.git/update-docs.log` (or `tail -f` it in the second terminal). It is a real capture from the rehearsal; see the entries listed in section 4 for the decisions the hook made.
- **Point out:**
  - One sentence on why it's a git hook, not a Claude Code hook: it catches every commit, not just Claude's.
  - It maintains docs; it does not create them from nothing (if `docs/` is missing, it logs and skips).
  - Safety layers: headless Claude gets Read, Grep, Glob and Edit/Write under `docs/` only, no Bash. `design-brief.md` is restored after every call. Timeout 300 s (`UPDATE_DOCS_TIMEOUT`). Recursion guard skips `docs:` commits.
  - Output is a separate commit `docs: update for <short-sha>`.
- **Note:** `05` has the script before the PATH fix (`09b2503`). Don't run the hook live at this tag; use the log to show behavior.

### 2.6 Test baseline (5 min) — `06-test-baseline`

Status: TODO(rehearsal)

- **Check out:** `git reset --hard 06-test-baseline`
- **Show:** `server/` Jest config and smoke test, Supertest smoke test, `client/playwright.config.js`, `client/e2e/` smoke test, `npm run test:db:setup`, and the test commands in CLAUDE.md.
- **Point out:**
  - One smoke test per level, nothing more. Existing code is not backfilled with tests; tests start with the new feature.
  - Test DB is separate (`demoday_test`). Rule from CLAUDE.md: if `DATABASE_URL_TEST` is unset, the test config falls back to the dev DB.
  - E2E starts its own servers, so stop dev servers first. Failure screenshots and traces are kept for `/qa` to read.
  - Project-specific: the baseline is not part of the adoption kit.

---

## 3. Break (10 min)

- Stop any running dev servers (ports 3000 and 5173 must be free for E2E).
- Make sure you are on the `live` branch at `06-test-baseline`:

```bash
git reset --hard 06-test-baseline && git clean -fd
```

- Second terminal: `tail -f .git/update-docs.log`.

---

## 4. The feature, full cycle (70 min, live)

**Feature:** winner selection. On the admin scoring summary page the admin selects one team as the event's winner. The event page shows a badge on that team's row. The admin can return to the summary and pick another team. Out of scope: ties, incomplete-scoring warning, podium, reveal step. Stored on its own field; event `status` is unchanged.

**Hook log:** keep `tail -f .git/update-docs.log` open. Commits in this part show two kinds of result: *no doc change* (spec, E2E tests, plan, review fixes, test report) and *docs updated* (the implementation commit).

### 4.1 Explore with `/docs` (5 min) — start: `06-test-baseline`

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)`
- **⏩ If slow:** show the prompt and report above, then stay on `06-test-baseline` (nothing is committed in this step).
- **Point out:** the explore agent reads `/docs` first and goes straight to the relevant code. Optional (cut if short on time): repeat the prompt at `00-baseline` to contrast.

### 4.2 `/product` writes the spec (7 min) — end: `07-feature-spec`

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)` (spec file `specs/features/<timestamp>-winner-selection.md` with user stories, acceptance criteria, UI contract)
- **Commit, then show the hook log:** `no doc changes`. Real rehearsal entry for `83bd416`: the commit only adds a feature spec, no code or behavior, so no docs are affected.
- **⏩ If slow:** show the prompt and report above, then `git reset --hard 07-feature-spec && git clean -fd`
- **Point out:** the UI contract (routes and roles, visible labels, key states, test data) is what lets `/qa` write tests before the pages exist. Read the acceptance criteria out loud.

### 4.3 `/qa` writes the E2E tests (8 min) — end: `08-feature-e2e-tests`

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)` (failing Playwright tests; they are collected and fail for the expected reason)
- **Commit, then show the hook log:** `no doc changes` (real entry for `bb6abb0`: Playwright tests for an unimplemented feature change no documented behavior).
- **⏩ If slow:** show the prompt and report above, then `git reset --hard 08-feature-e2e-tests && git clean -fd`
- **Point out:** shift-left. Tests fail now, and `/qa` checks that they fail for the right reason (missing feature, not a typo). Role/label locators only.

### 4.4 `/dev` writes the plan (8 min) — no tag

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)` (plan file `specs/features/<timestamp>-winner-selection.plan.md`)
- **⏩ If slow:** show the prompt and report above, then continue to 4.5 with the plan from `09-feature-plan-reviewed` (`git reset --hard 09-feature-plan-reviewed && git clean -fd`) and skip the review run.
- **Point out:** the plan is a separate file next to the spec, so the review has something concrete to check.

### 4.5 `plan-reviewer`, then `/dev` revises (7 min) — end: `09-feature-plan-reviewed`

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)` (`Verdict: approve | revise` plus numbered issues: plan section, problem, violated reference)
- **Commit, then show the hook log:** `no doc changes`. Real rehearsal entry for the plan commit `a30506f`: Claude notes the plan adds a column, an endpoint and a badge, and that docs will need updating once the code lands. No edit yet.
- **⏩ If slow:** show the prompt and report above, then `git reset --hard 09-feature-plan-reviewed && git clean -fd`
- **Point out:** a second pair of eyes before any code is written; the verdict is advice, and the human decides.

### 4.6 `/dev` implements and tests (10 min) — before `10-feature-implemented`

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)` (migration, model, service, route, UI badge and selection; Jest and Supertest tests; changes left uncommitted)
- **⏩ If slow:** show the prompt and report above, then `git reset --hard 10-feature-implemented && git clean -fd` and carry on from 4.7 (skip the commit).
- **Point out:** unit tests (Jest) and integration tests (Supertest) cover the new and changed code only. `dev` leaves changes uncommitted on purpose.

### 4.7 Commit, then the hook updates the docs (6 min) — end: `10-feature-implemented`

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)` (the commit request)
- **Expected output:** `TODO(rehearsal)` (implementation commit, then `docs: update for <short-sha>`)
- **Show the hook log. Real rehearsal entries for `59fc870`:**
  - `claude:` lists what changed: `docs/flows/select-winner.md` (new), `docs/README.md`, `docs/architecture.md`, `docs/flows/admin-views-results.md`, `docs/flows/event-list-detail-delete.md`.
  - `committed docs: update for 59fc870 (5 file(s): ...)`
  - Then `3f100f6: docs: commit, skipping`: the recursion guard skips the hook's own commit.
  - Possible `git maintenance ... unknown option 'detach'` noise (see playbook).
- **Show:** `git show --stat HEAD` and the diff of the docs follow-up commit; the new flow doc is added to `docs/README.md`.
- **⏩ If slow (hook takes long):** show the log excerpt above and the docs commit diff, then `git reset --hard 10-feature-implemented && git clean -fd`
- **Point out:** contrast with 4.2, 4.3 and 4.5, where the same hook decided *no change*. The hook prefers updating existing docs to creating new ones, and here it created a new flow doc.

### 4.8 `code-reviewer` (8 min) — no tag

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)` (first line `Reviewed: ...`, findings grouped Critical / Major / Minor, plan-alignment note, test-coverage note)
- **⏩ If slow:** show the prompt and report above, then continue to 4.9 using the fix state.
- **Point out:** the reviewer reads the committed diff, not the working tree. It skips hook commits (`docs: update for ...`) when asked for `last commit`.

### 4.9 `/dev` fixes the findings, separate commit (5 min) — no tag (commit `7c55d17`)

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)`
- **Commit, then show the hook log:** `no doc changes` (real entry for `7c55d17`: only a JSX re-indent and a test fixture UUID changed).
- **⏩ If slow:** show the prompt and report above, then `git reset --hard 7c55d17 && git clean -fd` (no tag exists for this commit).
- **Point out:** fixes in their own commit keep the review visible in history.

### 4.10 `/qa` runs all tests, final commit (6 min) — end: `11-feature-done`

Status: TODO(rehearsal)

- **Prompt:** `TODO(rehearsal)`
- **Expected output:** `TODO(rehearsal)` (Jest, Supertest and Playwright results; test report `specs/features/<timestamp>-winner-selection.test-report.md`; locator-only fixes, each reported)
- **Commit, then show the hook log:** `no doc changes` (real entry for `9c9b350`: the report adds nothing the docs describe).
- **⏩ If slow:** show the prompt and report above, then `git reset --hard 11-feature-done && git clean -fd`
- **Point out:** locators may change, assertions never; an assertion change goes back through the spec.

---

## 5. Recap (15–20 min)

Status: TODO(rehearsal)

- Map each step of the demo back to the session 1–2 topics. Use the slides in `slides/recap.md`.
- Hand out the adoption kit and the student handout (`handout.md`).
- **Fallback:** none needed; no live step.
