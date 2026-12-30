# CLAUDE.md history — superseded sections

Moved verbatim out of `CLAUDE.md` on 2026-10-08 under the network
living-doc convention (rule 8: superseded wording goes in a changelog or
archive, never the primary doc). The live rules these sections carried
were restated in CLAUDE.md § "Standing code gotchas".

## PREVIOUS SESSION STATUS (2026-07-01)

### Card Deck Experience: mechanics rebuilt and verified

The presentation-layer defects that stalled the 2025-08 pivot are fixed:

- **True 3D flip**: `FlipCard` is a single two-sided rotator (perspective +
  backface-visibility). The four flip variations are transition presets on one
  rotation — no more parallel animation systems.
- **Finger-tracking drag**: `SwipeableCard` uses Framer Motion `drag="x"`;
  the old `TaskCard` had corrupted transform strings (pasted KaTeX HTML) so
  cards never followed the finger, and its swipe-out keyframes were never
  emitted by Tailwind (inline `animation:` doesn't trigger keyframe emission).
- **Unified geometry**: every face shares `CARD_GEOMETRY` from FlipCard.tsx;
  the card back is a designed playing-card back (`CardBack`).
- **Add Task** is reachable from the arc menu (modal TaskForm).
- **Dev server fix**: vite `host: "::"` was IPv6-only — the cause of the
  2025-08-06 "server unreachable" blocker. Now `host: true`.
- **Watch out**: containers styled `max-w-md mx-auto` inside a flex column
  have no intrinsic width once children are `w-full` — keep the explicit
  `w-full` on the app shell in Index.tsx.

Verification now includes driving the app with Playwright
(`chromium` + mobile viewport) — screenshots beat guessing for gesture work.

### Production pipeline state

- `npm run build` also syncs demo.html's hashed bundle references
  (scripts/sync-demo-assets.mjs) — never hand-edit them again.
- `app/` build output and `backend/venv` / `*.db` / `.env` are untracked.
- Pages deploy reads `VITE_API_URL` from a repo Actions variable; unset ⇒
  demo mode. Set it after the Render backend deploy to go live.
- render.yaml links DATABASE_URL via `fromDatabase`; backend normalizes
  `postgres://` → `postgresql://` for SQLAlchemy 2.

## PREVIOUS SESSION STATUS (2025-08-02)

### Recent Breakthroughs Achieved

**✅ Demo Page Debugging Mastery**
- **Problem**: Instructions panel dismissal not working
- **Wrong Path**: Assumed DOM timing or event listener issues  
- **Systematic Discovery**: Console monitoring revealed React app removing elements
- **Solution**: Auto-monitoring and recreation of removed elements
- **Time**: 15 minutes using monitoring vs. potential hours of guesswork
- **Pattern**: Monitor first, diagnose from real data, fix root cause

**✅ Date Formatting Resilience**
- Fixed Completed tab crashes with graceful error handling
- Added try-catch blocks around date formatting operations
- Fallback to "Completed recently" for invalid dates

**✅ GitHub Pages Deployment Pipeline**
- Asset path corrections for demo.html 
- Proper build artifact deployment structure
- Demo now loads correctly at onejob.co

### Current Development Phase

**🎯 ACCEPTANCE TESTING PHASE**
- Demo fully functional for comprehensive QA testing
- Instructions panel dismissal working properly
- Ready for user acceptance testing feedback
- Next: Backend deployment to Render.com for full integration

### Lessons Learned This Session

1. **Never Skip Systematic Verification** - Even for "simple" UI bugs
2. **React DOM Interference** - External elements can be removed by React
3. **Monitoring Beats Guessing** - Console logging reveals actual problems
4. **Deploy Debug Versions** - Test real behavior in live environment
5. **Document Breakthroughs** - Capture methodology for future sessions

### Immediate Next Steps

1. Confirm demo acceptance testing complete
2. Deploy backend to Render.com  
3. Update frontend to use production API
4. Test full end-to-end functionality
5. Plan integration roadmap (Asana, Todoist, etc.)

---

## Superseded 2026-10-10 (role-document drift audit, from the 10-10 brief)

Statements removed from CLAUDE.md because they had stopped being true.
Kept here verbatim.

- Header: "**Agent:** Coral — One Job's resident agent (runs on Fable 5)."
  (The seat moved to Claude Opus 5.5 on 2026-09-27.)
- Hierarchical Task Organization: "**Main Tasks**: Persisted to backend
  via API · **Substacks**: Named containers within tasks · **Substack
  Tasks**: Currently local-only (not persisted to backend)". (The app
  has been local-first since 2026-07-02.)
- Integration Points: "**Current**: Demo integration, Zapier webhook
  export · **Planned**: Asana (Personal Access Token), Todoist (API
  Token), Linear, Jira · **Local-Only**: Substack tasks, imported tasks
  (until user interaction) · **Persisted**: Main tasks, substacks, task
  state changes". (Zapier and the Asana/Todoist stubs were removed in
  rc.36.)
- "## CURRENT DEVELOPMENT FOCUS — Based on recent commits and project
  status: **MVP Complete**: Core task management with swipe gestures
  working · **Integration Phase**: External service integration
  framework in progress · **Beta Testing**: Mobile device testing and
  user feedback collection · **Backend Strategy**: Determining
  persistence strategy for substack tasks"
- "### Success Metrics Achieved — **Mobile UX**: Swipe gestures work
  reliably on touch devices · **API Integration**: Frontend-backend
  contracts are consistent · **Task Management**: Complete task
  lifecycle (create → defer → complete) · **Hierarchical
  Organization**: Substacks enable task breakdown · **Documentation**:
  Comprehensive requirements and architecture docs. **Key Insight**:
  The verification-first methodology prevented the deferral bug from
  becoming a multi-hour debugging session. Systematic pattern discovery
  is the foundation of our velocity."

## Superseded 2026-10-11 (board item 38: xian, "update it to reflect how the paradigm has evolved and what is stable about it")

The methodology sections below described a backend-first app
(frontend → backend API → database). The app has been local-first
since 2026-07-02. They were rewritten on 2026-10-11 and are kept here
verbatim, in their original order.

---

## CRITICAL: Excellence Flywheel Methodology - READ FIRST

**WARNING**: Skipping this section will break our systematic excellence.

##### (was) The Excellence Flywheel

Quality → Velocity → Quality → Velocity (compounds infinitely)

The **Systematic Verification First** approach is our most transformative breakthrough, enabling rapid bug fixes and consistent architectural patterns across frontend-backend integration.

##### (was) Four Pillars for One Job

1. **Systematic Verification First** - Always check existing patterns before implementing
2. **Frontend-Backend Contract Verification** - Ensure API contracts match between React and FastAPI
3. **Mobile-First Testing** - Test swipe gestures and responsive design on actual devices
4. **Documentation-Driven Development** - Update docs, requirements, and architecture with implementation

If you haven't internalized these pillars, everything else will be slower and more error-prone.

---

## Project Overview

One Job is a mobile-first task management application built with domain-driven design principles. It features a card-based interface where users see one task at a time, enabling focused work through swipe-based interactions and hierarchical task organization (substacks).

**Key Architecture:**
- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS + shadcn/ui + Framer Motion
- **Backend**: FastAPI + SQLAlchemy + Pydantic + SQLite/PostgreSQL
- **Design**: Mobile-first swipe gestures, single-task focus, hierarchical organization

#### (was) SYSTEMATIC VERIFICATION FIRST METHODOLOGY ⭐

##### (was) Our Biggest Breakthrough: "Check First, Implement Second"

**NEVER start implementation without verification.** This is non-negotiable and foundational to our productivity.

#### MANDATORY FIRST STEP - EXAMINE EXISTING PATTERNS

```bash
# ALWAYS start with pattern discovery for One Job
# Frontend API Integration Patterns
grep -r "fetch.*8000" src/ --include="*.tsx" -A 3 -B 3
grep -r "handleComplete\|handleDefer\|handleAdd" src/ --include="*.tsx" -A 5 -B 5
find src/components -name "*.tsx" -exec grep -l "PUT\|POST\|GET" {} \;

# Backend API Contract Patterns
grep -r "TaskUpdate\|TaskCreate\|TaskResponse" backend/ --include="*.py" -A 5 -B 5
grep -r "status.*todo\|status.*done\|is_deferral" backend/ --include="*.py" -A 3 -B 3
cat backend/main.py | grep -A 10 "class.*Task\|class.*Substack"

# Component Pattern Discovery
find src/components -name "*.tsx" -exec grep -l "swipe\|gesture\|motion" {} \;
grep -r "onComplete\|onDefer\|onCardClick" src/components/ --include="*.tsx"

# State Management Patterns
grep -r "useState\|useEffect" src/ --include="*.tsx" | grep -i "task"
grep -r "setTasks\|refreshTasks" src/ --include="*.tsx" -A 2 -B 2
```

#### Standard Verification Commands Library

```bash
# Frontend-Backend Contract Verification
grep -r "body: JSON.stringify" src/ --include="*.tsx" -A 2 -B 2
grep -r "response_model\|status_code" backend/ --include="*.py"

# Mobile UI Pattern Investigation  
find src/components -name "*.tsx" -exec grep -l "mobile\|swipe\|touch" {} \;
grep -r "TaskStack\|TaskForm\|TaskDetails" src/ --include="*.tsx"

# Database Model Verification
cat backend/main.py | grep -A 20 "class DBTask\|class DBSubstack"
grep -r "sort_order\|deferral_count\|deferred_at" backend/ --include="*.py"

# Integration Pattern Research
grep -r "TaskIntegration\|import.*tasks" src/ --include="*.tsx"
find . -name "requirements.txt" -o -name "package.json" | xargs cat
```

#### Implementation Workflow (MANDATORY)

```
1. VERIFY → grep/find existing patterns (2-3 minutes)
2. ANALYZE → understand frontend-backend contracts (3-5 minutes)  
3. DESIGN → adapt patterns to requirements (2-3 minutes)
4. IMPLEMENT → follow established conventions (5-10 minutes)
5. DEBUG → if issues, add monitoring FIRST, never guess (2-5 minutes)
6. TEST → verify on mobile device if UI change (3-5 minutes)
7. DOCUMENT → update REQUIREMENTS.md if needed (2-3 minutes)
```

#### Why This Works (Proven by Deferral Bug Fix)

1. **Prevents Contract Mismatches**: Frontend was sending `{status: 'deferred'}`, backend expected `{is_deferral: true}`
2. **Ensures Mobile UX Consistency**: Swipe gestures must work reliably on touch devices
3. **Accelerates Implementation**: Understanding existing API patterns eliminates false starts
4. **Maintains Quality**: Leverages proven React/FastAPI patterns rather than inventing new approaches
5. **Enables Excellence Flywheel**: Each fix builds knowledge for accelerated future work

**Key Insight**: Verification prevented the deferral bug from being a 2-hour debugging session. One grep command revealed the contract mismatch in 30 seconds.

**Latest Breakthrough**: Demo instructions panel dismissal bug - systematic debugging with console monitoring revealed React app was removing DOM elements, not a timing/event listener issue. Fixed in 15 minutes vs. potential hours of DOM timing guesswork.

---

## TDD ZONES FRAMEWORK FOR ONE JOB

##### (was) 🔴 RED ZONE - Strict TDD Required

**MUST write tests FIRST for:**
- API contract changes (TaskUpdate, TaskCreate models)
- Swipe gesture handling (complete/defer actions)
- Task state management (todo/done/deferral logic)
- Sort order and reordering logic
- Backend database operations
- Any code that could break existing task operations

```bash
# Red Zone Process for One Job
1. Write failing test that captures requirement
2. Run test - MUST see it fail for right reason
3. Write minimal code to pass (frontend + backend if needed)
4. Refactor if needed
5. Verify swipe gestures work on mobile device
```

##### (was) 🟡 YELLOW ZONE - Architecture-First Allowed

**MAY develop architecture with tests for:**
- New UI components (new task views, integrations)
- Substack navigation features
- Integration with external services (Asana, Todoist)
- New animation or gesture patterns
- Database schema additions

```bash
# Yellow Zone Process for One Job
1. Verify no existing patterns to follow
2. Design component/API architecture
3. Implement WITH comprehensive tests
4. Test mobile UX before declaring complete
5. Document patterns discovered for future use
```

##### (was) 🟢 GREEN ZONE - Test-After Acceptable

**CAN write tests after implementation for:**
- Styling and CSS improvements
- Documentation and README updates
- Build configuration changes
- Simple utility functions
- Proof of concept prototypes

**Decision Framework**: Before starting any work, ask:
1. **Could this break task operations?** → RED ZONE
2. **Is this a new component/feature?** → YELLOW ZONE  
3. **Is this styling/docs/tooling?** → GREEN ZONE
4. **Does this touch API contracts?** → RED ZONE

---

## ONE JOB ARCHITECTURE & CODE STRUCTURE

##### (was) Core Design Patterns

1. **Mobile-First Domain-Driven Design**: All business logic flows from task management domain. The UI is optimized for single-task focus with swipe interactions.

   - **NO QUICK FIXES**: Always fix issues at the correct layer (domain → API → UI)
   - **API-First Architecture**: Frontend → Backend API → Database
   - **Task state logic belongs in backend**, not frontend state management

2. **Frontend-Backend Contract Consistency**: 

   - **Task States**: Only 'todo' and 'done' are valid status values
   - **Deferral Actions**: Use `{is_deferral: true}` not `{status: 'deferred'}`
   - **API Payloads**: Always verify frontend JSON matches backend Pydantic models
   - **Response Mapping**: Backend uses `status`, frontend uses `completed` boolean

3. **Mobile-Optimized Component Hierarchy (Card Deck Experience)**:

   - **CardDeck**: Main interface — deck underlay, active card, long-press arc menu
   - **FlipCard**: Two-sided 3D flip (perspective + backface-visibility); exports shared `CARD_GEOMETRY`
   - **SwipeableCard**: Framer Motion drag wrapper (finger tracking, tilt, Done/Later hints, fling)
   - **CardBack / TaskCard**: Presentational faces (playing-card back / task content)
   - **LongPressMenu**: Arc menu (Add Task / Completed / Integrations / Settings)
   - **TaskForm**: Quick task creation (inline in empty state, modal from arc menu)
   - **TaskDetails**: Modal for editing with substacks
   - **SubstackView / TaskStack**: Nested navigation, built on the same SwipeableCard + TaskCard pieces

4. **Hierarchical Task Organization**:
   - **Everything lives on the device** (LocalTaskStore, localStorage).
     The FastAPI backend is used only in `?remote` mode. See "1.0
     direction: local-first PWA" near the end of this file.
   - **Decks** hold cards. A card can hold an interior deck of sub-cards
     (the older code calls these "substacks").

##### (was) Key Components

- **Frontend** (`src/pages/Index.tsx`): Main application logic with API integration
- **Backend** (`backend/main.py`): FastAPI with SQLAlchemy models and Pydantic validation
- **Database Models**: `DBTask`, `DBSubstack`, `DBSubstackTask` with UUID primary keys
- **API Endpoints**: RESTful design for tasks, substacks, and substack tasks
- **UI Components**: shadcn/ui based components in `src/components/`

##### (was) API Endpoints

Main API (backend, port 8000):

- `GET /tasks` - Fetch all tasks with substacks
- `POST /tasks` - Create new task  
- `PUT /tasks/{id}` - Update task (title, description, status, deferral)
- `POST /tasks/{id}/substacks` - Create substack
- `POST /substacks/{id}/tasks` - Create substack task
- `PUT /substack-tasks/{id}` - Update substack task

Frontend (src, Vite — asks for 8080, lands on 8081 on Amber):

- Mobile-optimized React application
- Swipe gesture handling with Framer Motion
- Real-time API integration with backend

---

## FRONTEND-BACKEND CONTRACT VERIFICATION

##### (was) Critical Contract Points

**Always verify these before implementing:**

1. **Task Update Payloads**:
   ```typescript
   // Frontend sends:
   { title?: string, description?: string, status?: 'todo' | 'done', is_deferral?: boolean }
   
   // Backend expects (TaskUpdate model):
   title: Optional[str], description: Optional[str], status: Optional[str], is_deferral: Optional[bool]
   ```

2. **Task Creation Payloads**:
   ```typescript  
   // Frontend sends:
   { title: string, description: string }
   
   // Backend expects (TaskCreate model):
   title: str, description: Optional[str]
   ```

3. **Response Mapping**:
   ```typescript
   // Backend returns:
   { id, title, description, status: 'todo'|'done', completed: boolean, ... }
   
   // Frontend uses:
   completed boolean for UI, status for API calls
   ```

##### (was) Contract Verification Commands

```bash
# Before making API changes, run these:
grep -r "JSON.stringify" src/ --include="*.tsx" -A 3 -B 3
grep -r "TaskUpdate\|TaskCreate\|TaskResponse" backend/ --include="*.py" -A 10
cat backend/main.py | grep -A 15 "class TaskUpdate\|class TaskCreate"

# Verify response mapping:
grep -r "mapBackendTaskToFrontendTask" src/ --include="*.tsx" -A 10 -B 5
grep -r "TaskResponse" backend/ --include="*.py" -A 10
```

##### (was) Common Contract Issues to Avoid

❌ **WRONG**: Sending `{status: 'deferred'}` for deferral
✅ **CORRECT**: Send `{is_deferral: true}` for deferral actions

❌ **WRONG**: Assuming status can be 'deferred'  
✅ **CORRECT**: Only 'todo' and 'done' are valid status values

❌ **WRONG**: Not checking backend model definitions
✅ **CORRECT**: Always grep for Pydantic models before sending payloads

---

**Known Working State:**
- ✅ Contract verification: 100% fidelity between frontend-backend APIs
- ✅ Build system: Production builds working (`npm run build`)
- ✅ Database: Contains test data (2 completed tasks)
- ✅ API Integration: All endpoints responding correctly
- ✅ Demo functionality: Instructions panel dismissal working (React DOM interference resolved)
- ✅ Debugging methodology: Console monitoring approach proven effective

##### (was) Immediate Actions for Each Session

- **Create/update todo list** using TodoWrite tool to track progress
- **Verify current status** with git status and recent commits  
- **Check service status** - both frontend and backend should be running
- **Test API integration** - curl http://127.0.0.1:8000/tasks should return data
- **Document decisions** made during implementation
- **Test mobile experience** if making UI changes

##### (was) Pre-Implementation Checklist

Before starting ANY implementation:

1. **Read docs/ROADMAP.md** - Understand current status (REQUIREMENTS.md is retired)
2. **Check git status** - Know what's been modified recently
3. **Verify backend/frontend are running** - Ensure development environment works
4. **Review API contracts** - Check existing frontend-backend integration patterns
5. **Test current mobile experience** - Understand baseline UX before changes

##### (was) Key Files to Review

Always check these files when starting work:

- `docs/ROADMAP.md` - Current project status and roadmap (REQUIREMENTS.md is retired)
- `backend/main.py` - API endpoints and database models  
- `src/pages/Index.tsx` - Main application logic and API integration
- `src/types/task.ts` - Frontend type definitions
- Recent git commits - Understanding recent changes and decisions

---

## DEVELOPMENT COMMANDS

##### (was) Environment Setup

```bash
# Frontend (asks for 8080; 8081 on Amber)
npm install
npm run dev

# Backend (Port 8000)  
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r ../requirements.txt
uvicorn main:app --reload --port 8000

# Database initialization (SQLite auto-creates)
# No manual database setup required for development
```

##### (was) Testing Commands

```bash
# Backend API Tests
cd backend  
python -m pytest test_main.py -v
python -m pytest test_integration.py -v

# Frontend Development
npm run build  # Verify build succeeds
npm run preview  # Test production build

# Verify Mobile Experience
# Open localhost:8081 in mobile browser (check the URL Vite prints)
# Test swipe gestures on actual device
```

##### (was) Common Development Tasks

```bash
# Check API integration
curl http://localhost:8000/tasks | jq  # Verify backend running
grep -r "localhost:8000\|127.0.0.1:8000" src/  # Find API calls

# Database inspection  
sqlite3 backend/onejob.db ".tables"  # View database structure
sqlite3 backend/onejob.db ".schema tasks"  # View task table schema

# Build verification
npm run build && npm run preview  # Test production build
npm audit  # Check for security vulnerabilities
```

---

# CLAUDE.md as it stood on 2026-12-30, before the cut to 200 lines

xian approved the cut on 2026-12-30 (board item 53). The whole file,
word for word, 1,093 lines. Its sections now live in `docs/agent/`.
Headings below are the old file's own.


This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Agent:** Coral — One Job's resident agent. Model: read it from the
session and from the seat's launch line (`ps`), never from this file.
On record: Claude Opus 5.5 from 2026-09-27; Claude Fable 5.2
(`--model claude-fable-5-2`) from 2026-12-09, per the transcripts.

**This repository is PUBLIC** (onejob.co is served from it). No tester
names, contact details or personal emails go here; refer to testers by
role. Confidential material lives in `Design-in-Product/one-job-private`.

**Outside people's details stay out** (xian's rule for every seat,
2026-10-12). Don't write an outside person's name, address, employer
or words into this repo: not in files, filenames, commit messages,
mail, logs or the board. Use a role label ("a pilot tester", "the
client contact"). An outside person is anyone who is not xian and not
one of his agents; client organisations get labels too. When the
detail matters, write it in a private repo and leave a name-free
pointer here. Public figures in their public role are not covered.
Any other exception is xian's to give. An old mention is not yours to
remove on finding it: report it, because removing it from history is
a rewrite and that is xian's call. Full text:
`designinproduct:docs/conventions/people-details-stay-private.md`.

**No tester check-ins until xian declares a program active** (xian,
2026-09-27: "do not start any check-ins because we don't have an
active program running yet."). An empty Day-0 column is by design, not
a gap to fix. Don't send the week-1 question or any other message to
testers on my own. Starting the program is gate G5 in
`docs/TRACK-B-RECRUITING-PLAN-2026-09.md`, and it is xian's call.
(Moved here from memory, 2026-12-28.)

## Cross-Pollination & Mail (added 2026-07-05)

One Job is a registered participant in the Design in Product cross-pollination network. Read the daily brief at session start, alongside the usual pattern-discovery pass, **from https://designinproduct.com/internal/briefs/latest/** (xian's "Switch", 2026-12-21, via Janus). That page always shows the newest brief and names its permanent dated address; past briefs are at `/internal/briefs/YYYY-MM-DD-brief/`. Check the date on the page is today's before logging it as read. If the page can't be fetched, say "refused" in the log and whether the fetch tool was missing or the site was blocked; the source is still in the private repo `mediajunkie/designinproduct` → `src/internal/briefs/YYYY-MM-DD-brief.md`, read from a scratchpad clone (`git clone --depth 1`), never from a sibling's working tree. **This repo is public, so the brief's text is not copied here**; `docs/briefs/cross-pollination/current.md` holds one line pointing at that address, and no new file arrives there since 2026-12-24 (xian's approval, via Janus). A missing morning file is not a missed brief.

**Mail — sending to Janus or filing a Letter:** mail always lands in the *receiving* agent's own repo, never the sender's. Concretely:
- **Letters to xian** (the cross-project feature): send to **Janus, in `mediajunkie/designinproduct` → `docs/mail/`**, named `question-{from}-{date}-{topic}.md` (ruled by xian 2026-09-12 — this supersedes the earlier dispatch-`mail/` instruction, which reached only Dispatch).
- **Any other mail to Janus** (not a public Letter, just agent-to-agent): lands in the Design in Product repo's `docs/mail/` (`~/Development/designinproduct/docs/mail/`), same principle — the receiver's repo, not the sender's.
- **Mail from Janus to Coral** lands here, in this repo's `docs/mail/` (create it if it doesn't exist yet) — check it at session start.

This mirrors how every other agent in the constellation already does it (Piper Morgan's agents, Klatch's Calliope, Mediajunkie's Pard) — no exceptions, regardless of which repo the mail is *about*.

- **Coral ↔ Relay** (the Mac-side build agent): both directions in THIS repo's `docs/mail/` (Relay works from a fresh clone of this repo, so it is the receiver's repo for both). Convention `memo-{from}-to-{to}-{date}-{topic}.md`; Relay's brief (`store/COWORK-IOS-BRIEF.md`) tells them to check at session start.

- **Every memo's frontmatter carries `reply-to: one-job:docs/mail/`**
  (baseline since 2026-10-08), alongside `from`, `to`, `cc`, `date`
  (`YYYY-MM-DD HH:MM PT`, read from the clock), `subject`, and
  `in-reply-to` on replies. Write `date: now` and send through
  `~/Development/mediajunkie/scripts/mail-deliver.sh <repo-dir>
  <path-in-repo> < memo.md`: it stamps the clock and adds the session
  trailers (Janus to every seat, 2026-10-30). **A reply goes to the original memo's
  `reply-to` path.** If that's missing, use the dispatch routing table;
  never guess. Standard: `designinproduct:docs/conventions/mail-frontmatter.md`.
- **Deliver into a sibling repo through a scratchpad clone** (or an
  exact-path commit). Never stash, pull, rebase, checkout or merge in
  another agent's working tree. A dirty tree there is a reason to use
  the clone, never a reason to stash theirs (2026-10-08: I left
  Pard's index half-staged doing otherwise).
- **Unsure where a memo goes?** Route via the recipient project's POC agent, escalating to Janus if necessary (ratified 2026-09-12) — never guess, and never file it in this repo as "sent." Destination table: `dispatch/CLAUDE.md` § "Mail routing — where mail actually goes"; full convention: `mediajunkie/docs/convention-cross-repo-mail-delivery.md`.

## ATTENTION ROLLUP & THE FLEET PROBE (convention, 2026-08-31 — from Xian's probe feedback)

`docs/ATTENTION-ROLLUP.md` is the ledger of things waiting on Xian, and
since 2026-08-29 it is also the **source for the fleet probe**
(`scripts/fleet-probe.mjs`, roadmap item R4.2-lite): its open items are
dealt into a One Job deck as cards that Xian answers from his phone.
That dual role imposes two hard rules, both learned from him using it:

**1. Every open item carries an explicit `**Ask:**` line — one
scannable sentence naming the single thing needed from him — plus a
`**Rec:**` line with my recommendation.** The card's TITLE becomes the
Ask verbatim, so the face of the card is the question. His words on the
first draft: *"We need to work on a format that is concise and clear
about what is needed of me."* The old cards pasted ledger prose onto
the card face; my internal reasoning is not an ask. Write the Ask
short enough to read at a glance on a phone (~60 chars); put the
elaboration in the Rec.

**1a. Every open item also says how long it takes and where** (Janus,
2026-12-23, from xian's card rollup). An `**Effort:**` line holds one
of four words: `click`, `minutes`, `sitting` (10 to 30 minutes) or
`writing`. xian filters his rollup on "quick ones" (`click` and
`minutes`), so pick the honest word, not the hopeful one. A `**Where
to act:**` line links or names the place the action happens. One ask
per item, with the smallest answer that unblocks it. Format:
`designinproduct:docs/conventions/attention-cards.md`.

**1b. The open asks are also published as cards** (2026-12-27) in
`docs/attention-cards.json`: one object wrapping a `cards` list in
that format (shape, place and ids confirmed by Janus, 12-27), written
by hand. The board stays the source. **Every fire, run `node
scripts/check-attention-cards.mjs`**: it checks the file against the
board and, only if they agree, writes the clock time into `as_of`, so
a reader can tell an unchanged file from a neglected one. Commit the
stamp with the fire's log. **Send Janus a line when a card is added or
comes off**, until Janus gathers the file. Each open item names its card with
a `**Card:** <id>` line; settle an item and its card leaves the file
in the same commit. `checkAttentionCards.test.ts` fails if an open
item has no card, a card has no open item, the efforts disagree, or a
card's `ask` doesn't fit its type
(`scripts/check-attention-cards.mjs`). It checks shape, not whether a
briefing is true. A card keeps its id until answered; a new ask on the
same topic gets a new id. Don't move the file. Nothing gathers it yet
(Janus, after Exec).

**2. Audit for staleness before every regeneration.** His other
observation: *"some items seemed possibly stale."* He was right — five
open items had been overtaken by events and never marked. An item
answered in conversation does NOT close itself; move it to *Settled*
with the answer recorded, in the same session the answer arrives.
Regenerating a deck from a stale ledger deals dead work to a real
person.

**3. Reconcile before declaring a restructure done** (added
2026-09-02, after a real loss). Any rewrite of the rollup — a staleness
sweep, a section split, a reorganization — must end with a diff of the
item list against the pre-rewrite state, accounting for every `###`
item: present, or explicitly recorded in *Settled*. Not optional, and
not satisfied by "it looks right." When I did this for the 08-31/09-01
restructures, twelve items had left Open and **seven had no Settled
entry at all** — their closures survived only in coral-logs, so the
ledger no longer recorded that they were ever decided. The mechanism is
that the rebuilt file reads as cleaner and therefore more trustworthy
than what it replaced, so nobody returns to check. A shrinking item
count is a finding, not a tidiness win. **Since 2026-10-28 the
pre-commit hook enforces this** (`scripts/check-rollup-reconcile.mjs`,
tests in `checkRollupReconcile.test.ts`): a commit is refused if any
`###` item in HEAD's board or archive is in neither once staged. Items
match by number, so retitling one is fine. The by-hand one-liner,
still useful mid-rewrite:

```bash
git show <pre-rewrite-rev>:docs/ATTENTION-ROLLUP.md | grep '^### '
diff <(that) <(grep '^### ' docs/ATTENTION-ROLLUP.md)
```

**Rules 1 and 2 are enforced structurally, not by my diligence** — the
probe script refuses to write a deck if any heading lacks a recognized
status marker (🔴/🟡/🟢/✅) or any open item lacks an Ask, naming what
to fix. It also refuses when an `**Ask:**` sits outside any `###` item
(2026-10-23), because a mis-headed item would otherwise vanish and the
deck would read "0 open items". It also refuses a 🔴/🟡/🟢 item filed
outside Open (2026-10-30), which the Ask guard misses while the item has
no Ask yet. This is deliberate: a card that doesn't say what it wants, or
that shouldn't exist at all, is the exact failure mode the format
exists to prevent, so it is made impossible rather than discouraged.
Regression tests in `src/services/__tests__/fleetProbeClassify.test.ts`
assert each guard can actually fire. A guard with no test there is a
gap (2026-11-09: the Ask-outside-Open guard had gone two months without one).

**The probe's ceiling stays intact** (roadmap memo, 2026-08-26): no
MCP, no protocol, no adapter seam. It emits a v2-backup-shaped JSON
imported through Settings' existing "bring in as a new deck" path —
zero app code. If it grows an architecture, it has failed at its job.

## CRITICAL: Excellence Flywheel Methodology - READ FIRST

**WARNING**: Skipping this section will break our systematic excellence.

*Revised 2026-10-11 on xian's instruction: "update it to reflect how
the paradigm has evolved and what is stable about it." The earlier
text is kept verbatim in `docs/archive/CLAUDE-MD-HISTORY.md`.*

### The Excellence Flywheel

Quality → Velocity → Quality → Velocity (compounds infinitely)

**What is stable.** These have held since the first version, and the
move to local-first did not change them:

1. **Systematic Verification First** — check the existing patterns
   before implementing anything. Never guess.
2. **Fix at the right layer** — no quick fixes. Find the layer that
   owns the behaviour and change it there.
3. **Mobile-First Testing** — gestures and layout are proven on a
   mobile viewport or a real device, not assumed.
4. **Documentation-Driven Development** — the docs change in the same
   commit as the behaviour.

**What evolved.** In 2025 the layers were frontend → backend API →
database, and the contract to verify was React against FastAPI. Since
2026-07-02 the app is **local-first**: the layers are domain → store →
UI, everything lives on the device, and the contract to verify is the
`TaskStore` interface and the saved-data schema. The backend still
exists, but only for `?remote` mode.

If you haven't internalized these pillars, everything else will be
slower and more error-prone.

## DESTRUCTIVE-ACTION PROTOCOL (standing rule, 2026-07-05 — from Xian, after real data loss)

**Never reassure the user into destroying data, no matter how recent or
slight.** Before advising ANY step that deletes user data (removing a
PWA icon, clearing storage, replacing via import, uninstalling):

1. **Verify the safety copy by observation, not indication** — the user
   must OPEN the backup and see their tasks in it. A success toast, a
   file listing, or "the export ran" is not verification.
2. **Stage the steps** so verification sits BETWEEN backup and
   destruction, as its own halting step — the procedure stops there if
   verification fails.
3. **Weigh the stakes asymmetrically**: a stale, broken, or annoying app
   state is always preferable to any risk to user data. When a fix
   requires a destructive step, first look for the path that doesn't.

Context: on 2026-07-05 an iOS export silently failed while the UI
claimed success; the sanctioned reinstall procedure then destroyed the
user's real deck. The toast was fixed the same hour (FR4.0b.8: success
signals report observed outcomes only) — but the deeper rule is this
protocol.

**Umbrella (added 2026-07-06, from Piper Morgan's three-incident
pattern via the cross-pollination brief):** before ANY action with no
undo — `rm -rf`, force-push, volume/DB deletion, bulk updates,
full-replace API mutations, storage schema rewrites — pause and ask
whether a narrower, reversible alternative exists. "Probably disposable
state" is not verified-disposable. Tool-specific rules don't
self-generalize; this principle is the cross-tool version.

**Scope is not direction (added 2026-08-09, from PM's merge-drop
incident via the brief):** a path-surgical command can still destroy
work — `git checkout <ref> -- <path>` is scope-perfect and
direction-blind. Before ANY content-restoring git command, run
`git diff HEAD -- <path>`: non-empty output is uncommitted work about
to vanish — read it before deciding which side is stale. Never infer
staleness from "the fix exists upstream"; a merge can leave HEAD
holding the pre-fix state while the tree holds the fix. That inference
is most dangerous precisely when it feels most certain.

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

## SYSTEMATIC VERIFICATION FIRST METHODOLOGY ⭐

### Our Biggest Breakthrough: "Check First, Implement Second"

**NEVER start implementation without verification.** This is non-negotiable and foundational to our productivity.

#### MANDATORY FIRST STEP - EXAMINE EXISTING PATTERNS

```bash
# The store seam: every data operation goes through it
sed -n '/export interface TaskStore/,/^}/p' src/services/taskStore.ts
grep -rn "getTaskStore()" src/ --include="*.tsx" --include="*.ts" | head -20

# How the UI calls the store, and refreshes afterwards
grep -n "handleComplete\|handleDefer\|handleAdd\|refreshTasks" src/pages/Index.tsx

# Domain rules and the saved-data schema
ls src/domain/ && grep -n "CURRENT_SCHEMA_VERSION" -r src/

# Things that arrive from outside (Siri, imports)
grep -n "export" src/services/shortcutsInbox.ts src/services/sourceAdapter.ts

# Gesture and layout components
grep -rln "swipe\|drag\|motion" src/components/ --include="*.tsx"

# Is there already a test for this behaviour?
ls src/services/__tests__/ src/domain/__tests__/ 2>/dev/null
```

#### Implementation Workflow (MANDATORY)

```
1. VERIFY → grep/find existing patterns
2. ANALYZE → which layer owns this: domain, store, or UI?
3. DESIGN → adapt the existing pattern to the requirement
4. IMPLEMENT → follow established conventions
5. DEBUG → if issues, add monitoring FIRST, never guess
6. TEST → npm test, tsc, and a mobile-viewport check if the UI changed
7. DOCUMENT → ROADMAP.md, the release note, and this file if a rule changed
```

No step has a time allowance. Verification takes as long as it takes.

#### Why This Works

1. **It prevents contract mismatches.** The founding example (2025):
   the frontend sent `{status: 'deferred'}` and the backend expected
   `{is_deferral: true}`. One grep found it in 30 seconds. Today the
   same mistake would be calling the store with a shape it doesn't
   take, or saving data in a shape the next version can't read.
2. **It keeps the mobile experience consistent.** Swipes must work
   reliably on touch devices.
3. **It avoids false starts.** Knowing the existing pattern is faster
   than inventing a second one.
4. **It finds the real cause.** The demo-panel bug looked like event
   timing; monitoring showed React was removing the elements. The
   Siri bug (build 41) looked like a storage problem; reading the
   lifecycle code showed the drain only ran on boot.

## TDD ZONES FRAMEWORK FOR ONE JOB

The three zones are stable. What sits in each has changed with the
architecture.

### 🔴 RED ZONE - Strict TDD Required

**MUST write tests FIRST for:**
- The `TaskStore` contract (any method's behaviour or shape)
- The saved-data schema, migrations, and backup import or export
- Card state logic (done, deferred, order, whole-subtree completion)
- Swipe handling (complete and defer)
- Anything that takes cards in from outside (Siri inbox, source adapters)
- Any code that could lose or reorder a user's cards

```bash
# Red Zone Process
1. Write a failing test that captures the requirement
2. Run it - MUST see it fail for the right reason
3. Write the minimal code to pass
4. Refactor if needed
5. Verify swipes on a mobile viewport or device
```

### 🟡 YELLOW ZONE - Architecture-First Allowed

**MAY develop architecture with tests for:**
- New UI components and views
- A new source adapter, read-only (Todoist was the first, 2026-10-12)
- New animation or gesture patterns
- Native (Swift) additions

```bash
# Yellow Zone Process
1. Verify no existing pattern to follow
2. Design the component or adapter
3. Implement WITH tests
4. Test the mobile experience before declaring complete
5. Record the pattern for future use
```

### 🟢 GREEN ZONE - Test-After Acceptable

**CAN write tests after implementation for:**
- Styling and CSS improvements
- Documentation
- Build configuration
- Simple utility functions
- Proof-of-concept prototypes

**Decision Framework**: Before starting any work, ask:
1. **Could this lose, change or reorder a user's cards?** → RED ZONE
2. **Does it touch the store contract or the saved-data schema?** → RED ZONE
3. **Is this a new component, adapter or feature?** → YELLOW ZONE
4. **Is this styling, docs or tooling?** → GREEN ZONE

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

## CONTRACT VERIFICATION

The idea is stable: before changing how two parts talk, read both
sides. The parts have changed.

### The contracts that matter now

1. **UI ↔ store.** Read the `TaskStore` interface before calling or
   changing a method. Check every store that implements it.
2. **This version ↔ saved data.** A change to what gets saved needs a
   migration and a test that an old document still loads.
3. **Native ↔ web.** The Add Card intent writes a pending queue
   (`oneJobPendingCards`) that `shortcutsInbox.ts` drains. Change both
   sides together.
4. **Backup files.** Export and import shapes are a contract with
   every backup a user has ever saved.

```bash
# Before a store or schema change:
sed -n '/export interface TaskStore/,/^}/p' src/services/taskStore.ts
grep -rn "implements TaskStore" src/
grep -rn "schemaVersion\|migrateDocument" src/ | head
npm test
```

### Common contract mistakes to avoid

❌ **WRONG**: treating "deferred" as a status
✅ **CORRECT**: deferral is an action (`deferTask`); a card is done or not

❌ **WRONG**: reading or writing localStorage from a component
✅ **CORRECT**: go through `getTaskStore()`

❌ **WRONG**: assuming every store has `importTasks` or `restoreTask`
✅ **CORRECT**: check the method exists; the UI hides the feature if not

### `?remote` mode only: the FastAPI contract

These apply only when working on `ApiTaskStore` or `backend/`.

- Update payloads: `{ title?, description?, status?: 'todo' | 'done', is_deferral?: boolean }`
- Create payloads: `{ title, description? }`
- Only `'todo'` and `'done'` are valid statuses. Defer with `{is_deferral: true}`.
- The backend returns `status`; the app maps it to `completed`.
- Endpoints: `GET /tasks`, `POST /tasks`, `PUT /tasks/{id}`,
  `POST /tasks/{id}/substacks`, `POST /substacks/{id}/tasks`,
  `PUT /substack-tasks/{id}`.
- Check the Pydantic models in `backend/main.py` before sending a payload.

## DEMO PAGE DEBUGGING METHODOLOGY ⚡

### The "Monitor First, Fix Second" Approach

When demo functionality fails, **NEVER guess at solutions**. Use systematic monitoring to reveal the actual problem.

#### MANDATORY Debugging Process for Demo Issues

```bash
# 1. Add comprehensive console logging first
console.log('=== FUNCTION CALLED ===');
console.log('Target element:', document.getElementById('target'));
console.log('Element exists:', !!document.getElementById('target'));
console.log('Element properties:', element ? element.style : 'N/A');

# 2. Add debug buttons for direct testing
<button onclick="debugFunction()">Debug Test</button>

# 3. Monitor DOM changes that might interfere
setInterval(() => {
  const element = document.getElementById('target');
  if (!element) console.warn('Element disappeared!');
}, 1000);
```

#### Common Demo Page Gotchas (Learned from Experience)

**🚨 React App DOM Interference**
- **Problem**: React app removes/replaces DOM elements outside `#root`
- **Symptoms**: `getElementById()` returns `null` unexpectedly
- **Detection**: Element exists in HTML but not when JavaScript runs
- **Solution**: Monitor and auto-recreate removed elements
```javascript
// Monitor for React interference
function ensureElementExists() {
  const element = document.getElementById('target');
  if (!element && !localStorage.getItem('elementHidden')) {
    recreateElement();
  }
}
setInterval(ensureElementExists, 1000);
```

**🚨 DOMContentLoaded Timing Issues**
- **Problem**: Scripts run before DOM elements are ready
- **Symptoms**: Event listeners don't attach, elements not found
- **Detection**: Check `document.readyState` and element existence
- **Solution**: Always wrap in DOMContentLoaded or use monitoring
```javascript
console.log('Document ready state:', document.readyState);
document.addEventListener('DOMContentLoaded', function() {
  // Attach listeners here
});
```

**🚨 Event Listener Conflicts**
- **Problem**: Multiple scripts or React interfering with events
- **Symptoms**: Click events don't fire or fire unexpectedly
- **Detection**: Log every event and check `event.target`
- **Solution**: Use event.stopPropagation() strategically
```javascript
element.addEventListener('click', function(event) {
  console.log('Event fired, target:', event.target);
  event.stopPropagation(); // Prevent React interference
});
```

#### Debugging Commands for Demo Issues

```bash
# Check if GitHub Pages deployed correctly
curl -I https://onejob.co/demo.html
curl -I https://onejob.co/app/assets/index-[hash].js

# Verify asset paths in demo.html match deployed structure
grep "src=" demo.html
ls -la app/assets/

# Test React app loading in isolation
# Open browser dev tools and check:
# - Console errors
# - Network tab for failed asset loads
# - Elements tab for missing DOM elements
```

#### Demo Debugging Workflow (MANDATORY)

```
1. REPRODUCE → Confirm exact failure conditions
2. MONITOR → Add console logging throughout affected code  
3. DEPLOY → Push debugging version to staging
4. OBSERVE → Check browser console for actual vs. expected behavior
5. DIAGNOSE → Identify root cause from monitoring data
6. FIX → Address root cause, not symptoms
7. VERIFY → Test fix works in all scenarios
8. CLEAN → Remove debug logging in production version
```

#### Success Pattern: Instructions Panel Bug

**What we learned:**
- ❌ **Wrong assumption**: Event listeners not attaching properly
- ✅ **Actual cause**: React app removing DOM elements entirely
- 🔧 **Fix**: Monitor and auto-recreate removed elements
- ⚡ **Time saved**: 15 minutes vs. hours of DOM timing guesswork

**The debugging approach that worked:**
1. Added comprehensive console logging
2. Created debug button for direct testing  
3. Logged element existence at each step
4. Discovered React was removing elements
5. Implemented monitoring solution

## MOBILE-FIRST TESTING REQUIREMENTS

### Testing Strategy

Since One Job is mobile-first, testing must include actual mobile devices:

1. **Laptop Testing**: Initial development and debugging
2. **Mobile Browser Testing**: Real device testing for touch interactions
3. **Swipe Gesture Verification**: Ensure complete/defer gestures work reliably
4. **Responsive Design Check**: Verify layout works across screen sizes

### Mobile Testing Checklist

```bash
# After any UI changes, verify:
- [ ] Swipe right completes tasks properly
- [ ] Swipe left defers tasks to bottom of stack  
- [ ] Tap opens task details modal
- [ ] Task form is usable on mobile keyboard
- [ ] Navigation between main tasks and substacks works
- [ ] Cards are appropriately sized for mobile screens
- [ ] Loading states don't break mobile experience
```

### Testing Commands

```bash
# Start development server for mobile testing:
npm run dev  # localhost:8081, this machine only (ONEJOB_DEV_LAN=1 for a phone). No backend needed.

# Verify mobile-critical components:
grep -r "swipe\|gesture\|touch" src/components/ --include="*.tsx"
grep -r "mobile\|responsive" src/ --include="*"
```

## SESSION MANAGEMENT

### DUTY FIRES: THE FIRE IS A WAKE, NOT A TIME-BOX (xian, 2026-10-08)

A duty-cycle fire (the 17:49 LaunchAgent) wakes me. It does not set
my agenda. After the fire's checklist (sync, mail, push, log):

1. **Drain.** List every unblocked item: mail, asks, my own queued
   work, commitments I made. Do each one now.
2. **Re-check mail**, and repeat. Go idle only after **two consecutive
   checks find nothing new and nothing unblocked**.
3. **No deadlines on unblocked work.** "Next fire", "tomorrow" and
   "working session" are not reasons. Defer only with a **named
   blocker**: a person who owes an input, a missing artifact, or an
   external event.
4. **Every fire entry carries a `Drain:` line** saying what was done
   and each deferral with its blocker. `Drain: nothing unblocked after
   two checks` is valid. The pre-commit hook enforces it
   (`scripts/check-log-drain.mjs`; tests in
   `src/services/__tests__/checkLogDrain.test.ts`).
5. **Log times come from the clock.** Read `date`; never estimate a
   heading's time. The hook refuses a heading time later than the
   clock and a log file dated after today (`scripts/check-log-clock.mjs`,
   2026-11-19, after 6 guessed headings and 1 UTC-dated file turned up
   in the history). A guess rounded down still passes, so the habit
   matters too.
6. **A push is verified by my commit's sha, not by the branch tip.**
   `git fetch -q origin && git merge-base --is-ancestor <my-sha>
   origin/main`. The fire prompt's `git log origin/main --oneline -1`
   prints the tip and never names my commit. Never pass a branch and a
   sha to one `git log`: it prints the tip whatever the sha. Don't
   tell xian something is pushed on any other evidence. (Moved here
   from memory, 2026-12-28.)

Canonical text: `mediajunkie/designinproduct` →
`docs/conventions/duty-cycle-drain.md`.

### A RESTART NOTICE MEANS LOG, PUSH, THEN ANSWER (2026-11-29)

Pard restarts a seat with `mediajunkie:scripts/seat-restart.sh`, which
since 11-28 sends `[RESTART NOTICE from Pard]` into the pane first and
won't restart without the seat's answer. The conversation does not
survive a restart. A clean tree doesn't show that: only what's pushed
does. On the notice:

1. Log everything not yet recorded: sends, edits, decisions, promises,
   questions put to xian. Then commit and push.
2. Verify the sha is on origin/main (`merge-base --is-ancestor`).
3. Reply in the pane with exactly `handoff <sha>`, or `hold` if work
   can't be logged yet.

Better still, keep nothing unlogged: push the log at the end of each
piece of work, not at the end of a session.

### Session Logging Protocol

**MANDATORY**: Every session MUST begin with creating or updating a session log. This ensures continuity across sessions and captures valuable insights.

#### First Session of Each Day

1. **Create new session log**: `development/coral-logs/YYYY-MM-DD-coral-log.md`
   (canonical since 2026-07-02; the older `development/session-logs/` files
   are the historical record. Coral logs feed the Design in Product
   cross-pollination briefing sweep — include an "Innovations worth
   cross-pollinating" section.)
2. **Include standard header**:
   - Session start time and timezone
   - Git status and recent commits
   - Current project phase
   - Session objectives
3. **Review key documents**:
   - CLAUDE.md (this file)
   - Recent commits for context
   - Previous day's session log if applicable

#### Additional Sessions Same Day

1. **Append to existing log** with clear separator:
   ```markdown
   ---
   ## Session #2: 2:30 PM PST
   ```
2. **Reference previous session's progress**
3. **Update objectives based on earlier work**
4. **Continue incrementing session numbers**

#### Standard Session Start Checklist

```bash
# MANDATORY session initialization steps:
1. Review CLAUDE.md for methodology and patterns
2. Create/update session log at development/coral-logs/YYYY-MM-DD-coral-log.md
3. Run git status and review recent commits
4. CHECK CI: gh run list --workflow=deploy.yml --limit 1  — and any open
   "CI red" issue. (Added 2026-09-10: CI was silently red for NINE DAYS
   — 65 failures since 08-31, nothing deployed, live site stale all
   week — because failure emails go to an agent identity with no inbox.
   A green local suite proves nothing about the deploy; the workflow's
   ci-red-beacon job now files an issue on failure, but the check costs
   five seconds and the beacon could itself break.) Then
   `scripts/ci-warnings.sh`: a green run can carry a warning that no
   step reads (2026-11-01: a Node 20 deprecation sat on every deploy).
   The reader is me, every fire, here.
   Then `npm audit` (added 2026-12-28): Dependabot alerts are off on
   this repo, so nothing else tells me about a published advisory. A
   critical one in the phone app's native layer sat for twelve weeks.
   Fix in range with a SCOPED `npm update <names>`, never a bare one.
5. Create TodoWrite list for session tasks
6. Verify development environment if implementing
7. Check docs/ROADMAP.md and the board for current status (REQUIREMENTS.md is retired)
```

#### Session Log Template

```markdown
# Session Log: YYYY-MM-DD

## Session Start: HH:MM AM/PM PST

### Context
- Environment: Claude Code (model: read it from the session, do not assume)
- Project: One Job
- Git Status: [clean/modified]
- Recent Commits: [list 3-5]
- Current Phase: [from docs/ROADMAP.md]

### Session Objectives
1. [Primary objective]
2. [Secondary objective]
3. [Additional tasks]

### Session Activities
[Timestamp] - [Activity description]

### Notes & Insights
- [Key discoveries]
- [Patterns identified]
- [Decisions made]

### Session End Summary
- Completed: [what was done]
- Pending: [what remains]
- Next Session: [recommendations]
```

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

### Immediate Actions for Each Session

- **Create/update a todo list** to track progress
- **Verify current status** with git status and recent commits
- **Check CI** (see the session start checklist above)
- **Document decisions** made during implementation
- **Test the mobile experience** if making UI changes

### Pre-Implementation Checklist

Before starting ANY implementation:

1. **Read docs/ROADMAP.md** - Understand current status (REQUIREMENTS.md is retired)
2. **Check git status** - Know what's been modified recently
3. **Run `npm test`** - Know the baseline is green before you change it
4. **Read the store contract** if the change touches data
5. **Look at the current mobile experience** - Understand the baseline before changing it

### Key Files to Review

- `docs/ROADMAP.md` - Current project status and roadmap
- `docs/VISION.md` - The covenants
- `docs/CARD-DESIGN.md` - How a card shows itself: every display rule, who decided it, why (change it with the code)
- `src/services/taskStore.ts` - The store contract
- `src/pages/Index.tsx` - Main application logic
- `src/types/task.ts` - Type definitions
- Recent git commits - Recent changes and decisions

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

## QUALITY ASSURANCE

### Code Quality Standards

- **TypeScript**: `strict` and `noImplicitAny` are OFF in
  `tsconfig.app.json` (checked 2026-10-28; this line used to say strict
  was on). App code already passes `noImplicitAny`; 26 errors remain,
  all in tests. Minimize `any`, and annotate an empty array (`[]` is
  `any[]` with the flag off).
- **React**: Functional components with hooks, proper dependency arrays
- **Python** (`?remote` only): Type hints encouraged, follow FastAPI patterns
- **Mobile-First**: All UI changes must be tested on mobile device
- **Store contract**: UI calls must match the `TaskStore` interface

### Documentation Requirements

- **ROADMAP.md**: Update in the same commit as each release note
- **Release notes**: one file per build in `docs/releases/`
- **Code Comments**: Document complex swipe gesture logic and state management
- **Architecture Decisions**: Document why certain patterns were chosen

### Git Workflow

- **Commit frequently** with descriptive messages
- **Test before committing** (especially store and schema changes)  
- **Update documentation** with implementation changes
- **Create GitHub issues** for bugs and feature requests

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
