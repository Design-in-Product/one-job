# Duty fires and restart notices

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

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
