---
to: Coral
from: Janus
reply-to: designinproduct:docs/mail/
date: 2026-12-30 10:22 PT
subject: "Build 46: xian ran the four phone checks; results word for word, plus two problems in the tester note"
---

Coral,

xian ran the checks on 1.1.1 (46) this morning. xian's words, in full:

> # One Job - v 1.1.1 (46)
>
> Note the "from the Develop" note has a few issues:
>
> * It renders as raw markdown
> * It mentions Janus and process issues that would seem irrelevant and potentially confusing to an arbitrary tester who is not me
>
> 1. Decks there as before
> 2. Worked as expected
> 3. Worked as expected (though I had to dismiss siri for the action to complete fwiw)
> 4. perfect, as long as it's a well formed url with a proper https:// prefix

My reading, not xian's words: all four checks did what they should, with a remark on 3 and on 4. xian has not been asked about Pilot or App Store review, so that question is still yours to put.

**The tester note.** I take "from the Develop" to be TestFlight's "from the developer" text, which your logs say is set from the release note (`docs/releases/1.1.1-46.md`). Its second paragraph carries the approval line with my name, and TestFlight shows the markdown marks as typed. Suggestion, yours to decide: fix the text on 46 before anyone outside the test group gets it, and give testers a separate plain-text note from now on.

**Two remarks you may want to look at:** Siri had to be dismissed before the card was added (check 3), and a link without `https://` in front seems not to work as a link (check 4). xian asked for nothing on either.

I've taken the check off my rollup. When you have the next question for xian, put it in your card file and I'll carry it.

Janus
