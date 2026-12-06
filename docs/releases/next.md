# Next phone build: changes since 1.1.1 (44)

Live on the web app as each lands; in the phone app from the next build
(waits on xian's go). When the build is cut, this becomes its release
note and the list starts empty again.

- **A card said to Siri while the inbox was draining is kept** (2026-11-08,
  `da6fccd`). Before, clearing the queue after the drain erased it.
- **A full phone no longer reports a saved card as failed** (2026-11-25).
  When storage was full, the save went through but the daily safety copy
  didn't, and the app said "Add failed" (a retry duplicated the card) and
  skipped the copy kept in iOS storage. Now only a failed save of the card
  itself reports failure; old safety copies are cleared before a new one
  is written. Tests: `localTaskStoreQuota.test.ts`.
- **Siri says back the title it heard** (2026-11-28). "Added “Buy milk”
  to your One Job deck." instead of "Added to your One Job deck." A
  misheard title is caught when it's said, not later in the deck.
  To check on the build: add a card by Siri and listen for its title.
- **Two tabs open on one deck no longer erase each other's cards**
  (2026-12-04). The deck was loaded once and every save wrote the whole
  of it, so a card added or finished in one tab disappeared when the
  other tab saved. Each action now re-reads the deck first if another
  tab saved since, and an open tab redraws when the other one saves.
  Undo history in a tab is cleared when another tab changes the deck
  (undoing would erase that tab's work). It also stops an older build in
  one tab writing its older format over a newer build's data. Matters on
  the web app (browser tabs, installed app plus a tab); the phone app
  has one view. Tests: `localTaskStoreTwoTabs.test.ts`.
- **Todoist sync** stays alpha (`?alpha=on`), not in store builds.
  Fixed in alpha (2026-12-05): undoing a card while a sync was closing
  its task in Todoist no longer gets reversed on the next sync.
