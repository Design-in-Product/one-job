// Guard for docs/attention-cards.json: the board's open asks in the
// card shape of xian's main rollup (Janus, 2026-12-23). The file is
// written by hand, so each way it can drift from the board has a test
// here that shows the check can FIRE, plus one run on the real files.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { findCardProblems, findFileProblems, openItems, pacificStamp, FORMAT, BOARD_URL } from '../../../scripts/check-attention-cards.mjs';

const board = (...items: string[]) =>
  ['# Board', '', '## Open', '', ...items, '', '## Recorded, final', '', '- old'].join('\n');

const item = (card: string | null, effort = 'click') =>
  ['### 🟡 7. Merge the fix?', 'Some prose.', card ? `**Card:** ${card}` : '', `**Effort:** ${effort} (one tap)`, '**Ask:** Merge the fix?']
    .filter(Boolean).join('\n');

const card = (over: Record<string, unknown> = {}) => ({
  id: 'onejob-merge-fix', project: 'One Job', poc: 'Coral', owner: 'Coral',
  type: 'approve', essence: 'Merge the fix?', hover: 'One sentence.',
  why: { reason: 'new', calm: true, text: 'Raised today.' },
  briefing: 'What it is and what each answer sets off.',
  context: '', ctxlabel: '', ask: { what: 'Coral may merge the fix.' },
  effort: 'click', rank: 1, ...over,
});

const good = board(item('onejob-merge-fix'));

describe('attention cards stay in step with the board', () => {
  it('passes a board item and its matching card', () => {
    expect(findCardProblems(good, [card()])).toEqual([]);
  });

  it('passes an empty board with an empty file', () => {
    expect(findCardProblems(board(), [])).toEqual([]);
  });

  it('fires when an open item names no card', () => {
    expect(findCardProblems(board(item(null)), [])[0]).toMatch(/has no \*\*Card:\*\* line/);
  });

  it('fires when the named card is not in the file', () => {
    expect(findCardProblems(good, [])[0]).toMatch(/which is not in the file/);
  });

  it('fires when a card matches no open item (the item was settled)', () => {
    expect(findCardProblems(board(), [card()])[0]).toMatch(/matches no open board item/);
  });

  it('fires when the card and the board disagree on effort', () => {
    const problems = findCardProblems(board(item('onejob-merge-fix', 'sitting')), [card()]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/says effort "click" but the board says "sitting"/);
  });

  it('fires on an effort outside the four words', () => {
    const problems = findCardProblems(board(item('onejob-merge-fix', 'quick')), [card({ effort: 'quick' })]);
    expect(problems.join('\n')).toMatch(/has effort "quick"/);
  });

  it('fires on an unknown type', () => {
    expect(findCardProblems(good, [card({ type: 'guided' })]).join('\n')).toMatch(/has type "guided"/);
  });

  it('fires when the ask does not fit the type', () => {
    const one = (over: Record<string, unknown>) => findCardProblems(good, [card(over)]).join('\n');
    expect(one({ type: 'misc' })).toMatch(/misc card without ask\.done/);
    expect(one({ type: 'write' })).toMatch(/write card without ask\.prompt/);
    expect(one({ type: 'read' })).toMatch(/read card without ask\.discuss/);
    expect(one({ ask: { what: '  ' } })).toMatch(/approve card without ask\.what/);
    expect(one({ type: 'pick', ask: { options: [{ label: 'Only one' }] } })).toMatch(/two or more labelled/);
    expect(one({ type: 'pick', ask: { options: [{ label: 'A', rec: true }, { label: 'B', rec: true }] } }))
      .toMatch(/more than one option rec/);
    expect(one({ ask: undefined })).toMatch(/has no ask/);
  });

  it('fires on a long or missing essence, a bad reason, a missing field and a bad rank', () => {
    const one = (over: Record<string, unknown>) => findCardProblems(good, [card(over)]).join('\n');
    expect(one({ essence: 'x'.repeat(71) })).toMatch(/essence over 70/);
    expect(one({ essence: 'x'.repeat(70) })).toBe('');
    expect(one({ essence: '' })).toMatch(/has no essence/);
    expect(one({ why: { reason: 'urgent' } })).toMatch(/no why\.reason/);
    expect(one({ briefing: '' })).toMatch(/has no briefing/);
    expect(one({ rank: '1' })).toMatch(/whole-number rank/);
  });

  it('fires on a repeated id and on a card with none', () => {
    expect(findCardProblems(good, [card(), card()]).join('\n')).toMatch(/used more than once/);
    expect(findCardProblems(good, [card(), card({ id: undefined })]).join('\n')).toMatch(/a card has no id/);
  });

  it('says so when it could not check: no Open section, or not a list', () => {
    expect(findCardProblems('# Board\n\n### 🟡 7. Stray', [card()])[0]).toMatch(/nothing was checked/);
    expect(findCardProblems(good, { cards: [card()] } as unknown as unknown[])[0]).toMatch(/not a list/);
  });

  it('does not count settled items or items outside Open', () => {
    const text = board('### ✅ 3. Done long ago', item('onejob-merge-fix')) + '\n\n### 🟡 9. Filed in the wrong place\n**Ask:** x';
    expect(openItems(text)!.map(i => i.heading)).toEqual(['🟡 7. Merge the fix?']);
  });

  const file = (over: Record<string, unknown> = {}) => ({
    generated_by: 'Coral', format: FORMAT, as_of: '2026-12-27 17:51 PST', board: BOARD_URL, cards: [card()], ...over,
  });

  it('passes a well-formed file, and still reports its cards', () => {
    expect(findFileProblems(good, file())).toEqual([]);
    expect(findFileProblems(good, file({ cards: [] })).join('\n')).toMatch(/which is not in the file/);
  });

  it('fires on a bare list, the shape before 2026-12-27', () => {
    expect(findFileProblems(good, [card()])[0]).toMatch(/not one object wrapping/);
  });

  it('fires on each wrapper field', () => {
    const one = (over: Record<string, unknown>) => findFileProblems(good, file(over)).join('\n');
    expect(one({ generated_by: 'Janus' })).toMatch(/generated_by is "Janus"/);
    expect(one({ format: 'v1' })).toMatch(/format is "v1"/);
    expect(one({ board: 'https://example.com' })).toMatch(/not the board's address/);
    expect(one({ as_of: '' })).toMatch(/as_of is ""/);
    expect(one({ as_of: '2026-12-27' })).toMatch(/as_of is "2026-12-27"/);
    expect(one({ as_of: '2026-12-27T17:51:00Z' })).toMatch(/as_of is/);
    expect(one({ as_of: '2026-07-01 09:05 PDT' })).toBe('');
    expect(one({ cards: undefined })).toMatch(/not a list of cards/);
  });

  it('stamps Pacific time in the form as_of takes, in winter and summer', () => {
    expect(pacificStamp(new Date('2026-12-28T01:51:00Z'))).toBe('2026-12-27 17:51 PST');
    expect(pacificStamp(new Date('2026-07-01T07:05:00Z'))).toBe('2026-07-01 00:05 PDT');
    expect(findFileProblems(good, file({ as_of: pacificStamp() }))).toEqual([]);
  });

  it('the real file agrees with the real board', () => {
    const boardText = readFileSync('docs/ATTENTION-ROLLUP.md', 'utf8');
    const real = JSON.parse(readFileSync('docs/attention-cards.json', 'utf8'));
    const items = openItems(boardText)!;
    // Blind spot: if the parser read no open items AND the file were
    // empty, both sides would be 0 and this would pass.
    expect(items.length).toBe(real.cards.length);
    expect(findFileProblems(boardText, real)).toEqual([]);
  });
});
