# Project overview, architecture, tiers, where current state lives, gotchas

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

## Project Overview

One Job is a mobile-first task app. You see one card at a time and
act on it by swiping. Cards live in decks, and a card can hold a deck
of its own.

**Key Architecture:**
- **App**: React 18 + TypeScript + Vite + TailwindCSS + shadcn/ui + Framer Motion
- **Storage**: on the device (localStorage), through the `TaskStore` seam
- **Shipped as**: an installable PWA (onejob.co/app/) and a Capacitor iOS app
- **Backend**: FastAPI + SQLAlchemy + SQLite, used only in `?remote` mode
- **Design**: swipe gestures, single-card focus, decks within cards


## ONE JOB ARCHITECTURE & CODE STRUCTURE

### Core Design Patterns

1. **Local-first, domain-driven**: all logic flows from the card and
   deck domain. The UI is built for single-card focus and swipes.

   - **NO QUICK FIXES**: fix issues at the correct layer (domain → store → UI)
   - **Card state logic belongs in the domain and the store**, not in
     component state
   - **All UI goes through `getTaskStore()`**, never to localStorage directly

2. **The store contract** (`src/services/taskStore.ts`):

   - `LocalTaskStore` is the default (key `oneJobTasks`).
     `DemoService` is the same store with seed data. `ApiTaskStore`
     runs only in `?remote` mode.
   - Optional methods (`importTasks`, `restoreTask`, `uncompleteTask`)
     exist only on stores that can guarantee them. The UI checks
     before offering the feature.
   - A card is `completed` or not. Deferral is an action
     (`deferTask`), never a status.
   - Saved data carries a `schemaVersion`. An older build must never
     overwrite data saved by a newer one.
   - **Another tab may have saved.** Every public `LocalTaskStore`
     method starts with `this.fresh()`, which re-reads storage if it
     changed (2026-12-04: two tabs erased each other's cards). A new
     method must too; `localTaskStoreTwoTabs.test.ts` fails if one
     doesn't.

3. **A new card takes the top, whoever adds it.** A card said to Siri
   or added by a Shortcut lands on top, exactly like one typed in
   (xian, 2026-10-12, reversing the 2026-09-12 "behind the top card"
   ruling after using it: "optional complexity"). There is no
   `placement` option any more. Arrivals in bulk (an import) land in
   a deck of their own, named for the service; xian's idea for them
   (10-12, not decided) is a deck inside one new card on top.
   External sources plug in at `SourceAdapter`
   (`src/services/sourceAdapter.ts`), read-only until write access is
   earned (ROADMAP R3.4).

   **Removing a deck never removes a card** (xian, 2026-10-13). A
   deck is deleted only when empty; `moveAllCardsToDeck` empties it
   into a deck the user picks, and `moveDeckIntoCard` puts a whole
   deck inside a card. The one exception is `deleteSourceDeck`: a
   deck attached to a service may be deleted with its cards when the
   user detaches it, behind a confirmation that names the count.

4. **Mobile-Optimized Component Hierarchy (Card Deck Experience)**:

   - **CardDeck**: Main interface — deck underlay, active card, long-press arc menu
   - **FlipCard**: Two-sided 3D flip (perspective + backface-visibility); exports shared `CARD_GEOMETRY`
   - **SwipeableCard**: Framer Motion drag wrapper (finger tracking, tilt, Done/Later hints, fling)
   - **CardBack / TaskCard**: Presentational faces (playing-card back / task content)
   - **LongPressMenu**: Arc menu (Add Task / Completed / Integrations / Settings)
   - **TaskForm**: Quick task creation (inline in empty state, modal from arc menu)
   - **TaskDetails**: Modal for editing with substacks
   - **SubstackView / TaskStack**: Nested navigation, built on the same SwipeableCard + TaskCard pieces

5. **Hierarchical Task Organization**:
   - **Everything lives on the device** (LocalTaskStore, localStorage).
     The FastAPI backend is used only in `?remote` mode. See "1.0
     direction: local-first PWA" near the end of this file.
   - **Decks** hold cards. A card can hold an interior deck of sub-cards
     (the older code calls these "substacks").

### Key Components

- **App shell** (`src/pages/Index.tsx`): main application logic; calls the store
- **Store seam** (`src/services/taskStore.ts`, `localTaskStore.ts`): where cards are kept
- **Domain** (`src/domain/`): card and deck rules, schema migration
- **Outside arrivals** (`shortcutsInbox.ts`, `sourceAdapter.ts`, `githubAdapter.ts`)
- **Native** (`native/ios/`, `ios/`): the Capacitor app and the Add Card intent
- **UI components**: shadcn/ui based, in `src/components/`
- **Backend** (`backend/main.py`): FastAPI, `?remote` mode only

### Integration Points

- **Current**: GitHub issue import (`src/services/githubAdapter.ts`, a
  token the user supplies), Todoist sync (alpha since 2026-10-13:
  dev server or `?alpha=on` only, never store builds; completion
  write-back since 2026-10-28;
  `src/services/todoistAdapter.ts`, stage in `featureStages.ts`), the
  Siri / Shortcuts "Add Card" intent
  (`native/ios/AddCardIntent.swift` → `src/services/shortcutsInbox.ts`),
  and demo mode.
- **Retired**: the Zapier export and the Asana and Todoist stubs
  (removed in rc.36).
- **Candidates**: see ROADMAP.md, including its holding pen. Nothing
  outside the roadmap is canonical.


## PRODUCT TIER DISCIPLINE (standing rule, 2026-07-29 — from Xian)

Every roadmap step's plan must carry a **tier evaluation** (free / pro /
open question). The rc-1.0 MVP set is entirely free; new features may
ship paid-first and trickle down later, so pro-leaning features must be
built *cleanly severable* (a flag, not a fork). Leans and the release-
flow model live in docs/PRICING.md (2026-07-29 addendum).

## CURRENT DEVELOPMENT FOCUS

This section points to where the current state lives, so it can't go
stale here:

- **What's shipped and what's next:** `docs/ROADMAP.md`. As of
  2026-10-10, 1.0 and 1.1 are live on the App Store, and 1.1.1 is on
  TestFlight.
- **What's waiting on xian:** `docs/ATTENTION-ROLLUP.md` (the board).
- **What happened, day by day:** `development/coral-logs/`.
- **Product principles:** `docs/VISION.md`.
- `REQUIREMENTS.md` was **retired on 2026-10-11** (on xian's terms). The
  box at its top says what replaced each part and how each
  replacement is kept current. Keep ROADMAP.md current in the same
  commit as each release note.

The earlier text of this section is in `docs/archive/CLAUDE-MD-HISTORY.md`.

## CURRENT SESSION STATUS (Updated 2026-07-02)

### 1.0 direction: local-first PWA

One Job is now **local-first**: tasks live on the device (localStorage) and no
backend is required unless explicitly configured. The persistence seam is
`src/services/taskStore.ts` (TaskStore interface):

- **LocalTaskStore** — default; key `oneJobTasks`
- **DemoService** — LocalTaskStore + seed data + playful messages; key
  `oneJobDemoTasks` (demo.html, `?demo`, or VITE_DEMO_MODE)
- **ApiTaskStore** — FastAPI backend; only when `VITE_API_URL` is baked into
  the build, or `?remote` during development

All UI goes through `getTaskStore()` — future adapters (Todoist, Jira, MCP)
plug in at this interface. Substack tasks now persist in local AND remote
modes (remote uses POST /substacks/{id}/tasks + PUT /substack-tasks/{id}).

The app is an installable PWA (vite-plugin-pwa, autoUpdate): manifest +
card-medallion icons + service worker; verified offline reload. Install from
onejob.co/app/ via "Add to Home Screen."

Dev note: `npm run dev` now runs in local mode by default — append `?remote`
to hit a local FastAPI backend at 127.0.0.1:8000.

## STANDING CODE GOTCHAS

- **Keep the explicit `w-full` on the app shell** in Index.tsx. A
  `max-w-md mx-auto` container inside a flex column has no intrinsic
  width once its children are `w-full`.
- **Never hand-edit demo.html's hashed bundle references.** `npm run
  build` syncs them (`scripts/sync-demo-assets.mjs`).
- **Gesture and layout work is proven with Playwright screenshots** at
  a mobile viewport, not by guessing (see Toolchain traps § 3 for the
  pinned version).

Superseded session-status sections (2026-07-01, 2025-08-02) are kept
verbatim in `docs/archive/CLAUDE-MD-HISTORY.md`.

---

*This document represents our systematic approach to One Job development. It will be updated as we discover new patterns and refine our methodology.*
