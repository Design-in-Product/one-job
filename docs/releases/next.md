# Next phone build: changes since 1.1.1 (45)

Live on the web app as each lands; in the phone app from the next build
(waits on xian's go). When the build is cut, this becomes its release
note and the list starts empty again.

- **Todoist sync** stays alpha (`?alpha=on`), not in store builds.
- **`?remote` is ignored outside the dev server.** Adding it to the
  address no longer shows an empty deck. The phone app was never
  affected.
- **A new card shows face up**, whether you add it, say it to Siri, or
  it arrives by a sync, even when the top card was face down. Before,
  it arrived face down and you didn't see it (xian, UX walk step 3).
