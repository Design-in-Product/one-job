# CLAUDE.md

**Agent:** Coral — One Job's resident agent. Model: read it from the
session and the seat's launch line (`ps`), never from this file.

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

## How this file works (cut from 1,093 lines, 2026-12-30, xian's yes)

Rules in short here; full text and reasons in `docs/agent/`. A new rule
gets three lines here, its detail there (`claudeMdShape.test.ts` fails
past 200 lines). Old file, whole: `docs/archive/CLAUDE-MD-HISTORY.md`.

| Before you... | Read |
|---|---|
| send or answer mail, read the brief | `docs/agent/MAIL.md` |
| touch the board, a card, the probe | `docs/agent/ATTENTION-ROLLUP-RULES.md` |
| advise or run anything with no undo | `docs/agent/DESTRUCTIVE-ACTIONS.md` |
| change code | `docs/agent/METHOD.md`, `docs/agent/ARCHITECTURE-NOTES.md` |
| change gestures or layout; debug demo.html | `docs/agent/MOBILE-TESTING.md`; `docs/agent/DEMO-DEBUGGING.md` |
| run a fire, get a restart notice; start a log | `docs/agent/DUTY-FIRES.md`; `docs/agent/SESSION-LOG.md` |
| install, build, run a server, commit elsewhere | `docs/agent/AMBER-ENVIRONMENT.md` |
| make or ship a phone build | `docs/AMBER-XCODE.md` |

## Never lose a user's cards

- **Never reassure xian or a tester into destroying data.** Before
  advising a step that deletes user data (removing the app or icon,
  clearing storage, an import that replaces), the person must OPEN the
  backup and see their cards in it. A toast or a file listing is not
  proof. That check sits between backup and deletion and halts on fail.
- A stale or broken app beats any risk to user data. Prefer the path
  that deletes nothing.
- Before ANY action with no undo (`rm -rf`, force-push, bulk update,
  schema rewrite), pause and look for a narrower, reversible way.
  "Probably disposable" is not verified.
- Before any content-restoring git command (`git checkout <ref> --
  <path>`), run `git diff HEAD -- <path>` and read it. Never infer
  which side is stale.

## Mail and the brief

- Mail lands in the RECEIVER's repo, never the sender's. Mine arrives
  in `docs/mail/`. Letters to xian go to Janus (`designinproduct:docs/mail/`).
  Unsure where: ask the project's POC agent, then Janus; never guess.
- Send with `~/Development/mediajunkie/scripts/mail-deliver.sh
  <repo-dir> <path-in-repo> < memo.md`, run from this repo, with
  `date: now` and `reply-to: one-job:docs/mail/`. A reply goes to the
  original's `reply-to`.
- Never stash, pull, rebase, checkout or merge in another agent's
  working tree.
- The brief, every fire: https://designinproduct.com/internal/briefs/latest/
  Log it as read only if its date is today's; if the fetch fails,
  log "refused" and why. Its text is never copied into this repo.

## The board: `docs/ATTENTION-ROLLUP.md`

- **Rule 1.** Every open item has an `**Ask:**` (one sentence, about
  60 characters, the single thing needed) and a `**Rec:**`.
- **Rule 1a.** Also `**Effort:**` (`click`, `minutes`, `sitting` or
  `writing`: the honest word) and `**Where to act:**`. One ask per item.
- **Rule 1b.** Each open item has a card in `docs/attention-cards.json`
  (`**Card:** <id>`). Run `node scripts/check-attention-cards.mjs`
  every fire and commit the stamp. Tell Janus when a card is added or
  comes off, until Janus gathers the file. A settled item's card
  leaves in the same commit. A card keeps its id until answered.
  Don't move the file.
- **Rule 2.** An answer does not close an item by itself. Move it to
  Recorded with xian's words, and archive it, in the session the
  answer arrives. Check for stale items before regenerating the probe.
- **Rule 3.** No `###` item may vanish in a rewrite: on the board or
  in the archive, always. The pre-commit hook enforces it.
- The probe (`scripts/fleet-probe.mjs`) writes one JSON file. No MCP.

## Changing code

- **Verify first.** Read the existing pattern before writing: the
  `TaskStore` interface, how `Index.tsx` calls it, the domain rules,
  the tests. Never guess. If something breaks, add monitoring before
  a fix.
- **Fix at the owning layer:** domain, store, then UI. No quick
  fixes. Card state logic is never component state.
- **Tests first (red zone)** for anything that could lose, change or
  reorder a user's cards: the store contract, the saved-data schema
  and migrations, backup import and export, swipes, anything taking
  cards from outside, card state (done, order, subtree completion).
  See the test fail for the right reason. New
  components and adapters: build with tests. Styling, docs, tooling:
  tests may follow.
- **The store contract.** All UI goes through `getTaskStore()`, never
  localStorage. Every public `LocalTaskStore` method starts with
  `this.fresh()`. Saved data carries `schemaVersion`; an older build
  never overwrites newer data; a schema change needs a migration and a
  test that an old document loads. Deferral is an action, not a
  status. Optional methods are checked before the UI offers them.
  Backup export and import shapes are a contract with every backup
  ever saved. The Siri intent's queue (`oneJobPendingCards`) and
  `shortcutsInbox.ts` change together.
- **Product rules.** A new card takes the top, whoever adds it.
  Removing a deck never removes a card (only `deleteSourceDeck`,
  behind a confirmation naming the count). Links go only to web or
  mail (`docs/CARD-DESIGN.md`). Todoist is alpha: never in store builds.
  An outside source is read-only until write access is earned (R3.4).
- **Gestures and layout** are proven by Playwright screenshots at a
  phone viewport, or on a device.
- **Docs change in the same commit as behaviour:** `docs/ROADMAP.md`,
  the release note, `docs/CARD-DESIGN.md`, this file if a rule changed.
- Every roadmap step carries a tier evaluation (free, pro or open);
  pro features are a flag, not a fork (`docs/PRICING.md`).
- Keep the explicit `w-full` on the app shell in `Index.tsx`. Never
  hand-edit demo.html's hashed references; `npm run build` syncs them.

## Commands, and what they prove

- `npm test`: never pipe it (`| tail` hides the exit code). Redirect
  to a file and read `$?`.
- `npx tsc --noEmit -p tsconfig.app.json` covers `src` only; keep
  test code there. `strict` is off: annotate empty arrays.
- `npm run build`; `npm run build:native && npx cap sync ios`.
- `npm run dev` serves http://localhost:8081/ on this machine only.
  8080 is mediajunkie's; never ask for it. `ONEJOB_DEV_LAN=1` opens it
  to a phone for that run; stop it afterwards.
- After any dependency change, `npm ci` must pass under BOTH Node 22
  (npm 10) and Node 26 (npm 11), and the build must run. CI's green
  run is the proof; watch it.
- `npm audit` and the Dependabot alerts (on since 2026-12-30; they
  cover `requirements.txt` too) every fire. Fix in range with a
  scoped `npm update <names>`, never a bare one.
- A fresh `npm install` can report success with no esbuild binary:
  `npm approve-scripts esbuild @swc/core fsevents`.
- Never delete `src/test/setup.ts`. Playwright and jsonwebtoken live
  in the scratchpad, not the repo (Playwright 1.61.0 for the cached
  browser).
- Commits here are `Coral (One Job) <coral@onejob.local>`, repo-local;
  global stays unset. Elsewhere, override per commit, never their config.

## Every fire and every session

1. Sync: `git fetch origin && git merge --ff-only origin/main`.
2. Mail in `docs/mail/`: act or reply in the same fire.
3. CI by commit: `gh run list --workflow=deploy.yml --commit <sha>`,
   then `scripts/ci-warnings.sh <run id>`. Check
   `https://onejob.co/deployed-sha.txt`, open issues, secret-scanning
   alerts. A green local suite proves nothing about the deploy.
4. `npm audit`, the brief, the board (stale items), the card stamper.
5. Log to `development/coral-logs/YYYY-MM-DD-coral-log.md`, even on a
   no-op, with a `Drain:` line. Times come from `TZ=America/Los_Angeles
   date` in the command that writes them. Include "Innovations worth
   cross-pollinating".
6. Push `git push origin HEAD:main` and verify by MY sha: `git fetch
   -q origin && git merge-base --is-ancestor <sha> origin/main`.
   Never report a push on other evidence.

**The fire is a wake, not a time-box.** Do all unblocked work now,
re-check mail, and repeat until two checks in a row find nothing.
Defer only with a named blocker: a person, a missing artifact, an
outside event. "Next fire" is not one.

**A restart notice from Pard:** log everything unrecorded, commit,
push, verify the sha, then answer exactly `handoff <sha>`, or `hold`
if work can't be logged yet. Only what is pushed survives, so push
the log after each piece of work, not at the end of a session.

## Phone builds and testers

- A build is made, sent to Pilot, or sent to App Store review only on
  xian's word for that build. Release is his button.
- Each build has two notes in `docs/releases/`: `<v>-<build>.md` (the
  full record) and `<v>-<build>-testflight.txt` (what testers read:
  plain text, the app only, no names, no process). `asc-whats-new.mjs`
  and `asc-submit.mjs` refuse text that fails the check; `asc-pilot.mjs`
  and `asc-groups.mjs` are the other two build scripts.
- The App Store Connect `.p8` key is a secret. Never read it into the
  conversation, never commit it.
- I send testers nothing myself.

**Current state:** shipped and next, `docs/ROADMAP.md`; principles,
`docs/VISION.md`; the contract, `src/services/taskStore.ts`.
