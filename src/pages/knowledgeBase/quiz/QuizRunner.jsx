// The ONE quiz, exam and drill runner (biol1610/PROJECT.md section E). Built from the AFOQT
// DrillRunner/ExamRunner pattern and the CHEM runner's course pieces. Which features a quiz gets is
// decided in quizDefaults.js, never here; a course or a quiz only names its overrides.
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resolveFlags, RUN_DEFAULTS } from './quizDefaults';
import { buildRun, chaptersIn } from './buildRun';
import { loadRun, saveRun, clearRun, missIds, recordMisses } from './quizStore';
import { richText } from './notation';
import { mulberry32, shuffle } from '../engine/rng';
import { speak, stop as stopSpeaking } from '../../shared/ttsEngine';
import './QuizRunner.css';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const HELP_WINDOW = 'astral-quiz-help';

const isWritten = (q) => q.format === 'written';

const questionText = (q, withAnswer) => (isWritten(q)
  ? [q.stem, ...(withAnswer ? [`Model answer: ${q.answer}`, q.explanation] : [])]
  : [
      q.stem,
      ...q.choices.map((c, i) => `${LETTERS[i]}. ${c}`),
      ...(withAnswer ? [`Answer: ${LETTERS[q.correctIndex]}. ${q.choices[q.correctIndex]}`, q.explanation] : []),
    ]).join('\n');

// A written question (the book's Critical Thinking and short-answer Visual Connection questions): he types an
// answer, opens the model answer, and marks himself. His mark is the score, in practice and in exams.
function WrittenAnswer({ q, a, draft, setDraft, onMark, rt }) {
  const [open, setOpen] = useState(!!a);
  return (
    <div className="qz-written">
      <textarea
        className="qz-textarea"
        rows={5}
        value={draft}
        placeholder="Type your answer"
        aria-label="Your answer"
        onChange={(e) => setDraft(e.target.value)}
      />
      {!open ? (
        <button className="qz-btn qz-primary" onClick={() => setOpen(true)}>Check my answer</button>
      ) : (
        <>
          <div className="qz-model">
            <strong>Model answer:</strong> {rt(q.answer)}
          </div>
          <div className="qz-row">
            <button className={'qz-btn' + (a?.correct === true ? ' qz-primary' : '')} onClick={() => onMark(true)}>I had it</button>
            <button className={'qz-btn' + (a?.correct === false ? ' qz-primary' : '')} onClick={() => onMark(false)}>I missed it</button>
          </div>
        </>
      )}
    </div>
  );
}

// HELP ME (CHEM, 2026-12-06; every college course, 2026-12-20): Perplexity with the question and a short
// ask to be taught it, not handed the answer. A plain link so iPhone Safari never blocks it.
const helpUrl = (course, q) => `https://www.perplexity.ai/search?q=${encodeURIComponent(
  `I'm studying for ${course.name} and I'm stuck on the question below. Keep it short: only the important points. `
  + 'First name the few ideas I need, with a one-line reason for each. Then walk me through how to reason it out, '
  + 'so I can answer similar questions on my own. Finally, say in one line what mistake each wrong choice comes from.'
  + `\n\n${questionText(q, false)}`,
)}`;

function nextUnanswered(answers, from) {
  for (let step = 1; step <= answers.length; step++) {
    const i = (from + step) % answers.length;
    if (answers[i] == null) return i;
  }
  return from;
}

const clock = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="qz-btn qz-ghost"
      onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})}
    >
      {copied ? 'Copied' : label}
    </button>
  );
}

function SourceLine({ q }) {
  const s = q.source;
  if (s.kind === 'written') return <p className="qz-source">Written for this tool</p>;
  const where = [s.chapter && `ch ${s.chapter}`, s.section && `sec ${s.section}`, s.number && s.number].filter(Boolean).join(', ');
  return (
    <p className="qz-source">
      {s.book}{s.edition ? ` ${s.edition}` : ''}{where ? `, ${where}` : ''} · {s.license} ·{' '}
      <a href={s.url} target="_blank" rel="noreferrer">source</a>
    </p>
  );
}

function Figure({ figure }) {
  return (
    <figure className="qz-figure">
      <img src={figure.src} alt={figure.alt} />
      {figure.credit && <figcaption>{figure.credit}</figcaption>}
    </figure>
  );
}

export default function QuizRunner({ course, quiz, bank, practiceSet = null, onExit = null }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nested = !!practiceSet;
  const quizKey = `${course.id}:${quiz.id}`;
  const byId = useMemo(() => new Map(bank.map((q) => [q.id, q])), [bank]);
  const allChapters = quiz.chapters ?? chaptersIn(bank);
  const startFlags = resolveFlags(course, quiz, 'practice');
  const fixedMode = startFlags.modeSwitch ? null : (quiz.mode ?? 'practice');

  const setupFirst = params.get('setup') === '1';
  const savedRun = () => {
    const s = nested || !startFlags.resume ? null : loadRun(quizKey);
    if (!s || s.done || !Array.isArray(s.ids)) return null;
    const qs = s.ids.map((id) => byId.get(id));
    return qs.every(Boolean) ? { ...s, questions: qs } : null;
  };
  const [restored, setRestored] = useState(() => (setupFirst ? null : savedRun()));
  // "Choose options" opens the start screen even with a run unfinished; the screen offers to resume it.
  const [pending] = useState(() => (setupFirst ? savedRun() : null));

  const [mode, setMode] = useState(() => fixedMode ?? (nested ? 'practice' : restored?.mode ?? params.get('mode') ?? quiz.mode ?? 'practice'));
  const [count, setCount] = useState(() => Number(params.get('count')) || quiz.count || RUN_DEFAULTS.count);
  const [chapters, setChapters] = useState(() => (params.get('ch') ? params.get('ch').split(',').map(Number) : allChapters));
  const flags = resolveFlags(course, quiz, mode);

  const draw = useCallback((n, chs, m) => buildRun({
    bank,
    count: n,
    chapters: chs,
    weights: quiz.weights ?? null,
    writtenShare: quiz.writtenShare ?? null,
    missIds: resolveFlags(course, quiz, m).missesReturn ? missIds(course.id) : [],
    missShare: RUN_DEFAULTS.missShare,
    rng: mulberry32(Date.now() >>> 0),
  }), [bank, course, quiz]);

  const [questions, setQuestions] = useState(() => restored?.questions ?? practiceSet?.questions
    ?? (setupFirst ? null : draw(count, chapters, mode)));
  const [answers, setAnswers] = useState(() => restored?.answers ?? Array(questions?.length ?? 0).fill(null));
  const [idx, setIdx] = useState(restored?.idx ?? 0);
  const [drafts, setDrafts] = useState({});
  const [flagged, setFlagged] = useState(() => restored?.flagged ?? []);
  const [done, setDone] = useState(false);
  const [showAll, setShowAll] = useState(true);
  const [showRef, setShowRef] = useState(false);
  const [hint, setHint] = useState({ idx: 0, n: 0 });
  const hintN = hint.idx === idx ? hint.n : 0;
  const [stuck, setStuck] = useState(null);
  const [startedAt, setStartedAt] = useState(() => restored?.startedAt ?? Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [endedAt, setEndedAt] = useState(null);

  useEffect(() => { stopSpeaking(); }, [idx]);
  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (nested || !flags.resume || !questions) return;
    if (done) { clearRun(quizKey); return; }
    saveRun(quizKey, { ids: questions.map((q) => q.id), answers, idx, flagged, mode, startedAt, done: false });
  }, [nested, flags.resume, questions, answers, idx, flagged, mode, done, quizKey, startedAt]);

  const limitMs = flags.timer && mode === 'exam' && questions
    ? (quiz.minutes ?? questions.length * RUN_DEFAULTS.examMinutesPerQuestion) * 60000
    : null;
  const elapsed = now - startedAt;

  const finish = useCallback(() => {
    setDone(true);
    setEndedAt(Date.now());
    stopSpeaking();
    if (!nested && flags.missesReturn) recordMisses(course.id, questions, answers, RUN_DEFAULTS.missClearDays);
  }, [nested, flags.missesReturn, course.id, questions, answers]);

  useEffect(() => {
    if (!flags.timer || done || !questions) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [flags.timer, done, questions]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock running out is what ends the run
    if (limitMs != null && !done && elapsed >= limitMs) finish();
  }, [limitMs, elapsed, done, finish]);

  useEffect(() => {
    if (!questions || done || stuck) return;
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
      if (e.key === 'ArrowRight') { e.preventDefault(); setIdx((i) => Math.min(questions.length - 1, i + 1)); }
      // Escape only closes the reference sheet. No key ends a quiz (TKB CLAUDE.md rule 9a).
      if (e.key === 'Escape' && showRef) { e.preventDefault(); setShowRef(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [questions, done, stuck, showRef]);

  const startFresh = () => {
    clearRun(quizKey);
    const qs = draw(count, chapters, mode);
    setRestored(null);
    setQuestions(qs);
    setAnswers(Array(qs.length).fill(null));
    setIdx(0);
    setFlagged([]);
    setDone(false);
    setStartedAt(Date.now());
    setNow(Date.now());
  };

  const resumePending = () => {
    setRestored(pending);
    setMode(pending.mode);
    setQuestions(pending.questions);
    setAnswers(pending.answers);
    setIdx(pending.idx ?? 0);
    setFlagged(pending.flagged ?? []);
    setStartedAt(pending.startedAt);
    setNow(Date.now());
  };

  const backHome = () => (onExit ? onExit() : navigate(quiz.home ?? course.home));
  const rt = (s) => (flags.richContent ? richText(s) : s);
  const Reference = flags.referenceSheet ? course.Reference : null;

  if (stuck) {
    return <QuizRunner course={course} quiz={{ ...quiz, id: `${quiz.id}-stuck`, title: stuck.title }} bank={bank} practiceSet={stuck} onExit={() => setStuck(null)} />;
  }

  if (!questions) {
    const pool = bank.filter((q) => chapters.includes(q.chapter)).length;
    return (
      <div className="qz-runner">
        <header className="qz-top"><span className="qz-pill">{quiz.title}</span></header>
        <div className="qz-card qz-setup">
          {pending && (
            <div className="qz-alert">
              You have an unfinished run of this quiz: {pending.answers.filter(Boolean).length} of {pending.questions.length} answered.{' '}
              <button className="qz-btn" onClick={resumePending}>Resume it</button>
            </div>
          )}
          {startFlags.modeSwitch && (
            <fieldset className="qz-field">
              <legend>Mode</legend>
              {['practice', 'exam'].map((m) => (
                <button key={m} type="button" className={'qz-btn' + (mode === m ? ' qz-primary' : '')} aria-pressed={mode === m} onClick={() => setMode(m)}>
                  {m === 'practice' ? 'Practice' : 'Exam'}
                </button>
              ))}
              <p className="qz-note">
                {mode === 'practice' ? 'Right or wrong on each tap, hints on, no clock.' : 'No feedback until the end, no hints, timed.'}
              </p>
            </fieldset>
          )}
          {startFlags.pickChapters && allChapters.length > 1 && (
            <fieldset className="qz-field">
              <legend>Chapters</legend>
              {allChapters.map((c) => (
                <label key={c} className="qz-check">
                  <input type="checkbox" checked={chapters.includes(c)} onChange={() => setChapters((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c].sort((a, b) => a - b)))} />
                  Chapter {c}
                </label>
              ))}
            </fieldset>
          )}
          {startFlags.pickCount && (
            <fieldset className="qz-field">
              <legend>Questions</legend>
              <input type="number" className="qz-input" min={1} max={pool} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))} />
              <p className="qz-note">{pool} in the bank for these chapters.{count > pool ? ` The run will have ${pool}.` : ''}</p>
            </fieldset>
          )}
          <div className="qz-row">
            <button className="qz-btn qz-primary" disabled={!pool} onClick={startFresh}>Start</button>
            <button className="qz-btn" onClick={backHome}>Back</button>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="qz-runner">
        <p>No questions in the bank for this quiz yet.</p>
        <button className="qz-btn" onClick={backHome}>Back</button>
      </div>
    );
  }

  if (done) {
    const right = answers.filter((a) => a?.correct).length;
    const topics = Object.values(questions.reduce((acc, q, i) => {
      const t = (acc[q.topic] ??= { topic: q.topic, total: 0, missed: 0 });
      t.total += 1;
      if (!answers[i]?.correct || answers[i].missedOnce) t.missed += 1;
      return acc;
    }, {})).filter((t) => t.missed > 0).sort((a, b) => b.missed - a.missed || a.topic.localeCompare(b.topic));
    const kinds = Object.entries(questions.reduce((acc, q, i) => {
      const k = answers[i] && !answers[i].correct ? q.mistakeTypes?.[answers[i].picked] : null;
      if (k) acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    }, {})).sort((a, b) => b[1] - a[1]);
    return (
      <div className="qz-runner qz-results">
        <header className="qz-top">
          <span className="qz-pill">{quiz.title}</span>
          <h2 className="qz-score">{right} / {questions.length}</h2>
          <span className="qz-note">{Math.round((right / questions.length) * 100)}% · {clock(endedAt - startedAt)}</span>
        </header>

        {flags.topicRanking && (
          <section className="qz-card">
            <h3>Misses by topic</h3>
            {topics.length === 0 ? <p className="qz-note">Nothing missed.</p> : (
              <table className="qz-topics">
                <thead><tr><th>Missed</th><th>Topic</th></tr></thead>
                <tbody>{topics.map((t) => <tr key={t.topic}><td>{t.missed} of {t.total}</td><td>{t.topic}</td></tr>)}</tbody>
              </table>
            )}
            {kinds.length > 0 && (
              <>
                <h3>Kinds of mistake</h3>
                <ul className="qz-list">{kinds.map(([k, n]) => <li key={k}>{n}x {k}</li>)}</ul>
              </>
            )}
          </section>
        )}

        {flags.flagForLater && flagged.length > 0 && (
          <section className="qz-card">
            <h3>Flagged</h3>
            <p>Questions {flagged.map((i) => i + 1).join(', ')}.</p>
          </section>
        )}

        <div className="qz-row qz-review-head">
          <h3>{showAll ? `Every question (${questions.length})` : `Misses and skips (${questions.length - right})`}</h3>
          <button className="qz-btn qz-ghost" aria-pressed={!showAll} onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Misses only' : `Show all ${questions.length}`}
          </button>
        </div>
        {questions.map((q, i) => {
          const a = answers[i];
          if (a?.correct && !showAll) return null;
          return (
            <article key={q.id} className={'qz-card qz-review' + (a?.correct ? ' qz-hit' : ' qz-miss')}>
              <p className="qz-review-stem"><span className="qz-n">{i + 1}</span> {rt(q.stem)}</p>
              {flags.richContent && q.figure && <Figure figure={q.figure} />}
              {a?.correct && a.missedOnce && <p className="qz-note">Right after a wrong first try; counted as a miss for its topic.</p>}
              {isWritten(q) ? (
                <>
                  <p className="qz-review-line">
                    <span className={a?.correct ? 'qz-good' : 'qz-bad'}>
                      {a ? `You marked: ${a.correct ? 'had it' : 'missed it'}` : 'Skipped'}
                    </span>
                  </p>
                  {a?.text && <p><strong>You wrote:</strong> {a.text}</p>}
                  <p><strong>Model answer:</strong> {rt(q.answer)}</p>
                </>
              ) : (
              <p className="qz-review-line">
                {a?.correct
                  ? <span className="qz-good">You: {rt(q.choices[q.correctIndex])}</span>
                  : (<>
                      <span className="qz-bad">{a ? `You: ${rt(q.choices[a.picked])}` : 'Skipped'}</span>
                      <span className="qz-good">Answer: {rt(q.choices[q.correctIndex])}</span>
                    </>)}
              </p>
              )}
              <p>{rt(q.explanation)}</p>
              {flags.whyWrong && q.whys && !isWritten(q) && (
                <ul className="qz-list qz-whys">
                  {q.choices.map((c, j) => (j !== q.correctIndex && q.whys[j]
                    ? <li key={j}><strong>{LETTERS[j]}. {rt(c)}:</strong> {rt(q.whys[j])}</li>
                    : null))}
                </ul>
              )}
              <p className="qz-note">Topic: {q.topic}</p>
              {flags.source && <SourceLine q={q} />}
              {flags.copy && !a?.correct && <CopyButton text={questionText(q, true)} label="Copy question and answer" />}
            </article>
          );
        })}
        {flags.missesReturn && !nested && right < questions.length && (
          <p className="qz-note">Missed questions come back in later runs until you get each right on {RUN_DEFAULTS.missClearDays} separate days.</p>
        )}
        <div className="qz-row">
          {!nested && <button className="qz-btn qz-primary" onClick={startFresh}>Again</button>}
          <button className={'qz-btn' + (nested ? ' qz-primary' : '')} onClick={backHome}>{nested ? 'Back to the quiz' : 'Back'}</button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const a = answers[idx];
  const answered = answers.filter(Boolean).length;
  const submit = (picked) => {
    const next = [...answers];
    const correct = picked === q.correctIndex;
    // In practice, a wrong first tap still counts as a miss for the topic ranking and the miss pool, even after he fixes it.
    next[idx] = { picked, correct, missedOnce: flags.tapFeedback && (!!answers[idx]?.missedOnce || !correct) };
    setAnswers(next);
    if (!flags.tapFeedback) setIdx(nextUnanswered(next, idx));
  };
  const markWritten = (correct) => {
    const next = [...answers];
    next[idx] = { text: drafts[q.id] ?? answers[idx]?.text ?? '', correct, missedOnce: false };
    setAnswers(next);
  };
  const toggleFlag = () => setFlagged((f) => (f.includes(idx) ? f.filter((x) => x !== idx) : [...f, idx].sort((x, y) => x - y)));
  const inRun = new Set(questions.map((x) => x.id));
  const stuckPool = flags.stuckPractice && !nested ? bank.filter((x) => x.topic === q.topic && !inRun.has(x.id)) : [];

  return (
    <div className="qz-runner">
      <header className="qz-top">
        <span className="qz-pill">{quiz.title}{mode === 'exam' ? ' · exam' : ''}</span>
        <span className="qz-note">{idx + 1} / {questions.length} · {answered} answered</span>
        {flags.timer && (
          <span className={'qz-clock' + (limitMs != null && limitMs - elapsed < 60000 ? ' qz-low' : '')}>
            {limitMs != null ? clock(limitMs - elapsed) : clock(elapsed)}
          </span>
        )}
        {Reference && (
          <button className={'qz-btn' + (showRef ? ' qz-primary' : '')} aria-expanded={showRef} onClick={() => setShowRef((v) => !v)}>
            Reference
          </button>
        )}
        <button className="qz-btn qz-finish" onClick={nested ? onExit : finish}>{nested ? 'Back to the quiz' : 'Finish'}</button>
      </header>

      {restored && (
        <div className="qz-alert">
          Picked up your unfinished quiz where you left it.{' '}
          <button className="qz-btn qz-ghost" onClick={startFresh}>Start a fresh one</button>
        </div>
      )}

      {showRef && Reference && (
        <div className="qz-scrim" onClick={() => setShowRef(false)}>
          <aside className="qz-ref" role="dialog" aria-label="Reference sheet" onClick={(e) => e.stopPropagation()}>
            <div className="qz-row qz-ref-head">
              <strong>Reference</strong>
              <button className="qz-btn qz-ghost" onClick={() => setShowRef(false)}>Close</button>
            </div>
            <Reference />
          </aside>
        </div>
      )}

      <div className="qz-body">
        <div className="qz-main">
          <div className="qz-card">
            {flags.richContent && q.figure && <Figure figure={q.figure} />}
            <p className="qz-stem">{rt(q.stem)}</p>
            {isWritten(q) ? (
              <WrittenAnswer
                key={q.id}
                q={q}
                a={a}
                rt={rt}
                draft={drafts[q.id] ?? a?.text ?? ''}
                setDraft={(t) => setDrafts((d) => ({ ...d, [q.id]: t }))}
                onMark={markWritten}
              />
            ) : (
            <ol className="qz-choices">
              {q.choices.map((c, i) => {
                const picked = a?.picked === i;
                const tone = picked ? (flags.tapFeedback ? (a.correct ? ' qz-right' : ' qz-wrong') : ' qz-picked') : '';
                return (
                  <li key={i}>
                    <button className={'qz-choice' + tone} onClick={() => submit(i)}>
                      <span className="qz-letter">{LETTERS[i]}</span>{rt(c)}
                    </button>
                  </li>
                );
              })}
            </ol>
            )}
            {flags.tapFeedback && a && !isWritten(q) && <p className="qz-note">{a.correct ? 'Correct.' : 'Not correct. Try again or move on.'}</p>}
            {flags.source && <SourceLine q={q} />}
          </div>

          <div className="qz-row qz-nav">
            <button className="qz-btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Back</button>
            {idx + 1 < questions.length
              ? <button className="qz-btn" onClick={() => setIdx(idx + 1)}>Next →</button>
              : <button className="qz-btn qz-primary" onClick={nested ? onExit : finish}>{nested ? 'Back to the quiz' : 'Finish'}</button>}
          </div>
          <p className="qz-note">{isWritten(q) ? 'Type, check, mark yourself' : 'Tap an answer'} · ← / → to move</p>
        </div>

        <aside className="qz-side">
          {flags.helpMe && (
            <a className="qz-btn qz-help" href={helpUrl(course, q)} target={HELP_WINDOW} rel="noreferrer">HELP ME</a>
          )}
          {flags.flagForLater && (
            <button className={'qz-btn' + (flagged.includes(idx) ? ' qz-flagged' : '')} onClick={toggleFlag}>
              {flagged.includes(idx) ? '🚩 Flagged' : '⚑ Flag for later'}
            </button>
          )}
          {flags.copy && <CopyButton text={questionText(q, false)} label="Copy question" />}
          {flags.readAloud && (
            <button className="qz-btn" onClick={() => speak(isWritten(q) ? q.stem : `${q.stem}. ${q.choices.map((c, i) => `${LETTERS[i]}: ${c}`).join('. ')}`)}>
              🔊 Read aloud
            </button>
          )}
          {flags.hints && (
            q.hints?.length ? (
              <div className="qz-hints">
                {q.hints.slice(0, hintN).map((h, i) => <p key={i} className="qz-hint">💡 {rt(h)}</p>)}
                {hintN < q.hints.length && (
                  <button className="qz-btn qz-ghost" onClick={() => setHint({ idx, n: hintN + 1 })}>
                    {hintN === 0 ? 'Hint' : 'Next hint'} ({hintN + 1}/{q.hints.length})
                  </button>
                )}
              </div>
            ) : <p className="qz-note">No hints written for this question yet.</p>
          )}
          {stuckPool.length > 0 && (
            <button
              className="qz-btn qz-ghost"
              onClick={() => setStuck({ questions: shuffle(stuckPool, mulberry32(Date.now() >>> 0)).slice(0, 5), title: `More on ${q.topic}` })}
            >
              Stuck? {Math.min(5, stuckPool.length)} more on {q.topic}
            </button>
          )}
          {flags.questionGrid && (
            <nav className="qz-grid" aria-label="Jump to question">
              {questions.map((x, i) => {
                const ans = answers[i];
                const state = i === idx ? 'current' : !ans ? 'open' : flags.tapFeedback ? (ans.correct ? 'right' : 'wrong') : 'done';
                return (
                  <button key={x.id} className={`qz-cell qz-cell-${state}`} onClick={() => setIdx(i)} aria-label={`Question ${i + 1}`}>
                    {i + 1}{flagged.includes(i) && <span className="qz-cell-flag">🚩</span>}
                  </button>
                );
              })}
            </nav>
          )}
        </aside>
      </div>
    </div>
  );
}
