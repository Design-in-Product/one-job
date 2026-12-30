# The destructive-action protocol

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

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
