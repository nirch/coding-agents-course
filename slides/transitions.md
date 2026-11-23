---
marp: true
theme: default
paginate: true
---

# 1. The starting point and goal

Demo Day as it is today.

**No** CLAUDE.md · **no** docs · **no** tests

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#1-the-starting-point-and-goal-20-min--on-main

Show: the running app (admin login, create an event, scoring summary page), then `git ls-tree --name-only 00-baseline`. It lists only client/, server/, .env.example and .gitignore.
Point out: a real, existing project. Everything we add next is an overlay students can copy to their own repo.
State the goal: add an agentic SDLC, then run a full feature through it. Say what students do in practice and what they leave with (the handout).
-->

---

# 2. Infrastructure tour

Prebuilt. For each file:

- why it is there
- what it prevents
- what you would change

Tags `00` → `06`

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#2-infrastructure-tour-30-min-prebuilt-on-main

Stay on `main`. No prompts, no checkouts, no commits in this part.
-->

---

# 2.1 CLAUDE.md

The lean entry point.

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#21-claudemd

Show: CLAUDE.md (Overview, the marked `## Stack` section, Commands, Conventions, SDLC workflow) and the ESLint addition (`npm run lint` in server/ and client/).
Point out: lean on purpose, it points to docs/, the design brief and the skills (one source per fact). The "Why" HTML comments in the file explain each rule and cost no tokens. Students change `## Stack` and `## Commands`.
Prevents: wrong-library suggestions, `import` in a CommonJS server, running commands from the wrong folder.
-->

---

# 2.2 `/docs`

A map of the code for every later agent.

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#22-docs

Show: docs/README.md, docs/architecture.md, one file in docs/flows/, docs/design-brief.md.
Point out: bootstrapped once by an interactive prompt with explore subagents, then reviewed by a human. Wrong docs mislead every later agent. design-brief.md is human-owned, the hook never edits it.
Prevents: agents re-exploring the whole codebase every time, and guessing at flows.
-->

---

# 2.3 Skills

`product` · `dev` · `qa`

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#23-skills

Show: the three SKILL.md files in .claude/skills/.
Point out, per skill: responsibility, inputs, output file, what it must not do.
- product: spec with acceptance criteria and a UI contract.
- qa: Playwright tests before implementation; afterwards it may fix locators only, never assertions.
- dev: plan file, then implementation, Jest and Supertest tests. Ends with "leave changes uncommitted".
Customize: framework names live in CLAUDE.md, so the skills stay framework-agnostic.
-->

---

# 2.4 Subagents

`plan-reviewer` · `code-reviewer`

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#24-subagents

Show: both files in .claude/agents/ (tools line and output format).
Point out: both are read-only, because a reviewer that edits code hides what it changed. plan-reviewer returns Verdict approve | revise. code-reviewer returns Critical / Major / Minor findings and reviews the diff only. The human invokes them explicitly.
-->

---

# 2.5 Hook

Why a **git** hook: it catches every commit, not just Claude's.

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#25-hook

Show: .githooks/post-commit, scripts/update-docs.sh, .githooks/README.md, `git config core.hooksPath .githooks`, and `.git/update-docs.log`.
Point out: it maintains docs, it does not create them from nothing. Safety layers: no Bash, design-brief.md restored after every call, 300 s timeout, recursion guard skips `docs:` commits. Output is a separate commit `docs: update for <short-sha>`.
Do not make a commit on `main` to show it. It runs for real in the feature part.
-->

---

# 2.6 Test baseline

One smoke test per level.

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#26-test-baseline

Show: the Jest config and smoke test, the Supertest smoke test, client/playwright.config.js, the client/e2e/ smoke test, `npm run test:db:setup`.
Point out: nothing more than one smoke test per level, existing code is not backfilled. Separate test DB (`demoday_test`). E2E starts its own servers, so stop dev servers first.
-->

---

# Break

10 minutes

Next: the feature, live

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#3-break-10-min

Stop dev servers (ports 3000 and 5173 must be free for E2E).
Create the live branch: `git switch -C live main`
Second terminal: `tail -f .git/update-docs.log`
-->

---

# 3. The feature, live

**Winner selection**

The admin picks a winner on the scoring summary. The event page shows a badge.

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#4-the-feature-full-cycle-50-min-live

Out of scope: ties, incomplete-scoring warning, podium, reveal step. Event `status` is unchanged.
Keep the hook log open. Commits show two kinds of result: "no doc change" and "docs updated" (the implementation commit).
-->

---

# The cycle

1. `/product` → spec
2. `/qa` → E2E tests
3. `/dev` → plan
4. `plan-reviewer`
5. `/dev` → implement + tests
6. Commit → hook updates docs
7. `code-reviewer`
8. `/dev` → fixes
9. `/qa` → full run

Tags `07` → `11`

<!--
Overview only. One slide per step follows. Each step has an "If slow" fallback in the run sheet.
-->

---

# 1. `/product` → spec

```
/product Winner selection. On the admin scoring summary page, the admin can select one team as the event's winner. The event page then shows a "Winner" badge on that team's row. The admin can return to the summary at any time and select a different winner; there is only ever one winner per event. Keep it minimal: no tie handling, no incomplete-scoring warning, no podium, no reveal step, and no change to the event status.
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#41-product-writes-the-spec--start-main-on-live-end-07-feature-spec

Point out: the UI contract (routes and roles, labels, states, test data) is what lets /qa write tests before the pages exist. Read the acceptance criteria out loud. Also point out that /product read docs/ first, not a crawl of the code.
If slow: show the prompt and report, then `git reset --hard 07-feature-spec && git clean -fd`
-->

---

# 2. `/qa` → E2E tests

```
/qa phase 1: write e2e test for @../specs/features/20261115-1728-winner-selection.md  spec. Note that this is before implementation so the tests currently should failed. Phase 2 (running the tests, maybe fixing them) will be done after implementation.
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#42-qa-writes-the-e2e-tests--end-08-feature-e2e-tests

Point out: shift-left. Tests fail now, and /qa checks that they fail for the right reason (missing feature, not a typo). Role/label locators only.
If slow: show the prompt and report, then `git reset --hard 08-feature-e2e-tests && git clean -fd`
-->

---

# 3. `/dev` → plan

```
/dev plan @../specs/features/20261115-1728-winner-selection.md
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#43-dev-writes-the-plan--no-tag

Model: do not use plan mode. Stay in regular mode and switch to Opus manually (`/model`) for the plan.
Point out: the plan is a separate file next to the spec, so the review has something concrete to check.
If slow: show the prompt and report, then `git reset --hard 09-feature-plan-reviewed && git clean -fd` and skip the review run.
-->

---

# 4. `plan-reviewer`

```
run the plan-reviewer on the plan
```

```
yes, apply all six do not re-run the reviewer
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#44-plan-reviewer-then-dev-revises--end-09-feature-plan-reviewed

Model: still on Opus, same session as the plan. Switch to Sonnet only after this step.
Point out: a second pair of eyes before any code is written. The verdict is advice, the human decides.
If slow: show the prompts and reports, then `git reset --hard 09-feature-plan-reviewed && git clean -fd`
-->

---

# 5. `/dev` → implement + tests

```
/model sonnet
```

```
/dev implement @specs/features/20261115-1728-winner-selection.plan.md
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#45-dev-implements-and-tests--before-10-feature-implemented

Switch back to Sonnet first, in regular mode, not plan mode.
Point out: Jest and Supertest tests cover new and changed code only. /dev leaves changes uncommitted on purpose.
If slow: show the prompt and report, then `git reset --hard 10-feature-implemented && git clean -fd` and carry on from the commit step (skip the commit).
-->

---

# 6. Commit → hook updates docs

Not a Claude prompt. Commit by hand:

```
winner selection implementation
```

Then watch the hook log.

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#46-commit-then-the-hook-updates-the-docs--end-10-feature-implemented

Show: the hook log (`docs/flows/select-winner.md` new, plus 4 updated doc files), then `git show --stat HEAD` and the diff of the `docs: update for <sha>` commit. The next log line shows the recursion guard skipping the hook's own commit.
Point out: contrast with the earlier steps where the hook decided "no change". It prefers updating existing docs, and here it created a new flow doc.
If slow: show the log excerpt and the docs diff, then `git reset --hard 10-feature-implemented && git clean -fd`
-->

---

# 7. `code-reviewer`

```
@.claude/agents/code-reviewer.md last commit (winner selection)
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#47-code-reviewer--no-tag

Point out: the reviewer reads the committed diff, not the working tree. With `last commit` it skips hook commits (`docs: update for ...`).
If slow: show the prompt and reports, then continue to the fixes using the fix state.
-->

---

# 8. `/dev` → fixes

```
yes, fix the two Major items
```

```
give me a short commit message (I will commit)
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#48-dev-fixes-the-findings-separate-commit--no-tag-commit-7c55d17

Same session as the review, so no skill call is needed.
Point out: fixes in their own commit keep the review visible in history.
If slow: show the prompts and report, then `git reset --hard 7c55d17 && git clean -fd` (no tag exists for this commit).
-->

---

# 9. `/qa` → full run

```
/qa @specs/features/20261115-1728-winner-selection.md feature is fully implemented.
```

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#49-qa-runs-all-tests-final-commit--end-11-feature-done

Point out: locators may change, assertions never. An assertion change goes back through the spec.
/qa does not commit. Commit the test report by hand.
If slow: show the prompt and report, then `git reset --hard 11-feature-done && git clean -fd`
-->

---

# Break

10 minutes

Fork the repo and set up for practice (`PRACTICE.md`, steps 1–4)

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#5-break-10-min

Nothing to set up on your side. Students fork the repo and run steps 1–4 of "Before you start" in PRACTICE.md: fork, hooks path, run the app, test DB.
-->

---

# 4. Now you

**Export an event's scores as CSV**

Run the nine-step cycle on your own fork.
Individual or pairs. Handout in hand.

<!--
Run sheet: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#6-now-you-practice-45-min

Give students HANDOUT.md now. Circulate, do not drive. Help with setup problems first (hooks path, test DB, ports, `claude` on the PATH).
Not everyone will finish the nine steps. The goal is running the cycle, not the feature.
The client-side auth catch of downloading a file (JWT in localStorage) is deliberate. Let them find it.
-->

---

# 5. Recap
