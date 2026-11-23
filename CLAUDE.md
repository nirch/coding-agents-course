# Coding Agents Course – Authoring Workspace

This workspace is for **building the course materials**. It is NOT the demo project.
The demo is an **existing project (Demo Day) with an agentic SDLC added to it**. Its working copy lives in `demo-day-sdlc/` and has its own CLAUDE.md, which is the one students would adapt.
Never put authoring instructions into `demo-day-sdlc/CLAUDE.md`.

## Source of truth

- `_course/brief.md` – the full project brief (context, requirements, lesson flow, component specs, deliverables). Read it before starting any deliverable.
- `_course/manifest.md` – canonical names: skills, subagents, file paths, git tags, placeholder status, open decisions. Read it before creating or renaming anything. Update it in the same change whenever a name or path changes.
- `_course/discovery-report.md` – read-only analysis of the existing Demo Day codebase (layout, versions, auth, API, flows, risks, open questions). Use it for codebase facts instead of guessing.

The manifest is the current truth. Where its "Decisions made" section or placeholder table differs from the brief, the manifest wins. Record every new decision in the manifest first. If two things in the manifest contradict each other, or a requirement is unclear, stop and ask.

## Rules

1. **One deliverable per request.** Do not start the next one unprompted.
2. **Consistency first.** File names, skill names, agent names, paths, and tags must match the manifest exactly across all deliverables.
3. **Never invent app details.** Keep `[APP_NAME]`-style placeholders until the manifest says they are filled. If a deliverable needs a missing value, ask.
4. **English only** in all materials (sessions are taught in Hebrew, materials are not).
5. **Slides:** markdown, very short, minimal text. Intro, segment transitions, and recap only.
6. **Audience:** mid-level working developers. Explain why each instruction exists, what it prevents, and what to customize.
7. **Run sheet "expected output"** comes from real rehearsal runs. Do not invent it. Leave `TODO(rehearsal)` until captured.

## Layout

```
_course/            brief.md, manifest.md, discovery-report.md
demo-day-sdlc/      working copy of the existing project (separate git repo, gitignored here; also holds the student README.md, HANDOUT.md and PRACTICE.md)
README.md           instructor overview of the session
run-sheet.md
rehearsal/          transcripts of the real rehearsal run (steps 4.1-4.9)
slides/             intro.md, transitions.md, recap.md (+ PDFs)
```

## Working in `demo-day-sdlc/`

- Launch Claude Code from `demo-day-sdlc/` for kit work and rehearsals, so the session sees only what students will see.
- Discover before you write: do not guess details of the existing codebase. Use `_course/discovery-report.md`.
- The working copy has its own git history. Hook follow-up commits (`docs: update for <sha>`) and all checkpoint tags live there. Tag after the docs follow-up commit lands.
- Create checkpoint tags only from real state, never by hand-editing files to fake a stage. Tags `00`–`06` come from the preparation steps in order; tags `07`–`11` come from a real rehearsal of the feature.

## Order of work

See "Deliverable status" in `_course/manifest.md`. Do not skip ahead: run sheet and handout describe what actually happened in rehearsal.

## Commits (this workspace)

- Small, focused commits, one deliverable per commit.
- Imperative subject line, no `docs:` prefix (reserved for the demo repo's hook).
