// Idk (/EFTsh/idk): the bag scanner's unknown items, named from the keyboard (Trey, 2026-12-27: "a way that i dont
// even have to lift my hands off the keyboard and can just type type type"). The scanner sends its cut-outs when it
// closes (trey-ops eftscan idk.py sync). A name given here goes straight into the learning store the app and the site
// share (Trey, 2027-01-02), and the app picks it up on its next Train or weekly check.
// Type, Up/Down to pick, Enter saves and shows the next; Enter on an empty box says the scanner's guess is right;
// Tab skips. Server side: api/eft-idk.js.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '../../../AuthContext';
import { Panel } from '../EftBits';
import { suggest } from '../eftIdk';
import itemNames from '../data/itemNames.json';

const ROWS = itemNames.rows;
const NAMES = new Map(ROWS.map((r) => [r[0], r[1]]));

export default function IdkView() {
  const { user } = useAuth() || {};
  const [queue, setQueue] = useState(null);
  const [error, setError] = useState(null);
  const [at, setAt] = useState(0);
  const [text, setText] = useState('');
  const [pick, setPick] = useState(0);
  const [saved, setSaved] = useState(0);
  const [known, setKnown] = useState(null);
  const box = useRef(null);

  const call = useCallback(async (init) => {
    const token = await user.getIdToken();
    const res = await fetch('/api/eft-idk', { ...init, headers: { ...(init?.headers || {}), Authorization: `Bearer ${token}` } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `server error ${res.status}`);
    return body;
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let live = true;
    call().then((b) => { if (live) { setQueue(b.open || []); setKnown(b.known ?? null); } }).catch((e) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [user, call]);

  const item = queue?.[at] || null;
  const hits = useMemo(() => suggest(ROWS, text), [text]);
  useEffect(() => { box.current?.focus(); }, [item]);

  const next = (drop) => {
    setText('');
    setPick(0);
    if (drop) setQueue((q) => q.filter((_, i) => i !== at));
    else setAt((n) => (queue.length ? (n + 1) % queue.length : 0));
  };

  const save = async () => {
    const answer = text.trim() ? hits[pick]?.id : item.guess;
    if (!answer) { setError('No item has that name. Keep typing, or press Tab to skip.'); return; }
    setError(null);
    try {
      await call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fix: { key: item.key, answer } }) });
      setSaved((n) => n + 1);
      setKnown((n) => (n == null ? n : n + 1));
      if (at >= queue.length - 1) setAt(0);
      next(true);
    } catch (e) {
      setError(`Not saved: ${e.message}`);
    }
  };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setPick((p) => Math.min(p + 1, Math.max(0, hits.length - 1))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setPick((p) => Math.max(0, p - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); save(); }
    else if (e.key === 'Tab') { e.preventDefault(); next(false); }
  };

  const help = (
    <>
      Items the bag scanner could not name. The app sends them here when it closes. A name you give here goes straight
      into the pictures the app and the site share; the app fetches them when you press Train, or on its first open
      once a week has passed. Type the name, Up/Down to pick, Enter to save and go to the next. Enter on an empty box
      keeps the scanner&apos;s guess. Tab skips.
    </>
  );

  if (!user) return <Panel title="Idk" help={help}><div className="eft-empty">Sign in to see the items the scanner sent.</div></Panel>;
  if (error && !queue) return <Panel title="Idk" help={help}><div className="eft-banner eft-is-error">{error}</div></Panel>;
  if (!queue) return <Panel title="Idk" help={help}><div className="eft-empty">Loading…</div></Panel>;
  if (!item) {
    return (
      <Panel title="Idk" help={help}>
        <div className="eft-empty">{saved ? `All named (${saved} this time). The scanner gets them on its next Train or weekly check.` : 'Nothing to name.'}
          {known != null ? ` ${known} pictures in the shared store.` : ''}</div>
      </Panel>
    );
  }

  return (
    <Panel title={`Idk: ${at + 1} of ${queue.length}`} help={help}>
      <div className="eft-idk">
        <img className="eft-idk-crop" src={`data:image/png;base64,${item.image}`} alt="What the scanner saw" />
        <div className="eft-idk-side">
          <div className="eft-sell-where">
            Scanner&apos;s guess: {NAMES.get(item.guess) || item.name || 'none'}{item.label ? `, read "${item.label}"` : ''}
            {item.seen > 1 ? `, seen ${item.seen} times` : ''}
          </div>
          <input ref={box} className="eft-input eft-idk-input" value={text} onKeyDown={onKey} autoFocus
            onChange={(e) => { setText(e.target.value); setPick(0); }} placeholder="Type the item's name"
            aria-label="Item name" />
          {hits.length ? (
            <ul className="eft-idk-hits">
              {hits.map((h, i) => (
                <li key={h.id} className={i === pick ? 'eft-is-on' : ''}>{h.name}</li>
              ))}
            </ul>
          ) : null}
          {error ? <div className="eft-banner eft-is-error">{error}</div> : null}
          {saved ? <div className="eft-sell-where">{saved} named this time.</div> : null}
        </div>
      </div>
    </Panel>
  );
}
