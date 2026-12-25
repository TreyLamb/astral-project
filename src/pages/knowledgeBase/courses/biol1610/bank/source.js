// Provenance for every Biology 2e (OpenStax) question in this bank. `kind` names the book's end-of-chapter set:
// Visual Connection questions repeat the in-chapter figure questions; Review questions are the book's multiple
// choice; Critical Thinking questions are written answers. The live openstax.org edition, which these were
// copied from on 2026-12-22, is CC BY-NC-SA 4.0 (its Citation/Attribution panel, dated Jul 22, 2026); older
// copies such as the LibreTexts one are CC BY 4.0. Attribution: Clark, Douglas and Choi, Biology 2e, OpenStax.
const KINDS = {
  vc: { label: 'Visual Connection Question', page: 'visual-connection-questions' },
  rq: { label: 'Review Question', page: 'review-questions' },
  ct: { label: 'Critical Thinking Question', page: 'critical-thinking-questions' },
};

export const bio2e = (chapter, section, kind, number) => ({
  kind: 'published',
  book: 'Biology 2e (OpenStax)',
  chapter,
  section,
  number: `${KINDS[kind].label} ${number}`,
  url: `https://openstax.org/books/biology-2e/pages/${chapter}-${KINDS[kind].page}`,
  license: 'CC BY-NC-SA 4.0',
});
