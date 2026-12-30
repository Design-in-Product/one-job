// CLAUDE.md was cut from 1,093 lines to under 200 on 2026-12-30
// (xian's yes, board item 53), with the full text moved word for word
// to docs/agent/. A long file is read less reliably, and it grew
// before by one reasonable paragraph at a time. These tests make the
// two ways the cut can rot fail loudly: the file growing back, and a
// pointer to full text that isn't there.

import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const claude = readFileSync('CLAUDE.md', 'utf8');

describe('CLAUDE.md', () => {
  it('stays at or under 200 lines', () => {
    expect(claude.trimEnd().split('\n').length).toBeLessThanOrEqual(200);
  });

  it('names only repo files that exist', () => {
    const named = [...claude.matchAll(/`((?:docs|scripts|src|development)\/[A-Za-z0-9_./-]+)`/g)]
      .map(m => m[1])
      .filter(p => !p.includes('YYYY'));
    expect(named.length).toBeGreaterThan(15);
    expect(named.filter(p => !existsSync(p))).toEqual([]);
  });

  it('points at every file in docs/agent', () => {
    const files = readdirSync('docs/agent').filter(f => f.endsWith('.md'));
    expect(files.filter(f => !claude.includes(`docs/agent/${f}`))).toEqual([]);
  });

  it('keeps the rules a miss would make costly', () => {
    for (const must of [
      'This repository is PUBLIC',
      'Outside people\'s details stay out',
      'No tester check-ins until xian declares a program active',
      'Never reassure',
      'git diff HEAD -- <path>',
      'Never stash, pull, rebase, checkout or merge',
      'merge-base --is-ancestor',
      'only on\n  xian\'s word',
      'this.fresh()',
      'Drain:',
    ]) expect(claude).toContain(must);
  });
});
