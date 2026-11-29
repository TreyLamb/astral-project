import { useMemo, useRef, useState } from 'react';

import { Panel } from '../EftBits';
import { imageFrom } from './questScreenshot';

// The "My Quests" layer's list and its way in (Trey, 2026-11-27). Reading a screenshot ADDS to the list, so a
// quest list that runs over two screenshots is two pastes; "Clear" starts again. The numbers here are the
// numbers on the map.
export default function QuestLayerPanel({
  layer, mapName, on, onToggleOn, open, onToggleOpen, status, onImage, onRemove, onClear, onAdd, allQuests, onJump,
}) {
  const fileRef = useRef(null);
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);

  const listed = useMemo(() => new Set(layer.map((l) => l.id)), [layer]);
  const suggestions = useMemo(() => {
    const here = (x) => (String(x.map || '').toLowerCase() === String(mapName).toLowerCase() ? 1 : 0);
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return (allQuests || [])
      .filter((x) => !listed.has(x.id) && x.name.toLowerCase().includes(q))
      .sort((a, b) => here(b) - here(a) || a.name.localeCompare(b.name))
      .slice(0, 6);
  }, [query, allQuests, listed, mapName]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = imageFrom(e.dataTransfer);
    if (file) onImage(file);
  };

  const where = (l) => {
    if (l.markers.length) return `${l.markers.length} spot${l.markers.length === 1 ? '' : 's'}`;
    // The map config says "Streets Of Tarkov", the wiki "Streets of Tarkov".
    if (l.map && l.map.toLowerCase() !== String(mapName).toLowerCase()) return `on ${l.map}`;
    return `no spot on this map`;
  };

  return (
    <Panel
      title={`My quests${layer.length ? ` (${layer.length})` : ''}`}
      className="eft-ql"
      collapsible
      open={open}
      onToggle={onToggleOpen}
      actions={layer.length ? (
        <button type="button" className={`eft-btn eft-btn-sm${on ? ' eft-is-on' : ''}`} onClick={() => onToggleOn(!on)}
          title="Flip between the normal map and a layer with only these quests' spots">
          {on ? 'Layer on' : 'Layer off'}
        </button>
      ) : null}
      help={(
        <>
          Screenshot your quest list in game, then press <b>Ctrl+V</b> here, drop the image on this box, or choose
          it. Each screenshot is added to the list. <b>My quests</b> in the top bar flips the map to just these
          spots and back; nothing else changes. Untick a wrong one with ×, add a missed one below.
        </>
      )}
    >
      <div
        className={`eft-ql-drop${dragging ? ' eft-is-on' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {status?.reading ? (
          <span className="eft-ql-status">
            {status.label}
            {status.progress ? ` ${Math.round(status.progress * 100)}%` : ''}
          </span>
        ) : (
          <>
            <span>Paste a quest-list screenshot (Ctrl+V) or drop it here</span>
            <button type="button" className="eft-btn eft-btn-sm" onClick={() => fileRef.current?.click()}>
              Choose image
            </button>
          </>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) onImage(file);
          }}
        />
      </div>
      {status?.message ? <div className={`eft-ql-msg${status.error ? ' eft-is-bad' : ''}`}>{status.message}</div> : null}

      {layer.length ? (
        <ol className="eft-ql-list">
          {layer.map((l) => (
            <li key={l.id} className={l.markers.length ? '' : 'eft-is-dim'}>
              <span className="eft-ql-n">{l.n}</span>
              <button
                type="button"
                className="eft-ql-name"
                disabled={!l.markers.length}
                title={l.markers.length ? 'Centre the map on this quest' : undefined}
                onClick={() => onJump(l.markers)}
              >
                <span className="eft-ql-title">{l.name}</span>
                <span className="eft-ql-where">{where(l)}</span>
              </button>
              <button type="button" className="eft-iconbtn" title="Remove from the list"
                onClick={() => onRemove(l.id)}>×</button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="eft-empty">No quests yet.</div>
      )}

      <div className="eft-ql-add">
        <input
          className="eft-input eft-input-sm"
          placeholder="Add a quest by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {suggestions.length ? (
          <ul className="eft-ql-suggest">
            {suggestions.map((q) => (
              <li key={q.id}>
                <button type="button" onClick={() => { onAdd(q.id); setQuery(''); }}>
                  {q.name}
                  {q.map ? <span className="eft-ql-where"> {q.map}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {layer.length ? (
        <div className="eft-controls" style={{ marginTop: 8 }}>
          <button type="button" className="eft-btn eft-btn-sm" onClick={onClear}
            title="Empty the list, ready for a new screenshot">Clear list</button>
        </div>
      ) : null}
    </Panel>
  );
}
