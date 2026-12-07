// Regression guard for the fleet probe's heading classifier.
//
// 2026-08-31: the original probe ranked headings with anchored
// startsWith checks and silently defaulted anything unrecognized into
// the 🟢 bucket, while its closed-item filter (`!startsWith('✅')`) let
// differently-marked closed items through as live work. A discriminating
// probe proved both. The classifier must now be exhaustive — every
// heading is open, closed, or explicitly unclassified (which makes the
// script refuse to deal).
//
// Per the same brief family: these tests assert the classifier can
// return EVERY verdict, not just the happy one.

import { describe, it, expect } from 'vitest';
import { classifyHeading, parseAsk, describeCard, OPEN_RANK, CLOSED_MARKERS, ageInDays, strandedAsks, openItemsOutsideOpen, asksOutsideOpen, refuseArgs } from '../../../scripts/fleet-probe.mjs';

describe('fleet probe heading classification', () => {
  it('ranks the three open markers, blocking first', () => {
    expect(classifyHeading('🔴 24. blocking thing')).toEqual({ kind: 'open', rank: 0 });
    expect(classifyHeading('🟡 25. wants an answer')).toEqual({ kind: 'open', rank: 1 });
    expect(classifyHeading('🟢 13. fyi')).toEqual({ kind: 'open', rank: 2 });
    expect(OPEN_RANK['🔴']).toBeLessThan(OPEN_RANK['🟢']);
  });

  it('recognizes closed items so they are never dealt as live work', () => {
    expect(classifyHeading('✅ 17. done and dusted')).toEqual({ kind: 'closed' });
    expect(CLOSED_MARKERS).toContain('✅');
  });

  // The discriminating probes — each of these silently misfiled before.
  it('refuses to classify an unmarked heading (was: silently buried as FYI)', () => {
    expect(classifyHeading('90. URGENT no-marker item')).toEqual({ kind: 'unclassified' });
  });

  it('refuses a differently-marked closed item (was: dealt as live work)', () => {
    expect(classifyHeading('✔︎ 91. closed with another check mark')).toEqual({ kind: 'unclassified' });
    expect(classifyHeading('CLOSED 92. closed in words')).toEqual({ kind: 'unclassified' });
  });

  it('handles leading whitespace without changing the verdict', () => {
    expect(classifyHeading('  🔴 24. spaced')).toEqual({ kind: 'open', rank: 0 });
  });

  it('reads the marker as a full code point, not a UTF-16 unit', () => {
    // Emoji are surrogate pairs; a charAt(0) implementation would break here.
    expect(classifyHeading('🟡 x').kind).toBe('open');
  });
});

// 2026-08-31, Xian's probe feedback: "we need a format that is concise
// and clear about what is needed of me." Cards now lead with the Ask,
// and an open item without one cannot become a card at all.
describe('fleet probe ask extraction', () => {
  it('pulls the Ask and Rec out of an item body', () => {
    const body = [
      'Some context prose about the item.',
      '',
      '**Ask:** Ship 1.0 now? Say go and I prep everything you need.',
      '**Rec:** Go. Nothing about the white screen should delay the store.',
    ].join('\n');
    expect(parseAsk(body)).toEqual({
      ask: 'Ship 1.0 now? Say go and I prep everything you need.',
      rec: 'Go. Nothing about the white screen should delay the store.',
      since: null, // absent here on purpose — the **Since:** guard is what catches it
      steps: null,
    });
  });

  it('joins a wrapped Ask into one line (markdown wraps at 72 cols)', () => {
    const body = '**Ask:** Keep the Zapier toast wording,\nor give me different words?\n**Rec:** Keep it.';
    expect(parseAsk(body).ask).toBe('Keep the Zapier toast wording, or give me different words?');
  });

  it('returns null for a body with no Ask — the script refuses to deal these', () => {
    expect(parseAsk('Just prose, no ask at all.').ask).toBeNull();
  });

  it('returns null rec when only an Ask is present (rec is optional)', () => {
    const r = parseAsk('**Ask:** Do the thing?');
    expect(r.ask).toBe('Do the thing?');
    expect(r.rec).toBeNull();
  });
});

// Third structural guard (2026-09-05). An "open" marker is a present-tense
// boolean: it cannot separate an ask raised yesterday from one waiting five
// weeks, and both deal onto an identical card. That is the staleness Xian
// reported after living in the first deck. **Since:** makes it a timestamp,
// and like the status and Ask guards it is enforced by the script refusing
// to run, not by my remembering.
describe('age (the **Since:** guard)', () => {
  it('measures the wait in whole days', () => {
    expect(ageInDays('2026-07-28', '2026-09-05')).toBe(39);
    expect(ageInDays('2026-09-05', '2026-09-05')).toBe(0);
  });

  it('is null for a missing or malformed date, so the guard can fire', () => {
    expect(ageInDays(undefined, '2026-09-05')).toBeNull();
    expect(ageInDays('last Tuesday', '2026-09-05')).toBeNull();
    expect(ageInDays('2026-13-45', '2026-09-05')).toBeNull();
  });

  it('survives a month boundary and a leap day', () => {
    expect(ageInDays('2026-08-31', '2026-09-05')).toBe(5);
    expect(ageInDays('2024-02-28', '2024-03-01')).toBe(2);
  });
});

// 2026-10-23 (cross-pollination brief: a guard that turns "no output"
// into a verdict recurs at the next layer). An item whose heading isn't
// `### ` is not parsed, so its Ask is dealt to nobody. When every item
// slips that way the deck reads "0 open items", which looks exactly
// like nothing waiting on xian. An Ask before the first `### ` is the
// tell.
describe('fleet probe: an Ask outside any item', () => {
  it('finds an Ask under a heading the item parser cannot see', () => {
    const open = '\n#### 🟡 22. UX walk\n**Ask:** add two cards.\n**Since:** 2026-10-16\n';
    expect(strandedAsks(open)).toBe(1);
  });

  it('finds none when every Ask sits inside a ### item', () => {
    const open = '\nIntro text.\n\n### 🟡 22. UX walk\n**Ask:** add two cards.\n';
    expect(strandedAsks(open)).toBe(0);
  });

  it('finds none on an honestly empty Open section', () => {
    expect(strandedAsks('\nNothing is waiting on xian.\n')).toBe(0);
  });
});


// Sixth guard (2026-10-30 brief: a map keyed on one state can't see
// members in another). The probe reads only Open, so an item marked
// open but filed elsewhere is dealt to nobody. The Ask guard misses it
// when the item has no Ask yet; this one keys on the marker instead.
describe('fleet probe: an open item outside Open', () => {
  const board = (rest: string) =>
    `## Open\n\n### 🟡 22. UX walk\n**Ask:** add two cards.\n\n${rest}`;

  it('finds an open-marked item filed under another section', () => {
    const full = board('## Recorded, final\n\n### 🔴 50. Pilot build\nNo ask yet.\n');
    const open = full.split(/^## Open$/m)[1].split(/^## /m)[0];
    expect(openItemsOutsideOpen(full, open)).toEqual(['🔴 50. Pilot build']);
  });

  it('ignores closed items outside Open', () => {
    const full = board('## Recorded, final\n\n### ✅ 49. Todoist write-back\n');
    const open = full.split(/^## Open$/m)[1].split(/^## /m)[0];
    expect(openItemsOutsideOpen(full, open)).toEqual([]);
  });

  it('finds none when every open item is in Open', () => {
    const full = board('');
    const open = full.split(/^## Open$/m)[1].split(/^## /m)[0];
    expect(openItemsOutsideOpen(full, open)).toEqual([]);
  });
});

// Fourth guard (2026-09-10). Exported since then, but no test called it
// until 2026-11-09, when a census for the day's brief (counts and claims
// pinned elsewhere drift) found CLAUDE.md saying "both guards" of six.
describe('fleet probe: an Ask outside Open', () => {
  const openOf = (full: string) => full.split(/^## Open$/m)[1].split(/^## /m)[0];

  it('finds an item that grew an Ask in another section', () => {
    const full = "## Open\n\n### 🟡 22. UX walk\n**Ask:** add two cards.\n\n## What I'm carrying\n\n### 🟢 30. Notes\n**Ask:** read this?\n";
    expect(asksOutsideOpen(full, openOf(full))).toEqual(['🟢 30. Notes']);
  });

  it('lets a Settled item keep its old Ask', () => {
    const full = '## Open\n\n### 🟡 22. UX walk\n**Ask:** add two cards.\n\n## Settled\n\n### ✅ 28. Icons\n**Ask:** which icon?\n';
    expect(asksOutsideOpen(full, openOf(full))).toEqual([]);
  });

  it('finds none when every Ask is in Open', () => {
    const full = '## Open\n\n### 🟡 22. UX walk\n**Ask:** add two cards.\n\n## Recorded, final\n\n### ✅ 49. Write-back\nApproved.\n';
    expect(asksOutsideOpen(full, openOf(full))).toEqual([]);
  });
});

// 2026-11-29: run with `--help` to inspect it, the probe wrote a deck.
describe('refuseArgs', () => {
  it('lets a bare run through', () => {
    expect(refuseArgs([])).toBeNull();
  });
  it('refuses --help, and says nothing was written', () => {
    expect(refuseArgs(['--help'])).toMatch(/takes no arguments.*--help.*nothing written/);
  });
});

// 2026-12-07, xian: "I can do that test first if I have the full steps
// in a card." A card carried only the Ask and Rec, so steps written in
// an item never reached his phone. An optional **Steps:** block now
// rides on the card's back, line breaks kept, so a numbered list still
// reads as one.
describe('steps on the card (optional **Steps:** block)', () => {
  const body = [
    'Context for the board only.',
    '**Steps:**',
    '1. Open TestFlight.',
    '   It should say 45.',
    '2. Say "Hey Siri".',
    '**Since:** 2026-12-07',
    '**Ask:** Did it pass?',
    '**Rec:** Steps 1 to 2 are enough.',
  ].join('\n');

  it('keeps the steps with their line breaks', () => {
    expect(parseAsk(body).steps).toBe('1. Open TestFlight.\n   It should say 45.\n2. Say "Hey Siri".');
  });

  it('puts the steps on the card, between the heading and the rec', () => {
    const item = { heading: '🟡 50. Siri test', ...parseAsk(body) };
    const d = describeCard(item, '2026-12-07');
    expect(d).toContain('1. Open TestFlight.\n   It should say 45.\n2. Say "Hey Siri".');
    expect(d.indexOf('Open TestFlight')).toBeGreaterThan(d.indexOf('#50'));
    expect(d.indexOf('Open TestFlight')).toBeLessThan(d.indexOf("Coral's rec"));
  });

  it('leaves a card without steps as it was', () => {
    const item = { heading: '🟡 51. Thing', ...parseAsk('**Ask:** Go?\n**Rec:** Yes.\n**Since:** 2026-12-01') };
    expect(describeCard(item, '2026-12-07')).toBe(
      "🟡 #51 · Thing\n\nCoral's rec: Yes.\n\nFull context: docs/ATTENTION-ROLLUP.md\n— dealt by Coral · 2026-12-07 · waiting 6 days (since 2026-12-01)");
  });
});
