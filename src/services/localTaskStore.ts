// src/services/localTaskStore.ts
// Device-local persistence (localStorage). This is the default store:
// One Job runs entirely on-device unless a backend is configured.

import { Task, InteriorDeck } from '@/types/task';
import { v4 as uuidv4 } from 'uuid';
import type { TaskStore } from './taskStore';
import { mirrorToNativeStorage } from './nativeStorageBridge';
import { applySourceSync, type SourceSyncPlan, type SourceSyncOutcome } from '@/domain/sourceSync';
import { reviveTask, sortTasks, topSortOrder, applyCompletion, applyDeferral, applyUncompletion, applyArchive, applyUnarchive, applyTrash, applyRestoreFromTrash, cardRoom, findCardById, findDeckById, findDeckOfCard, findParentOfCard, findCardOwningDeck, collectDescendantIds, unfinishedDescendants, nextDeckColor } from '@/domain/tasks';
import { migrateDocument, CURRENT_SCHEMA_VERSION, FutureDataError } from '@/domain/migrate';
// R1.5 instrumentation seam — every recorder is a guaranteed-safe no-op
// on failure or outside plain local mode (metricsStore's one hard rule:
// metrics can never break a task operation).
import { recordCardCreated, recordCardCompleted, recordCardDeferred } from './metricsStore';

/** Dated snapshots kept as a wipe/corruption safety net */
const SNAPSHOT_RETENTION = 7;

export class LocalTaskStore implements TaskStore {
  // v3 (R2.1 stage 1): ROOT DECKS are the source of truth — the root is
  // "the interior of no card," same InteriorDeck shape as every card's
  // interior. The model carries N decks from day one; today's UI (and
  // the pro wall, when the business work lands) uses deck[0].
  protected decks: InteriorDeck[] = [];

  /** When false, saveTasks() does not push onto the undo stack — used by
      undo itself (so repeated undo walks history) and by non-user
      mutations like the launch housekeeping sweep. Declared here because
      housekeep() runs from the constructor, before the undo section. */
  private capturingUndo = true;

  /** The ACTIVE deck's cards — the deck the UI is showing. All the
      single-deck-era code reads and writes through this accessor
      unchanged; cross-deck operations (find, housekeeping, trash, undo)
      walk this.decks. */
  protected get tasks(): Task[] {
    return this.activeDeck().cards;
  }
  protected set tasks(cards: Task[]) {
    this.activeDeck().cards = cards;
  }

  // ---- Active deck (R2.1 stage 2) --------------------------------------
  // A DEVICE preference, not deck data: which root deck this device is
  // looking at. Lives beside the document, never inside it, so backups
  // and sync never carry one device's viewpoint to another.
  private activeId: string | null = null;

  private activeDeckPrefKey() {
    return `${this.storageKey}.activeDeck`;
  }

  /** Self-healing resolve: a stale/undone/deleted pointer falls back to
      deck[0] rather than stranding the UI on a ghost. */
  private activeDeck(): InteriorDeck {
    const found = this.activeId && this.decks.find(d => d.id === this.activeId);
    if (found) return found;
    this.activeId = this.decks[0].id;
    return this.decks[0];
  }

  activeDeckId(): string {
    this.fresh();
    return this.activeDeck().id;
  }

  async getDecks(): Promise<InteriorDeck[]> {
    this.fresh();
    return this.decks;
  }

  /** New empty root deck. Unnamed decks get the next free "deck-N" slug
      (import-N's sibling). The PRO WALL gates calls to this in the UI —
      the store is mechanism, entitlement is policy (data from a pro
      backup must load anywhere). */
  async createDeck(name?: string): Promise<InteriorDeck> {
    this.fresh();
    let finalName = name?.trim();
    if (!finalName) {
      // Plain-english defaults (Xian, 2026-08-06): "deck 2", "deck 3"…
      // ("first deck" is the migration wrapper's name). Rename is one
      // hold away either way.
      let n = this.decks.length + 1;
      while (this.decks.some(d => d.name === `deck ${n}`)) n++;
      finalName = `deck ${n}`;
    }
    const deck: InteriorDeck = {
      id: `root-${uuidv4()}`,
      name: finalName,
      createdAt: new Date(),
      cards: [],
      // Identity hue assigned at creation, stored ON the deck (deck data,
      // not device preference). First deck = brand = no color.
      color: nextDeckColor(this.decks),
    };
    this.decks.push(deck);
    this.saveTasks();
    return deck;
  }

  async switchDeck(id: string): Promise<void> {
    this.fresh();
    if (!this.decks.some(d => d.id === id)) throw new Error('Unknown deck');
    this.activeId = id;
    try {
      localStorage.setItem(this.activeDeckPrefKey(), id);
    } catch { /* preference only — losing it costs a tap, never data */ }
  }

  async renameDeck(id: string, name: string): Promise<InteriorDeck> {
    this.fresh();
    const deck = this.decks.find(d => d.id === id);
    if (!deck) throw new Error('Unknown deck');
    const trimmed = name.trim();
    if (!trimmed) throw new Error('A deck needs a name');
    deck.name = trimmed;
    this.saveTasks();
    return deck;
  }

  /** Stamp a deck as an external service's destination and persist. The
      import path binds by this key, never by name (2026-09-14). */
  async bindDeckSource(deckId: string, source: string): Promise<void> {
    this.fresh();
    const deck = this.decks.find(d => d.id === deckId);
    if (!deck) throw new Error('Unknown deck');
    if (deck.source === source) return;
    deck.source = source;
    this.saveTasks();
  }

  /** Detach, keeping the deck: it becomes an ordinary deck. Its cards
      stay, and a later import of the same list makes a new deck
      (xian, 2026-10-13: "no ability to re-attach implied"). */
  async unbindDeckSource(deckId: string): Promise<void> {
    this.fresh();
    const deck = this.decks.find(d => d.id === deckId);
    if (!deck) throw new Error('Unknown deck');
    if (deck.source === undefined) return;
    deck.source = undefined;
    this.saveTasks();
  }

  /** Detach, deleting the deck WITH its cards; returns how many cards
      went. Only for a deck attached to a service, and only behind a
      confirmation that names the count: its cards came from the
      service, which still has them. The user's own decks keep
      deleteDeck's empty-only rule. One save, so Undo brings it back. */
  async deleteSourceDeck(deckId: string): Promise<number> {
    this.fresh();
    const index = this.decks.findIndex(d => d.id === deckId);
    if (index === -1) throw new Error('Unknown deck');
    if (this.decks[index].source === undefined) {
      throw new Error('This deck is not attached to a service — only an attached deck can be deleted with its cards');
    }
    if (this.decks.length === 1) throw new Error('The last deck cannot be deleted');
    const wasActive = this.activeDeckId() === deckId;
    const [gone] = this.decks.splice(index, 1);
    if (wasActive) {
      this.activeId = this.decks[0].id;
      try { localStorage.setItem(this.activeDeckPrefKey(), this.activeId); } catch { /* pref only */ }
    }
    this.saveTasks();
    return gone.cards.length;
  }

  /** Append fully-formed cards to a root deck's bottom and persist —
      the SourceAdapter seam's write path (R3.1). Cards arrive with
      LOCAL ids and provenance already stamped; this method is dumb on
      purpose (mechanism, not policy). */
  async addCardsToDeck(deckId: string, cards: Task[]): Promise<void> {
    this.fresh();
    const deck = this.decks.find(d => d.id === deckId);
    if (!deck) throw new Error('Unknown deck');
    deck.cards.push(...cards);
    this.saveTasks();
  }

  /** Apply a sync to a root deck in one save: new cards on top, cards
      closed upstream to Done, the service's order if asked for. The
      rules live in the domain (`applySourceSync`); nothing is removed. */
  async syncSourceDeck(deckId: string, plan: SourceSyncPlan): Promise<SourceSyncOutcome> {
    this.fresh();
    const deck = this.decks.find(d => d.id === deckId);
    if (!deck) throw new Error('Unknown deck');
    const outcome = applySourceSync(deck.cards, plan);
    this.saveTasks();
    return outcome;
  }

  /** Move a TOP-LEVEL card to another root deck, landing on TOP of the
      target (newest-on-top rule) — R2.1 stage 3, where promote-at-top
      stops refusing and gains its meaning. Nested cards must promote
      first: the move grammar stays one altitude at a time. */
  async moveCardToDeck(cardId: string, deckId: string): Promise<Task> {
    this.fresh();
    const target = this.decks.find(d => d.id === deckId);
    if (!target) throw new Error('Unknown deck');
    const source = this.decks.find(d => d.cards.some(c => c.id === cardId));
    if (!source) {
      // Distinguish "doesn't exist" from "exists but nested"
      if (findCardById(this.decks.flatMap(d => d.cards), cardId)) {
        throw new Error('Only top-level cards move between decks — promote it first');
      }
      throw new Error('Task not found');
    }
    if (source.id === target.id) throw new Error('The card is already in that deck');
    const index = source.cards.findIndex(c => c.id === cardId);
    const [card] = source.cards.splice(index, 1);
    card.sortOrder = topSortOrder(target.cards);
    target.cards.push(card);
    this.saveTasks();
    return card;
  }

  /** A root deck's cards, top first: open ones by sortOrder (position
      breaks ties), then the finished ones in the order stored. */
  private inDeckOrder(cards: Task[]): Task[] {
    const at = new Map(cards.map((c, i) => [c, i]));
    const open = cards.filter(c => !c.completed)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || at.get(a)! - at.get(b)!);
    return [...open, ...cards.filter(c => c.completed)];
  }

  private leaveDeckIfActive(deckId: string): void {
    if (this.activeDeckId() !== deckId) return;
    this.activeId = this.decks.find(d => d.id !== deckId)!.id;
    try { localStorage.setItem(this.activeDeckPrefKey(), this.activeId); } catch { /* pref only */ }
  }

  /** Empty a deck into another one the user chose (xian, 2026-10-13,
      item 46): every card moves, finished ones too; the open ones land
      on top in the order they had. The emptied deck stays until it is
      deleted. Returns how many cards moved. One save. */
  async moveAllCardsToDeck(fromDeckId: string, toDeckId: string): Promise<number> {
    this.fresh();
    const from = this.decks.find(d => d.id === fromDeckId);
    const to = this.decks.find(d => d.id === toDeckId);
    if (!from || !to) throw new Error('Unknown deck');
    if (from.id === to.id) throw new Error('The cards are already in that deck');
    const moving = this.inDeckOrder(from.cards);
    if (moving.length === 0) return 0;
    const open = moving.filter(c => !c.completed);
    const top = topSortOrder(to.cards);
    open.forEach((c, i) => { c.sortOrder = top - (open.length - 1) + i; });
    from.cards = [];
    to.cards.push(...moving);
    this.saveTasks();
    return moving.length;
  }

  /** Move a whole root deck into a card (xian, 2026-10-13, item 47):
      into an existing card, or into a new card on top of a chosen
      deck, named for the deck. The deck keeps its name and every card.
      Returns the card that now holds it. One save. */
  async moveDeckIntoCard(
    deckId: string,
    target: { cardId: string } | { newCardInDeckId: string },
  ): Promise<Task> {
    this.fresh();
    const index = this.decks.findIndex(d => d.id === deckId);
    if (index === -1) throw new Error('Unknown deck');
    const deck = this.decks[index];
    if (deck.source !== undefined) {
      throw new Error('This deck is attached to a service — detach it first (Integrations)');
    }
    if (this.decks.length === 1) throw new Error('The last deck cannot be moved into a card');

    let card: Task;
    let home: InteriorDeck | undefined;
    if ('cardId' in target) {
      if (findCardById(deck.cards, target.cardId)) {
        throw new Error('That card is inside the deck being moved');
      }
      const found = findCardById(this.decks.flatMap(d => d.cards), target.cardId);
      if (!found) throw new Error('Task not found');
      if (found.completed) throw new Error('That card is finished — pick an open card');
      card = found;
    } else {
      home = this.decks.find(d => d.id === target.newCardInDeckId);
      if (!home) throw new Error('Unknown deck');
      if (home.id === deck.id) throw new Error('A deck cannot move into itself');
      const now = new Date();
      card = {
        id: uuidv4(),
        title: deck.name?.trim() || 'Deck',
        completed: false,
        createdAt: now,
        sortOrder: topSortOrder(home.cards),
      };
    }

    // Interior decks are ordered by position, so fix the order now.
    const interior: InteriorDeck = { ...deck, cards: this.inDeckOrder(deck.cards) };
    card.decks = [...(card.decks ?? []), interior];
    if (home) home.cards.push(card);
    this.leaveDeckIfActive(deck.id);
    this.decks.splice(index, 1);
    this.saveTasks();
    return card;
  }

  /** Empty decks only — a deck holding cards can't be deleted (the
      sealed-card lesson generalized: no operation may bury or discard
      cards as a side effect). Never the last deck. */
  async deleteDeck(id: string): Promise<void> {
    this.fresh();
    const index = this.decks.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Unknown deck');
    if (this.decks[index].cards.length > 0) {
      throw new Error('This deck still holds cards — move or complete them first, then delete the deck');
    }
    if (this.decks.length === 1) {
      throw new Error('The last deck cannot be deleted');
    }
    const wasActive = this.activeDeckId() === id;
    this.decks.splice(index, 1);
    if (wasActive) {
      this.activeId = this.decks[0].id;
      try { localStorage.setItem(this.activeDeckPrefKey(), this.activeId); } catch { /* pref only */ }
    }
    this.saveTasks();
  }

  /** The invariant every load path maintains: at least one root deck
      exists. "deck-1" per Xian's naming call (2026-07-29). */
  private ensureRootDeck() {
    if (this.decks.length === 0) {
      this.decks.push({
        id: `root-${uuidv4()}`,
        name: 'first deck',
        createdAt: new Date(),
        cards: [],
      });
    }
  }

  /** Adopt a migrated document: revive dates, guarantee a root deck. */
  /** The version the stored document declared, and any top-level keys this
      build doesn't know about. Both are carried back out on save.

      COVENANT 4 ("an update never costs the user their data") has a hole
      without this. A document written by a NEWER build that still has
      `decks` is readable, so migrateDocument passes it through — correctly.
      But saveTasks stamped schemaVersion: CURRENT unconditionally, so the
      first save DOWNGRADED the stored version and dropped every sibling key
      the newer build had added. Run new build, then old build, and the old
      one silently rewrites the document into its own older shape. That is
      the 2026-08-04 near-wipe's mechanism, surviving inside the guard
      written to prevent it. Found 2026-09-16 while auditing error copy. */
  private storedVersion: number | null = null;
  private unknownTopLevel: Record<string, unknown> = {};

  /** The stored document as this instance last read or wrote it. */
  private lastSeen: string | null = null;

  /** Another tab may have saved since we last looked (2026-12-04 brief,
      Klatch: a premise of "nothing else holds this data" broke when a
      second instance shared the database). The deck lives in memory and
      each save writes the whole document, so a tab acting on what it
      loaded earlier wrote the other tab's cards out of existence.
      Every public method calls this first: if storage changed under us,
      reload it before acting. Undo history is dropped, because it
      describes a deck that no longer exists and undoing would erase the
      other tab's work. Data from a newer build throws FutureDataError, as
      at startup: refuse rather than write an older shape over it.
      Tests: localTaskStoreTwoTabs.test.ts. */
  private fresh() {
    const now = localStorage.getItem(this.storageKey);
    if (now === null || now === this.lastSeen) return;
    this.loadDocument(migrateDocument(JSON.parse(now)));
    this.lastSeen = now;
    this.undoStack = [];
    this.redoStack = [];
  }

  private loadDocument(doc: { decks: InteriorDeck[] } & Record<string, unknown>) {
    if (typeof doc.schemaVersion === 'number') this.storedVersion = doc.schemaVersion;
    this.unknownTopLevel = Object.fromEntries(
      Object.entries(doc).filter(([k]) => k !== 'decks' && k !== 'schemaVersion')
    );
    this.decks = doc.decks.map(d => ({
      ...d,
      createdAt: new Date(d.createdAt),
      cards: d.cards.map(reviveTask),
    }));
    this.ensureRootDeck();
  }

  constructor(
    private storageKey: string,
    seedTasks: Task[] = [],
    private sourceLabel?: string
  ) {
    this.initializeTasks(seedTasks);
    try {
      this.activeId = localStorage.getItem(this.activeDeckPrefKey());
    } catch { /* preference only */ }
    this.activeDeck(); // resolve now so a stale pointer heals immediately
    this.housekeep();
    // Whatever startup read or wrote is what we have seen. (Startup may
    // not save at all, so saveTasks alone would leave this unset.)
    this.lastSeen = localStorage.getItem(this.storageKey);
  }

  // ---- Done→Archive housekeeping (Xian, 2026-07-29) ---------------------
  // "The Done stack isn't infinitely huge": done cards over 30 days old
  // are filed to the Archive at launch, at every depth, so skimming
  // recent Done stays humanly possible. The threshold is a candidate for
  // a paid-tier setting later (his note) — until then it is one constant.
  // The UI reads lastHousekeeping to witness the move with a quiet toast:
  // cards changing rooms unwatched would breach "state is place."
  private static readonly ARCHIVE_AFTER_DAYS = 30;

  /** How many cards the launch sweep just filed (0 when none). */
  lastHousekeeping = 0;

  private housekeep() {
    const cutoff = Date.now() - LocalTaskStore.ARCHIVE_AFTER_DAYS * 86_400_000;
    let moved = 0;
    const walk = (cards: Task[]) => {
      for (const c of cards) {
        // Only cards sitting in Done age out; archived/trashed are already
        // past it, and a done card with no completedAt is never guessed at.
        if (cardRoom(c) === 'done' && c.completedAt && c.completedAt.getTime() < cutoff) {
          c.archivedAt = new Date();
          moved++;
        }
        for (const d of c.decks ?? []) walk(d.cards);
      }
    };
    for (const deck of this.decks) walk(deck.cards);
    if (moved > 0) {
      // NOT undoable: housekeeping is a background chore, not a user
      // action. Capturing it meant a shake right after launch offered
      // "Undo last action?" and then reversed the SWEEP — which reads as
      // "undo did nothing" because the card the user actually completed
      // (in a previous, since-discarded session) never came back.
      // Xian hit exactly this on 2026-08-06. Undo reverses what the
      // PERSON did; nothing else may occupy that stack.
      this.capturingUndo = false;
      try { this.saveTasks(); } finally { this.capturingUndo = true; }
    }
    this.lastHousekeeping = moved;
  }

  private metaKey() {
    return `${this.storageKey}.meta`;
  }

  private snapshotPrefix() {
    return `${this.storageKey}.snapshot.`;
  }

  private listSnapshotKeys(): string[] {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith(this.snapshotPrefix())) keys.push(k);
    }
    return keys.sort(); // ISO dates sort chronologically
  }

  private initializeTasks(seedTasks: Task[]) {
    const saved = localStorage.getItem(this.storageKey);
    if (saved !== null) {
      try {
        const raw = JSON.parse(saved);
        const wasV1 = Array.isArray(raw);
        const wasV2 = !wasV1 && raw !== null && typeof raw === 'object'
          && (raw as { schemaVersion?: number }).schemaVersion === 2;
        // Migration paranoia: preserve the untouched prior-version
        // document once, BEFORE anything writes the new shape
        // (irreversibility umbrella)
        if (wasV1 && !localStorage.getItem(`${this.storageKey}.v1backup`)) {
          localStorage.setItem(`${this.storageKey}.v1backup`, saved);
        }
        if (wasV2 && !localStorage.getItem(`${this.storageKey}.v2backup`)) {
          localStorage.setItem(`${this.storageKey}.v2backup`, saved);
        }
        this.loadDocument(migrateDocument(raw));
        if (wasV1 || wasV2) {
          console.warn(`Migrated "${this.storageKey}" v${wasV1 ? 1 : 2} → v${CURRENT_SCHEMA_VERSION}; prior copy kept at ${this.storageKey}.v${wasV1 ? 1 : 2}backup`);
          this.saveTasks(); // persist the v3 envelope immediately
        } else {
          this.writeSnapshot(this.serialize());
        }
        return;
      } catch (err) {
        // Future data is NOT corruption: quarantining + snapshot-restore
        // would roll an OLDER snapshot over NEWER data and then save it —
        // converting a loud refusal into silent loss. Refuse to construct;
        // the stored document stays byte-identical and a newer build reads
        // it fine. (2026-08-04: rc.8 x v3 data, the near-wipe.)
        if (err instanceof FutureDataError) throw err;
        // Preserve the unreadable payload for manual recovery — never clobber it
        localStorage.setItem(`${this.storageKey}.corrupt.${Date.now()}`, saved);
        console.warn(`Corrupt data in "${this.storageKey}" quarantined; attempting snapshot restore`);
        if (this.restoreFromSnapshot()) return;
      }
    } else if (this.restoreFromSnapshot()) {
      return;
    }
    this.ensureRootDeck();
    this.tasks = [...seedTasks];
    this.saveTasks();
  }

  /** Current storage document as a string (v3 envelope). */
  private serialize(): string {
    // Never write a version older than the one we read, and never drop a
    // key we didn't understand — see storedVersion's note. Our own decks
    // always win for `decks`; everything else is carried through untouched.
    return JSON.stringify({
      ...this.unknownTopLevel,
      schemaVersion: Math.max(CURRENT_SCHEMA_VERSION, this.storedVersion ?? 0),
      decks: this.decks,
    });
  }

  /**
   * The main key vanished or was unreadable. If meta says data existed,
   * bring back the newest readable snapshot rather than starting empty.
   */
  private restoreFromSnapshot(): boolean {
    const metaRaw = localStorage.getItem(this.metaKey());
    if (!metaRaw) return false; // genuinely fresh install
    try {
      if (!(JSON.parse(metaRaw).count > 0)) return false;
    } catch {
      return false;
    }
    for (const key of this.listSnapshotKeys().reverse()) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        // Snapshots may predate v3 (v2 envelopes, even bare v1 arrays)
        // — migrate on the way in
        const doc = migrateDocument(JSON.parse(raw));
        const count = doc.decks.reduce((n, d) => n + d.cards.length, 0);
        if (count === 0) continue;
        this.loadDocument(doc);
        console.warn(`"${this.storageKey}" was missing; restored ${count} tasks from ${key}`);
        this.saveTasks();
        return true;
      } catch {
        // unreadable snapshot — try the next older one
      }
    }
    return false;
  }

  private writeSnapshot(serialized: string) {
    const key = `${this.snapshotPrefix()}${new Date().toISOString().slice(0, 10)}`;
    // Guard: an empty deck never overwrites a non-empty snapshot
    if (this.tasks.length === 0) {
      const existing = localStorage.getItem(key);
      if (existing) {
        try {
          const prior = migrateDocument(JSON.parse(existing));
          if (prior.decks.some(d => d.cards.length > 0)) return;
        } catch {
          /* unreadable existing snapshot — overwriting is an improvement */
        }
      }
    }
    // Prune BEFORE writing (2026-11-25): today's snapshot is a new key, so
    // pruning after the write needed room for retention + 1 copies, and a
    // full store failed exactly here. Keep the newest RETENTION - 1 others.
    const stale = this.listSnapshotKeys().filter(k => k !== key).reverse().slice(SNAPSHOT_RETENTION - 1);
    stale.forEach(k => localStorage.removeItem(k));
    localStorage.setItem(key, serialized);
  }

  // ---- Undo history (Xian, 2026-07-29) ----------------------------------
  // Every mutation funnels through saveTasks(), so capturing the PREVIOUS
  // stored document there gives whole-session undo with zero per-method
  // wiring — including reversal of a whole-deck import. Session-scoped by
  // design ("infinite undo or a reasonable approximation"): the in-memory
  // stack dies with the tab, and the dated on-disk snapshots remain the
  // coarse cross-session fallback. Capped so a marathon session can't grow
  // without bound.
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private static readonly UNDO_DEPTH = 500;

  canUndo(): boolean {
    this.fresh();
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    this.fresh();
    return this.redoStack.length > 0;
  }

  /** Re-apply what undo reversed ("especially if undoing too fast" —
      Xian, 2026-08-06). Any NEW user action clears redo: no forked
      histories, just a line you can walk both ways until you act. */
  async redoLast(): Promise<boolean> {
    this.fresh();
    const next = this.redoStack.pop();
    if (next === undefined) return false;
    const current = localStorage.getItem(this.storageKey);
    if (current !== null) this.undoStack.push(current); // undo-of-redo works
    this.loadDocument(migrateDocument(JSON.parse(next)));
    this.capturingUndo = false;
    try { this.saveTasks(); } finally { this.capturingUndo = true; }
    return true;
  }

  /** Restore the deck to the state before the last mutation. False when
      there is nothing left to undo. The restore itself is NOT captured —
      otherwise repeated undo would bounce between two states instead of
      walking history (regression-tested). */
  async undoLast(): Promise<boolean> {
    this.fresh();
    const prev = this.undoStack.pop();
    if (prev === undefined) return false;
    const current = localStorage.getItem(this.storageKey);
    if (current !== null) this.redoStack.push(current); // redo can re-apply
    this.loadDocument(migrateDocument(JSON.parse(prev)));
    this.capturingUndo = false;
    try {
      this.saveTasks();
    } finally {
      this.capturingUndo = true;
    }
    return true;
  }

  protected saveTasks() {
    if (this.capturingUndo) {
      const prev = localStorage.getItem(this.storageKey);
      if (prev !== null) {
        this.undoStack.push(prev);
        if (this.undoStack.length > LocalTaskStore.UNDO_DEPTH) this.undoStack.shift();
      }
      this.redoStack = []; // a new user action ends the redo line
    }
    const serialized = this.serialize();
    // The card is saved, or this throws and the caller says so. Everything
    // after it is a safety copy and must not turn a saved change into a
    // reported failure (2026-11-25: a full store failed on the snapshot,
    // after the save, so the UI said "Add failed" for a saved card, a
    // retry duplicated it, and the native mirror below was skipped).
    // Tests: localTaskStoreQuota.test.ts.
    localStorage.setItem(this.storageKey, serialized);
    this.lastSeen = serialized;
    mirrorToNativeStorage(this.storageKey, serialized);
    const safely = (what: string, write: () => void) => {
      try { write(); } catch (err) { console.warn(`LocalTaskStore: saved, but the ${what} could not be written:`, err); }
    };
    safely('meta', () => localStorage.setItem(
      this.metaKey(),
      JSON.stringify({ count: this.tasks.length, updatedAt: new Date().toISOString() })
    ));
    safely('snapshot', () => this.writeSnapshot(serialized));
  }

  private findTask(id: string): Task {
    // Recursive: a card is a card at any depth (sub-sub-tasks, Item 8),
    // in any root deck (R2.1).
    for (const deck of this.decks) {
      const task = findCardById(deck.cards, id);
      if (task) return task;
    }
    throw new Error('Task not found');
  }

  async getAllTasks(): Promise<Task[]> {
    this.fresh();
    return sortTasks([...this.tasks]);
  }

  /** Invariant: a card always has a non-empty title — enforced here at
      the store, where every writer passes through, not in the forms
      (which guard as a courtesy). The update path had no guard at all
      until 2026-09-07: TaskForm blocked empty titles at create, but
      updateTask was a bare Object.assign, so editing a title to
      whitespace stored it and the deck rendered a blank card face.
      Create-guarded-but-not-update is a known systematic gap (see the
      title-invariant tests); if you add a writer, call this. */
  private requireTitle(title: string): string {
    const t = title.trim();
    if (!t) throw new Error('A card needs a title — add one or cancel the edit');
    return t;
  }

  async createTask(title: string, description?: string): Promise<Task> {
    this.fresh();
    const sortOrder = topSortOrder(this.tasks);
    const newTask: Task = {
      id: uuidv4(),
      title: this.requireTitle(title),
      description,
      completed: false,
      status: 'todo',
      createdAt: new Date(),
      sortOrder,
      source: this.sourceLabel,
      decks: []
    };
    this.tasks.push(newTask);
    this.saveTasks();
    recordCardCreated();
    return newTask;
  }

  async updateTask(id: string, updates: { title?: string; description?: string }): Promise<Task> {
    this.fresh();
    const task = this.findTask(id);
    // Validate BEFORE assigning — a refused update must leave the card
    // untouched, not half-written.
    const next = { ...updates };
    if (next.title !== undefined) next.title = this.requireTitle(next.title);
    Object.assign(task, next);
    this.saveTasks();
    return task;
  }

  /**
   * Item 15, enforced where the data actually changes: "done" means the
   * whole job is done, so a card with unfinished work ANYWHERE in its
   * subtree cannot complete.
   *
   * This lived only in Index.tsx until 2026-07-28 — the UI. Every other
   * half of the sealed-card invariant (no move-into, no add-card, no
   * add-deck on a completed card) was already enforced here, and a
   * UI-only guard means any other path to completion can silently bury
   * active work inside a done card. That is the exact stranding the
   * invariant exists to prevent.
   *
   * The UI keeps its own check: it explains WHY and descends into the
   * blocking deck, which a thrown error cannot do. This is the backstop,
   * not the user experience.
   */
  private refuseIfUnfinishedInside(card: Task): void {
    const open = unfinishedDescendants(card);
    if (open.length > 0) {
      throw new Error(
        `Cannot complete "${card.title}": ${open.length} unfinished card${open.length === 1 ? '' : 's'} inside — ` +
        `finish what is inside it first (tap the card to go there)`
      );
    }
  }

  async completeTask(id: string): Promise<Task> {
    this.fresh();
    const found = this.findTask(id);
    this.refuseIfUnfinishedInside(found);
    const task = applyCompletion(found);
    this.saveTasks();
    recordCardCompleted();
    return task;
  }

  async deferTask(id: string): Promise<Task> {
    this.fresh();
    const task = applyDeferral(this.findTask(id), this.tasks);
    this.saveTasks();
    recordCardDeferred(task.deferralCount ?? 0);
    return task;
  }

  async uncompleteTask(id: string): Promise<Task> {
    this.fresh();
    // Un-done returns the card to the TOP of whichever deck holds it:
    // sortOrder for the main deck, array order for interior decks.
    const deck = this.tasks.some(t => t.id === id)
      ? null
      : findDeckOfCard(this.tasks, id);
    const task = applyUncompletion(this.findTask(id), deck ? deck.cards : this.tasks);
    if (deck) {
      const index = deck.cards.findIndex(c => c.id === id);
      deck.cards.splice(index, 1);
      deck.cards.unshift(task);
    }
    this.saveTasks();
    return task;
  }

  /** Splice a card out of whichever collection holds it (root or any
      sub-deck) and return it. Shared by promote/move. */
  private removeCard(id: string): Task {
    const rootIndex = this.tasks.findIndex(t => t.id === id);
    if (rootIndex !== -1) return this.tasks.splice(rootIndex, 1)[0];
    const deck = findDeckOfCard(this.tasks, id);
    const index = deck?.cards.findIndex(c => c.id === id) ?? -1;
    if (!deck || index === -1) throw new Error('Task not found');
    return deck.cards.splice(index, 1)[0];
  }

  /** Promote a sub-card to be a peer of its parent (MVP blocker 1).
      A top-level card has no parent to rise past — that's an error. The
      promoted card lands newest-on-top of its new home. */
  async promoteCard(id: string): Promise<Task> {
    this.fresh();
    const parentCard = findParentOfCard(this.tasks, id);
    if (!parentCard) throw new Error('Card is already at the top level');
    const card = this.removeCard(id);
    if (this.tasks.some(t => t.id === parentCard.id)) {
      // Parent is top-level → the card joins the main deck, on top.
      card.sortOrder = topSortOrder(this.tasks);
      this.tasks.push(card);
    } else {
      // Parent is itself a sub-card → the card joins the parent's deck.
      findDeckOfCard(this.tasks, parentCard.id)!.cards.unshift(card);
    }
    this.saveTasks();
    return card;
  }

  /** Move a card into another card's interior deck (MVP blocker 1),
      creating the deck if the target has none. Newest-on-top. Rejects
      moving a card into itself or into its own descendant (no cycles). */
  async moveCardInto(id: string, targetId: string): Promise<Task> {
    this.fresh();
    if (id === targetId) throw new Error('Cannot move a card into itself');
    const card = findCardById(this.tasks, id);
    if (!card) throw new Error('Task not found');
    const target = findCardById(this.tasks, targetId);
    if (!target) throw new Error('Target card not found');
    // A completed card is hidden from the deck — dropping active work into
    // it would bury the work where navigation can't reach it (2026-07-26).
    if (target.completed) {
      throw new Error('Cannot move a card into a completed card — un-complete it first');
    }
    if (collectDescendantIds(card).has(targetId)) {
      throw new Error('Cannot move a card into its own descendant');
    }
    const moved = this.removeCard(id);
    target.decks = target.decks ?? [];
    if (target.decks.length === 0) {
      target.decks.push({ id: uuidv4(), name: null, cards: [], createdAt: new Date() });
    }
    target.decks[0].cards.unshift(moved);
    this.saveTasks();
    return moved;
  }

  async createSubstack(taskId: string, name: string | null): Promise<InteriorDeck> {
    this.fresh();
    const task = this.findTask(taskId);
    // A completed card is sealed — no new decks, no new cards (Xian,
    // 2026-07-26: "we can't allow cards to be added to finished cards").
    if (task.completed) throw new Error('Cannot add a deck to a completed card — un-complete it first');
    const newDeck: InteriorDeck = {
      id: uuidv4(),
      name,
      cards: [],
      createdAt: new Date()
    };
    task.decks = task.decks || [];
    task.decks.push(newDeck);
    this.saveTasks();
    return newDeck;
  }

  async addSubstackTask(substackId: string, title: string, description?: string): Promise<Task> {
    this.fresh();
    const deck = findDeckById(this.tasks, substackId);
    if (!deck) throw new Error('Substack not found');
    // Don't add work into a deck owned by a completed card — it would be
    // sealed away out of sight (Xian, 2026-07-26).
    const owner = findCardOwningDeck(this.tasks, substackId);
    if (owner?.completed) throw new Error('Cannot add a card to a completed card — un-complete it first');
    const newCard: Task = {
      id: uuidv4(),
      title: this.requireTitle(title),
      description,
      completed: false,
      createdAt: new Date(),
      sortOrder: topSortOrder(deck.cards)
    };
    // New items land on top in sub-decks too (display order = array order)
    deck.cards.unshift(newCard);
    this.saveTasks();
    recordCardCreated();
    return newCard;
  }

  async completeSubstackTask(id: string): Promise<Task> {
    this.fresh();
    const deck = findDeckOfCard(this.tasks, id);
    const card = deck?.cards.find(c => c.id === id);
    if (!card) throw new Error('Substack task not found');
    this.refuseIfUnfinishedInside(card);
    card.completed = true;
    card.completedAt = new Date();
    this.saveTasks();
    recordCardCompleted();
    return card;
  }

  // ---- Lifecycle chain (R1.2): each move guards on the room the card
  // is actually in, so a stale UI can never skip a card down the chain.

  async archiveTask(id: string): Promise<Task> {
    this.fresh();
    const task = this.findTask(id);
    if (cardRoom(task) !== 'done') throw new Error('Only done cards can be archived — complete it first');
    applyArchive(task);
    this.saveTasks();
    return task;
  }

  async unarchiveTask(id: string): Promise<Task> {
    this.fresh();
    const task = this.findTask(id);
    if (cardRoom(task) !== 'archive') throw new Error('Card is not archived');
    applyUnarchive(task);
    this.saveTasks();
    return task;
  }

  async trashTask(id: string): Promise<Task> {
    this.fresh();
    const task = this.findTask(id);
    if (cardRoom(task) !== 'archive') throw new Error('Only archived cards can be trashed — archive it first');
    applyTrash(task);
    this.saveTasks();
    return task;
  }

  async restoreFromTrash(id: string): Promise<Task> {
    this.fresh();
    const task = this.findTask(id);
    if (cardRoom(task) !== 'trash') throw new Error('Card is not in the trash');
    applyRestoreFromTrash(task);
    this.saveTasks();
    return task;
  }

  /** Empty the whole trash in one move, at every depth. Returns how many
      cards were removed. Cards in the trash are NOT protected (Xian,
      2026-07-29) — the user already threw them away; the trash room is
      the confirmation. Still session-undoable like any other mutation. */
  async emptyTrash(): Promise<number> {
    this.fresh();
    let removed = 0;
    const sweep = (cards: Task[]): Task[] =>
      cards
        .filter(c => {
          if (cardRoom(c) === 'trash') {
            removed++;
            return false;
          }
          return true;
        })
        .map(c => {
          for (const d of c.decks ?? []) d.cards = sweep(d.cards);
          return c;
        });
    for (const deck of this.decks) deck.cards = sweep(deck.cards);
    if (removed > 0) this.saveTasks();
    return removed;
  }

  /** Permanent removal, allowed ONLY from the trash. Works at any depth —
      the card is spliced out of whichever collection actually holds it.
      Since 2026-07-29 the trash room itself is the confirmation: swiping
      right on a trashed card purges it one-tap (Xian's call — "cards in
      the trash are not protected"). */
  async purgeTask(id: string): Promise<void> {
    this.fresh();
    const holder = this.tasks.some(t => t.id === id)
      ? this.tasks
      : findDeckOfCard(this.tasks, id)?.cards;
    const index = holder?.findIndex(c => c.id === id) ?? -1;
    if (!holder || index === -1) throw new Error('Task not found');
    if (cardRoom(holder[index]) !== 'trash') {
      throw new Error('Only trashed cards can be purged — move it to the trash first');
    }
    holder.splice(index, 1);
    this.saveTasks();
  }

  async deferSubstackTask(id: string): Promise<Task> {
    this.fresh();
    const deck = findDeckOfCard(this.tasks, id);
    if (!deck) throw new Error('Substack task not found');
    const index = deck.cards.findIndex(c => c.id === id);
    const card = applyDeferral(deck.cards[index], deck.cards);
    // display order = array order in sub-decks: move to the bottom
    deck.cards.splice(index, 1);
    deck.cards.push(card);
    this.saveTasks();
    recordCardDeferred(card.deferralCount ?? 0);
    return card;
  }

  /**
   * Undo support: put a task back exactly as it was in the snapshot
   * (completion, timestamps, deferral count, sort order).
   */
  async restoreTask(snapshot: Task): Promise<void> {
    this.fresh();
    const holder = this.tasks.some(t => t.id === snapshot.id)
      ? this.tasks
      : findDeckOfCard(this.tasks, snapshot.id)?.cards;
    const index = holder?.findIndex(c => c.id === snapshot.id) ?? -1;
    if (!holder || index === -1) throw new Error('Task not found');
    holder[index] = reviveTask(structuredClone(snapshot));
    this.saveTasks();
  }

  async importTasks(payload: Task[] | { decks: InteriorDeck[] }): Promise<void> {
    this.fresh();
    // Two shapes: a bare card list (legacy v1/v2 backups — always
    // single-deck, since root decks didn't exist yet) becomes the sole
    // root deck via migrateDocument's existing wrapping. `{ decks }`
    // (v3+, current export format) restores every root deck exactly as
    // exported — this is a FULL document replace, same as loading from
    // storage, not a merge into whichever deck happens to be active.
    const doc = !Array.isArray(payload) && Array.isArray(payload?.decks)
      ? { decks: payload.decks }
      : migrateDocument(payload);
    // Content-presence gate (2026-09-13, from Klatch's 0-byte-SQLite
    // finding): format checks pass a well-formed-but-EMPTY backup —
    // exactly what an interrupted export produces — and a full replace
    // with one would wipe the deck. Structural validity and content
    // presence are different questions; this asks the second. Only
    // when there is something to lose: an empty import over an empty
    // document destroys nothing and proceeds (fresh device).
    const incomingCards = (doc.decks ?? []).reduce((n, d) => n + (d.cards?.length ?? 0), 0);
    const currentCards = this.decks.reduce((n, d) => n + (d.cards?.length ?? 0), 0);
    if (incomingCards === 0 && currentCards > 0) {
      throw new Error(
        'This backup file is empty — restoring it would erase your current cards, so nothing was changed. ' +
        'If the export that made it reported success, that export failed silently; make a fresh one.'
      );
    }
    this.loadDocument(doc);
    this.saveTasks();
  }

  /** Import an exported deck as a NEW top-level card (MVP blocker 4) — the
      non-destructive alternative to a full replace. The import lands in its
      own card ("import-1", "import-2", ... unless a name is given), so it's
      immediately visible and never collides with existing data.

      HARD LESSON (2026-07-26): the previous version attached the import as
      a SECOND deck on the existing top card — unreachable (the badge only
      opens a card's first deck) — AND kept the original card IDs, so every
      imported card was a shadow of an existing one. A copy must be its own
      cards: regenerate every id (Xian's call — "import-N", editable). */
  async importAsSubdeck(tasks: Task[], name?: string): Promise<void> {
    this.fresh();
    const migrated = migrateDocument(tasks).decks.flatMap(d => d.cards).map(reviveTask);
    if (migrated.length === 0) return;
    const incoming = this.regenerateIds(migrated);
    const container: Task = {
      id: uuidv4(),
      title: name?.trim() || this.nextImportName(),
      completed: false,
      status: 'todo',
      createdAt: new Date(),
      sortOrder: topSortOrder(this.tasks),
      decks: [{ id: uuidv4(), name: null, cards: incoming, createdAt: new Date() }],
    };
    this.tasks.push(container);
    this.saveTasks();
  }

  /** Deep-copy a card forest with brand-new ids at every level, so an
      imported copy can never shadow or collide with existing cards. */
  private regenerateIds(cards: Task[]): Task[] {
    return cards.map(c => ({
      ...c,
      id: uuidv4(),
      decks: c.decks?.map(d => ({ ...d, id: uuidv4(), cards: this.regenerateIds(d.cards) })),
    }));
  }

  /** The next unused "import-N" label among top-level cards. */
  private nextImportName(): string {
    let max = 0;
    for (const t of this.tasks) {
      const m = /^import-(\d+)$/.exec(t.title);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    }
    return `import-${max + 1}`;
  }

  /** Wipe this store's data (used by the demo reset) */
  protected reset(seedTasks: Task[]) {
    localStorage.removeItem(this.storageKey);
    this.tasks = [...seedTasks];
    this.saveTasks();
  }
}
