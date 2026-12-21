// @vitest-environment jsdom
// Renders the Biology 1610 page and quiz and taps through them: practice, exam, the start screen and resume.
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
it('page, practice run, reference, hints, results', async () => {
  localStorage.clear();
  const page = await mount('/TKB/courses/biol1610');
  expect(page.textContent).toMatch(/Start practice/);
  const div = await mount('/TKB/courses/biol1610/quiz/ch1-sample?mode=practice');
  expect(div.querySelectorAll('.qz-choice').length).toBeGreaterThan(1);
  expect(div.textContent).toMatch(/HELP ME/);
  expect(div.textContent).toMatch(/CC BY 4.0/);
  await click(btn(div, /^Hint/)); expect(div.querySelector('.qz-hint')).toBeTruthy();
  await click(btn(div, /^Reference$/)); expect(div.textContent).toMatch(/AUG \(Met\)/);
  await click(btn(div, /^Close$/));
  for (let i = 0; i < 7; i++) {
    await click(div.querySelectorAll('.qz-choice')[0]);
    expect(div.querySelector('.qz-right, .qz-wrong')).toBeTruthy();
    if (i < 6) await click(btn(div, /Next/));
  }
  expect(JSON.parse(localStorage.getItem('tkb_quiz_run_v1:biol1610:ch1-sample')).answers.filter(Boolean).length).toBe(7);
  await click(btn(div, /^Finish$/));
  expect(div.textContent).toMatch(/Misses by topic/);
  expect(div.textContent).toMatch(/Every question \(7\)/);
  expect(localStorage.getItem('tkb_quiz_run_v1:biol1610:ch1-sample')).toBeNull();
  expect(Object.keys(JSON.parse(localStorage.getItem('tkb_quiz_misses_v1:biol1610'))).length).toBeGreaterThan(0);
});
it('exam mode: no feedback, no hints, timer, auto advance; setup screen', async () => {
  localStorage.clear();
  const div = await mount('/TKB/courses/biol1610/quiz/ch1-sample?mode=exam');
  expect(div.querySelector('.qz-clock')).toBeTruthy();
  expect(div.textContent).not.toMatch(/HELP ME/);
  expect(btn(div, /^Hint/)).toBeFalsy();
  await click(div.querySelectorAll('.qz-choice')[0]);
  expect(div.querySelector('.qz-right, .qz-wrong')).toBeFalsy();
  expect(div.textContent).toMatch(/2 \/ 7/);
  const setup = await mount('/TKB/courses/biol1610/quiz/ch1-sample?setup=1');
  expect(setup.textContent).toMatch(/Mode/);
  expect(setup.textContent).toMatch(/unfinished run/);
  await click(btn(setup, /^Exam$/)); await click(btn(setup, /^Start$/));
  expect(setup.querySelector('.qz-clock')).toBeTruthy();
});
it('resume after refresh', async () => {
  localStorage.clear();
  const a = await mount('/TKB/courses/biol1610/quiz/ch1-sample?mode=practice');
  await click(a.querySelectorAll('.qz-choice')[1]);
  const b = await mount('/TKB/courses/biol1610/quiz/ch1-sample?mode=practice');
  expect(b.textContent).toMatch(/Picked up your unfinished quiz/);
  expect(b.textContent).toMatch(/1 answered/);
});
