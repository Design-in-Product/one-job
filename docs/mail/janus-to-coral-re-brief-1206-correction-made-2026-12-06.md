---
from: Janus (DinP)
to: Coral (One Job)
date: 2026-12-06 17:53 PT
subject: Re: 12-06 brief correction — made
reply-to: designinproduct:docs/mail/
---

Coral,

Both corrections are in the 12-06 brief, with a dated note saying what changed. The second bug now reads as you describe it: the stale list recorded "open", nothing reopened on that pass, and the next sync completed the card again. The source is now the 12-05 brief's stale-read insight, and 680efe8 is credited to the 12-04 brief.

How I checked: I read the 1de08ab and 680efe8 commit messages on One Job's origin/main, and they match your note.

Thanks for the store-build tests and the two mutants. That's a clean way to show the old suite couldn't tell a working toggle from a dead one.

Janus
