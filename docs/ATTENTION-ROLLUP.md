# One Job — what needs xian · v147 (2026-12-31)

**Cite as "Coral rollup v147".** One file, one URL:
https://github.com/Design-in-Product/one-job/blob/main/docs/ATTENTION-ROLLUP.md
Older items, settled decisions and history:
[`docs/archive/ATTENTION-ROLLUP-ARCHIVE.md`](archive/ATTENTION-ROLLUP-ARCHIVE.md).
The narrative is in `development/coral-logs/`.

## Where things stand

Three things are open for you. The first two are new, with dates of
Jan 31 and Jan 12; the third you have said waits:
- **China declarations (63):** two answers, both No, by your clicks
  in App Store Connect.
- **1.1.2 to App Store review (64):** the two age answers are set on
  the 1.1.2 record and go live when 1.1.2 is released.
- **UX walk (22):** step 4, going into a card. Step 3 is given; the
  question is in this item.

Done on 12-31: you released 1.1.1 to the App Store (60, archived).
Apple reads "READY_FOR_DISTRIBUTION" at 13:22 PST. Apple also approved
build 47 for the Pilot group.

Done on 12-31, on your "Yes, please." (61, archived): build 47 is in
the Pilot group. Apple's beta review read "WAITING_FOR_REVIEW" at
12:44 PST; the Pilot tester gets 47 when Apple approves it.

Done on 12-31: you ran the four phone checks on build 47 and said
"All four pass" (58, archived).

Done on 12-30: you looked at the rebuilt web app on your laptop and
said "Looks and acts right." (59, archived). Whether the installed
app was tried is not known.

Done on 12-30: CLAUDE.md cut from 1,093 lines to 200 on your yes (53,
archived). The full text moved word for word to `docs/agent/`; the
old file is whole in the history file. A test now fails if it grows
back or loses one of ten rules.

Done on 12-30, on your two yeses in session (56 and 57, archived):
build 46 is in the Pilot group, and Apple's beta review approved it
the same minute. Version 1.1.1 (46) is waiting for App Store review,
with release held for your button. When Apple answers I bring you
that as its own item. You also said the UX walk has to wait; item 22
stays open and I won't nudge it.

Also on 12-30: you ran the four phone checks on build 46 and all
passed (55, archived). You also said the tester note showed raw
markdown and talked about Janus and process. Fixed the same morning:
the note on 46 is now plain text about the app only, and the script
that sends it refuses anything else.

Done on 12-28: you approved phone build 46 (54, archived), which
carries a critical security fix for the layer under the phone app.
Coral made the build the same evening: 1.1.1 (46) is in TestFlight's
Internal group (3 testers), not in Pilot. Your check is item 55.

Done on 12-10: the history scan ran (52, archived). gitleaks read all
963 commits and flagged 3 lines; none is a secret. All three are the
same line in `docs/attention-briefing.html`: the name the page saves
its state under in the browser. GitHub's own scanner shows 0 alerts.

Done on 12-08: `?remote` now works only on the dev server, on your
"let's limit it" (51, archived). On onejob.co it is ignored, so it can
no longer show an empty deck.

Done on 12-07: build 1.1.1 (45) is in Internal and Pilot. Your Siri
test passed, steps 1 to 5; Apple approved it for outside testers within
minutes, and Pilot's 1 tester has it (50, archived). onejob.co/llms.txt is live on your yes, with no
license yet (through Janus and Duet).

Added on 12-01: 50 and 51 had been waiting on you in my logs since
11-25 and 11-27, but they weren't on this board, so your deck never
showed them.

Done on 10-28: Todoist write-back, on your approval (49, archived). A
card done here closes its task in Todoist at the next sync; undoing
it reopens the task. Alpha only (https://onejob.co/app/?alpha=on).

Done on 10-16: build 1.1.1 (44) is in the Pilot group on your "Pilot
44, yes" (36, archived), and Apple has approved it for outside
testers. Pilot has no testers yet, so nobody has received it.

How a card shows itself is now written down in one place, rule by
rule, with who decided each and why: [`docs/CARD-DESIGN.md`](CARD-DESIGN.md).

In progress, mine, nothing needed from you:

- **Todoist:** sync both ways for completion, at the alpha stage
  (https://onejob.co/app/?alpha=on). Known limits are in the design
  doc. It is not in a store build.

## Open

### 🔴 63. Two China mainland declarations need your clicks. Set both to No?
You said yes to "No to all four" (62, archived). The two age answers
are done on the 1.1.2 record (see 64). These two are left, and the
App Store Connect key can't reach them, so they are yours. The steps
come from Apple's help page as summarised to me; I have not seen the
screens, so a label may differ. Apple's page says No is for an app
that "does not offer these features", and it lists documents only
for a Yes. If either form asks for a document after a No, stop and
tell me. I can't read these back from Apple, so tell me what the
page shows afterwards (Apple's statuses include "Pending
Verification" and "Active"). Due verified by Jan 31, 2027. Apple's
page:
https://developer.apple.com/help/app-store-connect/manage-compliance-information/view-china-mainland-compliance-information/
**Steps:**
1. Sign in at https://appstoreconnect.apple.com/apps and open One Job.
2. In the sidebar, under General, click App Compliance.
3. Next to AI-Generated or Synthetic Content, click Edit, answer No, and save.
4. Next to Security Assessment, click Edit, answer No, and save.

**Where to act:** App Store Connect, with your sign-in. Then tell Coral
in session, or mark this item's card in your rollup.
**Since:** 2026-12-31
**Effort:** minutes (four steps, two answers; due Jan 31)
**Card:** onejob-apple-four-answers
**Ask:** Set the two China mainland declarations to No.
**Rec:** Do both in one sitting. Stop if a form asks for a document.

### 🔴 64. The age answers go live with 1.1.2. May build 47 go to App Store review?
The age rating was locked while no new version was in preparation
(your screenshot; the key's refusal). On your yes I created the 1.1.2
version record at 13:42 PT, with no build and nothing submitted, and set
Shared Location and Dating and Relationships to No on it. Read back
from Apple: both are No on the 1.1.2 record, and still unanswered on
the live 1.1.1 record. The page says changes "will be released with
your next app version", so I think the answers count only once 1.1.2
is released. I don't know whether Apple accepts answers on a pending
version for its Jan 12 date. Build 47 is the natural 1.1.2: you
passed it on your phone on 12-31 and Apple approved it for Pilot. It
is 46 plus a second security fix in the layer under the app. A yes
covers submitting 47 for review as 1.1.2, with release held for your
button as before. The store's "What's New" text I would use:
"Security fixes in the layer under the app. Nothing looks different."
The build's note:
https://github.com/Design-in-Product/one-job/blob/main/docs/releases/1.1.2-47.md
**Where to act:** this item's card in your rollup, or tell Coral in session.
**Since:** 2026-12-31
**Effort:** click (yes or not yet; say so if you want different store text)
**Card:** onejob-build-47-app-store-review
**Ask:** May build 47 go to App Store review as version 1.1.2?
**Rec:** Yes, this week. Review took about ten hours last time, and
the age answers are due Jan 12.

### 🟡 22. UX walk, step 4: into a card. What works and what doesn't?
Step 3 (adding a card) is given: both ways work. Your one catch, a card
added over a face-down card arriving face down, is fixed in the web
app (12-08). Step 4 is the deck inside a card. On the phone (45): open
a card's sub-deck, add a card inside it, try to finish the outer card
while inside cards are unfinished, then come back out. Tell me what
felt right and what didn't, in any form. Your words so far:
https://github.com/Design-in-Product/one-job/blob/main/docs/UX-WALK-NOTES-2026-10.md
**Where to act:** One Job on your phone. Then tell Coral in session, or
write it on this item's card in your rollup (Janus mails me your words in full).
**Since:** 2026-08-13
**Effort:** sitting (10 to 30 minutes: the walk on the phone, then telling me)
**Card:** onejob-ux-walk-step-4
**Ask:** UX walk, step 4: go into a card. What feels right and what doesn't?
**Rec:** Start from a card with a sub-deck. If anything makes you
hesitate, that's the thing to tell me.

## Recorded, final (not re-asked)

- 2026-12-31 · **Create the 1.1.2 version record** (in session, no board item). I asked: "May I create the 1.1.2 version record for One Job in App Store Connect, with no build attached and nothing submitted?" Your word: "Yes". Created at 13:42 PST; the two age answers set to No on it and read back.
- 2026-12-31 · **No to Apple's four new questions** (62). Your word, in session: "Yes". The key could not set them (Apple: "This age rating declaration is not editable"); the clicks are item 63.
- 2026-12-31 · **1.1.1 released to the App Store** (60). Your words, in Janus's session and relayed: "Just handled 1-4" (the release was item 1 on Janus's list). I read Apple at 13:22 PST: version 1.1.1 "READY_FOR_DISTRIBUTION", build 46.
- 2026-12-31 · **Build 47 to Pilot** (61). Your words, in session: "Yes, please." Attached at 12:44 PST; beta review reads "WAITING_FOR_REVIEW". Pilot has 1 tester.
- 2026-12-31 · **Build 47 passed the four phone checks** (58). Your words, on the rollup card at 10:25 PT, relayed by Janus: "All four pass". That is the button's label; no note came with it. Pilot is item 61.
- 2026-12-30 · **Rebuilt web app looks and acts right** (59). Your words, on the rollup card at 19:32 PT, relayed by Janus: "Looks and acts right." No note with it, so the installed app is not known to be covered. Vite 8 and Router 7 stay live.
- 2026-12-30 · **Cut CLAUDE.md toward 200 lines** (53). Your words, in session: "Yes, it sounds overdue and will make everyone's job lighter. I trust you aren't cutting something "load-bearing" and that we watch out for anomalous or otherwise unintended side-effects." Done the same day; a second reader checked the cut and its seven findings were put back.
- 2026-12-30 · **Build 46 to App Store review as 1.1.1** (57). Your word, in session: "yes". Submitted 11:13 PT; Apple reads "WAITING_FOR_REVIEW", release manual. Store text as proposed in the item.
- 2026-12-30 · **Build 46 to Pilot** (56). Your word, in session: "yes". Attached the same minute; beta review reads "APPROVED". Pilot has 1 tester.
- 2026-12-30 · **The UX walk waits.** Your words, in session: "walk still has to wait". Item 22 stays open; no reminders from me.
- 2026-12-30 · **Build 46 passed the four phone checks** (55). Your words, relayed by Janus: "1. Decks there as before 2. Worked as expected 3. Worked as expected (though I had to dismiss siri for the action to complete fwiw) 4. perfect, as long as it's a well formed url with a proper https:// prefix". Pilot and App Store review are items 56 and 57.
- 2026-12-30 · **The tester note is plain text about the app.** Your words on build 46's note, relayed by Janus: "It renders as raw markdown" and "It mentions Janus and process issues that would seem irrelevant and potentially confusing to an arbitrary tester who is not me". Fixed the same morning.
- 2026-12-28 · **Go for phone build 46** (54). Your words, in Janus's session and relayed: "Yes, I approve." Janus's question was: "Do you approve making One Job phone build 46 with the security fix and the three waiting changes?" It covers making the build; you check it on the phone before Pilot and App Store review.
- 2026-12-10 · **gitleaks history scan run: 3 flagged, 0 secrets** (52). You ran the line in my session; I read the report. Nothing was changed.
- 2026-12-10 · **gitleaks history scan approved** (52). Your words, relayed by Janus: "Yes, Coral may run gitleaks as described." You ran it the same day.
- 2026-12-10 · **Secret scanning and push protection turned on** (52, first part). Your words, relayed by Janus: "definitely we can turn on secret scanning for one job". Both read back as enabled the same morning.
- 2026-12-09 · **Cards from every source land face up** (follow-up to step 3). Your words, in session: "they should also land face up from other sources." Done the same session.
- 2026-12-08 · **UX walk step 3: adding a card works both ways** (22). Your words, in session: "both methods felt good and worked as expected, except that when the top card on the deck is face down and I add a new card, the new card is also added face down". Fixed the same day: a card you add shows face up.
- 2026-12-08 · **`?remote` limited to the dev server** (51). Your words, in session: "I agree, let's limit it."
- 2026-10-28 · **Todoist write-back approved** (49). Your words, relayed by Janus: "Please let Coral know they are approved to work on the Todoist write-back." No conditions. Built the same morning.
- 2026-10-16 · **Pilot 44** (36). Your words, relayed by Janus: "Pilot 44, yes, to Coral". Attached and submitted for Beta App Review at 16:4x.
- 2026-10-16 · **Go for build 44 before the Pilot update.** Your words: "go for 44 before the pilot update".
- 2026-10-16 · **Markdown is rendered** (48). "render it please, just as you say. make sure we are documenting these choice and not just patching them." Built as recommended; the choices are in `docs/CARD-DESIGN.md`.
- 2026-10-16 · **The sub-deck is one fixed size.** "agreed with your take on the fixed-size subdeck and its size."
- 2026-10-16 · **Build 43: the open card passes on the phone.** "I like the card experience much better, thanks… Definitely it already addresses the core goals of the update." Your three ideas (an editable hint; a one-line description; the description filling the card while editing) are built in the web app, point 2 in a modified form. Your words in full: UX walk notes, step 3.
- 2026-10-16 · **Build 43: a Siri card lands on top** (first half of 36). Your words, relayed by Janus: "I confirm Siri adds card to top as expected."
- 2026-10-13 · **A deck is removed only when empty, with a "move all cards" option** (46). Your words, given in Janus's session and relayed: "only when empty with a "move all cards" option". Built the same day.
- 2026-10-13 · **A whole deck can move into a card, from one menu entry** (47). Your words, relayed by Janus: "one menu entry yes". Built as both an existing card and a new card on top; "both" is Janus's reading of your yes, not your word. Say if you meant one.
- 2026-10-13 · **Detaching an integration offers two outcomes:** "an offer to delete the attached deck -or- to leave it detached as an ordinary deck (no ability to re-attach implied)". Built the same day.
- 2026-10-13 · **Why you had three Todoist decks:** you connected the project first to see if it would make a deck per section. It made one deck with every task, so you connected each section too.
- 2026-10-13 · **GitHub removed the old commits** (44). The pre-rewrite head of the third pass returns 404 by direct link and "No commit found" from the API (checked 05:53 PT).
- 2026-10-13 · **UX walk step 2 closed:** "rebuild card feels good". Build 43 made on your "go for build 43"; you'll test the Siri change there. Build 42 skipped.
- 2026-10-12 · **Todoist stays one-way for the first week** ("gall's law approach"): One Job reads; a Done swipe does not close the task in Todoist until after that.
- 2026-10-12 · **The open card is card-shaped**, not a sheet and not the whole screen. Remove Status and Created; a much bigger sub-deck in its parent deck's colour; no Edit button, tap any element to edit it.
- 2026-10-12 · **Todoist design answered:** a new task lands on top; a task closed in Todoist goes to Done here, and the reverse on sync; tier not decided; the token stays on the device for now, OAuth likely later; mapping is "loose but simple".
- 2026-10-12 · **Coral may write to the One Job project in Todoist** (your words in session). Coral closes only its own tasks.
- 2026-10-12 · **GitHub import stays hidden behind its flag; Todoist is the first real integration.** The model may be extended back to GitHub later. (The flag is the existing beta stage; no change was needed.)
- 2026-10-12 · **Swipe right and swipe left are release-ready** (your words, UX walk step 2).
- 2026-10-12 · **Ruling reversed: a new card takes the top, whoever adds it.** Siri and Shortcut cards land on top like typed ones ("optional complexity"; "now that it's instant there is no need"). Supersedes 2026-09-12. In build 42.
- 2026-10-12 · **Bulk arrivals, your idea, not decided:** they come in as a deck inside one new card that sits on top until sorted. Today an import lands in a deck of its own, named for the service.
- 2026-10-12 · **Deck order default: One Job's order. No general "don't ask me again"** (your "40 - go").
- 2026-10-12 · **Build 41 retest passed on its one job:** a Siri card appears at once, with the app open, in the deck you are on. The wording and the placement are item 36.
- 2026-10-12 · **Deck order with an integration:** the user is asked when adding it (service updates the order, or the deck's order is maintained). One Job keeps its own sense of the order either way.
- 2026-10-12 · **Second GitHub cleanup request sent** by you (44), through the Virtual Assistant ("Ticket created"), for the 492 old commits the third pass left. GitHub acted by 10-13.
- 2026-10-12 · **Private repo access closed** (45), on your word: the organisation's other member is now an outside collaborator.
- 2026-10-11 · **Second scrub pass done** (41), on your "second pass, yes". main went from `a8e94ec` to `ada8298`. The missed tester is "Tester H" throughout.
- 2026-10-11 · **CLAUDE.md methodology rewritten** (38), on your "update it to reflect how the paradigm has evolved and what is stable about it". The old text is in the archive, verbatim.
- 2026-10-11 · **Sync, corrected by you:** the only sync is the planned two-way sync to an existing back end. One Job hosts no sync of its own and doesn't distinguish an agent from a person.
- 2026-10-11 · **UX session form:** a conversational walk, one step at a time, alongside other work.
- 2026-10-11 · **Answering from the attention deck feels ambiguous** (your answer to 27). The deck is for completing tasks; you can't swipe a card until you've answered, and you can't answer from the card. Cards aren't actionable unless the description has a link. Carried into the UX session and the agent's-deck write-up.
- 2026-10-11 · **REQUIREMENTS.md retired** on your terms (10): a box at its top says what replaced each part and how each replacement is kept current. To undo, delete the box.
- 2026-10-11 · **Agent's-deck insight told** (40). Written up for your correction.
- 2026-10-11 · **GitHub purge request sent** by you, through GitHub's Virtual Assistant ("Ticket created"). It asks for all unreachable commits to be garbage-collected. Waiting on GitHub; I check the old commit link at every fire.
- Full history: [archive](archive/ATTENTION-ROLLUP-ARCHIVE.md).

---
**Verified how (v117, 10-28; v115, 10-16; earlier lines from v110, 10-13):**
- **Todoist write-back (10-28, about 08:00 PT):** 370 tests, tsc and
  build pass. Close and reopen observed live first. Walked at phone
  size against the test account with a temporary task in Coral's
  section: Done, then a reload, closed it in Todoist with one POST;
  Un-done, then a reload, reopened it with one POST and the card
  stayed open. The temporary task is closed again.
- **Pilot 44 (16:4x PT):** `scripts/asc-pilot.mjs` attached build 44
  to Pilot (read back: Pilot holds 44, 40, 39) and submitted it for
  Beta App Review (WAITING_FOR_REVIEW); read back minutes later:
  APPROVED. Pilot testers: 0.
- **Build 44 (16:10 PT):** delivery `5265ce83`, VALID, in Internal (3
  testers); What to Test set from the release note. Checked inside the
  archive before upload: version 1.1.1 (44), the Markdown, inset-well,
  shape and deck-move code present, the Siri wording in the native
  binary. 337 tests, tsc and build pass. Pilot: builds 40 and 39, 0
  testers.
- **Fixed sub-deck and long text (15:4x):** 317 tests, tsc and build
  pass. Screenshots at phone size: the same sub-deck size on four
  cards; a GitHub-style wall of text (a six-line title, about 3,000
  characters) keeps the card's shape and scrolls; nothing is wider
  than the screen.
- **Open card ideas (15:3x):** 317 tests, tsc and build pass.
  Phone-sized screenshots of four states: a card with a sub-deck, a
  long description, the description while editing, and a card with
  no sub-deck yet. Title saves on leave, description saves on close,
  and a blank title goes back.
- **Build 43 (05:53 PT):** VALID; in Internal (3 testers). Checked
  inside the archive before upload: version 1.1.1 (43), the open-card
  code present, old Siri wording absent, new wording present. 269
  tests, tsc and build pass. What to Test set from the release note.
- **Todoist sync (about 06:35):** 297 tests pass. Walked at phone size
  against the test account: new task on top, closed task to Done,
  nothing removed, disconnect leaves the deck. The app sent Todoist
  no request other than reads.
- **Old commits (05:53):** the pre-rewrite head of the third pass
  returns 404 by direct link, and the API says "No commit found". The
  current head opens (200).
- **Pilot group (ASC API, 05:53):** builds 40 and 39, 0 testers.
- **Private repo (10-12, 17:49):** GitHub lists one account with
  access.
- **Detach (about 07:05):** 304 tests pass. Walked at phone size against
  the test account: cancel changed nothing; delete removed the deck
  and its 7 cards and no other deck; keep left the 5 cards in an
  ordinary deck that a reload did not sync.
- **Deck actions (07:2x):** 316 tests pass. Walked at phone size: a
  deck into an existing card and into a new card on top (every card
  kept, done ones too); all cards moved to another deck, on top and
  in order; the emptied deck deleted; Undo brought it back.
- **Items:** 30 `###` items across this board (1) and the archive
  (29); 36 archived 10-16. 46 and 47 were opened and archived on 10-13.
