# Coding Agents Course – Live Demo Session (Instructor Kit)

Authoring workspace and instructor guide for **Session 3** of the 3-day coding-agents workshop: the 180-minute live demo. Sessions are taught in Hebrew; all materials are in English.

This repo builds and runs the session. It is **not** the demo project. The demo project is Demo Day with an agentic SDLC added to it, in [`demo-day-sdlc/`](demo-day-sdlc/) (its own git repo, gitignored here; GitHub: [`nirch/demo-day-sdlc`](https://github.com/nirch/demo-day-sdlc)).

## Lesson goal

Students see how to add an agentic SDLC (skills, review subagents, a docs hook, a test baseline) to an **existing** project without changing its application code. They watch a full feature go through it, then run the cycle themselves, and leave with a kit and handout they can copy into their own repo.

## Session at a glance

| # | Part | Min | What happens |
|---|---|---|---|
| 1 | Starting point and goal | 20 | Show Demo Day as it is (no CLAUDE.md, docs or tests). State the goal of the session. |
| 2 | Infrastructure tour | 30 | Review the prebuilt overlay on `main`: CLAUDE.md, `/docs`, skills, subagents, hook, test baseline. Why each piece exists, what it prevents, what to customize. |
| 3 | Break | 10 | Create the `live` branch from `main`. |
| 4 | Full feature cycle (live) | 50 | One feature (winner selection) through the nine-step cycle: spec → E2E tests → plan → plan review → implement → commit and docs hook → code review → fixes → full test run. |
| 5 | Break | 10 | Students fork the repo and set up for practice. |
| 6 | "Now you" practice | 45 | Students run the same cycle on a new feature (CSV export of event scores), on their own fork. |
| 7 | Recap and handout | 15 | Map the cycle to sessions 1–2, point to the handout and the kit. |

Only the parts are timed, not the steps inside them. The feature part is tight for nine steps; the run sheet has a fallback tag for every step.

## Files

**This repo**

- [`run-sheet.md`](run-sheet.md): the instructor script. Pre-flight checklist, tag map, recovery playbook, then every part with prompts, expected output and fallbacks.
- [`slides/`](slides/): Marp markdown (each with a PDF): [`intro`](slides/intro.md), [`transitions`](slides/transitions.md), [`recap`](slides/recap.md). Combined editable deck with speaker notes: [`session-3.pptx`](slides/session-3.pptx), built by `slides/build-pptx.mjs`.
- [`rehearsal/`](rehearsal/): transcripts of the real rehearsal run for each feature step (4.1–4.9), linked from the run sheet.
- [`_course/manifest.md`](_course/manifest.md): canonical names, paths, tags and decisions. The source of truth.
- [`_course/brief.md`](_course/brief.md) and [`_course/discovery-report.md`](_course/discovery-report.md): the project brief and the analysis of the original Demo Day codebase.
- [`CLAUDE.md`](CLAUDE.md): rules for working in this authoring workspace.

**Demo repo** ([`demo-day-sdlc/`](demo-day-sdlc/))

- [`README.md`](demo-day-sdlc/README.md): entry point for students.
- [`HANDOUT.md`](demo-day-sdlc/HANDOUT.md): what students take home: how to add the setup to their own project, plus the step-by-step feature cycle with prompts.
- [`PRACTICE.md`](demo-day-sdlc/PRACTICE.md): the "now you" exercise brief (no solution).
- [`CLAUDE.md`](demo-day-sdlc/CLAUDE.md): the one students adapt for their own project.

## Preparing to teach

1. Read the [run sheet](run-sheet.md) top to bottom, including the recovery playbook.
2. Work through the pre-flight checklist (Node, PostgreSQL, `.env`, Playwright, `claude` on the PATH, hooks path, tags fetched).
3. Rehearse the feature part once from a `live` branch, and know the fallback tags `07`–`11`.
4. Launch Claude Code from `demo-day-sdlc/`, so the session sees only what students will see. Never commit on `main`.
