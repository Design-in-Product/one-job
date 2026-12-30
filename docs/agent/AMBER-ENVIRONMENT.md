# The Amber environment: services, toolchain traps, git identity, commands

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

### Development Environment Status (Updated 2026-07-28 — now on Amber)

**Host:** Amber.local (Mac Studio), shared with the other constellation
residents. Repo lives at `~/Development/one-job`, direct on `main`, no
worktree. Sibling agents' repos are siblings on the same volume — which
is how mail reaches them (see the mail rules at the top of this file).

**Current Service Configuration:**
- **Frontend**: Vite — `npm run dev` serves **http://localhost:8081/**
  and nothing else: port 8081 with `strictPort`, bound to this machine
  only (2026-12-28). 8080 is mediajunkie's `local_chat.py`; never ask
  for it. To reach the dev server from a phone, opt in for that run
  with `ONEJOB_DEV_LAN=1 npm run dev`, and stop it afterwards: Vite 5's
  dev server has a critical advisory when the network can reach it.
- **Backend**: FastAPI on `http://127.0.0.1:8000` (8000 is free and ours).
  Optional — the app is local-first and needs no backend unless `?remote`.
- **Database**: SQLite at `backend/onejob.db` (only in remote mode).

**Environment Setup Commands:**
```bash
# Frontend (from /Users/xian/Development/one-job)
npm run dev  # → http://localhost:8081/, this machine only.
             # ONEJOB_DEV_LAN=1 binds IPv4+IPv6 — the old "::" was IPv6-only,
             # which read as "server unreachable" for a whole session.

# Backend, only if you need ?remote (from backend/)
source venv/bin/activate   # venv is NOT provisioned on Amber; create if needed
python -m uvicorn main:app --reload --port 8000
```

### TOOLCHAIN TRAPS ON A NEW MACHINE (learned 2026-07-28, the hard way)

Three failures on first contact with Amber, none of them One Job bugs —
all **undeclared dependencies**. Full write-up:
`docs/ENVIRONMENT-CLEANUP-2026-07-28.md`. The short version:

1. **npm ≥ 11.17 blocks dependency install scripts.** A fresh
   `npm install` reports success while producing a tree with **no
   esbuild binary and no @swc native binding** — vite then cannot
   build. Approvals are recorded in `package.json` (`allowScripts`), so
   this should not recur; if it does,
   `npm approve-scripts esbuild @swc/core fsevents`.

2. **Don't trust a green/red test suite across Node versions.** jsdom
   no longer ships its own `localStorage`; it defers to the platform's.
   **Node 26 has a built-in one that is inert without
   `--localstorage-file`** → `window.localStorage` is `undefined` and
   63 storage tests fail. Node 22 has no built-in, so jsdom's shone
   through and the same commit was green. `src/test/setup.ts` now owns
   an in-memory Storage so the suite is host-independent. **Do not
   delete it** to "use the real localStorage."

3. **Playwright: match the browser already in the cache.** Screenshots
   remain the standard of proof for gesture work, but Playwright is
   deliberately **not** a project dependency. Amber's cache has
   **chromium-1228**, which is **playwright@1.61.0** — 1.62 wants 1234
   and would download a second ~150MB browser into a *shared* cache.
   Install into the scratchpad, not the repo:
   ```bash
   cd "$SCRATCHPAD" && npm install playwright@1.61.0
   # then drive http://localhost:8081 at 390x844, hasTouch: true
   ```
   If the cache revision ever changes, find the matching Playwright by
   reading `node_modules/playwright-core/browsers.json`.

4. **A green `npm install` on YOUR npm version proves nothing about
   `npm ci` on the OTHER one — check optional peers.** (2026-08-16, cost
   3 days of silently-failed deploys.) `npm audit fix` on 08-13 left
   `package-lock.json` in a state npm 11 (Node 26, Amber's default)
   accepted via `npm ci` but npm 10 (Node 22, CI's other matrix leg)
   rejected: `Missing: esbuild@0.28.2 from lock file`. Root cause:
   vitest's own nested `vite` had resolved to the rolldown-based 8.x,
   where `esbuild` is an **optional peer dependency**
   (`peerDependenciesMeta.esbuild.optional: true`) — whether npm
   decides to satisfy and lock in an optional peer is where `npm ci`
   gets non-deterministic, reproduced identically under the *same*
   npm 10.9.8/Node 22.23.2 binary locally (installed via
   `brew install node@22`, keg-only — doesn't touch Amber's shared
   default `node`) and in CI. **Fix: pin the ambiguous nested package to
   a version that doesn't have the optional peer** (`overrides`:
   `vitest.vite` pinned to `^7.1.0`, pre-rolldown, where esbuild is a
   regular non-optional dependency) — not by pinning the optional peer's
   *version* directly, which just hoists it to the shared top-level slot
   and can break whatever ELSE needed a different version there (first
   attempt did exactly this: hoisted esbuild 0.28.2 over the production
   `vite@5.4.21`'s required `^0.21.3`, breaking `npm run build` — caught
   only by actually running the build, not by green tests). **Whenever
   `npm audit fix` or any dependency bump touches devDependencies,
   verify `npm ci` (not `npm install`) succeeds under BOTH engine
   versions before trusting it** — a local `npm install` including on
   the "other" Node version isn't the same check as `npm ci`, and CI's
   own green run is the only real proof; watch it, don't infer it.

**Node policy:** `engines` declares **>=22** and CI runs the suite on
**both 22 and 26**, so host-dependence gets caught by machines rather
than discovered on arrival. Amber runs 26 (Homebrew, no nvm).

**Ports:** **8081 is One Job's**, recorded in Amber's port registry
(Pard, 2026-07-28). 8000 is ours too, for FastAPI if `?remote` is ever
needed. 8080 belongs to mediajunkie's `local_chat.py`.

### GIT IDENTITY ON AMBER (convention, 2026-07-28)

The rule, in one line (Pard, constellation-wide after Janus's
git-identity hygiene closure):

> **Repo-local identity names the resident; visitors override
> per-commit; global stays unset forever.**

- This repo's commits are authored **`Coral (One Job)
  <coral@onejob.local>`**, set repo-local.
- **Global `user.*` is deliberately unset** volume-wide. That is a
  feature: an unconfigured repo cannot silently inherit somebody else's
  name. It also means a newly provisioned repo will attribute its first
  commits to whoever provisioned it until the local identity is set —
  which is exactly what happened here (three commits carry Pard's name),
  and is now a step in Amber's provisioning checklist.
- **Working in another agent's repo?** Never touch their config.
  Override per commit:
  ```bash
  git -c user.name="Coral (One Job)" -c user.email=coral@onejob.local commit …
  ```

**Authorship seam:** commits before **2026-07-28** are
`Claude <noreply@anthropic.com>`; from that date they are
`Coral (One Job)`. The boundary is the Amber migration and is meant to
be visible — Xian's ask was simply that the switch date be noted in the
repo, which this paragraph is.


## DEVELOPMENT COMMANDS

### Environment Setup

```bash
npm ci
npm run dev            # http://localhost:8081, this machine only

# Backend, only for ?remote work (venv is not provisioned on Amber)
cd backend
python -m venv venv && source venv/bin/activate
pip install -r ../requirements.txt
uvicorn main:app --reload --port 8000
```

### Testing Commands

```bash
npm test                                  # the suite (vitest)
                                          # Never `npm test | tail`: the pipe
                                          # exits with tail's code (12-02 brief).
                                          # Redirect to a file, then read $?.
npx tsc --noEmit -p tsconfig.app.json     # typecheck (CI runs this too)
                                          # Covers `src` only, tests included.
                                          # Outside it (checked 2026-12-23, all
                                          # clean): `vite.config.ts` is in
                                          # tsconfig.node.json, which CI does not
                                          # run; `capacitor.config.ts` and
                                          # `tailwind.config.ts` are in no
                                          # project; `scripts/*.mjs` is plain JS.
                                          # Keep test code under `src`.
npm run build                             # production build; also syncs demo.html
npm run preview                           # serve the production build

# Mobile experience: open the URL Vite prints at a phone viewport,
# or use Playwright from the scratchpad (Toolchain traps § 3).
```

### Native build

```bash
npm run build:native && npx cap sync ios
# then archive, export and upload: see docs/AMBER-XCODE.md
# Each build has TWO notes in docs/releases/: <v>-<build>.md (the full
# record) and <v>-<build>-testflight.txt (what testers read: plain
# text, the app only, no names, no process; xian, 2026-12-30).
```
