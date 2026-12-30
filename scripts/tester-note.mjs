// The check for a TestFlight "What to Test" note. TestFlight shows the
// text exactly as typed, to testers who are not xian, so the note is
// plain text about the app and nothing else: no markdown marks, no
// agent names, no words about how the build came to be made.
// (xian, 2026-12-30, on build 46.) Tests: testerNote.test.ts.
// Imported by asc-whats-new.mjs, which refuses to send a note that
// fails. Pure: no file or network access here.

export const TESTER_NOTE_MAX = 3900; // TestFlight's field holds 4000

const MARKDOWN = [
  /^\s{0,3}#{1,6}\s/,          // heading
  /\*\*[^*\s]|[^*\s]\*\*/,     // bold
  /`/,                         // code
  /\[[^\]]*\]\([^)]*\)/,       // link
  /(^|\s)_[^_\s][^_]*_(?=[\s.,;:!?)]|$)/, // _emphasis_ at word edges
  /^\s*>\s/,                   // quote
];

// Whole words only: "Coralline" and "relayed" are fine.
const INTERNAL_NAMES = ['Janus', 'xian', 'Coral', 'Pard', 'Relay', 'Themis', 'Amber'];
const PROCESS_WORDS = [/npm audit/i, /GHSA-/i, /\brollup\b/i, /\bboard item\b/i, /\bdocs\//, /\bcommit\b/i];

export function findTesterNoteProblems(text) {
  const problems = [];
  if (!text.trim()) return ['the note is empty'];
  if (text.length > TESTER_NOTE_MAX) {
    problems.push(`the note is ${text.length} characters; TestFlight's limit leaves room for ${TESTER_NOTE_MAX}`);
  }
  text.split('\n').forEach((line, i) => {
    const at = `line ${i + 1}`;
    if (MARKDOWN.some(re => re.test(line))) {
      problems.push(`${at}: markdown marks show as typed in TestFlight: "${line.trim().slice(0, 60)}"`);
      return;
    }
    const name = INTERNAL_NAMES.find(n => new RegExp(`\\b${n}\\b`, 'i').test(line));
    if (name) { problems.push(`${at}: names ${name}, which means nothing to a tester`); return; }
    if (PROCESS_WORDS.some(re => re.test(line))) {
      problems.push(`${at}: talks about how the build was made, not about the app: "${line.trim().slice(0, 60)}"`);
    }
  });
  return problems;
}
