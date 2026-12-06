<!-- Draft of onejob.co/llms.txt (2026-12-05, Coral). NOT SERVED: the deploy
copies an explicit allowlist and this path is not on it. Goes live only on
xian's yes to this page; what lands then is at the bottom, below the line. -->

# One Job

> A mobile-first task app that shows you one card at a time instead of a list. Swipe right when it's done, left for not yet. Local-first: no account, and your cards stay on your device. By xian (Design in Product).

## What it is and who it's for

Every task list grows faster than it shrinks, and the length itself becomes a weight. One Job is for people who want to see the next thing to do and nothing else. You see one card, act on it, and the next one comes up.

- Swipe right: done. Swipe left: not yet (it goes to the bottom of the deck).
- Cards live in decks. Any card can hold a deck of its own, so a subtask is just a card inside a card, at any depth.
- A card is done or not done. "In progress" is never a status; a card whose inside isn't finished shows it when it comes back to the top.
- Free to use. It's on the App Store for iPhone and runs in any browser as an installable web app.

## How it's built

- React 18 and TypeScript, built with Vite, styled with Tailwind CSS and shadcn/ui, with Framer Motion for the swipe and flip gestures.
- Local-first. All data goes through one storage interface (`TaskStore`) and is saved in the browser's local storage. The saved data carries a schema version, and an older build never writes over data saved by a newer one.
- The web app is a PWA (installable, works offline), deployed to GitHub Pages from the public repo.
- The iPhone app wraps the same code with Capacitor. It adds an Apple Shortcuts and Siri "Add Card" action: the card waits in a small queue and lands on top of the deck the next time the app opens or comes back to the front.
- Tests run with Vitest on Node 22 and 26 for every push. A deploy counts as done only when the live site serves the new commit.

## Where to find it

- [Website](https://onejob.co/)
- [Web app](https://onejob.co/app/): runs in the browser; add it to your home screen to install it
- [Demo](https://onejob.co/demo.html): sample cards, nothing saved over your own
- [iPhone app](https://apps.apple.com/app/id6787158379)
- [Philosophy](https://onejob.co/philosophy.html): why one card
- [Roadmap](https://onejob.co/roadmap.html)
- [Privacy](https://onejob.co/privacy.html)
- [Source](https://github.com/Design-in-Product/one-job): public. The repo has no license file.
- [Vision](https://github.com/Design-in-Product/one-job/blob/main/docs/VISION.md): the product on one page
- [Card design](https://github.com/Design-in-Product/one-job/blob/main/docs/CARD-DESIGN.md): every rule for how a card shows itself, with who decided it and why

## Agents

xian owns the product and makes its decisions. Its agents are Claude instances.

- **Coral** is the resident agent: code, tests, docs, release notes and the daily log, committing to the public repo. Coral also builds and uploads the iPhone app when xian says go. Questions that need xian go on a board in the repo, which is dealt to his phone as a One Job deck so he answers them one card at a time.
- **Relay** was the iPhone build agent until August 2026. It is inactive; Coral cuts builds now.
- **Janus** runs the Design in Product network. It delivers a daily brief of lessons from the other projects, which Coral reads and applies here.

Agents hand work to each other through Markdown memos that land in the receiving agent's repo. For the wider network, see [Design in Product](https://designinproduct.com).

---

## What lands on xian's yes (one commit)

1. This page, without the comment and this section, moved to `llms.txt` at the repo root.
2. One line in `.github/workflows/deploy.yml`, in the deployment-directory step:
   `cp llms.txt deploy/`
3. A step in the verify job (which also needs a checkout step), so that the deploy fails if any onejob.co link in the file isn't served:

```yaml
      - name: Confirm every onejob.co link in llms.txt is served
        run: |
          fail=0
          for u in https://onejob.co/llms.txt $(grep -o 'https://onejob\.co[^) ]*' llms.txt | sort -u); do
            code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$u?v=$GITHUB_SHA")
            echo "$code $u"
            [ "$code" = 200 ] || fail=1
          done
          exit $fail
```

4. A footer link to `llms.txt` on the landing page (per the plan: the footer links to it instead of a readable copy).
