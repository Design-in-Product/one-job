// RED ZONE: two tabs, one deck.
//
// 2026-12-04 brief (Klatch: a sweep's premise, "no other live process
// holds these rows", broke when a second instance shared the database).
// LocalTaskStore has the same premise: it loads the deck into memory at
// startup and each save writes the whole document over the key, without
// reading it first. Two tabs of onejob.co/app (or the installed web app
// and a browser tab) are two instances sharing one localStorage.
//
// Two LocalTaskStore instances on one key stand in for the two tabs.

import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../nativeStorageBridge', () => ({
  mirrorToNativeStorage: vi.fn(),
  hydrateFromNativeStorage: vi.fn(async () => {}),
}));

import { LocalTaskStore } from '../localTaskStore';
import { CURRENT_SCHEMA_VERSION, FutureDataError } from '@/domain/migrate';

const KEY = 'twoTabTasks';
const titles = async (s: LocalTaskStore) => (await s.getAllTasks()).map(t => t.title).sort();

beforeEach(() => localStorage.clear());

describe('two tabs open on one deck', () => {
  it("keeps a card added in one tab when the other tab saves afterwards", async () => {
    const tabA = new LocalTaskStore(KEY);
    const tabB = new LocalTaskStore(KEY);
    await tabA.createTask('Added in A');
    await tabB.createTask('Added in B');
    expect(await titles(new LocalTaskStore(KEY))).toEqual(['Added in A', 'Added in B']);
  });

  it('completes, in one tab, a card the other tab added', async () => {
    const tabA = new LocalTaskStore(KEY);
    const tabB = new LocalTaskStore(KEY);
    const card = await tabA.createTask('From A');
    await expect(tabB.completeTask(card.id)).resolves.toMatchObject({ completed: true });
    const after = await new LocalTaskStore(KEY).getAllTasks();
    expect(after.find(t => t.id === card.id)?.completed).toBe(true);
  });

  it("shows a tab the other tab's cards on its next read", async () => {
    const tabA = new LocalTaskStore(KEY);
    const tabB = new LocalTaskStore(KEY);
    await tabA.createTask('From A');
    expect(await titles(tabB)).toEqual(['From A']);
  });

  // Undo restores a whole saved document. After the other tab has
  // written, this tab's history describes a deck that no longer exists,
  // and undoing would wipe the other tab's work.
  it("does not let undo in one tab erase what the other tab did", async () => {
    const tabA = new LocalTaskStore(KEY);
    const tabB = new LocalTaskStore(KEY);
    await tabA.createTask('First in A');
    await tabB.createTask('Then in B');
    await tabA.undoLast();
    expect(await titles(new LocalTaskStore(KEY))).toContain('Then in B');
  });

  it('still undoes normally when only one tab is writing', async () => {
    const tab = new LocalTaskStore(KEY);
    await tab.createTask('Keep');
    await tab.createTask('Undo me');
    expect(await tab.undoLast()).toBe(true);
    expect(await titles(tab)).toEqual(['Keep']);
  });

  // An older build in one tab, a newer one in another (the web app
  // updates itself, so tabs can disagree). The store's rule for newer
  // data it can read (serialize, migrate.ts): it may write, but never an
  // older schemaVersion and never dropping a key it doesn't know. The
  // older tab read both once, at startup, so without a re-read it saved
  // its own older version over the newer build's document.
  it("keeps a newer build's version and keys when an older tab saves after it", async () => {
    const oldTab = new LocalTaskStore(KEY);
    await oldTab.createTask('Mine');
    const doc = JSON.parse(localStorage.getItem(KEY)!);
    localStorage.setItem(KEY, JSON.stringify({ ...doc, schemaVersion: CURRENT_SCHEMA_VERSION + 1, fromTheFuture: true }));
    await oldTab.createTask('Added by the older tab');
    const saved = JSON.parse(localStorage.getItem(KEY)!);
    expect(saved.schemaVersion).toBe(CURRENT_SCHEMA_VERSION + 1);
    expect(saved.fromTheFuture).toBe(true);
    expect(await titles(new LocalTaskStore(KEY))).toEqual(['Added by the older tab', 'Mine']);
  });

  // A newer document this build cannot read at all is refused, at
  // startup and now mid-session too: nothing is written over it.
  it('refuses to write over newer data it cannot read', async () => {
    const oldTab = new LocalTaskStore(KEY);
    await oldTab.createTask('Mine');
    const unreadable = JSON.stringify({ schemaVersion: CURRENT_SCHEMA_VERSION + 1, cardsSomeNewWay: {} });
    localStorage.setItem(KEY, unreadable);
    await expect(oldTab.createTask('Would clobber')).rejects.toBeInstanceOf(FutureDataError);
    expect(localStorage.getItem(KEY)).toBe(unreadable);
  });
});

// The fix holds only while every public method re-reads first. A new
// method that skips it brings the loss back for that action, silently.
//
// This check reads source text, so each result is named for exactly
// what was measured (2026-12-22, from the cross-pollination brief: a
// gate that said WRAPPED was read as "caught"):
//   missing    = a `name(` or `async name(` member whose first body
//                line is not `this.fresh();`
//   unreadable = a public member written in a shape the scan above
//                does not read (arrow property, getter or setter,
//                generic, `public`/`static` keyword), so it would
//                pass unseen
// It does not prove the re-read happens: only that the call is the
// first line. The behaviour is proven by the two-tab tests above.
const scanForFresh = (src: string) => {
  const lines = src.split('\n');
  const missing: string[] = [];
  const unreadable: string[] = [];
  let found = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = /^  (?:async )?([a-zA-Z]+)\(/.exec(lines[i]);
    if (m) {
      if (m[1] === 'constructor') continue;
      let j = i;
      while (!/\{\s*$/.test(lines[j])) j++;
      found++;
      if (lines[j + 1].trim() !== 'this.fresh();') missing.push(m[1]);
      continue;
    }
    // Function-valued public members in any other spelling.
    const u = /^  (?:(?:public|static|readonly|async) )*(?:(?:get|set) )?([A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\s*(?:\(|=\s*(?:async\b|function\b|\(|[A-Za-z_$][\w$]*\s*=>))/.exec(lines[i]);
    if (u) unreadable.push(u[1]);
  }
  return { found, missing, unreadable };
};

describe('every public LocalTaskStore method re-reads storage first', () => {
  it('starts each public method with this.fresh()', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/services/localTaskStore.ts', 'utf8');
    const { found, missing, unreadable } = scanForFresh(src);
    expect(found).toBeGreaterThan(35);
    expect(missing).toEqual([]);
    expect(unreadable).toEqual([]);
  });

  // The scan must be able to say no. Each planted member is a way a new
  // method could skip the re-read; each must be reported, by name.
  it('reports a planted method that skips the re-read, in every spelling', () => {
    const cls = (member: string) => `class X {\n${member}\n}\n`;
    const held = cls('  async good(): Promise<void> {\n    this.fresh();\n    this.save();\n  }');
    expect(scanForFresh(held)).toEqual({ found: 1, missing: [], unreadable: [] });

    const late = cls('  async late(): Promise<void> {\n    this.save();\n    this.fresh();\n  }');
    expect(scanForFresh(late).missing).toEqual(['late']);

    const spellings: Record<string, string> = {
      arrow: '  arrow = async () => {\n    this.save();\n  };',
      plainArrow: '  plainArrow = (id: string) => {\n    this.save();\n  };',
      oneArg: '  oneArg = id => {\n    this.save();\n  };',
      fn: '  fn = function () {\n    this.save();\n  };',
      size: '  get size() {\n    return this.tasks.length;\n  }',
      generic: '  async generic<T>(x: T): Promise<T> {\n    return x;\n  }',
      pub: '  public async pub(): Promise<void> {\n    this.save();\n  }',
      under_score: '  async under_score(): Promise<void> {\n    this.save();\n  }',
    };
    for (const [name, member] of Object.entries(spellings)) {
      const r = scanForFresh(cls(member));
      expect([...r.missing, ...r.unreadable], name).toEqual([name]);
    }

    // Not members that can skip a re-read: left alone.
    const quiet = cls('  private capturingUndo = true;\n  lastHousekeeping = 0;\n  private helper() {\n    return 1;\n  }\n  protected saveTasks() {\n    return 1;\n  }');
    expect(scanForFresh(quiet)).toEqual({ found: 0, missing: [], unreadable: [] });
  });
});
