// UX walk step 3 (xian, 2026-12-08): "when the top card on the deck is
// face down and I add a new card, the new card is also added face down,
// so I don't immediately see it (face up) as I would expect."
//
// A card you add from the form shows face up once it reaches the top.
// The deck records the top card's id when the form is submitted; the
// first different top card after that is the new one.

import { describe, it, expect } from 'vitest';
import { revealsAddedCard } from '../addedCardReveal';

describe('revealsAddedCard', () => {
  it('reveals the new top card after an add', () => {
    expect(revealsAddedCard({ topAtSubmit: 'old' }, 'new')).toBe(true);
  });

  it('reveals the first card added to an empty deck', () => {
    expect(revealsAddedCard({ topAtSubmit: null }, 'first')).toBe(true);
  });

  it('waits while the old card is still on top (the add is in flight)', () => {
    expect(revealsAddedCard({ topAtSubmit: 'old' }, 'old')).toBe(false);
  });

  it('waits while the deck is still empty', () => {
    expect(revealsAddedCard({ topAtSubmit: null }, null)).toBe(false);
  });

  it('does nothing when no add is pending', () => {
    expect(revealsAddedCard(null, 'new')).toBe(false);
  });
});
