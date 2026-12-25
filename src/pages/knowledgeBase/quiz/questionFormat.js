// The question format every bank on the shared runner uses. `topic` is required because results rank
// misses by topic (Trey, 2026-12-20: "That's how we track progress ... if I'm missing inconsistent
// questions, we see what topic they're from"). `source` is required for published questions
// (biol1610/PROJECT.md section A).
//
// {
//   id: 'bio2e-1-rq5',              unique in the bank, stable forever (miss pool and resume key on it)
//   chapter: 1,                     course chapter number
//   topic: 'Scientific method',     required
//   stem: '...',                    exact published wording
//   choices: ['...', ...],          2-6, published order (never shuffled: "all of the above" must stay last)
//   correctIndex: 0,
//   explanation: '...',             shown on results
//   whys: [null, '...', ...],       optional, one per choice: why that wrong choice is wrong (null on the right one)
//   mistakeTypes: [null, '...'],    optional, one per choice: the kind of mistake that choice catches
//   hints: ['...'],                 optional, 5-7, never contains the right choice's text
//   figure: { src, alt, credit },   optional
//   source: { book, edition, chapter, section, number, url, license, kind }   kind: 'published' | 'written'
//   doubtfulKey: true,              optional: the key could not be settled from the text (say why in explanation)
// }
//
// A written question (format: 'written') has no choices: `answer` is the model answer he checks himself
// against, and his own mark (had it / missed it) is the score. Used for the book's Critical Thinking
// questions and the Visual Connection questions that are not multiple choice (Trey, 2026-12-22: build the
// quizzes and exams from those as well as the multiple choice).

const SOURCE_KEYS = ['book', 'url', 'license'];

export function questionErrors(q) {
  const e = [];
  if (!q || typeof q !== 'object') return ['not an object'];
  if (!q.id) e.push('no id');
  if (!Number.isFinite(q.chapter)) e.push('no chapter number');
  if (!q.topic || typeof q.topic !== 'string') e.push('no topic');
  if (!q.stem) e.push('no stem');
  if (q.format === 'written') {
    if (!q.answer) e.push('written question needs a model answer');
    if (q.choices != null) e.push('written question has no choices');
  } else if (q.format != null) e.push(`unknown format "${q.format}"`);
  else if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 6) e.push('needs 2-6 choices');
  else {
    if (!(q.correctIndex >= 0 && q.correctIndex < q.choices.length)) e.push('correctIndex out of range');
    for (const k of ['whys', 'mistakeTypes']) {
      if (q[k] != null && (!Array.isArray(q[k]) || q[k].length !== q.choices.length)) e.push(`${k} must have one entry per choice`);
    }
  }
  if (!q.explanation) e.push('no explanation');
  if (q.hints != null) {
    if (!Array.isArray(q.hints) || q.hints.length < 5 || q.hints.length > 7) e.push('hints must be 5-7 steps');
    else {
      const answer = String(q.choices?.[q.correctIndex] ?? '').toLowerCase();
      if (answer && q.hints.some((h) => h.toLowerCase().includes(answer))) e.push('a hint states the answer');
    }
  }
  if (q.figure && (!q.figure.src || !q.figure.alt)) e.push('figure needs src and alt');
  if (!q.source || SOURCE_KEYS.some((k) => !q.source[k])) e.push(`source needs ${SOURCE_KEYS.join(', ')}`);
  return e;
}

export function bankErrors(bank) {
  const out = [];
  const seen = new Set();
  for (const q of bank) {
    if (seen.has(q.id)) out.push(`${q.id}: duplicate id`);
    seen.add(q.id);
    for (const err of questionErrors(q)) out.push(`${q.id ?? '?'}: ${err}`);
  }
  return out;
}
