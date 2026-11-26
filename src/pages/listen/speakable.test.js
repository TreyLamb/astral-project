import { describe, it, expect } from 'vitest';
import { cleanInline, toParagraphs, toSentences, toChunks } from './speakable.js';

describe('cleanInline: nothing a voice would read as symbols', () => {
  it('drops emphasis markers but keeps snake_case words intact', () => {
    expect(cleanInline('**Pushed:** the *new* map_view file')).toBe('Pushed: the new map_view file');
  });
  it('reads a link by its text and a bare URL by its site', () => {
    expect(cleanInline('see [the docs](https://example.com/a/b)')).toBe('see the docs');
    expect(cleanInline('live at https://www.astral-project.vercel.app/listen now')).toBe('live at astral-project.vercel.app now');
  });
  it('reads a code path by its file name only', () => {
    expect(cleanInline('in `src/pages/listen/ListenPage.jsx:42` today')).toBe('in ListenPage today');
    expect(cleanInline('run `npm run build`')).toBe('run npm run build');
  });
  it('removes emoji and turns arrows, dashes and ranges into words', () => {
    expect(cleanInline('🔴 A → B — then 3-5 items, ~90 MB')).toBe('A, then B, then 3 to 5 items, about 90 MB');
  });
});

describe('toParagraphs: markdown structure becomes spoken pauses', () => {
  it('gives headings, bullets and table rows their own paragraph, and ends each with a stop', () => {
    const md = [
      '## What changed',
      'The page now',
      'reads aloud.',
      '',
      '- first thing',
      '1. second thing',
      '',
      '| Name | Size |',
      '|---|---:|',
      '| Kokoro | 90 MB |',
      '---',
      '```js',
      'const x = 1;',
      '```',
    ].join('\n');
    expect(toParagraphs(md)).toEqual([
      'What changed.',
      'The page now reads aloud.',
      'first thing.',
      'second thing.',
      'Name, Size.',
      'Kokoro, 90 MB.',
      'Code block skipped.',
    ]);
  });
  it('keeps nothing that has no letters or digits in it', () => {
    expect(toParagraphs('🔴\n\n***\n\n> \n')).toEqual([]);
  });
});

describe('toSentences: sentence-sized pieces for the voice', () => {
  it('splits on sentence ends and folds short fragments into a neighbour', () => {
    const s = toSentences('Done. Both repos are pushed and clean on GitHub. Run git pull on the laptop before you start.');
    expect(s).toEqual(['Done. Both repos are pushed and clean on GitHub.', 'Run git pull on the laptop before you start.']);
  });
  it('splits a run-on at a comma so no piece is over the limit', () => {
    const long = Array.from({ length: 12 }, (_, i) => `clause number ${i} goes here`).join(', ') + '.';
    const s = toSentences(long);
    expect(s.length).toBeGreaterThan(1);
    expect(s.every((x) => x.length <= 260)).toBe(true);
    expect(s.join(' ')).toBe(long);
  });
});

describe('toChunks', () => {
  it('tags each sentence with its paragraph', () => {
    expect(toChunks('# Title\n\nOne sentence here that is clearly long enough to stand. Another one that is also clearly long enough alone.')).toEqual([
      { para: 0, text: 'Title.' },
      { para: 1, text: 'One sentence here that is clearly long enough to stand.' },
      { para: 1, text: 'Another one that is also clearly long enough alone.' },
    ]);
  });
});
