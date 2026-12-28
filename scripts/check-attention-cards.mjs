// Keeps docs/attention-cards.json in step with the board.
//
// The board (docs/ATTENTION-ROLLUP.md) is the source. The JSON file is
// the same open asks in the card shape xian's main rollup uses
// (designinproduct:docs/conventions/attention-cards.md, 2026-12-23).
// It is written by hand, so it can drift: this check names each way it
// has drifted. It checks shape and agreement only. It cannot tell
// whether a briefing is true.
//
// Each open board item names its card with a `**Card:** <id>` line.

export const EFFORTS = ['click', 'minutes', 'sitting', 'writing'];
export const TYPES = ['approve', 'pick', 'write', 'read', 'misc'];
export const REASONS = ['due', 'overdue', 'blocking', 'waiting', 'new', 'chosen'];
export const ESSENCE_MAX = 70;

const OPEN_MARKERS = ['🔴', '🟡', '🟢'];

// The open items of the board: every `###` heading between `## Open`
// and the next `## ` heading that starts with an open marker.
export function openItems(boardText) {
  const start = boardText.search(/^## Open\s*$/m);
  if (start === -1) return null;
  const rest = boardText.slice(start).replace(/^## Open\s*\n/, '');
  const end = rest.search(/^## /m);
  const section = end === -1 ? rest : rest.slice(0, end);
  return section.split(/^### /m).slice(1)
    .filter(chunk => OPEN_MARKERS.includes([...chunk.trim()][0]))
    .map(chunk => {
      const heading = chunk.split('\n')[0].trim();
      const line = label => {
        const m = chunk.match(new RegExp(`^\\*\\*${label}:\\*\\*[ \\t]*(.*)$`, 'm'));
        return m ? m[1].trim() : null;
      };
      const effort = line('Effort');
      return { heading, card: line('Card'), effort: effort ? effort.split(/\s/)[0] : null };
    });
}

const askProblem = card => {
  const a = card.ask;
  const text = v => typeof v === 'string' && v.trim() !== '';
  if (!a || typeof a !== 'object') return 'has no ask';
  switch (card.type) {
    case 'approve': return text(a.what) ? null : 'is an approve card without ask.what';
    case 'pick': {
      if (!Array.isArray(a.options) || a.options.length < 2 || !a.options.every(o => o && text(o.label)))
        return 'is a pick card without two or more labelled ask.options';
      return a.options.filter(o => o.rec).length > 1 ? 'marks more than one option rec' : null;
    }
    case 'write': return text(a.prompt) ? null : 'is a write card without ask.prompt';
    case 'read': return text(a.discuss) ? null : 'is a read card without ask.discuss';
    case 'misc': return text(a.done) ? null : 'is a misc card without ask.done';
    default: return null;
  }
};

export function findCardProblems(boardText, cards) {
  const problems = [];
  const items = openItems(boardText);
  if (items === null) return ['the board has no "## Open" section, so nothing was checked'];
  if (!Array.isArray(cards)) return ['attention-cards.json is not a list of cards'];

  const ids = cards.map(c => c && c.id);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i)))
    problems.push(`card id "${id}" is used more than once`);

  for (const item of items) {
    if (!item.card) { problems.push(`open item "${item.heading}" has no **Card:** line`); continue; }
    const card = cards.find(c => c && c.id === item.card);
    if (!card) { problems.push(`open item "${item.heading}" names card "${item.card}", which is not in the file`); continue; }
    if (card.effort !== item.effort)
      problems.push(`card "${card.id}" says effort "${card.effort}" but the board says "${item.effort}"`);
  }

  const named = new Set(items.map(i => i.card));
  for (const card of cards) {
    const id = card && card.id;
    if (!id || typeof id !== 'string') { problems.push('a card has no id'); continue; }
    if (!named.has(id)) problems.push(`card "${id}" matches no open board item`);
    if (!TYPES.includes(card.type)) problems.push(`card "${id}" has type "${card.type}", not one of ${TYPES.join(', ')}`);
    if (!EFFORTS.includes(card.effort)) problems.push(`card "${id}" has effort "${card.effort}", not one of ${EFFORTS.join(', ')}`);
    if (typeof card.essence !== 'string' || card.essence.trim() === '') problems.push(`card "${id}" has no essence`);
    else if ([...card.essence].length > ESSENCE_MAX) problems.push(`card "${id}" has an essence over ${ESSENCE_MAX} characters`);
    if (!card.why || !REASONS.includes(card.why.reason)) problems.push(`card "${id}" has no why.reason from ${REASONS.join(', ')}`);
    for (const field of ['project', 'poc', 'owner', 'hover', 'briefing'])
      if (typeof card[field] !== 'string' || card[field].trim() === '') problems.push(`card "${id}" has no ${field}`);
    if (!Number.isInteger(card.rank)) problems.push(`card "${id}" has no whole-number rank`);
    if (TYPES.includes(card.type)) {
      const p = askProblem(card);
      if (p) problems.push(`card "${id}" ${p}`);
    }
  }
  return problems;
}
