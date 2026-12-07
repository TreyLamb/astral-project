import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { currentExamId, EXAMS, COURSE_CHAPTERS, sectionsForExam, examChapterWeights } from '../syllabusMap';
import { allChemTemplates } from '../engine/generator';
import { allocateByChapter } from '../engine/drill';
import { STYLES, chapterOf } from '../practiceExam/index.js';
import { ACS_FINAL_N } from '../acsFinal/index.js';

// The study-guide practice exam (practiceExam/): every question style on any of his review
// sheets, 3 questions each. Counted here so the buttons always state the real size.
const PE = (() => {
  const ex4 = STYLES.filter((s) => s.asked.some((a) => a.startsWith('ex4:'))).length;
  const late = STYLES.filter((s) => chapterOf(s) >= 5).length;
  return { all: STYLES.length, ex4, late };
})();

// Practice scoped to a REAL graded event, by the course's own chapter numbers.
//
// Trey, 2026-09-09: "it looked like the only exam was a full exam for the full course and
// nothing for just chapter 1 and 2 for my course." He was right, and it was not a missing
// feature so much as an unwired one — syllabusMap.js has carried EXAMS and sectionsForExam()
// (both tested) since 2026-09-02, and no screen ever called them.
//
// WHY A CHAPTER DROPDOWN COULD NOT HAVE DONE THIS. The chapter list on the curriculum map is
// in ACS order, and his course is not. His Exam 1 covers course chapters 1-2, which straddle
// ACS chapters 0 (Toolbox) and 1 (Atomic Structure) and pick up nomenclature from a third
// place — so "the questions for my chapters 1 and 2" is not any one entry in that list, and
// no combination of them is right either. The book SECTION is the only coordinate that maps
// cleanly onto what an exam covers, which is exactly why syllabusMap.js exists.
//
// His four midterms are ALL CUMULATIVE (syllabi.json) — Exam 2 covers Ch 1-4, not Ch 3-4 —
// so the section list grows with each exam rather than sliding along.
export default function ChemExamPrep() {
  const navigate = useNavigate();
  const [examId, setExamId] = useState(currentExamId);
  const [count, setCount] = useState(20);
  // On by default: a cumulative midterm still spends most of its points on the chapters it is
  // the first exam for. Off = every chapter gets an equal share.
  const [leanNew, setLeanNew] = useState(true);

  const exam = EXAMS.find((e) => e.id === examId) ?? EXAMS[0];

  const { sections, ready, thin, byChapter } = useMemo(() => {
    const secs = sectionsForExam(exam.id);
    const templates = allChemTemplates();
    const rows = secs.map((s) => ({
      ...s,
      n: templates.filter((t) => t.section === s.section).length,
    }));
    return {
      sections: rows.map((r) => r.section),
      ready: rows.reduce((n, r) => n + r.n, 0),
      thin: rows.filter((r) => r.n === 0),
      byChapter: exam.chapters.map((num) => ({
        num,
        title: COURSE_CHAPTERS.find((c) => c.num === num)?.title ?? `Chapter ${num}`,
        rows: rows.filter((r) => Number(String(r.section).split('-')[0]) === num),
      })),
    };
  }, [exam]);

  const weights = useMemo(
    () => (leanNew ? examChapterWeights(exam.id) : Object.fromEntries(exam.chapters.map((c) => [String(c), 1]))),
    [exam, leanNew],
  );
  const split = useMemo(() => {
    const want = new Set(sections);
    const pool = allChemTemplates().filter((t) => t.section != null && want.has(t.section));
    return Object.entries(allocateByChapter(pool, count, weights))
      .filter(([, n]) => n > 0)
      .sort(([a], [b]) => Number(a) - Number(b));
  }, [sections, count, weights]);
  const hasNew = exam.id !== EXAMS[0].id && !exam.acsEquivalent;

  const start = () => {
    const params = new URLSearchParams({
      count: String(count),
      sections: sections.join(','),
      label: exam.name,
      weights: Object.entries(weights).map(([c, w]) => `${c}:${w}`).join(','),
    });
    navigate(`/TKB/courses/chem/drill/run?${params}`);
  };

  return (
    <div className="chq-config">
      <button className="chq-btn chq-ghost chq-back" onClick={() => navigate('/TKB/courses/chem')}>
        ← All chapters
      </button>
      <h2>Exam prep</h2>
      <p className="chq-note">
        Scoped to what an exam actually covers, using your course's chapter numbers — not the
        ACS ordering the chapter list below uses. Straight from the syllabus.
      </p>

      <section className="chq-sheet-callout">
        <h3>ACS final (Mon Dec 7)</h3>
        <p className="chq-note">
          The final is the ACS standardized exam. Pick any ACS topic and how many questions you want, or take a full
          70-question practice final. Every question is a real ACS study-guide question or one built in the same frame.
        </p>
        <button className="chq-btn chq-primary" onClick={() => navigate('/TKB/courses/chem/final')}>
          Open ACS final prep
        </button>
      </section>

      <section className="chq-sheet-callout">
        <h3>ACS practice final, paired</h3>
        <p className="chq-note">
          The same {ACS_FINAL_N} questions as the full ACS practice final, but every question is followed by a fresh version
          of the same kind, so the test is {ACS_FINAL_N * 2} questions. Questions 1 and 2 are the same topic and kind, 3 and 4
          are the next, and so on. Use it to practise the same skill twice in a row.
        </p>
        <div className="chq-row chq-wrap-row">
          <button
            className="chq-btn chq-primary"
            onClick={() => navigate(`/TKB/courses/chem/drill/run?${new URLSearchParams({ sheet: 'acs-paired', n: String(ACS_FINAL_N), label: `ACS practice final, paired (${ACS_FINAL_N * 2})` })}`)}
          >
            Start paired practice final — {ACS_FINAL_N * 2} questions
          </button>
        </div>
      </section>

      <section className="chq-sheet-callout">
        <h3>ACS study guide questions</h3>
        <p className="chq-note">
          Every real question from the official ACS study guide, as written, with a copy button on each one.
        </p>
        <div className="chq-row chq-wrap-row">
          <button className="chq-btn chq-primary" onClick={() => navigate('/TKB/courses/chem/acs-questions')}>
            Open the ACS study guide questions
          </button>
        </div>
      </section>

      <section className="chq-sheet-callout">
        <h3>Study-guide practice exam</h3>
        <p className="chq-note">
          Every kind of question from your review sheets (Chapter 1-2 Review, Exam 1 Review, Exam 2 review
          sheet, Supplemental Instruction Exam 2 Review, Exam 2 Prep Quiz, Exam 2 sample exam, Exam 3 Review
          and the Exam 4 review). Each style appears once, with 3 questions: your real one first, then 2 of the same kind with
          new numbers. {PE.all} styles in course order.
        </p>
        <div className="chq-row chq-wrap-row">
          <button
            className="chq-btn chq-primary"
            onClick={() => navigate(`/TKB/courses/chem/drill/run?${new URLSearchParams({ sheet: 'practice-exam', label: 'Study-guide practice exam' })}`)}
          >
            Whole exam — {PE.all * 3} questions
          </button>
          <button
            className="chq-btn"
            onClick={() => navigate(`/TKB/courses/chem/drill/run?${new URLSearchParams({ sheet: 'practice-exam', only: 'ex4', label: 'Exam 4 review styles' })}`)}
          >
            Exam 4 review styles — {PE.ex4 * 3} questions
          </button>
          <button
            className="chq-btn"
            onClick={() => navigate(`/TKB/courses/chem/drill/run?${new URLSearchParams({ sheet: 'practice-exam', chapters: '5,6,7,8', label: 'Study-guide practice exam, Chapters 5-8' })}`)}
          >
            Chapters 5-8 only — {PE.late * 3} questions
          </button>
        </div>
      </section>

      <section>
        <h3>Which exam</h3>
        <div className="chq-row chq-wrap-row">
          {EXAMS.map((e) => (
            <button
              key={e.id}
              className={'chq-btn' + (e.id === exam.id ? ' chq-primary' : '')}
              onClick={() => setExamId(e.id)}
            >
              {e.name}
              <small className="chq-exam-scope">
                Ch {e.chapters.length > 1 ? `${e.chapters[0]}–${e.chapters[e.chapters.length - 1]}` : e.chapters[0]}
              </small>
            </button>
          ))}
        </div>
        <p className="chq-note">
          Every midterm is <strong>cumulative</strong> — Exam 2 covers Ch 1–4, not just the new
          material. The final is the ACS standardized exam.
        </p>
      </section>

      <section>
        <h3>What that covers — {ready} questions available</h3>
        <ul className="chq-exam-cover">
          {byChapter.map((c) => (
            <li key={c.num}>
              <strong>Ch {c.num} · {c.title}</strong>
              <ul>
                {c.rows.map((r) => (
                  <li key={r.section} className={r.n === 0 ? 'chq-exam-empty' : ''}>
                    <code>{r.section}</code> {r.title}
                    <span>{r.n === 0 ? 'nothing yet' : `${r.n} template${r.n === 1 ? '' : 's'}`}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        {thin.length > 0 && (
          <p className="chq-note">
            {thin.length} section{thin.length === 1 ? ' has' : 's have'} no questions written yet
            ({thin.map((s) => s.section).join(', ')}) — this run simply won't draw from
            {thin.length === 1 ? ' it' : ' them'}. Said plainly so a short bank doesn't read as
            full coverage.
          </p>
        )}
      </section>

      <section>
        <h3>Questions</h3>
        <div className="chq-row chq-wrap-row">
          {[10, 20, 40].map((c) => (
            <button key={c} className={'chq-btn' + (count === c ? ' chq-primary' : '')} onClick={() => setCount(c)}>{c}</button>
          ))}
        </div>
      </section>

      {hasNew && (
        <section>
          <h3>Mix</h3>
          <div className="chq-row chq-wrap-row">
            <button className={'chq-btn' + (leanNew ? ' chq-primary' : '')} onClick={() => setLeanNew(true)}>New chapters ×2</button>
            <button className={'chq-btn' + (!leanNew ? ' chq-primary' : '')} onClick={() => setLeanNew(false)}>Even split</button>
          </div>
          <p className="chq-note">
            This run: {split.map(([c, n]) => `Ch ${c} ×${n}`).join(' · ')}.{' '}
            {leanNew
              ? `The chapters ${exam.name} is the first exam on count double. It is cumulative, so the earlier chapters still show up, but most of its new points come from the new material.`
              : 'Every chapter gets an equal share.'}
          </p>
        </section>
      )}

      {exam.id === 'exam-2' && (
        <section className="chq-sheet-callout">
          <h3>The professor's Exam 2 review sheet</h3>
          <p className="chq-note">
            All 34 of his questions, in his order, worked answers included (no key was handed out — every
            answer was computed and checked). Q18 is corrected: the handout asks for potassium in a
            compound that has none.
          </p>
          <button
            className="chq-btn chq-primary"
            onClick={() => navigate(`/TKB/courses/chem/drill/run?${new URLSearchParams({ sheet: 'exam2-review', label: 'Exam 2 review sheet' })}`)}
          >
            Work the whole sheet — 34 questions
          </button>
        </section>
      )}

      <button className="chq-btn chq-primary chq-start" onClick={start} disabled={ready === 0}>
        {ready === 0 ? 'No questions for this exam yet' : `Start ${exam.name} practice — ${count} questions`}
      </button>
    </div>
  );
}
