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

The test baseline (Jest, Vitest, Supertest, Playwright configs, test DB scripts) is project-specific and not part of the kit.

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
| `06-test-baseline` | Jest (server, already installed), Vitest (client, added), Supertest, Playwright, test DB set up; one smoke test per level; commands in CLAUDE.md |
| `07-feature-spec` | Feature spec (with acceptance criteria and UI contract) written by `/product` |
| `08-feature-e2e-tests` | E2E tests written by `/qa` (failing, pre-implementation) |
| `09-feature-plan-reviewed` | Plan file written and revised after `plan-reviewer` |
| `10-feature-implemented` | Implementation + unit and integration tests, before `code-reviewer` fixes |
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
| `[UNIT_TEST_FRAMEWORK]` | Server: Jest (CommonJS). Client: Vitest (Vite). |
| `[INTEGRATION_TEST_FRAMEWORK]` | Supertest. Owned by `/dev`. |
| `[E2E_FRAMEWORK]` | Playwright |
| `[FEATURE]` | unfilled |

## Decisions made

- **Direction:** retrofit. Take the existing Demo Day project and add the agentic SDLC. No scaffold step, no "later stage", no Feature 2, no extra features.
- **Infrastructure is prebuilt** and reviewed in class (default). The feature cycle is live.
- **Hook maintains, does not bootstrap:** initial docs come from a separate one-time bootstrap. If `docs/` is missing, the hook logs and skips.
- **Hook may create new flow docs:** maintenance includes creating a new `docs/flows/<name>.md` when a commit introduces a flow no existing flow doc covers. Per changed area the headless Claude decides: update an existing doc, create a new flow doc, or no change (refactors, tests, config, styling, small tweaks). It prefers updating over creating, follows the structure and naming of existing flow docs, and must add any new flow doc to the index in `docs/README.md`. It may update `architecture.md` if the overall structure changed. Single `claude -p` call, no separate classification step.
- **Hook model and timeout:** `claude -p` runs with the model unset (inherits the default). The call is wrapped in a timeout (default 300 seconds, overridable through an environment variable); on timeout the script logs it and exits without committing. Portable implementation: `timeout`/`gtimeout` if present, otherwise a shell watchdog (macOS has no `timeout` by default).
- **Hook safety layers:** headless Claude gets Read, Grep, Glob, and Edit/Write under `docs/` only, no Bash. The prompt forbids touching `docs/design-brief.md`, and the script also restores it after the call and stages `docs/` without it.
- **Tests start with the new feature:** existing code is not backfilled. `code-reviewer` checks test coverage of the diff only.
- **Unit frameworks:** two runners. Server: Jest (the server is CommonJS, and Vitest's `vi.mock` does not intercept `require()`, so refactoring to ESM just for Vitest is not justified; Jest 30 is already in `server/package.json`). Client: Vitest (reuses the Vite config; Jest on a Vite client needs transform and `import.meta.env` workarounds). `dev` and `qa` skills stay framework-agnostic: they use the frameworks and commands listed in CLAUDE.md, and CLAUDE.md lists one test command per package. The handout explains why there are two runners. Integration: Supertest, owned by `/dev` and written with the unit tests. `/qa` runs all three levels.
- **Plan storage:** `/dev` saves the plan as a separate file next to its spec: `specs/features/<timestamp>-<name>.plan.md`.
- **E2E before implementation:** `/product` adds a UI contract (routes and role access, visible labels/messages, key states, assumed test data) to every spec. `/qa` writes Playwright tests against it using role/label locators (`data-testid` only where the contract names it), checks that tests are collected and fail for the expected reason, and after implementation may fix locators only, never assertions (reporting each change). `plan-reviewer` checks the plan against the contract.
- **Hook log:** `.git/update-docs.log`.
- **Teaching surface:** terminal.
- **PostgreSQL:** local install, not Docker. The handout must list it as a prerequisite.
- **Working copy name:** `demo-day-sdlc` (confirmed).
- **Lint:** ESLint will be added to the working copy (the existing app has no linter). The lint command goes into CLAUDE.md. ESLint is added inside `01-claude-md`, in the same step as CLAUDE.md (no separate tag).
- **Deployment:** not mentioned anywhere (CLAUDE.md, docs, materials). The old Render reference in the deleted CLAUDE.md is ignored.
- **Node version:** Node 22 (22.12 or later) for the working copy. Vite 8 and the seeder's `require` of uuid 13 need it.
- **Docs bootstrap mechanism:** an interactive prompt in Claude Code with explore subagents (one per flow), reviewed by the instructor before commit. Not a headless `update-docs.sh --bootstrap` mode, so the hook stays maintain-only. `docs/design-brief.md` was drafted by a second prompt. The old reference material used for it is kept outside the repo and is not committed.
- **No `docs/use-cases.md`.** It would only restate the flow docs (drafted from the same code, never updated by the hook, so it would drift). `product` reads `docs/flows/*.md` and `docs/design-brief.md` instead. `docs/design-brief.md` stays: human-owned, drafted from the existing UI and reviewed by the instructor.
- **Subagent invocation:** the human or main session invokes `plan-reviewer` and `code-reviewer` explicitly. The `dev` skill does not call them (the `03-skills` files stay unchanged). `CLAUDE.md`'s SDLC workflow section gets one line per reviewer, added in `04-subagents`.
- **Subagent tools and model:** both are read-only. `plan-reviewer`: `Read, Grep, Glob`. `code-reviewer`: `Read, Grep, Glob, Bash` (Bash limited by its prompt to `git diff`, `git status`, `git log`). `model` unset (inherits).
- **Subagent output formats:** `plan-reviewer` returns `Verdict: approve | revise` plus numbered issues (plan section, problem, violated reference). `code-reviewer` returns findings grouped Critical / Major / Minor (`file:line`, problem, suggested fix), then a plan-alignment note and a test-coverage note.
- **Known limitations of the existing app are documented, not fixed:** the missing event-status transition (nothing moves an event out of `draft`) and the missing role check on the criteria write routes.

## Open decisions

- **The feature.** Selection criteria: small enough for ~70 minutes; touches an existing flow, so the hook's docs diff shows a change to an existing flow; ideally touches role-based access or another area where a reviewer can catch a real issue.
- **Test database strategy** (local PostgreSQL): separate test DB, and how it is created, seeded, and reset for integration and E2E tests. Decided at step 8 (`06-test-baseline`). Known inputs: Postgres 14.19, and the local role has `CREATEDB` and superuser.
- **CLAUDE.md update at `06-test-baseline`** (`demo-day-sdlc/CLAUDE.md`, same commit as the Vitest setup; do not edit earlier): (1) tech stack Testing row names both runners plus Playwright; (2) commands section lists one test command per package plus the E2E command, and drops the "No tests found" note once smoke tests exist; (3) testing policy covers client tests (Vitest) as well as server (Jest + Supertest in `server/src/__tests__/`). Client test location is decided at step 8.
- **What is shown live** in the infrastructure tour, if anything (e.g. generating one flow doc).
- **How students get the kit:** the handout lists the files to copy; the repo at tag `05-hook` is the worked example.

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
8. [ ] Test baseline (`06-test-baseline`)
9. [ ] Rehearsal of the feature + tags `07`–`11`
10. [ ] Run sheet
11. [ ] Student handout
12. [ ] Slides (intro, transitions, recap)
