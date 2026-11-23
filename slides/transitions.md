---
marp: true
theme: default
paginate: true
---

# 1. The starting point and goal

Demo Day as it is today.

**No** CLAUDE.md · **no** docs · **no** tests

---

# 2. Infrastructure tour

Prebuilt. For each file:

- why it is there
- what it prevents
- what you would change

Tags `00` → `06`

---

# 2.1 CLAUDE.md

The lean entry point.

---

# 2.2 `/docs`

A map of the code for every later agent.

---

# 2.3 Skills

`product` · `dev` · `qa`

---

# 2.4 Subagents

`plan-reviewer` · `code-reviewer`

---

# 2.5 Hook

Why a **git** hook: it catches every commit, not just Claude's.

---

# 2.6 Test baseline

One smoke test per level.

---

# Break

10 minutes

Next: the feature, live

---

# 3. The feature, live

**Winner selection**

The admin picks a winner on the scoring summary. The event page shows a badge.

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

---

# Break

10 minutes

Fork the repo and set up for practice (`PRACTICE.md`, steps 1–4)

---

# 4. Now you

**Export an event's scores as CSV**

Run the nine-step cycle on your own fork.
Individual or pairs. Handout in hand.

---

# 5. Recap
