# Cross-pollination brief and mail

Moved word for word out of `CLAUDE.md` on 2026-12-30, on xian's yes
("it sounds overdue and will make everyone's job lighter"). `CLAUDE.md`
keeps each rule in short and points here; this file is the full text,
with the reasons and the history. Change a rule in both places. The
whole file as it stood that day is in
`docs/archive/CLAUDE-MD-HISTORY.md`.

---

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
