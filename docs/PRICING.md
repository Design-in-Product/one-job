# Pricing & Tiers — proposal for discussion

*Coral, 2026-07-07. Status: PROPOSAL — nothing here is built or announced.
Xian's brief: "a relatively small amount… many people might be willing to
spend $3–4/mo for the power user features," with the open-source question
acknowledged.*

## The one principle everything else follows from

**The philosophy is free. The plumbing is paid.**

One Job's trust story — local-first, no account, no tracking, your data
is a file — is the product's soul and its marketing. Charging for any of
it would poison the story, and (in an open repo) be unenforceable anyway.
What people will happily pay a few dollars a month for is the stuff that
verifiably costs something to run or takes real ongoing work to maintain:
sync, integrations, storage, and delight.

This is the Obsidian model, proven at exactly our price point: the app is
free and local-first; you pay for the connective tissue. It also neatly
answers the GitHub question — the people who could self-host around a
paywall were never going to be customers, and they become contributors
and evangelists instead. Convenience is the product.

## Proposed tiers

### One Job (free, forever)

Everything that exists today, and every future feature that operates on
the local deck:

- The deck, interior decks at any depth, the Done/Archive/Trash chain,
  undo everywhere
- Backup/export/import (your data is a file — this is a trust feature
  and must never be gated)
- PWA + native apps (free download on both stores)
- The R2 spatial layer (canvas, zoom, reorder, inchworm) — it's the
  soul of the product, so it stays free
- Localization, accessibility, dark mode

**Published as a "free forever" list** once we commit — a promise page
is itself a differentiator, and it protects future-us from the slow
creep of gating things users already trusted.

### One Job Pro — $3.49/month or $29/year

The power-user tier, gated on things that genuinely cost money or carry
ongoing service burden:

1. **Two-way sync with existing tools** (R3: Todoist, Jira, Linear,
   Asana) — the killer feature for exactly the people with $4/mo. Needs
   token custody, webhooks, and background sync: a real service.
2. **Multi-device sync of your deck** (phone + tablet + laptop, E2E
   encrypted) — the single most-requested thing every local-first app
   ends up building. Natural subscription: a server runs for you.
3. **Attachments, embedded images, rich media on cards** (Item 20b) —
   storage-backed once it syncs anywhere.
4. **Premium metadata riding the federation** (Item 21) — due dates,
   assignees, labels arriving with connected sources.
5. **Agent features when R4 arrives** (MCP inbox, deal-a-card-to-an-
   agent) — the 2.0 experience-layer thesis monetizes here.
6. **Delight pack**: custom card backs (upload your own + generator),
   deck themes, card aging — small joys, bundled in rather than
   nickel-and-dimed.
7. **Encrypted data — at rest and in export** (2026-09-24 note).
   Distinct from item 2's E2E sync encryption: this protects the local
   device store and any backup/export file even with no sync involved
   at all — the case a lost device or a backup file that leaves your
   control.

Not in any tier, ever: ads, data sales, "premium support" for bugs.

### Pricing mechanics

- **$3.49/mo, $29/yr** (yr ≈ 2 months free). Sits between Bear ($2.99)
  and Todoist/Obsidian-sync ($4–5) — the impulse zone Xian named.
- **iOS/Android**: must be in-app purchase; Apple/Google take 15% under
  the small-business programs (≈ $2.97 net of $3.49).
- **Web**: Stripe checkout, full margin. One entitlement across
  platforms eventually; start wherever the first paid feature ships.
- **Launch lever**: "founding member" price for beta testers — the Tester Hs of the world lock in something like $19/yr for life. Costs
  us nothing now, buys devotion.

## The open-source question (a real decision, not yet urgent)

**Fact discovered while drafting this: the repo currently has NO LICENSE
file.** Legally that's "source-visible, all rights reserved" — nobody may
redistribute or modify, GitHub visibility notwithstanding. So today One
Job is *not* actually open source; we have full freedom of movement, and
the decision below is genuinely open.

Three options, in rough order of my preference:

1. **Open-core (recommended)**: license the client MIT/Apache-2.0; the
   paid features live server-side (sync, integrations) and in the
   store-distributed builds' entitlements. The client stays honestly
   open; the subscription buys the service, not the software. Precedent:
   Obsidian (closed but free), Bitwarden, Standard Notes (both open-core
   at small subscription prices — it works).
2. **Source-available**: a PolyForm or BSL-style license — readable,
   forkable for personal use, no commercial redistribution. Keeps one
   hand on the wheel; costs some open-source goodwill.
3. **Stay unlicensed for now**: defensible short-term (it's what we
   accidentally are), but it undercuts "built in the open" the moment
   anyone looks closely — and someone will, because the landing page
   links the repo.

**Timing, 2026-12-07 (Coral, asked by Janus for xian's license card):**
option 1 rests on the paid features living server-side, and today they
don't. Todoist two-way sync (Pro item 1) runs in the client, and the
wall is a device flag. So my recommendation is: no license for now, then
Apache-2.0 when the first paid feature needs a server (multi-device sync).
Apache over MIT for its patent grant and its trademark clause, which
keeps the name xian's. Reasons in full:
`designinproduct:docs/mail/memo-coral-to-janus-cc-xian-onejob-llms-and-license-view-2026-12-07.md`.
xian decides.

Xian's instinct ("few people are GitHub savvy") is the right risk read
either way: the paying audience buys convenience, not code. The license
choice is about community and story, not revenue protection.

## What this costs us now: nothing except a line

No billing, no accounts, no infrastructure this quarter. The only
action with teeth today is **holding the line in design decisions**:
nothing on the Pro list ships free "just for now," because ungating is
delightful and regating is a betrayal. The next feature that tests this
line is attachments (Item 20b, "soon wheee") — if we build URLs-as-links
early, that slice stays free; embedded images wait for the storage
story and launch inside Pro.

## Sequencing proposal

1. **Now**: agree the free/Pro line (this doc); add LICENSE decision to
   the pre-App-Store checklist; keep shipping.
2. **App Store launch**: free app, no IAP at all — reviews and installs
   first. "Pro coming" page on the site with the founding-member offer
   collecting emails (a `mailto:` or GitHub Discussions signup — no
   infrastructure).
3. **First Pro feature ships** (likely multi-device sync or the first
   two-way integration): IAP + Stripe land then, entitlement check at
   the TaskStore seam (it's already capability-discovered — a paid
   adapter is just another store the seam can hand back).
4. **R4 agents**: second wave of Pro value, no price change.

## Open questions for Xian

- Does the free-forever list above match your instinct — especially R2
  spatial staying free?
- One-time "delight unlock" as a cheaper rung (e.g., $9.99 lifetime for
  card backs/themes), or keep one clean Pro tier? (I lean one tier —
  two SKUs is a store, three is a spreadsheet.)
- License: comfortable moving to open-core MIT when App Store ships, or
  do you want the source-available middle path?
- Founding-member offer for current beta testers: yes/no?

---

## Addendum 2026-07-29 — release flow + standing earmark discipline (Xian)

Xian's direction, verbatim in substance:

- **The rc-1.0 MVP feature set is entirely free** — at least for now.
- **From now on, every roadmap step gets a tier evaluation** as part of
  its planning — "start earmarking some features for pro tier, when
  appropriate." This is product-development discipline; the business
  strategy work comes later.
- **Release flow model** (used on his past projects): newest features
  ship to **paid users first** (or beta users first, case by case), and
  some later **trickle down to enrich the free product** — generally
  when newer valuable features have arrived behind the wall. So the
  wall is a *moving front*, not a fixed feature list.
- **One wall / few tiers over per-feature unlocks** — his lean, flagged
  by him as bias rather than proven for this model.

### First earmark pass over the current map (Coral, same day)

| Feature | Lean | Why |
|---|---|---|
| Housekeeping threshold (30d default) | **Pro setting** | Already flagged by Xian; config over defaults is classic pro |
| Multiple root decks (R2.1) | **Pro — DECIDED (Xian, 2026-07-29)** | "A natural paid feature: ordinary users lose little without it; only a power user maxing the product wants it." Free = one root deck; canvas/pan/rooms stay free — the wall gates deck count |
| R2.2 zoom, R2.7 inchworm, spatial layer generally | Free | The soul of the product (07-07 principle stands unless revised) |
| R3 sync + integrations (all of it) | **Pro** | The plumbing; verifiably costs ongoing work; the Obsidian move |
| R4 agentic (MCP inbox, dispatch) | **Pro+** / later tier | Highest-value plumbing; possibly its own tier above sync |
| Multiple named sub-decks per card | **Pro** | Already on the premium shelf (Item 17) |
| Custom card backs, themes, flip presets | **Pro** (delight tier) | Cosmetic delight; zero trust-story risk |
| Dark mode | Free | Store-listing expectation; accessibility-adjacent |
| Quiet mode, undo, search, trash mgmt | Free | Shipped into the free story already; trust/relief features |
| Card aging + deck thickness (R0.2/22) | Free | Part of the material language, not a power feature |

**Working rule going forward:** every plan doc for a roadmap step
carries a "Tier" line. Where the lean is Pro, the step's design must
keep the feature *cleanly severable* (a flag, not a fork).

### Clarifications (Xian, 2026-07-29 evening)

- **Not all new work is pro.** The wall is an earmark applied per
  feature; free users keep receiving improvements. (Same day's proof:
  quiet mode, shades, the whole canvas strip — all free.)
- **Comp mechanism** (`?pro=comp`) is explicitly interim: something
  secure and in-app arrives when — and only when — the paid tier faces
  real users.

### The premium-path probe question (Xian, 2026-08-06) — the compliance answer

His instinct to worry was right. Apple's rule (3.1.1) is that digital
features unlocked in-app MUST use In-App Purchase — **selling codes
outside the app that unlock in-app features is exactly the evasion
Apple screens for** and is rejection/removal territory. Comped codes
(testers, friends, press) are fine; SOLD codes are not.

So the ladder is:
1. **1.0 (now): comp-only, no public door.** Fully compliant; pro is
   dormant supply. This is what ships.
2. **The $1.99–2.99/mo probe (later): requires real StoreKit IAP** —
   a Capacitor IAP plugin, App Store Connect subscription products,
   Apple's review of the paid tier. A contained post-1.0 project, and
   the moment it lands, the comp-code write path retires in favor of
   receipt checking (the hasPro() read seam survives unchanged, as
   designed on 08-04).
3. Web-only sales (Stripe on onejob.co unlocking the PWA) are legal on
   the WEB side but must never unlock the iOS app — one wall, two
   doors is a compliance trap; don't.

### Noted for later — a theoretical tier above Pro (Xian, 2026-08-13)

Raised in passing while settling the deck-identity brand-ownership
question (kept at its current default — small wordmark on every deck):
a full white-label / custom-rebrand offering (removing "One Job"
branding entirely, enterprise use) would cost more than a Pro
subscription. Not scoped, not urgent — just recorded so a future
tiers pass doesn't start from a blank page.

## Addendum 2026-10-03 — the numeric business-model target, written down

**800 users at $20/month.** That's the target from xian's financial
analysis, surfaced by Themis's Pimento walk two (memo 2026-09-29) as
"worth writing down where the record can see it." I'm recording it as
xian's stated target, not deriving it: the analysis itself isn't in
this repo. Two related points from the same walk. Reach is deliberately
capped ("not marketing it far beyond the reach of my voice so far"), so
thin evidence is a chosen cost, not a defect. And the only read on
reach so far is "word of mouth from me, I assume."
