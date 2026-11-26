import { useEffect, useState } from 'react';
import { KEPT } from './quickErase.js';

export default function QuickEraseDialog({ mapName, items, onConfirm, onCancel }) {
  const [picked, setPicked] = useState(() => new Set(items.filter((i) => i.checked).map((i) => i.key)));

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onCancel(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onCancel]);

  const toggle = (key) => setPicked((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });

  return (
    <div className="eft-erase-back" role="dialog" aria-modal="true" aria-label="Quick erase" onClick={onCancel}>
      <div className="eft-erase" onClick={(e) => e.stopPropagation()}>
        <h2 className="eft-erase-title">Quick erase on {mapName}?</h2>
        {items.length ? (
          <>
            <p className="eft-erase-lead">Erase these and start the map fresh:</p>
            <ul className="eft-erase-list">
              {items.map((i) => (
                <li key={i.key}>
                  <label>
                    <input type="checkbox" checked={picked.has(i.key)} onChange={() => toggle(i.key)} />
                    <b>{i.label}</b>
                    <span>{i.detail}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="eft-erase-kept">Never erased: {KEPT.join(', ')}.</p>
            <div className="eft-erase-actions">
              <button type="button" className="eft-btn eft-erase-yes" autoFocus disabled={!picked.size}
                onClick={() => onConfirm([...picked])}>
                Yes, erase
              </button>
              <button type="button" className="eft-btn" onClick={onCancel}>No</button>
            </div>
          </>
        ) : (
          <>
            <p className="eft-erase-lead">Nothing to erase: no zones, no routes, and the filters are on your starred default.</p>
            <div className="eft-erase-actions">
              <button type="button" className="eft-btn" autoFocus onClick={onCancel}>Close</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
