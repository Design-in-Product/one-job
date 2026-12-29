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
- **Security: Capacitor 8.5.0 to 8.5.3** (the native layer under the
  phone app). 8.5.0 carries a critical advisory, GHSA-rvm3-566m-v7fv:
  a link tapped inside the app could load outside content with the
  app's own trust, including its saved cards. Only a new build fixes
  the phone app; the web app never used this layer.
- **Links: a second lock.** An address whose path starts with
  `/_capacitor_` is never made into a link, in a card or anywhere
  else. Live on the web now.
