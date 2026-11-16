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

---

# The overlay

| Piece | Job |
|---|---|
| `CLAUDE.md` | Rules and pointers |
| `docs/` | A map of the code |
| Skills: `product`, `dev`, `qa` | The roles |
| Subagents: `plan-reviewer`, `code-reviewer` | Independent review |
| Git hook | Keeps docs current |

---

# The project: Demo Day

A judging platform for Full-Stack bootcamp demo days.

- React (Vite) · Node.js + Express · PostgreSQL + Sequelize
- Existing app. No tests, no `CLAUDE.md`, no docs.

---

# Today's plan

1. The starting point
2. Infrastructure tour (prebuilt)
3. Break
4. One feature, full cycle, live
5. Recap

---

# Ground rules

- We **review** the overlay, we don't build it live
- The feature cycle is live: it can go wrong
- Checkpoint tags `00` → `11` are our safety net
- You leave with a kit to copy into your own repo
