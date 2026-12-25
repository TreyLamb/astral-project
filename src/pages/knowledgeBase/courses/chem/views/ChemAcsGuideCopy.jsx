import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TOPICS, ACS_CHAPTERS } from '../acsFinal/index.js';

// Every real question from the official ACS study guide, as written, one copy button each.
// Trey, 2026-12-04: a copy list for pasting elsewhere, not a practice run, so no answers are
// shown here; the key stays with the guide.

const copyText = (item) =>
  [item.stem, ...item.choices.map((c, i) => `${'ABCD'[i]}. ${c}`)].join('\n');

export default function ChemAcsGuideCopy() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(null);
  const chapters = ACS_CHAPTERS.map((c) => ({ ...c, topics: TOPICS.filter((t) => t.acs === c.acs) }))
    .filter((c) => c.topics.length);

  const copy = async (key, item) => {
    await navigator.clipboard.writeText(copyText(item));
    setCopied(key);
  };

  return (
    <div className="chq-config">
      <button className="chq-btn chq-ghost chq-back" onClick={() => navigate('/TKB/courses/chem/exam')}>
        ← Exam prep
      </button>
      <h2>ACS study guide questions</h2>
      <p className="chq-note">
        Every real question from the official ACS study guide, first-term chapters, as written. Press Copy to put one
        question and its four choices on your clipboard.
      </p>
      {chapters.map((c) => (
        <section key={c.acs}>
          <h3>{c.title}</h3>
          {c.topics.map((t) => (
            <div key={t.id}>
              <h4>{t.title}</h4>
              {t.items.map((item) => {
                const key = `${t.id}:${item.ref}`;
                return (
                  <div key={key} className="chq-acs-copy-item">
                    <p>
                      <strong>{item.ref}.</strong> {item.stem}
                    </p>
                    <ol type="A">
                      {item.choices.map((ch) => <li key={ch}>{ch}</li>)}
                    </ol>
                    <button className="chq-btn" onClick={() => copy(key, item)}>
                      {copied === key ? 'Copied' : 'Copy question'}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
