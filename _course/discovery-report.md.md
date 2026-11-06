# Demo Day – Discovery Report

Read-only discovery of the existing project in `demo-day-sdlc/`. Nothing was created, edited, run, installed, or built.

**How to read this report**
- Paths are relative to `demo-day-sdlc/`.
- Everything is observed from the code unless it is marked **[I]**, which means inferred.
- **UNKNOWN** means it can't be determined by reading, and the entry says what to check.
- **[User]** means the instructor confirmed it. It was not run by the discovery pass.
- Secret values are never printed. Only variable names are listed.

## Summary

| Item | Value | Evidence |
|---|---|---|
| Layout | Two independent npm packages, `client/` and `server/`. No root `package.json`, no workspaces | `git ls-files` |
| Frontend | React 19.2.4, Vite 8.0.2, react-router-dom 7.13.2, axios 1.13.6, Tailwind 3.4.19. ESM | `client/package.json`, `client/node_modules/*/package.json` |
| Backend | Express **5**.2.1, Sequelize 6.37.8, pg 8.20.0, express-validator 7.3.1, winston 3.x. CommonJS | `server/package.json`, `server/node_modules` |
| Database | PostgreSQL, schema built by sequelize-cli migrations (no `sync()`). Version 14.19 [User] | `server/.sequelizerc`, `server/src/server.js:9` |
| Node | Not pinned in the repo. Decision: Node 22 (22.12 or later). Vite 8 needs `^20.19.0 \|\| >=22.12.0` | `client/node_modules/vite/package.json`, manifest |
| Ports | API 3000 (`PORT`). Client 5173 [I] (Vite default, and `CLIENT_URL` in `.env.example`). `/api` proxied to 3000 | `server/src/server.js:5`, `client/vite.config.js:7-9`, `.env.example` |
| Run | `server`: `npm run db:migrate`, `npm run db:seed`, `npm run dev`. `client`: `npm run dev`. App starts cleanly today [User] | `server/package.json`, `client/package.json` |
| Auth | Bearer JWT (24h) kept in `localStorage`. Admins sign in with email and password. Judges join through an invite link, with no password | `server/src/services/authService.js`, `server/src/services/judgeInviteService.js`, `client/src/context/AuthContext.jsx` |
| Roles | `admin`, `judge`. `viewer` is not implemented and may come later | `server/src/models/User.js:27`, manifest |
| Size | 7 models, 23 API routes, 6 pages (7 route entries including the catch-all redirect), 20 components, 10 migrations, 1 seeder, **0 tests** | sections 4 to 7 |

## 1. Repo layout

- **Top level:** `.env` (exists, gitignored), `.env.example`, `.gitignore`, `client/`, `server/`.
- **Not present:** README, root `package.json`, CLAUDE.md (it was removed in commit `54fbc80`), any docs folder.
- **Two packages,** each with its own `package-lock.json`. There are no workspaces, so the apps are started in two terminals.
- **Server:** `server/src/{app.js,server.js,config,controllers,middleware,migrations,models,routes,seeders,services,utils,validators}`.
- **Client:** `client/src/{App.jsx,main.jsx,components,context,hooks,pages,services,styles}`.
- **Leftovers on disk at discovery time:** a stale `client/dist/` build from Mar 30 (gitignored; the instructor will delete it) and a `.DS_Store` (gitignored).

## 2. Versions and tooling

- **Node:** no `engines`, no `.nvmrc`. Decision: Node 22 (22.12 or later). The machine used for discovery ran v26.5.1, which is not a project requirement.
- **Package manager:** npm, with a lockfile in each package.
- **Module systems:**
  - Client is ESM (`"type": "module"`, `client/package.json:5`).
  - Server is CommonJS (no `type` field, `require` everywhere).
- **ESM and CommonJS meeting point:** uuid 13.0.0 is ESM-only (`type: module`). The seeder loads it with `require` (`server/src/seeders/20260323000001-admin-user.js:4`). This relies on Node's `require(esm)` support, available from Node 20.19 and 22.12 [I]. Older Node would break `db:seed`.
- **Server dependencies:** bcryptjs 3.0.3, jsonwebtoken 9.0.3, dotenv 17.3.1, cors 2.8.x, pg-hstore, uuid 13.0.0.
- **Server dev dependencies:** jest 30.3.0, supertest 7.2.2, nodemon 3.1.x, sequelize-cli 6.6.5.
- **Client dependencies:** qrcode.react 4.2.0, @vitejs/plugin-react 6.0.1, postcss 8.5.x, autoprefixer 10.4.x.
- **Not present:** ESLint, Prettier, TypeScript, tsconfig, or any jest/vitest/playwright config file.

## 3. How to run

**Environment variables**

Both the server and sequelize-cli read the **root** `.env`:
- `server/src/app.js:2` loads `../../.env`.
- `server/src/config/database.js:2` loads `../../../.env`.

| Location | Variable names |
|---|---|
| Root `.env` / `.env.example` | `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `PORT`, `NODE_ENV` |
| Read in code, missing from `.env.example` | `DATABASE_URL_TEST` (`server/src/config/database.js:11`) |
| `client/.env.example` | `VITE_API_URL` |

- There is no `client/.env`. The client then falls back to `/api` through the Vite proxy (`client/src/services/api.js:4`).
- If someone copies `client/.env.example`, requests go cross-origin and depend on CORS `origin: CLIENT_URL` (`server/src/app.js:16`).

**Starting from scratch [I, not run]**
1. Create the database by hand (for example `createdb demoday_dev`). There is no `db:create` script.
2. Copy `.env.example` to `.env` at the **repo root**, not in `server/`.
3. In `server/`: `npm install`, `npm run db:migrate`, `npm run db:seed`, `npm run dev`.
4. In `client/`: `npm install`, `npm run dev`.

**Other facts**
- **Schema:** the schema comes only from migrations. The server never calls `sync()`; on startup it only calls `sequelize.authenticate()` (`server/src/server.js:9`).
- **Environment selection:** `NODE_ENV` selects the Sequelize config block (`server/src/models/index.js:4`), among `development`, `test`, and `production`.
- **UUID defaults:** the migrations use `gen_random_uuid()`, which is built into Postgres 13 and later. The local version is 14.19 [User].
- **Seed data:** one admin user, `admin@demoday.com`. The password is hardcoded in plain text in the seeder (`server/src/seeders/20260323000001-admin-user.js:9`). There are no seeded events, teams, or judges.
- **Default criteria:** creating an event also creates 5 default criteria (`server/src/services/criteriaService.js:5-11`, called from `server/src/services/eventService.js:25`).
- **No root-level scripts.** Nothing starts both apps together.
- **Logging:** winston writes to the console only (`server/src/utils/logger.js`).

## 4. Data model

All 7 models use UUID primary keys, `underscored: true`, and plural snake_case table names. Model files are in `server/src/models/`.

| Model / table | Fields | Notes |
|---|---|---|
| User / `users` | email (nullable, unique), password (nullable), role enum(`admin`, `judge`), name, title, company | Default scope excludes `password`. Scope `withPassword` includes it. Judges have no email or password |
| Event / `events` | name, description, date (DATEONLY), status enum(`draft`, `active`, `completed`), time_limit (1 to 60, default 7), created_by → users, judge_invite_token (UUID, unique, nullable) | |
| Team / `teams` | event_id, name (100), members (TEXT, free-form), demo_presentation_url, live_app_url, sort_order | Unique index on (event_id, name), in the migration |
| Criterion / `criteria` | event_id, name (100), description (255), sort_order | Unique index on (event_id, name), in the migration |
| EventJudge / `event_judges` | event_id, user_id | Unique index on (event_id, user_id), in the migration |
| Score / `scores` | event_id, team_id, criterion_id, judge_id, value (1 to 5) | CHECK constraint on value and unique (team_id, criterion_id, judge_id), both in the migration |
| TeamComment / `team_comments` | event_id, team_id, judge_id, comment | Unique (team_id, judge_id), in the migration |

**Associations** (`server/src/models/index.js:21-42`)
- User hasMany Event as `events`. Event belongsTo User as `creator`.
- Event hasMany Team as `teams` and Criterion as `criteria`.
- Event and User are many-to-many through EventJudge (`judges` and `judgedEvents`).
- Score belongs to Event, Team, Criterion, and User (as `judge`).
- TeamComment belongs to Event, Team, and User (as `judge`).
- Foreign keys use `ON DELETE CASCADE` in the migrations.

**Migrations** (`server/src/migrations/`)
- There are 10 files, dated 2026-03-23 to 2026-03-30.
- The users and events migrations create their enum types with raw SQL.
- `20260326000001-add-judge-support-to-users.js` adds the `judge` enum value. Its `down` cannot remove it, and the file says so.
- **Model/migration drift:** the unique indexes and the score CHECK constraint exist only in the migrations, not in the model definitions.

**Tables by role**
- **Admin:** users, events, teams, criteria, event_judges (through invites), and all scores and comments (through the summary).
- **Judge:** their own row in users and event_judges, plus their own scores and team_comments. Reads teams and criteria.
- **Viewer:** not implemented. No table or code refers to it.

## 5. Auth and roles

**Admin login**
- `POST /api/auth/login` validates the body (`server/src/validators/authValidators.js`), compares the password with bcrypt, and signs `{id, email, role}` with a 24h expiry (`server/src/services/authService.js:22-26`).

**Judge "login"**
- `POST /api/judge-invite/:token/join` takes `{name, title, company}`.
- It creates a user with role `judge` and **no email or password**, links them to the event, and signs `{id, name, role}` with a 24h expiry (`server/src/services/judgeInviteService.js:89-107`).
- Joining with a name already used for the same event (case-insensitive) returns 409.

**Token handling**
- `server/src/middleware/auth.js` reads `Authorization: Bearer <jwt>` and sets `req.user = {id, role, email?, name?}`.
- There is no refresh token.
- The client keeps `token`, `user`, and `judgeEventId` in `localStorage` (`client/src/context/AuthContext.jsx`).
- On any 401 (other than the login request) the axios interceptor clears storage and sends the browser to `/login` (`client/src/services/api.js:15-26`).

**Backend enforcement**
- `requireRole(...roles)` in `server/src/middleware/requireRole.js` returns 403 `Insufficient permissions`.
- Whether a judge is assigned to the event is checked only in the score service (`assertJudgeAssigned`, `server/src/services/scoreService.js:6`).

**Frontend guards**
- `ProtectedRoute` checks that a token exists.
- `AdminRoute` checks `user.role === 'admin'`. Otherwise it redirects to `/events/{judgeEventId}` or to `/login`.
- The client never checks whether the token has expired.

**Gaps and inconsistencies**
1. **Criteria write routes have no role check.** `POST /`, `PUT /reorder`, `PUT /:criterionId`, and `DELETE /:criterionId` have no `requireRole` (`server/src/routes/criteriaRoutes.js:13-16`). Any logged-in judge can change criteria while an event is in `draft`. Only the GET is restricted (to admin and judge). This is documented as a known limitation, not fixed.
2. **Events are readable by any logged-in user.** `GET /api/events` and `GET /api/events/:id` have no role restriction (`server/src/routes/eventRoutes.js:12,14`). A judge can list every event and see the creator's email (`server/src/services/eventService.js:39-43`).
3. **Teams and criteria GETs** allow any judge, with no check that the judge is assigned to the event.
4. **Score writes don't check the team [I].** `upsertScores` never confirms that `teamId` belongs to `eventId` (`server/src/services/scoreService.js:29-101`).
5. **Judges cannot log out.** The logout button is hidden for judges (`client/src/components/Layout.jsx:14`). When a judge's JWT expires, the 401 handler sends them to `/login`, which they can't use. Rejoining under the same name returns 409 [I]. In effect they are locked out until they choose another name.
6. **Invite links never expire.** Joining is unauthenticated and there is no limit on how many accounts a link can create. Regenerating the link only blocks future joins; existing judges keep access.
7. **No startup check for `JWT_SECRET`.** If it is missing, `jwt.sign` throws and login returns a 500 [I].
8. **No viewer role anywhere,** in the model, routes, or UI.

## 6. Backend API

**Layering:** routes → validators → `validate` middleware → controllers → services → models.
- Controllers are thin. Each handler is wrapped in try/catch and calls `next(err)`.
- Services throw `Error` objects with `err.status` set.
- Validation uses express-validator (`server/src/validators/*.js`).
- "Draft only" rules are enforced in the services.

**Response shape:** always `{ data, error }`.
- Success: `{ data: <payload>, error: null }`.
- Failure: `{ data: null, error: "<message>" }`.
- Validation failure (400): `{ data: null, error: [{ field, message }, ...] }` (`server/src/middleware/validate.js`).
- Deletes return 204 with no body for teams and criteria, and 200 with `{ message }` for events.

**Error handler:** `server/src/middleware/errorHandler.js` uses `err.status || 500`. It returns the raw message unless `NODE_ENV=production` and the status is 500. It logs with winston.

**Routes** (23 total)

| Method | Path | Auth / role | Handler |
|---|---|---|---|
| POST | /api/auth/login | public | `authController.login` |
| GET | /api/events | any logged-in user | `eventController.listEvents` |
| POST | /api/events | admin | `eventController.createEvent` (also creates the 5 default criteria) |
| GET | /api/events/:id | any logged-in user | `eventController.getEvent` |
| DELETE | /api/events/:id | admin (draft only, else 409) | `eventController.deleteEvent` |
| GET | /api/events/:eventId/teams | admin, judge | `teamController.listTeams` |
| POST | /api/events/:eventId/teams | admin (draft only, else 403) | `teamController.createTeam` |
| PUT | /api/events/:eventId/teams/reorder | admin (draft only) | `teamController.reorderTeams` |
| PUT | /api/events/:eventId/teams/:teamId | admin (draft only) | `teamController.updateTeam` |
| DELETE | /api/events/:eventId/teams/:teamId | admin (draft only) | `teamController.deleteTeam` |
| GET | /api/events/:eventId/criteria | admin, judge | `criteriaController.listCriteria` |
| POST | /api/events/:eventId/criteria | **any logged-in user** (draft only) | `criteriaController.createCriterion` |
| PUT | /api/events/:eventId/criteria/reorder | **any logged-in user** (draft only) | `criteriaController.reorderCriteria` |
| PUT | /api/events/:eventId/criteria/:criterionId | **any logged-in user** (draft only) | `criteriaController.updateCriterion` |
| DELETE | /api/events/:eventId/criteria/:criterionId | **any logged-in user** (draft only, can't delete the last one) | `criteriaController.deleteCriterion` |
| GET | /api/events/:eventId/teams/scores-summary | judge (assigned) | `scoreController.getScoresSummary` (returns `{teamId: true}`) |
| GET | /api/events/:eventId/teams/:teamId/scores | judge (assigned) | `scoreController.getScores` |
| PUT | /api/events/:eventId/teams/:teamId/scores | judge (assigned) | `scoreController.putScores` (must score every criterion) |
| GET | /api/events/:eventId/scoring-summary | admin | `scoreController.getScoringsSummaryAdmin` |
| POST | /api/events/:eventId/judge-invite | admin | `judgeInviteController.generateToken` |
| GET | /api/events/:eventId/judge-invite | admin | `judgeInviteController.getToken` |
| GET | /api/judge-invite/:token | public | `judgeInviteController.validateToken` |
| POST | /api/judge-invite/:token/join | public | `judgeInviteController.joinAsJudge` |

**Mounting** (`server/src/app.js:19-26`)
- `scoreRoutes` and `scoringsSummaryRoutes` are both mounted at `/api/events/:eventId`, and each calls `router.use(auth)`.
- `/teams/scores-summary` and `/teams/:teamId/scores` work only because `teamRoutes` (mounted earlier at `/api/events/:eventId/teams`) has no `GET /:teamId` route. That ordering is fragile.
- There is no health-check route.

## 7. Frontend

**Routes** (`client/src/App.jsx`)

| Path | Component | Access |
|---|---|---|
| /login | `LoginPage` | public (redirects to `/` if a token exists) |
| /judge-invite/:token | `JudgeJoinPage` | public |
| / | `EventListPage` | admin |
| /events/new | `CreateEventPage` | admin |
| /events/:id | `EventDetailPage` | any logged-in user (admin and judge see different content) |
| /events/:id/scoring-summary | `ScoringsSummaryPage` | admin |
| * | redirect to `/` | |

**`EventDetailPage` by role**
- **Admin:** back link, "View Scoring Summary", `InviteJudgeSection`, editable `TeamSection`, `ScoringCriteriaSection`, and Delete (draft events only).
- **Judge:** read-only `TeamSection` with "Score Team" or "Edit Scores" buttons that open `ScoringModal`.

**How the client is built**
- **State:** React Context only for auth (`client/src/context/AuthContext.jsx`). All other state is local `useState`.
- **Data fetching:** axios wrappers in `client/src/services/*Service.js` return `response.data.data`. They are called from `useEffect` or event handlers. There is no React Query or SWR.
- **Reordering:** the UI updates first and refetches if the request fails.
- **Styling:** Tailwind with CSS variables (`client/src/styles/tokens.css`, mapped in `client/tailwind.config.js`). Font: DM Sans from Google Fonts. Shared primitives are `Button`, `Input`, `TextArea`, `Spinner`, `StatusBadge`, `SkeletonCard`.
- **Forms:** a custom `useForm` hook (`client/src/hooks/useForm.js`) is used by `CreateEventPage`, `TeamForm`, and `CriteriaForm`. `LoginPage` and `JudgeJoinPage` hand-roll the same pattern. Client validation repeats the server rules.

## 8. Major flows (candidates for a doc each)

1. **Admin login.** `LoginPage` → `AuthContext.login` → `client/src/services/authService.js` → `POST /api/auth/login` → `server/src/services/authService.js` → `users`.
2. **Create event.** `CreateEventPage` → `eventService` → `POST /api/events` → `eventService.create`, which runs in one transaction and calls `criteriaService.seedDefaults` → `events` and `criteria`.
3. **Event list, detail, delete.** `EventListPage`, `EventCard`, `EventDetailPage`, `ConfirmDialog` → `/api/events` routes → `eventService`. Delete is draft only and cascades.
4. **Manage teams** (add, edit, remove, reorder). `TeamSection`, `TeamCard`, `TeamForm` → `client/src/services/teamService.js` → `teamRoutes` → `server/src/services/teamService.js` → `teams`.
5. **Manage scoring criteria** (same operations). `ScoringCriteriaSection`, `CriteriaCard`, `CriteriaForm` → `client/src/services/criteriaService.js` → `criteriaRoutes` → `server/src/services/criteriaService.js` → `criteria`.
6. **Invite judges.** `InviteJudgeSection` (QR code, copy link, regenerate) → `judgeInviteService` → `/api/events/:eventId/judge-invite` → `events.judge_invite_token`.
7. **Judge joins.** `JudgeJoinPage` → `GET` and `POST /api/judge-invite/:token[/join]` → `judgeInviteService.joinAsJudge` (a transaction) → `users` and `event_judges`. Then `AuthContext.loginAsJudge`.
8. **Judge scores a team.** `TeamSection` (judge view), `TeamCard`, `ScoringModal` → `client/src/services/scoreService.js` → `scoreRoutes` → `scoreService.upsertScores`, `getScores`, `getScoresSummary` → `scores` and `team_comments`.
9. **Admin views results.** `ScoringsSummaryPage`, `TeamSummaryRow` → `GET /api/events/:eventId/scoring-summary` → `getScoringsSummaryAdmin`. It averages scores in memory, ranks teams, and marks each complete or incomplete.

**Cross-cutting topics** that may deserve their own sections in `architecture.md`: auth and roles, the response/error envelope, and the "draft only" rule.

## 9. Playwright readiness

**What works well**
- `Input` and `TextArea` link `<label htmlFor>` to `id` (defaulting to `name`) and set `aria-invalid` and `aria-describedby`. This covers Login, CreateEvent, TeamForm, CriteriaForm, and JudgeJoin, so `getByLabel('Email')` and similar work.
- Dialogs use `role="dialog"`, `aria-modal`, and `aria-labelledby` (`ConfirmDialog`, `ScoringModal`).
- Server and form errors use `role="alert"`.
- Icon-only buttons have `aria-label`s: "Move {name} up", "Move {name} down", and "Close scoring modal".
- Score buttons sit in a `role="group"` named "Score for {criterion}". Each is labelled "N out of 5" and carries `aria-pressed`.
- Sections have `aria-label`s: "Teams", "Scoring Criteria", and "Invite Judges".
- The team and criteria lists use `role="list"` and `role="listitem"`.
- The summary is an `<ol aria-label="Teams ranked by score">` whose expand buttons carry `aria-expanded`.

**`data-testid`:** none anywhere (0 occurrences in `client/src`).

**What will make locators harder**
1. **Buttons nested inside links.** `<Link><Button/></Link>` puts a `<button>` inside an `<a>` (`client/src/pages/EventListPage.jsx:36-38,63-65`, `client/src/pages/EventDetailPage.jsx:64-66`). "Create Event" is both a link and a button, which is invalid HTML and ambiguous for role queries.
2. **Duplicate accessible names,** which break Playwright's strict mode:
   - Two "Add Team" buttons appear on a draft event with no teams (`client/src/components/TeamSection.jsx:149,170`).
   - Two "Create Event" controls appear on an empty event list, and the create form's submit button has the same name.
   - "Edit" and "Remove" repeat on every team and criterion card, so locators must be scoped to the `listitem`.
3. **Unlabelled invite input.** The "Invite Link" `<label>` has no `htmlFor` and the `<input>` has no `id` (`client/src/components/InviteJudgeSection.jsx:90-105`).
4. **Inconsistent move buttons.** The first and last team-move buttons use `visibility: hidden`, so they drop out of role queries. Criteria use `disabled` instead.
5. **Loading skeletons** have no ARIA busy state, so tests must wait on real content.
6. **Clipboard and QR.** "Copy Link" needs clipboard permission in Playwright. The QR code is a plain SVG with no accessible name.
7. **Date input.** `type="date"` fields need `fill('YYYY-MM-DD')`.

## 10. Test baseline inputs

**Existing tests and config**
- No test files, no test config, and no CI.
- `server/package.json:8` has `"test": "jest --runInBand"`, with jest and supertest in devDependencies. Decision: Vitest replaces Jest (manifest). Supertest stays.
- The client has no test script and no test dependencies.

**Wiring notes**
- `server/src/app.js` exports the Express app without calling `listen`. Startup lives in `server/src/server.js`. This suits Supertest.
- The server is CommonJS, and `package.json` has no `"type"` field (manifest discovery question on module system).
- Importing `server/src/app.js` loads dotenv and `server/src/models/index.js`, which creates the Sequelize connection at import time.

**How the app picks its database**
- `NODE_ENV` selects the config block (`server/src/models/index.js:4`).
- The `test` block uses `DATABASE_URL_TEST || DATABASE_URL` (`server/src/config/database.js:11`).
- **If `DATABASE_URL_TEST` is unset, tests run against the dev database without warning.**
- dotenv does not overwrite variables that are already set in the process environment, so values can be injected from outside.

**Constraints for end-to-end runs**
- Both processes must run: the API on 3000, and Vite on 5173 with the proxy. No script starts both.
- Judges can only be created through the invite flow. A test can create one through the API (admin logs in, creates an event, generates a token, then the judge joins) or by writing to the database.
- The seeded admin is the only user that exists after `db:seed`. Its credentials are in the seeder file.
- Event status cannot be changed through the API (section 13).
- Judges' sessions are stored in `localStorage` under `token`, `user`, and `judgeEventId`.

**Environment facts for the test DB** [User]
- PostgreSQL 14.19.
- The local role has `CREATEDB` and superuser.

**Test-DB strategies** (no Docker). The choice is open and will be made at step 8 (`06-test-baseline`).

| Option | How | Pros | Cons |
|---|---|---|---|
| A. One separate test DB, migrated once | `createdb demoday_test`, then `NODE_ENV=test DATABASE_URL_TEST=... npx sequelize-cli db:migrate`, seed the admin, truncate tables between tests or runs | Real schema, simple, same DB for Supertest and Playwright | Needs a guard so tests cannot fall back to the dev DB. Runs must be serial or share state carefully |
| B. Migrate once, roll back a transaction per test | A shared transaction or CLS around each test | Fast, isolated | Services open their own transactions (`sequelize.transaction()`), so nesting is awkward. Does not help Playwright, where the API runs in a separate process |
| C. Throwaway database per run | Setup creates `demoday_test_<timestamp>`, migrates, seeds, and drops it at the end | Clean every run, safe next to the dev DB | Slower. Needs `CREATEDB` on every run (available here) |

## 11. Git state

- **Branch:** `main`, up to date with `origin/main`. The working tree was clean at discovery time.
- **Commits:** 2, both by `nirch` on 2026-10-29.
  - `7deebd7 first commit` contains the whole project plus a CLAUDE.md.
  - `54fbc80 remove CLAUDE.md project constitution file` deletes that CLAUDE.md.
- **History of the deleted CLAUDE.md:** the file is still in history (`git show 7deebd7:CLAUDE.md`). The history is left as it is.
  - It describes a viewer role, Render deployment, `specs/design/direction-brief.md`, and `.claude/commands/{product,dev,qa,design}.md`. None of those exist in the repo.
  - Its API rules, naming, and non-negotiables are consistent with the code.
  - An agent that runs `git log -p` or `git show` could pick up the outdated parts.
- **`.gitignore` covers:** `node_modules/`, `.env`, `.env.local`, `dist/`, `build/`, `coverage/`, `*.log`, `.DS_Store`.
- **`.gitignore` does not cover:** `.env.test`, `playwright-report/`, `test-results/`, `blob-report/`, `.claude/settings.local.json`.
- **Hook output:** the planned log file is `.git/update-docs.log`, which sits inside `.git/` and is never tracked. The `docs/` changes are committed.
- **Remote:** `origin` exists. Its URL was not inspected.

## 12. Conventions in use

**File naming**
- PascalCase `.jsx` for components and pages.
- camelCase `.js` for services, controllers, hooks, and validators.
- Server files carry a layer suffix: `xController.js`, `xService.js`, `xRoutes.js`, `xValidators.js`.
- The same service names exist on both sides: `client/src/services/teamService.js` and `server/src/services/teamService.js`.
- Models are PascalCase and singular, tables are snake_case and plural.
- Migration and seeder files are `YYYYMMDDnnnnnn-description.js`.

**Server patterns**
- Controllers and services export plain objects of async functions.
- Nested routers use `Router({ mergeParams: true })`, with `router.use(auth)` at the top of each router.
- Service errors use `const err = new Error(msg); err.status = N; throw err;`.
- `SequelizeUniqueConstraintError` is mapped to 409.
- Each service defines a `*_ATTRIBUTES` constant, so queries list their columns explicitly.
- Transactions are managed by hand: `sequelize.transaction()`, commit, rollback.
- Logging goes through winston. There are no `console.*` calls anywhere in `client/src` or `server/src`.

**Data naming**
- Database columns and most payloads use snake_case (`time_limit`, `demo_presentation_url`, `sort_order`).
- Score and summary payloads use camelCase (`criterionId`, `averageScore`, `sortOrder`, `orderedIds`).

**Status codes in use**
- 200 OK, 201 created, 204 delete (teams and criteria).
- 400 validation or bad `orderedIds`, 401 auth, 403 wrong role or not in draft, 404, 409 conflict, 422 score rules.

**Client patterns**
- Default-export function components, with Tailwind classes inline and design tokens via CSS variables.
- Each data-loading component handles its own loading skeleton, error with retry, and empty state.
- Server error text is read from `err.response?.data?.error`, joined into one string when it is an array.
- Dialogs trap focus and close on Escape (hand-written in `ConfirmDialog` and `ScoringModal`).

**Commit style:** only two commits exist, so there is no pattern. The subjects are lowercase and imperative.

## 13. Risks and oddities

1. **Event status never changes.** The only place `status` is written is the `'draft'` default on create (`server/src/services/eventService.js:20`). No endpoint or UI moves an event to `active` or `completed`. Consequences:
   - Teams and criteria can always be edited.
   - Scoring doesn't check the event status.
   - The "Live" and "Completed" badge and card styles cannot be reached.
   - This is documented as a known limitation, not fixed.
2. **Role-check gaps.** Criteria write routes have no role check, and any logged-in user can read events (section 5, items 1 and 2).
3. **Scoring modal error display [I].** A 400 from the score endpoint returns `error` as an array of objects (`server/src/middleware/validate.js`). `client/src/components/ScoringModal.jsx:87` stores that value and renders it as text, which React cannot do with objects.
4. **Button styling is overridden.** `client/src/components/Button.jsx:36-45` sets `className` and then spreads `{...props}`. A caller's `className` replaces all of the button's own classes. This affects the "Sign in" button (`client/src/pages/LoginPage.jsx:100`) and the "Join as Judge" button (`client/src/pages/JudgeJoinPage.jsx:180`), which pass `className="w-full"`.
5. **Team delete has no error handling.** `handleDeleteConfirm` in `client/src/components/TeamSection.jsx:73-77` has no try/catch, and its dialog has no loading state. The criteria version does handle errors.
6. **Date handling [I].**
   - DATEONLY values go through `new Date('YYYY-MM-DD')` and then `toLocaleDateString` (`client/src/components/EventCard.jsx:11`, `client/src/pages/EventDetailPage.jsx:71`). That parses as UTC and may display one day earlier west of UTC.
   - The client's `today()` uses the UTC date (`client/src/pages/CreateEventPage.jsx:9`). The server validator compares against local midnight (`server/src/validators/eventValidators.js:11-12`). They can disagree around midnight.
7. **Duplicated logic:**
   - `assertEventDraft` and `reorder` in both `teamService` and `criteriaService`.
   - Identical create and update validators for teams and for criteria.
   - Move-up and move-down handlers in both `TeamSection` and `ScoringCriteriaSection`.
   - Error-message extraction in four client places.
   - Two form patterns (`useForm` and hand-rolled).
8. **Hardcoded values:**
   - Seeded admin credentials.
   - Default criteria text.
   - The 24h JWT lifetime in two services.
   - Default `time_limit` of 7 in the model, the service, and the client.
   - Proxy target `localhost:3000`.
   - The 1 to 5 score range in the model, migration, validator, and UI.
9. **Security:**
   - The JWT sits in `localStorage`.
   - There is no rate limiting on login or on judge join.
   - One invite link can create unlimited judge accounts.
   - Raw error messages are returned outside production.
   - Production SSL uses `rejectUnauthorized: false` (`server/src/config/database.js:21`).
   - Route params such as `eventId` and `teamId` are not UUID-validated, so a malformed id surfaces as a database error [I].
10. **Stale or misleading content:** the old CLAUDE.md in git history (section 11). The stale `client/dist/` build existed at discovery time and is being deleted.
11. **Naming inconsistency:** "ScoringsSummary" (`ScoringsSummaryPage`, `scoringsSummaryRoutes`, `getScoringsSummaryAdmin`) next to the route path `/scoring-summary` and the judge-side `scores-summary`.
12. **Things an agent or doc generator could misread:**
    - Two services with the same names on the client and the server.
    - Two routers mounted at the same prefix (`/api/events/:eventId`).
    - Judges are `users` rows with no credentials.
    - The `viewer` role is mentioned in course materials but absent from the code.
    - The `status` enum has three values but only one is reachable.

## 14. Open questions and unknowns, most blocking first

| # | Question | Blocks | What is needed |
|---|---|---|---|
| 1 | **Lint command for CLAUDE.md.** No linter or formatter exists. The CLAUDE.md "commands" section (run, test, lint) has nothing to list for lint. Add ESLint at the baseline step, or state that there is none? | Step 3 (CLAUDE.md) | Instructor decision |
| 2 | **Test-DB strategy.** Options A, B, and C are in section 10. | Step 8 (`06-test-baseline`) | Decision at step 8 |
| 3 | **Deployment target.** The old CLAUDE.md said Render. The repo has no deploy config. Should the new CLAUDE.md and docs mention a deployment at all? | Step 3 and `architecture.md` | Instructor confirmation |
| 4 | **Port of the Vite dev server** is inferred as 5173 (no `server.port` in `vite.config.js`). | Playwright `baseURL` | Run `npm run dev` in `client/` and read the output |
| 5 | **Inferences in sections 5, 9, and 13** (marked **[I]**) were not run: the judge lockout after JWT expiry, the missing `JWT_SECRET` behaviour, the score-write team check, the scoring modal error display, and the date display. | Accuracy of the flow docs | Run the flow, or label them as inferred in the docs |
