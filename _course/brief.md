# Coding Agents – Project Demo (Session 3) – Project Instructions (v2: retrofit direction)

> v2. Replaces the greenfield version. For canonical names, tags, and the latest decisions, see `_course/manifest.md`. Where they differ, the manifest wins.

## Context

- **Course:** AI for Developers – Coding Agents (Claude Code). 3 sessions, 3 hours each.
- **Audience:** mid-level working developers.
- **Delivery:** sessions are taught in Hebrew; all materials are written in English. The demo is taught from the **terminal**.
- **Previous sessions:**
  - Session 1: AI for Developers Fundamentals, Agentic SDLC
  - Session 2: Coding Agent Skills, Subagents, Hooks
- **This session:** a live demo of taking an **existing project** and adding an agentic SDLC to it, then shipping a feature with the full cycle.

## Session Goal

Students leave having seen how to retrofit an agentic SDLC onto an existing codebase, having seen a complete cycle on a real feature, and with an adoption kit they can copy into their own repo and adapt to their stack.

## The Demo App (an existing project)

- **App name:** Demo Day. An existing project, built earlier, with **no tests, no CLAUDE.md, and no docs** today.
- **Working copy:** `demo-day-sdlc` (a copy of the existing project with its own git history). The name is to be confirmed.
- **One-line description:** A judging platform for Full-Stack bootcamp demo days, allowing admins to set up events, judges to score team demos on configurable criteria, and viewers to follow results
- **User roles:** admin, judge, viewer
- **Existing stack:** React (Vite) / Node.js + Express / PostgreSQL (local install, no Docker) + Sequelize
- **Testing stack to add:** Vitest (unit) / Supertest (backend integration) / Playwright (E2E)
- **Details about the codebase** (layout, versions, module system, how roles and auth work, how to run it) come from the discovery step. Do not guess them.
- **The feature:** `[FEATURE]`. Not yet chosen; do not invent, ask. Selection criteria are in the manifest.

## Requirements

The demo must include all of the following:

1. **SDLC skills:** `product`, `dev`, `qa`. Prebuilt and reviewed live, not created in class.
2. **CLAUDE.md:** a full default, lean version for the existing project. Stack-specific parts are clearly marked so students know what to change.
3. **`/docs` folder:** documents the architecture and all major flows of the existing project, so explore agents have a reference and navigate the code efficiently.
4. **Plan-reviewer subagent:** reviews dev plans before implementation.
5. **Code-reviewer subagent:** reviews implementation before commit.
6. **Git post-commit hook:** automatically updates `/docs` on every commit, human or Claude.
7. **Test baseline:** minimal Vitest, Supertest, and Playwright setup (including the test database), so the feature cycle can run. Existing code is **not** backfilled with tests; tests start with the new feature.

## Lesson Flow (180 min, draft timings)

The infrastructure is **prebuilt**. In class it is reviewed, not built. Optionally, one short live run (for example generating a single flow doc) can be shown. The feature cycle is live.

### 1. The starting point (10 min)

Show Demo Day as it is: working app, no CLAUDE.md, no docs, no tests. State what we will add and why, in the order of the adoption path.

### 2. Infrastructure tour (75 min, prebuilt)

For each file, explain why each instruction is there, what it prevents, and what students would customize for their team.

1. **CLAUDE.md** (~10): lean, points to `/docs`, the design brief, the use cases, and the skills. The marked `## Stack` section is what students change.
2. **`/docs`** (~15): `architecture.md` and `flows/*.md` bootstrapped by a one-time pass over the existing codebase, plus the human-owned `use-cases.md` and `design-brief.md`. Show that CLAUDE.md and the `/dev` skill reference them. Stress reviewing generated docs, because wrong docs mislead every later agent.
3. **Skills** (~20): `product`, `dev`, `qa`.
4. **Subagents** (~10): `plan-reviewer`, `code-reviewer`.
5. **Hook** (~15): the post-commit hook and `scripts/update-docs.sh`. State in one sentence why it's a git hook rather than a Claude Code hook: it catches every commit, not just Claude's. It maintains docs; it does not create them from nothing.
6. **Test baseline** (~5): configs, test database scripts, one smoke test per level.

### 3. Break (10 min)

### 4. The feature, full cycle (70 min, live)

1. **Explore with `/docs`:** an explore agent reads `/docs` first and finds the relevant code quickly. If time allows, contrast with exploring without docs.
2. **`/product`:** writes the spec to `specs/features/<timestamp>-<name>.md`, including acceptance criteria and a **UI contract** (see below).
3. **`/qa` builds tests:** writes Playwright E2E tests from the acceptance criteria and the UI contract before implementation (shift-left). They are expected to fail now; `/qa` confirms they are collected and fail for the expected reason.
4. **`/dev` plans:** writes the plan to a separate file next to the spec: `specs/features/<timestamp>-<name>.plan.md`.
5. **`plan-reviewer`:** reviews the plan against the spec, UI contract, `/docs`, CLAUDE.md conventions, and the design brief. Dev revises the plan.
6. **`/dev` implements.**
7. **`/dev` tests:** unit tests (Vitest) and backend integration tests (Supertest), for the new and changed code only.
8. **`code-reviewer`:** reviews the diff. Dev fixes the findings.
9. **`/qa` runs tests:** E2E, unit, and integration. If E2E tests fail on locators, `/qa` may fix locators only, never assertions, and reports each change. Assertion changes go back through the spec.
10. **Commit:** only after the tests pass. The hook then updates `/docs`; show the follow-up docs commit and its diff, which should reflect a change to an existing flow.

### 5. Recap (15–20 min)

- Map each step of the demo back to the session 1–2 topics.
- Hand out the adoption kit and the student handout.

## Component Specifications

### Adoption kit (what students copy into their own repo)

```
CLAUDE.md
.claude/
  skills/product/SKILL.md
  skills/dev/SKILL.md
  skills/qa/SKILL.md
  agents/plan-reviewer.md
  agents/code-reviewer.md
.githooks/
  post-commit
scripts/
  update-docs.sh
docs/
  README.md          # index of docs; maintained by hook
  architecture.md    # maintained by hook
  flows/<flow>.md    # one file per major flow; maintained by hook
  use-cases.md       # human-owned; hook never edits
  design-brief.md    # human-owned; hook never edits
specs/
  features/
    <timestamp>-<name>.md        # spec, written by /product
    <timestamp>-<name>.plan.md   # plan, written by /dev
```

The test baseline (configs, scripts) is project-specific and not part of the kit.

### Skills

| Skill | Responsibility | Output |
|---|---|---|
| `product` | Turns a feature request into a spec with user stories, acceptance criteria, and a UI contract, based on `docs/use-cases.md` and `docs/design-brief.md`. | `specs/features/<timestamp>-<name>.md` |
| `dev` | Reads the spec, `/docs`, and the design brief. Plans the feature, then implements it and writes unit tests (Vitest) and integration tests (Supertest). | A plan file `specs/features/<timestamp>-<name>.plan.md`, plus code, unit tests, and integration tests |
| `qa` | Builds Playwright E2E tests from the acceptance criteria and UI contract before implementation (role/label locators; `data-testid` only where the contract names it), then runs all tests and reports results. After implementation it may fix locators only, never assertions. | E2E tests and a test report |

### UI contract (section of every spec)

Written by `/product` so that `/qa` can write E2E tests before the pages exist. It covers only what tests need:

- routes and which role can access each
- visible labels, headings, and messages
- key states (empty, error, success)
- test data the scenario assumes

`/qa` writes tests against the contract using Playwright role and label locators (`getByRole`, `getByLabel`). `plan-reviewer` checks that the plan satisfies the contract. In the existing app, `/product` and `/qa` also read `/docs` and the existing code to match real routes and labels.

### Subagents

- **`plan-reviewer`:**
  - Read-only.
  - Checks the plan against the spec's acceptance criteria and UI contract, the existing flows in `/docs`, CLAUDE.md conventions, and the design brief.
  - Returns a verdict (approve / revise) with a list of specific issues.
- **`code-reviewer`:**
  - Read-only.
  - Reviews the current diff for correctness, conventions, security, test coverage of the changed code, and alignment with the plan.
  - Returns findings ranked by severity.
  - Existing untested code is out of scope; it reviews the diff only.

### Post-commit hook

- **Installation:** the hook lives in `.githooks/post-commit` and is installed with `git config core.hooksPath .githooks`. This is required because git hooks aren't versioned, and it must be documented in the README and the handout.
- **Runs in the background:** it calls `scripts/update-docs.sh` with `nohup` so the terminal isn't blocked, and writes output to `.git/update-docs.log` (never tracked). It can be shown in class with `tail -f .git/update-docs.log`.
- **Maintains, does not bootstrap:** the script passes the commit's diff to `claude -p`, which updates only the hook-maintained docs. If `docs/` does not exist yet, it logs and skips. Initial docs come from the one-time bootstrap.
- **Tool restriction:** headless Claude may edit files under `docs/` only, excluding `use-cases.md` and `design-brief.md`.
- **Output:** the result is a separate follow-up commit, `docs: update for <short-sha>`.
- **Recursion guard:** the hook skips commits whose message starts with `docs:` and commits that only touch `docs/`.

### Docs bootstrap (one-time)

A one-time pass over the existing codebase that creates `docs/architecture.md`, `docs/flows/*.md`, and `docs/README.md`. The human-owned `use-cases.md` and `design-brief.md` are drafted from the existing app and reviewed by the instructor. The exact mechanism is an open decision. The output must be reviewed by a human before it is committed.

### CLAUDE.md

- **A full default that stays lean:** it points to `/docs`, the design brief, the use cases, and the skills rather than duplicating their content.
- **Clearly marked stack section:** a `## Stack` section, with a comment telling students to customize it.
- **Includes:** project overview, commands (run, test, lint), conventions, the SDLC workflow (which skill when), git and commit rules, and the rule that existing code is not backfilled with tests while new and changed code is.

## Checkpoints (git tags)

Prepare a tag for each step so the demo can recover when an agent stalls or goes off track. Tag after the hook's docs follow-up commit lands, so the tag includes the updated docs.

`00-baseline` → `01-claude-md` → `02-docs` → `03-skills` → `04-subagents` → `05-hook` → `06-test-baseline` → `07-feature-spec` → `08-feature-e2e-tests` → `09-feature-plan-reviewed` → `10-feature-implemented` → `11-feature-done`

## Deliverables

1. **Adoption kit files:** CLAUDE.md, the 3 skills, the 2 subagents, the post-commit hook and `update-docs.sh`, the `/docs` skeleton, and `specs/`, applied to the Demo Day working copy.
2. **Discovery report:** read-only analysis of the existing project that drives everything else.
3. **Use-case doc:** `docs/use-cases.md`, with use cases per user role.
4. **Design brief:** `docs/design-brief.md`.
5. **Test baseline:** Vitest, Supertest, Playwright, and test database setup.
6. **Run sheet:** for each step, it lists:
   - timing
   - the exact prompt to type
   - the expected output
   - the checkpoint tag to fall back to
   - what to point out to students
7. **Slides:** only for the intro, the transitions between segments, and the recap.
8. **Student handout:** covers how to adopt the kit on their own repo (including `core.hooksPath`), what each component does, how to adapt it to their stack, and the SDLC workflow cheat sheet.

## Working Setup

- **Authoring workspace** (`coding-agents-course/`): holds its own CLAUDE.md, `_course/brief.md` (this file), `_course/manifest.md`, plus run sheet, handout, and slides.
- **Working copy** (`demo-day-sdlc/`): a copy of the existing project with its own git repo, gitignored by the workspace. Kit and rehearsal work run from here with Claude Code in the terminal. Its CLAUDE.md is the one students would adapt; never put authoring instructions in it.
- **Order of work:** discovery, then each infrastructure step in demo order (one commit and tag each), then test baseline, then rehearsal of the feature with tags, then run sheet, handout, slides. Run sheet and handout come after rehearsal because they describe what actually happened.

## Open Decisions

See the manifest for the current list. Summary: the feature, the docs bootstrap mechanism, whether `use-cases.md` and `design-brief.md` stay, the test database strategy, which infrastructure pieces (if any) are shown live, and the working copy's name.

## Guidelines for Generated Materials

- **Slides:** very short with minimal text, in markdown format.
- **Language:** all materials are written in English.
- **Placeholders:** never invent app details. Keep the placeholders until I fill them in, and ask when something is needed.
- **One deliverable at a time:** produce one deliverable per request and keep all of them consistent with each other (file names, skill names, tags).
