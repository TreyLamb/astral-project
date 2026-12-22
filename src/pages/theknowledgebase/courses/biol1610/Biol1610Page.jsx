import { useNavigate } from 'react-router-dom';
import { QUIZZES, BANK } from './quizzes';
import './Biol1610.css';

// Biology 1610 home: a Start button for every quiz and exam (TKB rule 12). Every quiz runs on the shared
// runner (quiz/QuizRunner.jsx).
const countLine = (q) => {
  const pool = BANK.filter((x) => q.chapters.includes(x.chapter));
  const written = pool.filter((x) => x.format === 'written').length;
  return `${q.count} per run, from ${pool.length} (${pool.length - written} multiple choice, ${written} written)`;
};

export default function Biol1610Page() {
  const navigate = useNavigate();
  const go = (id, search) => navigate(`/TKB/courses/biol1610/quiz/${id}?${search}`);
  const card = (q) => (
    <section key={q.id} className="bio-card">
      <h2>{q.title}</h2>
      <p className="bio-note">{countLine(q)}</p>
      <div className="bio-row">
        <button className="bio-btn bio-primary" onClick={() => go(q.id, 'mode=practice')}>Start practice</button>
        <button className="bio-btn" onClick={() => go(q.id, 'mode=exam')}>Start exam</button>
        <button className="bio-btn bio-ghost" onClick={() => go(q.id, 'setup=1')}>Choose options</button>
      </div>
    </section>
  );
  return (
    <div className="bio-page">
      <div className="bio-top">
        <button className="bio-btn bio-ghost" onClick={() => navigate('/TKB/courses')}>← All courses</button>
        <h1 className="bio-title">Biology 1610</h1>
      </div>
      <p className="bio-note">
        Chapter quizzes, Exams 1-4 and the final, from every Visual Connection, Review and Critical Thinking question
        in Biology 2e (OpenStax). Written questions: type your answer, check it against the model answer, and mark
        yourself.
      </p>
      <div className="bio-quizzes">{QUIZZES.filter((q) => !q.notCovered).map(card)}</div>
      <h2 className="bio-section">Not covered yet</h2>
      <p className="bio-note">Chapters the course may reach. They are on no exam until the syllabus says so.</p>
      <div className="bio-quizzes">{QUIZZES.filter((q) => q.notCovered).map(card)}</div>
    </div>
  );
}
