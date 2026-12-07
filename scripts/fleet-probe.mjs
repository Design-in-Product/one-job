// scripts/fleet-probe.mjs — the R4.2-lite fleet probe, crude on purpose.
//
// Reads ATTENTION-ROLLUP.md's Open section and emits a One Job backup-
// shaped JSON (v2 flat-tasks envelope) whose cards are the open items.
// Xian imports it on his phone via Settings → paste/file → "Bring in as
// a new deck" and answers agents from the deck for two weeks.
//
// THE CEILING, from the roadmap memo (2026-08-26): "No MCP. No protocol.
// No adapter seam. If this probe grows an architecture, it has failed at
// its job." What it measures is FEEL — whether a card is a good place to
// answer an agent. Answers flow back by whatever is cheapest (chat, the
// briefing artifact's composer — the channels that already exist).
//
// Usage: node scripts/fleet-probe.mjs [> out.json]
//   Writes docs/probe/attention-deck-<date>.json and prints a summary.
//
// Scope: EVERYTHING open (🔴/🟡/🟢 alike) — Xian's call, 2026-08-28:
// the deck carries the real volume, not a curated version.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const rollup = readFileSync('docs/ATTENTION-ROLLUP.md', 'utf8');

// The Open section runs from "## Open" to the NEXT top-level heading —
// not to "## Settled" specifically. 2026-09-01: an intervening section
// ("What I'm carrying") was added between them and its items silently
// leaked into the deck, because the old split only stopped at Settled.
// Ending at any `## ` means a new section can never leak in unnoticed —
// the same no-silent-default rule the status and Ask guards follow.
const afterOpen = rollup.split(/^## Open$/m)[1];
if (afterOpen === undefined) {
  throw new Error('Could not find the Open section — rollup structure changed?');
}
const open = afterOpen.split(/^## /m)[0];

// Fourth structural guard (2026-09-10, after the SAME mistake twice in
// one week): an item edited in place grows an **Ask:** line while
// sitting in "What I'm carrying" or another non-Open section — and
// silently never deals. An Ask outside Open is misfiled by definition:
// asks are for Xian, and Open is the only section the probe reads.
// Refuse rather than warn, like every other guard here.
export const asksOutsideOpen = (fullText, openText) => {
  const rest = fullText.replace(openText, '');
  const hits = [];
  const re = /^### (.+)$/gm;
  let m, prev = null;
  const flush = end => {
    if (!prev) return;
    if (/^\*\*Ask:\*\*/m.test(rest.slice(prev.end, end))) hits.push(prev.heading);
  };
  while ((m = re.exec(rest)) !== null) { flush(m.index); prev = { heading: m[1].trim(), end: m.index + m[0].length }; }
  flush(rest.length);
  // Settled items legitimately retain their historical Ask lines; only
  // flag sections that are neither Open (excluded above) nor Settled.
  const settledStart = rest.indexOf('## Settled');
  return settledStart === -1 ? hits : hits.filter(h => {
    const idx = rest.indexOf(`### ${h}`);
    return idx !== -1 && idx < settledStart;
  });
};
{
  const misfiled = asksOutsideOpen(rollup, open);
  if (misfiled.length) {
    console.error(
      `\nRefusing to deal: ${misfiled.length} item(s) carry an **Ask:** outside the Open section:\n` +
      misfiled.map(h => `  ### ${h}`).join('\n') +
      `\n\nAn ask that isn't in Open never becomes a card — it silently\n` +
      `starves the deck (this exact mistake happened twice on 2026-09-10;\n` +
      `items 30 and 28 were edited in place in "What I'm carrying").\n` +
      `Move each item to Open, or drop its Ask line, then re-run.\n`
    );
    process.exit(1);
  }
}

// Items are "### <status> <n>. <title>" headings.
//
// EXPLICIT CLASSIFICATION, no silent default (2026-08-31, after the
// cross-pollination brief on filter-widening: "a widening turns a
// previously-unreachable narrow filter into a live silent default").
// The original version ranked with `startsWith('🔴') ? 0 : '🟡' ? 1 : 2`
// and filtered closed items with `!startsWith('✅')` — both anchored to
// exact markers, both silently defaulting anything else. A discriminating
// probe proved the cost: headings marked closed a different way ("✔︎",
// "CLOSED") were dealt to Xian as live work, and an unmarked urgent item
// was buried below the FYI cards. The count went UP, reading as coverage.
//
// Now: every heading must classify against a known marker, or the script
// refuses to write a deck that would mis-deal attention. A five-second
// heading fix beats a silently wrong deck (the deterministic-pipeline
// principle: surface the unhandled shape, never absorb it).
export const OPEN_RANK = { '🔴': 0, '🟡': 1, '🟢': 2 };
export const CLOSED_MARKERS = ['✅'];

/** → {kind:'open', rank} | {kind:'closed'} | {kind:'unclassified'} */
export function classifyHeading(heading) {
  const marker = [...heading.trim()][0];
  if (CLOSED_MARKERS.includes(marker)) return { kind: 'closed' };
  if (marker in OPEN_RANK) return { kind: 'open', rank: OPEN_RANK[marker] };
  return { kind: 'unclassified' };
}

const items = [];
const re = /^### (.+)$/gm;
let m, prev = null;
while ((m = re.exec(open)) !== null) {
  if (prev) prev.body = open.slice(prev.end, m.index).trim();
  prev = { heading: m[1].trim(), end: m.index + m[0].length };
  items.push(prev);
}
if (prev) prev.body = open.slice(prev.end).trim();

for (const i of items) i.status = classifyHeading(i.heading);

// Fifth structural guard (2026-10-23, cross-pollination brief: a guard
// that turns "no output" into a verdict recurs at the next layer). An
// item whose heading isn't `### ` is never parsed, so its Ask reaches
// no card, and if every item slips the deck says "0 open items", which
// reads exactly like nothing waiting on xian. Any **Ask:** before the
// first `### ` is such an item.
export function strandedAsks(openSection) {
  const first = openSection.search(/^### /m);
  const preamble = first === -1 ? openSection : openSection.slice(0, first);
  return (preamble.match(/\*\*Ask:\*\*/g) ?? []).length;
}
const stranded = strandedAsks(open);
if (stranded) {
  console.error(
    `\nRefusing to deal: ${stranded} **Ask:** line(s) in the Open section sit ` +
    `before the first \`### \` item, so no card would carry them.\n` +
    `Give each its own \`### \` heading with a status marker, then re-run.\n`
  );
  process.exit(1);
}

const unclassified = items.filter(i => i.status.kind === 'unclassified');
if (unclassified.length) {
  console.error(
    `\nRefusing to deal: ${unclassified.length} rollup heading(s) carry no ` +
    `recognized status marker (${Object.keys(OPEN_RANK).join(' ')} open, ` +
    `${CLOSED_MARKERS.join(' ')} closed):\n` +
    unclassified.map(i => `  ### ${i.heading}`).join('\n') +
    `\n\nA deck built from these would misfile Xian's attention silently.\n` +
    `Fix the heading(s) in docs/ATTENTION-ROLLUP.md, then re-run.\n`
  );
  process.exit(1);
}

// Sixth structural guard (2026-10-30, cross-pollination brief: a map
// keyed on one state is blind to members in another, from the day it is
// filed). The Ask guard above keys on the **Ask:** line, so an item
// marked open but filed outside Open BEFORE its Ask is written slips
// past it, and the deck never shows it. Key on the marker instead: any
// 🔴/🟡/🟢 heading outside Open is misfiled.
export function openItemsOutsideOpen(fullText, openText) {
  const rest = fullText.replace(openText, '');
  return [...rest.matchAll(/^### (.+)$/gm)]
    .map(m => m[1].trim())
    .filter(h => classifyHeading(h).kind === 'open');
}
{
  const stray = openItemsOutsideOpen(rollup, open);
  if (stray.length) {
    console.error(
      `\nRefusing to deal: ${stray.length} item(s) marked open sit outside ` +
      `the Open section, so no card would carry them:\n` +
      stray.map(h => `  ### ${h}`).join('\n') +
      `\n\nMove each into Open, or mark it ✅ with its answer, then re-run.\n`
    );
    process.exit(1);
  }
}

const openItems = items.filter(i => i.status.kind === 'open');
// Status ordering: blocking first, FYI last — the deck's initial order.
openItems.sort((a, b) => a.status.rank - b.status.rank);

// ---- Card shape (2026-08-31, Xian's probe feedback: "concise and clear
// about what is needed of me"). A card is not a ledger excerpt. It leads
// with the ASK, carries the recommendation, and points at the ledger for
// the rest. Same no-silent-default discipline as the status markers: an
// open item WITHOUT an Ask cannot become a card, because a card that
// doesn't say what it wants is exactly the failure he reported.
// A ledger that reports "open" says only that the item isn't closed NOW.
// It cannot distinguish an ask raised yesterday from one that has been
// waiting five weeks — they render identically, which is precisely why
// Xian's read of the first deck was "some items seemed possibly stale."
// **Since:** converts that boolean into a timestamp. (Cross-pollination
// brief 2026-09-04, from Piper Morgan: an alert that reports silence
// should say when the thing last ran — "the difference between an
// instrument and a fire drill.")
export const ageInDays = (since, now) => {
  const a = Date.parse(`${since}T00:00:00Z`);
  const b = Date.parse(`${now}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
};

export const parseAsk = body => {
  const grab = label => {
    const m = body.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*([\\s\\S]*?)(?=\\n\\*\\*|\\n### |$)`));
    return m ? m[1].trim().replace(/\s+/g, ' ') : null;
  };
  // **Steps:** (2026-12-07) keeps its line breaks: it is a list the
  // reader follows on the phone, not a sentence. Trailing spaces go.
  const steps = body.match(/\*\*Steps:\*\*\s*\n([\s\S]*?)(?=\n\*\*|\n### |$)/);
  return {
    ask: grab('Ask'), rec: grab('Rec'), since: grab('Since'),
    steps: steps ? steps[1].replace(/[ \t]+$/gm, '').trim() : null,
  };
};

// The back of a dealt card: provenance, then the steps if the item has
// any (xian, 12-07: "the full steps in a card"), then the rec.
export const describeCard = (item, today) => {
  const num = (item.heading.match(/\b(\d+[a-z]?(?:\/\d+[a-z]?)*)\./) || [, '?'])[1];
  const marker = [...item.heading.trim()][0];
  return `${marker} #${num} · ${item.heading.replace(/^\S+\s*/, '').replace(/^\d+[a-z]?\.\s*/, '')}` +
    (item.steps ? `\n\n${item.steps}` : '') +
    (item.rec ? `\n\nCoral's rec: ${item.rec}` : '') +
    `\n\nFull context: docs/ATTENTION-ROLLUP.md` +
    `\n— dealt by Coral · ${today} · waiting ${ageInDays(item.since, today)} days (since ${item.since})`;
};

for (const i of openItems) Object.assign(i, parseAsk(i.body));

const askless = openItems.filter(i => !i.ask);
if (askless.length) {
  console.error(
    `\nRefusing to deal: ${askless.length} open item(s) have no **Ask:** line:\n` +
    askless.map(i => `  ### ${i.heading}`).join('\n') +
    `\n\nA card that doesn't say what it needs is the exact problem this\n` +
    `format exists to fix. Add an **Ask:** to each, then re-run.\n`
  );
  process.exit(1);
}

const dateless = openItems.filter(i => !i.since || ageInDays(i.since, '2026-01-01') === null);
if (dateless.length) {
  console.error(
    `\nRefusing to deal: ${dateless.length} open item(s) have no valid **Since:** line:\n` +
    dateless.map(i => `  ### ${i.heading}`).join('\n') +
    `\n\nWithout a date, an ask raised yesterday and one that has been\n` +
    `waiting five weeks look identical on the card — the staleness Xian\n` +
    `reported. Add **Since:** YYYY-MM-DD to each, then re-run.\n`
  );
  process.exit(1);
}

// Local date, not UTC: toISOString() is UTC, so every run after 17:00 PT
// (including the 17:49 duty fire) dated decks and "dealt" lines tomorrow.
// Caught 2026-10-04 via the cross-pollination brief (Pard's UTC trap).
const today = () => new Date().toLocaleDateString('en-CA');
const tasks = openItems.map((item, i) => {
  // Title = the ask itself, so the face of the card is the question.
  // Number + status stay as a short prefix for provenance and triage.
  return {
    id: randomUUID(),
    title: item.ask,
    description: describeCard(item, today()),
    completed: false,
    status: 'todo',
    createdAt: new Date().toISOString(),
    sortOrder: i + 1,
    source: 'coral/attention-rollup',
  };
});

const backup = {
  app: 'one-job',
  version: 2,
  exportedAt: new Date().toISOString(),
  tasks,
};

// Write only when run as a script. The test suite imports this file for
// its helpers; the guards above still check the live board on every run,
// but a test run must not leave a new deck in docs/probe (it did, every
// run, until 2026-10-14).
//
// It takes no arguments, and refuses any (2026-11-29 brief, Klatch: a
// tool run to inspect it can overwrite what it would show). Until then
// it ignored them, so `fleet-probe.mjs --help` wrote a deck.
export function refuseArgs(args) {
  if (args.length === 0) return null;
  return `fleet-probe.mjs takes no arguments (got: ${args.join(' ')}); nothing written.\n` +
    `Run it bare to deal docs/ATTENTION-ROLLUP.md into docs/probe/attention-deck-<today>.json.\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const refused = refuseArgs(process.argv.slice(2));
  if (refused) { process.stderr.write(refused); process.exit(2); }
  mkdirSync('docs/probe', { recursive: true });
  const outPath = `docs/probe/attention-deck-${today()}.json`;
  writeFileSync(outPath, JSON.stringify(backup, null, 2));
  console.log(`${tasks.length} open items → ${outPath}`);
  for (const t of tasks) console.log('  ·', t.title);
}
