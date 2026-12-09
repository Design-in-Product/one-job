// A card that arrives on top shows face up, from any source (xian,
// 2026-12-08, UX walk step 3: first for cards added from the form, then
// "they should also land face up from other sources": Siri, a sync,
// another tab).
//
// The deck compares each loaded list with the one before it, on the same
// deck. A top card that wasn't in the previous list has just arrived.

import { describe, it, expect } from 'vitest';
import { revealsArrival, DeckSnapshot } from '../cardArrivalReveal';

const snap = (deck: string, ...ids: string[]): DeckSnapshot => ({ deck, ids });

describe('revealsArrival', () => {
  it('reveals a new card on top (form, Siri, sync or another tab)', () => {
    expect(revealsArrival(snap('d', 'a', 'b'), snap('d', 'new', 'a', 'b'))).toBe(true);
  });

  it('reveals the first card to reach an empty deck', () => {
    expect(revealsArrival(snap('d'), snap('d', 'first'))).toBe(true);
  });

  it('leaves the cold open face down (nothing loaded before)', () => {
    expect(revealsArrival(null, snap('d', 'a', 'b'))).toBe(false);
  });

  it('does not reveal when a card already in the deck comes to the top (defer, finish)', () => {
    expect(revealsArrival(snap('d', 'a', 'b'), snap('d', 'b', 'a'))).toBe(false);
    expect(revealsArrival(snap('d', 'a', 'b'), snap('d', 'b'))).toBe(false);
  });

  it('does not reveal when a new card lands below the top', () => {
    expect(revealsArrival(snap('d', 'a'), snap('d', 'a', 'new'))).toBe(false);
  });

  it('does not reveal on switching to another deck', () => {
    expect(revealsArrival(snap('d1', 'a'), snap('d2', 'x', 'y'))).toBe(false);
  });

  it('does nothing when the deck is empty', () => {
    expect(revealsArrival(snap('d', 'a'), snap('d'))).toBe(false);
  });
});
