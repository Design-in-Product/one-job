// A card you add from the form shows face up once it reaches the top
// (UX walk step 3, xian 2026-12-08). Without this the deck kept its
// face-down state, so a card added over a face-down top card arrived
// face down and you didn't see what you'd just added.
//
// The add is async: the form closes before the store has the card. So
// the deck notes the top card's id at submit and reveals the first
// different top card after it. See docs/CARD-DESIGN.md § 2.

export interface PendingAdd {
  /** The top card's id when the form was submitted; null if the deck was empty. */
  topAtSubmit: string | null;
}

export const revealsAddedCard = (pending: PendingAdd | null, topId: string | null): boolean =>
  pending !== null && topId !== null && topId !== pending.topAtSubmit;
