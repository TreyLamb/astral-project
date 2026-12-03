import { useState } from 'react';
import './SiteGate.css';

// The one soft password wall for every walled page (TKB, the EFT map, QA).
// It keeps a page from being stumbled into and is not pretending to be security:
// the password sits in the client bundle on purpose.
const PASSWORD = 'trogdor';
const UNLOCK_KEY = 'site-unlocked';

// Keys the two older copies of this gate wrote. Reading them means someone who
// already unlocked the map is not asked again on TKB.
const LEGACY_KEYS = ['eftmap-unlocked', 'qa-unlocked'];

export const checkPassword = (input) => input.trim().toLowerCase() === PASSWORD;

// Belt and braces, because the failure mode is silent: if localStorage.setItem
// throws (private mode, quota, a strict privacy setting) the old code did nothing,
// so he stayed unlocked for that session and was asked again on every later one
// with no clue why. A plain cookie is written alongside; between them, anything
// that keeps ANY client-side state keeps this.
export const readUnlock = () => {
  const keys = [UNLOCK_KEY, ...LEGACY_KEYS];
  for (const k of keys) {
    try { if (localStorage.getItem(k) === '1') return true; } catch { /* blocked */ }
    try { if (sessionStorage.getItem(k) === '1') return true; } catch { /* blocked */ }
  }
  try {
    const cookies = document.cookie.split('; ');
    return keys.some((k) => cookies.includes(`${k}=1`));
  } catch { return false; }
};

export const writeUnlock = () => {
  let stored = false;
  try { localStorage.setItem(UNLOCK_KEY, '1'); stored = localStorage.getItem(UNLOCK_KEY) === '1'; } catch { /* blocked */ }
  try {
    // One year, root path, so it is the same answer on every page of the site.
    document.cookie = `${UNLOCK_KEY}=1; path=/; max-age=31536000; SameSite=Lax`;
  } catch { /* blocked */ }
  return stored || readUnlock();
};

export default function SiteGate({ children }) {
  const [unlocked, setUnlocked] = useState(readUnlock);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  if (unlocked) return children;

  const attempt = () => {
    if (!checkPassword(input)) { setError(true); setInput(''); return; }
    writeUnlock();
    setUnlocked(true);
  };

  return (
    <div className="sgate">
      <div className="sgate-box">
        <p className="sgate-label">enter the secret password</p>
        <input
          className={`sgate-input${error ? ' sgate-error' : ''}`}
          type="password"
          value={input}
          placeholder="password"
          autoFocus
          onChange={(e) => { setInput(e.target.value); setError(false); }}
          onKeyDown={(e) => { if (e.key === 'Enter') attempt(); }}
        />
        {error && <p className="sgate-hint">incorrect</p>}
        <button type="button" className="sgate-btn" onClick={attempt}>Enter</button>
      </div>
    </div>
  );
}
