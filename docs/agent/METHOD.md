# Method: the flywheel, verification first, TDD zones, contracts, quality

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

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
