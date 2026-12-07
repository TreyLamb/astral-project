// "Stuck? Practice this" on sheet questions (Trey, 2026-12-06): every ACS final and practice-exam
// question can open fresh versions from its own generator; Exam 2 review items say none exist.
import { describe, it, expect } from 'vitest';
import { STYLES, styleTriple, styleVariants, norm } from './index.js';
import { TOPICS, realQuestion, acsVariants, OFF_FRAME } from '../acsFinal/index.js';
import { practiceSource, FIXED_SHEET_NOTE } from '../engine/practice.js';

const key = (q) => `${norm(q.stem.replace(/^\d+[abc]\. /, ''))}|${norm(q.choices[q.correctIndex])}`;

describe('practice versions of sheet questions', () => {
  it('sheet-pe variants are distinct from the source question and from each other', () => {
    const style = STYLES.find((s) => s.id === 'percent-yield');
    for (const q of styleTriple(style, 4, 11)) {
      const vs = styleVariants(q, 10, 5);
      expect(vs).toHaveLength(10);
      expect(new Set([q, ...vs].map(key)).size).toBe(11);
      for (const v of vs) {
        expect(v.choices[v.correctIndex]).toBeDefined();
        expect(v.templateId.startsWith('sheet-pe-percent-yield-')).toBe(true);
      }
    }
  });

  it('a small style returns only the versions that exist, never repeats', () => {
    const style = STYLES.find((s) => s.id === 'no-chemicals');
    const [q] = styleTriple(style, 1, 3);
    const vs = styleVariants(q, 10, 5);
    expect(vs.length).toBeLessThan(10);
    expect(new Set([q, ...vs].map(key)).size).toBe(vs.length + 1);
  });

  it('ACS variants keep the topic and the generator of the real item', () => {
    for (const topic of TOPICS.slice(0, 12)) {
      const item = topic.items[0];
      const q = realQuestion(topic, item);
      const vs = acsVariants(q, 5, 9);
      if (OFF_FRAME.has(`${topic.id}/${item.style ?? topic.styles[0].id}`)) {
        expect(vs.length, topic.id).toBe(0);
        continue;
      }
      expect(vs.length, topic.id).toBe(5);
      expect(new Set([q, ...vs].map(key)).size).toBe(6);
      for (const v of vs) {
        expect(v.acs.topic).toBe(topic.id);
        expect(v.acs.style).toBe(item.style ?? topic.styles[0].id);
      }
    }
  });

  it('Exam 2 review items take the no-versions path', () => {
    expect(practiceSource('sheet-exam2-3')).toBe('fixed');
    expect(FIXED_SHEET_NOTE).toMatch(/not built/);
    expect(practiceSource('sheet-pe-hess-law-a')).toBe('pe');
    expect(practiceSource('sheet-acs-t0-units-SQ-1')).toBe('acs');
    expect(practiceSource('ch1-sigfigs')).toBe('template');
    expect(styleVariants({ templateId: 'sheet-exam2-3', stem: 'x', choices: ['a'], correctIndex: 0 }, 5)).toEqual([]);
  });
});
