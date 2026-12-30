// Guard for the text testers read in TestFlight ("What to Test").
// TestFlight shows it exactly as typed, to people who are not xian
// (xian, 2026-12-30, on build 46: "It renders as raw markdown" and "It
// mentions Janus and process issues that would seem irrelevant and
// potentially confusing to an arbitrary tester who is not me").
// Each way the note can go wrong has a test that shows the check FIRES.

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { findTesterNoteProblems, TESTER_NOTE_MAX } from '../../../scripts/tester-note.mjs';

const good = [
  'One Job 1.1.1 (46)',
  '',
  'WHAT TO TEST',
  '1. Open the app. All your cards should be there.',
  '- A new card shows face up.',
].join('\n');

describe('findTesterNoteProblems', () => {
  it('passes a plain note', () => {
    expect(findTesterNoteProblems(good)).toEqual([]);
  });

  it.each([
    ['a heading mark', '## What to test'],
    ['bold marks', 'A **security fix** under the app.'],
    ['code marks', 'The `?remote` switch is gone.'],
    ['a markdown link', 'See [the note](https://onejob.co).'],
    ['underscore emphasis', 'This is _new_ in 46.'],
  ])('fires on %s', (_name, line) => {
    const problems = findTesterNoteProblems(good + '\n' + line);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/markdown/);
  });

  it.each(['Janus', 'xian', 'Coral', 'Pard', 'Relay'])('fires on the internal name %s', name => {
    const problems = findTesterNoteProblems(good + `\n${name} approved this on 12-28.`);
    expect(problems.some(p => p.includes(name))).toBe(true);
  });

  it.each(['npm audit', 'GHSA-rvm3-566m-v7fv', 'the rollup', 'board item 55'])('fires on process words: %s', words => {
    expect(findTesterNoteProblems(good + `\nFound by ${words}.`)).toHaveLength(1);
  });

  it('does not fire on ordinary words that contain a name', () => {
    expect(findTesterNoteProblems(good + '\nCoralline colours, and a relayed message.')).toEqual([]);
  });

  it('leaves snake_case and a lone star alone', () => {
    expect(findTesterNoteProblems(good + '\nRated 5 * 3, saved as my_card_name.')).toEqual([]);
  });

  it('fires on an empty note and on one over the limit', () => {
    expect(findTesterNoteProblems('  \n')).toHaveLength(1);
    expect(findTesterNoteProblems('a'.repeat(TESTER_NOTE_MAX + 1))).toHaveLength(1);
  });

  it('names the line it found the problem on', () => {
    expect(findTesterNoteProblems(good + '\n## Bad')[0]).toMatch(/line 6/);
  });
});

describe('the tester notes in docs/releases', () => {
  const dir = 'docs/releases';
  const files = readdirSync(dir).filter(f => f.endsWith('-testflight.txt'));

  it('has one for build 46', () => {
    expect(files).toContain('1.1.1-46-testflight.txt');
  });

  it.each(files)('%s is clean', f => {
    expect(findTesterNoteProblems(readFileSync(`${dir}/${f}`, 'utf8'))).toEqual([]);
  });
});
