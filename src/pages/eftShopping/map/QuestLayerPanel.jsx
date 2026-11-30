import { useMemo, useRef, useState } from 'react';

import { Panel } from '../EftBits';
import { imageFrom } from './questScreenshot';
import { questWhere } from './eftQuestMaps';

// The "My Quests" layer's list and its way in (Trey, 2026-11-27). Reading a screenshot ADDS to the list, so a
// quest list that runs over two screenshots is two pastes; "Clear" starts again. The numbers here are the
// numbers on the map.
export default function QuestLayerPanel({
  layer, on, onToggleOn, open, onToggleOpen, status, onImage, onRemove, onClear, onAdd, allQuests, onJump,
  questMaps, mapKey, maps, onSwitchMap,
}) {
  const fileRef = useRef(null);
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);

  const listed = useMemo(() => new Set(layer.map((l) => l.id)), [layer]);
  const suggestions = useMemo(() => {
    const here = (x) => (questWhere(x, questMaps?.[x.id], mapKey, maps).onThisMap ? 1 : 0);
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return (allQuests || [])
      .filter((x) => !listed.has(x.id) && x.name.toLowerCase().includes(q))
      .sort((a, b) => here(b) - here(a) || a.name.localeCompare(b.name))
      .slice(0, 6);
  }, [query, allQuests, listed, mapKey, maps, questMaps]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = imageFrom(e.dataTransfer);
    if (file) onImage(file);
  };

  // A row accounts for EVERY spot of the quest, not just this map's (Needle in a Haystack: 6 spots on 4 maps, and
  // the list once showed the 1 on screen and nothing else). Other maps are buttons that switch to them.
  const plural = (n) => `${n} spot${n === 1 ? '' : 's'}`;
  const where = (l) => {
    const w = questWhere(l, questMaps?.[l.id], mapKey, maps);
    if (l.markers.length) return `${plural(l.markers.length)} on this map`;
    if (w.onThisMap) return 'no marker on this map';
    return 'not on this map';
  };
  const hereText = (l) => (l.markers.length ? [] : questWhere(l, questMaps?.[l.id], mapKey, maps).here);
  const elsewhere = (l) => questWhere(l, questMaps?.[l.id], mapKey, maps).elsewhere;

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
            <li key={l.id} className={l.markers.length || hereText(l).length ? '' : 'eft-is-dim'}>
              <span className="eft-ql-n">{l.n}</span>
              <div className="eft-ql-body">
              <button
                type="button"
                className="eft-ql-name"
                disabled={!l.markers.length}
                title={l.markers.length ? 'Centre the map on this quest' : undefined}
                onClick={() => onJump(l.markers)}
              >
                <span className="eft-ql-title">{l.name}</span>
                <span className="eft-ql-where">{where(l)}</span>
                {hereText(l).map((t) => <span key={t} className="eft-ql-here">Here: {t}</span>)}
              </button>
              {elsewhere(l).length ? (
                <div className="eft-ql-also">
                  <span>Also</span>
                  {elsewhere(l).map((o) => (
                    <button key={o.key} type="button" className={`eft-ql-map${o.outdated ? ' eft-is-old' : ''}`}
                      onClick={() => onSwitchMap(o.key)}
                      title={o.outdated
                        ? `Switch to ${o.name}. mapgenie has a spot here, but the quest's current objectives do not mention ${o.name}: it may be from an older version of the quest.`
                        : [`Switch to ${o.name}`, ...o.objectives].join('\n')}>
                      {o.name}: {o.spots ? plural(o.spots) : 'no marker'}{o.outdated ? ' (not in current objectives)' : ''}
                    </button>
                  ))}
                </div>
              ) : null}
              </div>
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
