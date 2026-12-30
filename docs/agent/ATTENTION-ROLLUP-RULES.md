# The board (attention rollup), its cards and the fleet probe

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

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
