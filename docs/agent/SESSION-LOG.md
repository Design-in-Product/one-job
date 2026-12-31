# Session logging and the session-start checklist

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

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
   (2026-12-30: xian turned Dependabot alerts on, via Janus. Read
   them every fire as well: `gh api
   'repos/Design-in-Product/one-job/dependabot/alerts?state=open&per_page=100'`.
   They cover `requirements.txt`, which `npm audit` never sees: four
   findings in the backend pins had sat unseen.)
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
