---
marp: true
theme: default
paginate: true
---

# Adding an Agentic SDLC to an Existing Project

Coding Agents – Session 3

---

# Where we are

- **Session 1:** fundamentals, the agentic SDLC
- **Session 2:** skills, subagents, hooks
- **Today:** put it all on a real project

---

# The problem

An agent dropped into an existing codebase, with no structure, will:

- guess conventions
- re-explore the code every time
- skip tests and review

---

# The idea

Don't change the app.
**Add an overlay** the agent works inside.

<!--
The overlay is files only. The application code stays untouched, so students can copy the overlay into their own repo.
-->

---

# The overlay

| Piece | Job |
|---|---|
| `CLAUDE.md` | Rules and pointers |
| `docs/` | A map of the code |
| Skills: `product`, `dev`, `qa` | The roles |
| Subagents: `plan-reviewer`, `code-reviewer` | Independent review |
| Git hook | Keeps docs current |

<!--
Preview only. Each row gets its own stop in the infrastructure tour (part 2).
-->

---

# The project: Demo Day

A judging platform for Full-Stack bootcamp demo days.

- React (Vite) · Node.js + Express · PostgreSQL + Sequelize
- Existing app. No tests, no `CLAUDE.md`, no docs.

<!--
Point out: this is a real, existing project, not a scaffold.
-->

---

# Today's plan

| | Part | Min |
|---|---|---|
| 1 | Starting point and goal | 20 |
| 2 | Infrastructure tour | 30 |
| | *Break* | 10 |
| 3 | Feature, full cycle, live | 50 |
| | *Break* | 10 |
| 4 | Now you: practice | 45 |
| 5 | Recap and handout | 15 |

---

# Ground rules

- We **review** the overlay, we don't build it live
- The feature cycle is live: it can go wrong
- Checkpoint tags `00` → `11` are our safety net
- Then **you** run the cycle on your own fork
- You leave with a kit and handout to copy into your own repo

<!--
If the live demo goes wrong, use the "If slow" fallback in the run sheet: reset to the next checkpoint tag and carry on.
-->
