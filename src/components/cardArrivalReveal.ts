// A card that arrives on top shows face up, from any source (xian,
// 2026-12-08, UX walk step 3). Before, the deck kept its face-down state,
// so a card added over a face-down card arrived face down and you didn't
// see it. First fixed for cards added from the form; then, on his word
// "they should also land face up from other sources", for Siri, a sync
// and another tab too.
//
// The deck keeps a snapshot of the last loaded list. A top card that
// wasn't in it, on the same deck, has just arrived. The first load (the
// cold open) has nothing before it, so it stays face down; a card that was
// already in the deck coming to the top (defer, finish) is not an
// arrival. See docs/CARD-DESIGN.md § 2.

export interface DeckSnapshot {
  /** Which deck the list belongs to. */
  deck: string;
  /** Card ids in deck order; the first is the top card. */
  ids: string[];
}

export const revealsArrival = (before: DeckSnapshot | null, now: DeckSnapshot): boolean => {
  const top = now.ids[0];
  if (!before || top === undefined || before.deck !== now.deck) return false;
  return !before.ids.includes(top);
};
