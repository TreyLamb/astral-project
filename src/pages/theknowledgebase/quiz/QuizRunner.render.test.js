// @vitest-environment jsdom
// Renders the Biology 1610 page and quiz and taps through them: practice (choice and written questions), exam,
// the start screen and resume.
import { it, expect } from 'vitest';
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Biol1610Quiz from '../courses/biol1610/Biol1610Quiz';
import Biol1610Page from '../courses/biol1610/Biol1610Page';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const mount = async (url) => {
  const div = document.createElement('div'); document.body.appendChild(div);
  const root = createRoot(div);
  await act(async () => root.render(h(MemoryRouter, { initialEntries: [url] }, h(Routes, null,
    h(Route, { path: '/TKB/courses/biol1610', element: h(Biol1610Page) }),
    h(Route, { path: '/TKB/courses/biol1610/quiz/:quizId', element: h(Biol1610Quiz) })))));
  return div;
};
const click = async (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const btn = (div, re) => [...div.querySelectorAll('button')].find((b) => re.test(b.textContent));
// Answers the question on screen: taps the first choice, or for a written question types, checks and marks.
const answer = async (div) => {
  const choice = div.querySelector('.qz-choice');
  if (choice) { await click(choice); return 'choice'; }
  const box = div.querySelector('.qz-textarea');
  const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
  await act(async () => { set.call(box, 'my answer'); box.dispatchEvent(new Event('input', { bubbles: true })); });
  await click(btn(div, /^Check my answer$/));
  expect(div.textContent).toMatch(/Model answer:/);
  await click(btn(div, /^I had it$/));
  return 'written';
};
it('page, practice run with choice and written questions, reference, hints, results', async () => {
  localStorage.clear();
  const page = await mount('/TKB/courses/biol1610');
  expect(page.textContent).toMatch(/Start practice/);
  expect(page.textContent).toMatch(/Exam 1/);
  expect(page.textContent).toMatch(/Exam 3, cumulative/);
  expect(page.textContent).toMatch(/Final: cumulative/);
  expect(page.textContent).toMatch(/Chapter 9: Cell Communication \(not covered yet\)/);
  const div = await mount('/TKB/courses/biol1610/quiz/ch1?mode=practice&count=21');
  expect(div.textContent).toMatch(/HELP ME/);
  expect(div.textContent).toMatch(/CC BY-NC-SA 4.0/);
  await click(btn(div, /^Reference$/)); expect(div.textContent).toMatch(/AUG \(Met\)/);
  await click(btn(div, /^Close$/));
  const kinds = new Set();
  let hinted = false;
  for (let i = 0; i < 21; i++) {
    if (!hinted && btn(div, /^Hint/)) { await click(btn(div, /^Hint/)); hinted = !!div.querySelector('.qz-hint'); }
    const k = await answer(div);
    kinds.add(k);
    if (k === 'choice') expect(div.querySelector('.qz-right, .qz-wrong')).toBeTruthy();
    if (i < 20) await click(btn(div, /Next/));
  }
  expect(hinted).toBe(true);
  expect([...kinds].sort()).toEqual(['choice', 'written']);
  expect(JSON.parse(localStorage.getItem('tkb_quiz_run_v1:biol1610:ch1')).answers.filter(Boolean).length).toBe(21);
  await click(btn(div, /^Finish$/));
  expect(div.textContent).toMatch(/Misses by topic/);
  expect(div.textContent).toMatch(/Every question \(21\)/);
  expect(div.textContent).toMatch(/You wrote: my answer/);
  expect(localStorage.getItem('tkb_quiz_run_v1:biol1610:ch1')).toBeNull();
});
it('exam mode: no feedback, no hints, timer, auto advance; setup screen', async () => {
  localStorage.clear();
  const div = await mount('/TKB/courses/biol1610/quiz/ch1?mode=exam');
  expect(div.querySelector('.qz-clock')).toBeTruthy();
  expect(div.textContent).not.toMatch(/HELP ME/);
  expect(btn(div, /^Hint/)).toBeFalsy();
  const k = await answer(div);
  if (k === 'choice') {
    expect(div.querySelector('.qz-right, .qz-wrong')).toBeFalsy();
    expect(div.textContent).toMatch(/2 \/ 15/);
  }
  const setup = await mount('/TKB/courses/biol1610/quiz/ch1?setup=1');
  expect(setup.textContent).toMatch(/Mode/);
  expect(setup.textContent).toMatch(/unfinished run/);
  await click(btn(setup, /^Exam$/)); await click(btn(setup, /^Start$/));
  expect(setup.querySelector('.qz-clock')).toBeTruthy();
});
it('resume after refresh', async () => {
  localStorage.clear();
  const a = await mount('/TKB/courses/biol1610/quiz/ch1?mode=practice');
  await answer(a);
  const b = await mount('/TKB/courses/biol1610/quiz/ch1?mode=practice');
  expect(b.textContent).toMatch(/Picked up your unfinished quiz/);
  expect(b.textContent).toMatch(/1 answered/);
});
