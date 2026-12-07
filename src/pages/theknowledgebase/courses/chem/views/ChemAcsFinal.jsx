import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TOPICS, ACS_CHAPTERS, courseChapterOf } from '../acsFinal/index.js';

// ACS final prep (acsFinal/). Trey, 2026-12-02: "if I want 10 questions on sig figs I want to be
// able to look in the topics and select that topic and then select x amount of questions." Every
// question is a real ACS study-guide question or a sibling built in the identical ACS frame.
// Runs in the shared ChemDrillRunner (Back/Next, hint ladder, no letter hotkeys, results screen).

const REMEMBER = 'chq_acs_final_v1';
function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(REMEMBER)) ?? {}; } catch { return {}; }
}
function savePrefs(p) {
  try { localStorage.setItem(REMEMBER, JSON.stringify(p)); } catch { /* private mode: nothing to remember */ }
}

export default function ChemAcsFinal() {
  const navigate = useNavigate();
  const saved = useMemo(loadPrefs, []);
  const [picked, setPicked] = useState(() => new Set((saved.picked ?? []).filter((id) => TOPICS.some((t) => t.id === id))));
  const [count, setCount] = useState(saved.count ?? 10);
  const [real, setReal] = useState(saved.real ?? true);
  const [open, setOpen] = useState(() => new Set());

  const byChapter = useMemo(
    () => ACS_CHAPTERS.map((c) => ({ ...c, topics: TOPICS.filter((t) => t.acs === c.acs) })).filter((c) => c.topics.length),
    [],
  );
  const totals = useMemo(() => ({
    topics: TOPICS.length,
    real: TOPICS.reduce((n, t) => n + t.items.length, 0),
    styles: TOPICS.reduce((n, t) => n + t.styles.length, 0),
  }), []);

  const toggle = (id) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleOpen = (acs) => setOpen((s) => { const n = new Set(s); if (n.has(acs)) n.delete(acs); else n.add(acs); return n; });
  const chosen = TOPICS.filter((t) => picked.has(t.id));
  // Every chosen topic gets at least one question, so the run is never shorter than the topic list.
  const total = Math.max(count, chosen.length);

  const go = (params) => navigate(`/TKB/courses/chem/drill/run?${new URLSearchParams(params)}`);
  const startTopics = () => {
    savePrefs({ picked: [...picked], count, real });
    go({
      sheet: 'acs-topic', topics: chosen.map((t) => t.id).join(','), n: String(total), real: real ? '1' : '0',
      label: chosen.length === 1 ? `ACS: ${chosen[0].title}` : `ACS: ${chosen.length} topics`,
    });
  };

  return (
    <div className="chq-config">
      <button className="chq-btn chq-ghost chq-back" onClick={() => navigate('/TKB/courses/chem/exam')}>
        ← Exam prep
      </button>
      <h2>ACS final prep</h2>
      <p className="chq-note">
        Your final (Mon Dec 7, 1 PM) is the ACS first-term General Chemistry exam: 70 questions in 110 minutes, about
        1.5 minutes each, with a periodic table and a few constants. Every question here is either a real question from
        the official ACS study guide or a new one built in exactly the same frame and difficulty. Topics are the guide's
        own, for first-term chemistry only (your chapters 1-10). {totals.topics} topics · {totals.real} real ACS
        questions · {totals.styles} question kinds.
      </p>

      <section className="chq-sheet-callout">
        <h3>Practice final</h3>
        <p className="chq-note">
          Spread evenly across all nine ACS first-term chapters, grouped by topic like the real exam. Aim for 110 minutes.
        </p>
        <div className="chq-row chq-wrap-row">
          <button className="chq-btn chq-primary" onClick={() => go({ sheet: 'acs-final', n: '70', real: '0', label: 'ACS practice final (70)' })}>
            Full practice final: 70 new questions
          </button>
          <button className="chq-btn" onClick={() => go({ sheet: 'acs-final', n: '70', real: '1', label: 'ACS practice final (70, real first)' })}>
            70 questions, guide's real ones first
          </button>
          <button className="chq-btn" onClick={() => go({ sheet: 'acs-final', n: '35', real: '0', label: 'ACS half final (35)' })}>
            Half final: 35
          </button>
        </div>
      </section>

      <section>
        <h3>Pick a topic</h3>
        <p className="chq-note">Tap one or more topics, choose how many questions, then start.</p>
        {byChapter.map((c) => {
          const isOpen = open.has(c.acs) || c.topics.some((t) => picked.has(t.id));
          const allOn = c.topics.every((t) => picked.has(t.id));
          const toggleChapter = () => setPicked((s) => {
            const n = new Set(s);
            for (const t of c.topics) { if (allOn) n.delete(t.id); else n.add(t.id); }
            return n;
          });
          return (
            <div key={c.acs} className="chq-acs-ch">
              <div className="chq-acs-ch-row">
                <button className="chq-acs-ch-head" onClick={() => toggleOpen(c.acs)} aria-expanded={isOpen}>
                  <span>{isOpen ? '▾' : '▸'} ACS {c.acs === 0 ? 'Toolbox' : `Ch ${c.acs}`}: {c.title}</span>
                  <small>{c.course} · {c.topics.length} topics</small>
                </button>
                <button className="chq-btn chq-ghost chq-acs-all" onClick={toggleChapter}>
                  {allOn ? 'Clear all' : 'Select all'}
                </button>
              </div>
              {isOpen && (
                <ul className="chq-acs-topics">
                  {c.topics.map((t) => (
                    <li key={t.id}>
                      <button className={'chq-acs-topic' + (picked.has(t.id) ? ' chq-acs-on' : '')} onClick={() => toggle(t.id)} aria-pressed={picked.has(t.id)}>
                        <span className="chq-acs-check">{picked.has(t.id) ? '✓' : ''}</span>
                        <span className="chq-acs-title">
                          {t.title}
                          {t.inClass === false && <em className="chq-acs-flag"> · not taught in your class (ACS may still ask it)</em>}
                        </span>
                        <small>course {t.sections.join(', ')} · {t.items.length} real · {t.styles.length} kind{t.styles.length === 1 ? '' : 's'}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>

      <section>
        <h3>How many questions</h3>
        <div className="chq-row chq-wrap-row">
          {[5, 10, 20, 30, 50].map((c) => (
            <button key={c} className={'chq-btn' + (count === c ? ' chq-primary' : '')} onClick={() => setCount(c)}>{c}</button>
          ))}
          <label className="chq-acs-custom">
            or
            <input
              type="number" min="1" max="200" inputMode="numeric" value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
            />
          </label>
        </div>
        <div className="chq-row chq-wrap-row">
          <button className={'chq-btn' + (real ? ' chq-primary' : '')} onClick={() => setReal(true)}>Guide's real questions first</button>
          <button className={'chq-btn' + (!real ? ' chq-primary' : '')} onClick={() => setReal(false)}>Only new questions</button>
        </div>
        <p className="chq-note">
          {real
            ? 'The real ACS questions for the topic come first, then new ones of the same kinds.'
            : 'All new questions in the ACS frames (use this once you have seen the real ones).'}
        </p>
      </section>

      <button className="chq-btn chq-primary chq-start" onClick={startTopics} disabled={!chosen.length}>
        {chosen.length
          ? `Start ${total} question${total === 1 ? '' : 's'} on ${chosen.length === 1 ? chosen[0].title : `${chosen.length} topics`}`
          : 'Pick a topic to start'}
      </button>
      {total > count && (
        <p className="chq-note">
          You asked for {count} questions on {chosen.length} topics. Every topic gets at least one, so this run is {total}.
        </p>
      )}
      {chosen.length > 0 && (
        <p className="chq-note">
          Course chapters: {[...new Set(chosen.map(courseChapterOf))].sort((a, b) => a - b).join(', ')}.{' '}
          <button className="chq-linkish" onClick={() => setPicked(new Set())}>Clear selection</button>
        </p>
      )}
    </div>
  );
}
