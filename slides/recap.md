---
marp: true
theme: default
paginate: true
---

# Recap

---

# What we added

Without touching the app code:

`CLAUDE.md` · `docs/` · 3 skills · 2 subagents · 1 hook · test baseline

---

# The cycle, mapped to sessions 1–2

| Step | Topic |
|---|---|
| `/product`, `/dev`, `/qa` | Skills |
| `plan-reviewer`, `code-reviewer` | Subagents |
| Post-commit docs update | Hooks |
| Spec → tests → plan → code → review | Agentic SDLC |

<!--
Run sheet, part 7: https://github.com/nirch/coding-agents-course/blob/master/run-sheet.md#7-recap-and-handout-15-min

Map each step of the demo back to the session 1–2 topics.
-->

---

# Why each piece exists

- **CLAUDE.md:** shared rules, not re-explained every prompt
- **docs:** faster, more accurate exploration
- **Tests first:** the spec becomes executable
- **Reviewers:** a second pair of eyes with fresh context
- **Hook:** docs never go stale

---

# Watch out

- Review generated docs: wrong docs mislead every agent
- Reviewers are advisory: a human decides
- Don't backfill tests: start with new and changed code

---

# Make it yours

- Edit the `## Stack` section in `CLAUDE.md`
- Re-bootstrap `docs/` for your codebase
- Adjust skills to your test frameworks and commands
- Run `git config core.hooksPath .githooks`

<!--
Git hooks are not versioned, so every clone needs the hooksPath command.
-->

---

# Take it with you

- Handout: `HANDOUT.md`, the steps and prompts
- Practice: finish `PRACTICE.md` at home if you didn't in class
- Kit and worked example: `github.com/nirch/demo-day-sdlc` (`main`)
- Start with `README.md` and `HANDOUT.md`

---

# Questions?
