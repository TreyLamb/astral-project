// Quest tree: one lane per trader, columns by loyalty level and unlock depth. Only done and open quests show until
// "Show locked" is on, so a chain reveals itself as you tick it. Ticking a quest also ticks the quests that had to be
// finished before it (eftQuestTree.js says why that is narrower than "everything before it"); unticking clears the
// quests that needed it, and the bar under the controls can undo either.
//
// Layout is in eftQuestTree.js. Pan, wheel zoom and pinch are adapted from TarkovKappaNavi's TaskFlowView
// (github.com/marlho/TarkovKappaNavi, MIT License, Copyright (c) 2026 marlho).

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useEft } from '../eftContext';
import { buildQuestIndex } from '../eftQuestLogic';
import {
  buildQuestTree, questStatuses, tickQuest, untickQuest, searchTreeQuests, layoutQuestLanes, routesOf,
  lockReasons, counterCount, prerequisitesOf, fillFromActive, TRADER_ORDER, NODE_W, NODE_H, LANE_LABEL_W,
} from '../eftQuestTree';
import { readQuestNames } from '../map/eftQuestLayer';
import { readScreenshotLines, imagesFrom } from '../map/questScreenshot';
import { Seg, WipeButton } from '../EftBits';
import { QuestDetail } from './QuestLookup';

const ZOOM_MIN = 0.15;
const ZOOM_MAX = 1.6;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const STATUS_LABEL = { done: 'done', open: 'open', locked: 'locked' };
const traderKey = (name) => String(name).toLowerCase().replace(/\s+/g, '-');

// The whole box is the checkbox's label, so a click anywhere on it ticks; the "?" sits outside the label so it only
// opens the details. A drag that starts on a box pans the map and must not tick it (movedRef).
function QuestNode({ node, status, selected, onToggle, onOpen, movedRef, reasons, count }) {
  const q = node.quest;
  const hint = status === 'done' ? `${q.name}: click to untick` : `${q.name}: click to tick done (ticks the quests that had to be finished before it)`;
  return (
    <div
      className={`eft-qt-node eft-is-${status}${selected ? ' eft-is-sel' : ''}`}
      style={{ left: node.x, top: node.y, width: NODE_W, height: NODE_H }}
    >
      <label
        className="eft-qt-hit"
        title={reasons.length ? `${hint}\n\nLocked:\n${reasons.join('\n')}` : hint}
      >
        <span className="eft-qt-tick">
          <input
            type="checkbox"
            checked={status === 'done'}
            onChange={() => { if (!movedRef.current) onToggle(q.id); }}
            aria-label={`${q.name} done`}
          />
        </span>
        <span className="eft-qt-text">
          <span className="eft-qt-name">{q.name}</span>
          <span className="eft-qt-meta">
            {q.level > 1 ? <span>Lvl {q.level}</span> : null}
            {(q.loyalty || []).map((g) => (
              <span key={g.trader} className="eft-qt-tag" title={`Needs ${g.trader} loyalty level ${g.ll}`}>
                {g.trader === q.trader ? `LL${g.ll}` : `${g.trader} LL${g.ll}`}
              </span>
            ))}
            {count ? (
              <span
                className={`eft-qt-tag${count.have >= count.need ? ' eft-is-met' : ''}`}
                title={`Opens after ${count.need} of ${count.trader}'s loyalty level ${count.ll} quests are finished, any of them. You have ${count.have}.${count.sure ? '' : ' TarkovTracker has not verified which quests count toward this one.'}`}
              >
                {Math.min(count.have, count.need)}/{count.need}{count.sure ? '' : '?'}
              </span>
            ) : null}
            {q.kappa ? <span className="eft-qt-tag eft-is-kappa">Kappa</span> : null}
            {q.faction ? <span className="eft-qt-tag">{q.faction}</span> : null}
            {q.story || q.unknownGate ? (
              <span
                className="eft-qt-tag"
                title={q.story
                  ? `Also needs a story step: ${q.story.join('; ')}. The site cannot see your story progress, so it treats this as done.`
                  : 'Also needs a dialogue choice the data cannot check, so it is not counted as a lock.'}
              >
                Story
              </span>
            ) : null}
            {status === 'locked' ? <span className="eft-qt-tag">Locked</span> : null}
          </span>
        </span>
      </label>
      <button type="button" className="eft-qt-info" onClick={() => onOpen(q.id)} aria-label={`${q.name} details`} title="Quest details">?</button>
    </div>
  );
}

// Fill from screenshots of the in-game quest list (Trey, 2026-12-22), the /EFTsh/map reader turned to the tree: each
// paste adds to the list, a misread name comes off with ×, and nothing is ticked until "Fill the tree".
function ShotFill({ shot, plan, names, onImages, onRemove, onFill, onClear }) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const steps = [
    plan.added.length ? `tick ${plural(plan.added.length, 'earlier quest')}` : '',
    plan.raiseLevel ? `set your level to ${plan.raiseLevel}` : '',
    ...Object.entries(plan.raiseLoyalty).map(([t, ll]) => `${t} to LL${ll}`),
    plan.started.length ? `ask about ${plural(plan.started.length, 'quest')} that only had to be started` : '',
  ].filter(Boolean);
  const ticked = plan.alreadyDone.length
    ? ` ${plural(plan.alreadyDone.length, 'quest')} on your list ${plan.alreadyDone.length === 1 ? 'is' : 'are'} ticked done; untick if still running.` : '';
  return (
    <div className="eft-qt-shot">
      <div
        className={`eft-qt-shot-drop${dragging ? ' eft-is-on' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = imagesFrom(e.dataTransfer); if (f.length) onImages(f); }}
      >
        {shot.reading ? (
          <span className="eft-qt-shot-status">{shot.label}{shot.progress ? ` ${Math.round(shot.progress * 100)}%` : ''}</span>
        ) : (
          <>
            <span>Screenshot your quest list in game, then press <b>Ctrl+V</b>, drop the screenshots here, or choose them. Each one adds to the list.</span>
            <button type="button" className="eft-btn eft-btn-sm" onClick={() => fileRef.current?.click()}>Choose images</button>
          </>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => { const f = [...(e.target.files || [])]; e.target.value = ''; if (f.length) onImages(f); }}
        />
      </div>
      {shot.message ? <div className={`eft-qt-shot-msg${shot.error ? ' eft-is-bad' : ''}`}>{shot.message}</div> : null}
      {names.length ? (
        <>
          <ul className="eft-qt-shot-list" aria-label="Quests on your list">
            {names.map((n) => (
              <li key={n.id}>
                {n.name}
                <button type="button" className="eft-qt-shot-x" onClick={() => onRemove(n.id)} aria-label={`Remove ${n.name}`} title="Remove a misread quest">×</button>
              </li>
            ))}
          </ul>
          <div className="eft-qt-shot-actions">
            <button type="button" className="eft-btn eft-btn-sm" disabled={!steps.length} onClick={onFill}>Fill the tree</button>
            <span className="eft-qt-shot-plan">
              {steps.length ? `This will ${steps.join(', ')}. Your listed quests stay open.` : 'Nothing new to tick: the tree already has everything these quests prove.'}{ticked}
            </span>
            <button type="button" className="eft-btn eft-btn-sm" onClick={onClear}>Clear list</button>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default function QuestTreeView() {
  const { questsDone, update, profile, prefs, setPref, items, gameMode } = useEft();
  const done = useMemo(() => questsDone || [], [questsDone]);
  const doneSet = useMemo(() => new Set(done), [done]);
  const level = Number(profile?.playerLevel) || 0;
  const faction = profile?.faction || null;
  const showLocked = !!prefs.questTreeLocked;
  const traderFilter = prefs.questTreeTrader || 'all';

  const [snapshot, setSnapshot] = useState(null);
  useEffect(() => {
    let live = true;
    import('../data/questTree.json').then((m) => { if (live) setSnapshot(m.default); });
    return () => { live = false; };
  }, []);

  const tree = useMemo(() => (snapshot ? buildQuestTree(snapshot, { mode: gameMode, faction }) : null), [snapshot, gameMode, faction]);
  // Loyalty is saved by trader key (the Settings tab writes it); the tree speaks trader names.
  const savedLoyalty = profile?.traders;
  const loyalty = useMemo(() => {
    const out = {};
    for (const q of tree?.quests || []) out[q.trader] = Number(savedLoyalty?.[traderKey(q.trader)]) || 1;
    return out;
  }, [tree, savedLoyalty]);
  const gates = useMemo(() => ({ level, loyalty }), [level, loyalty]);
  const status = useMemo(() => (tree ? questStatuses(tree, done, gates) : new Map()), [tree, done, gates]);
  const loyaltyTraders = useMemo(
    () => new Set((tree?.quests || []).flatMap((q) => (q.loyalty || []).map((g) => g.trader))),
    [tree],
  );
  const setLoyalty = (trader, ll) => update('profile', (p) => ({ ...p, traders: { ...p.traders, [traderKey(trader)]: ll } }));
  const questIndex = useMemo(() => buildQuestIndex(), []);

  const traders = useMemo(() => {
    if (!tree) return [];
    const names = [...new Set(tree.quests.map((q) => q.trader))];
    return names.sort((a, b) => {
      const ia = TRADER_ORDER.indexOf(a);
      const ib = TRADER_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
  }, [tree]);

  const visible = useMemo(() => (tree ? tree.quests.filter((q) => (showLocked || status.get(q.id) !== 'locked')
    && (traderFilter === 'all' || q.trader === traderFilter)) : []), [tree, status, showLocked, traderFilter]);
  const layout = useMemo(() => layoutQuestLanes(visible), [visible]);
  const nodeById = useMemo(() => new Map(layout.nodes.map((n) => [n.id, n])), [layout]);

  const counts = useMemo(() => {
    const c = { done: 0, open: 0, locked: 0 };
    for (const q of tree?.quests || []) c[status.get(q.id)] += 1;
    return c;
  }, [tree, status]);

  const [undo, setUndo] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [selected, setSelected] = useState(null);
  const detailUnlock = useMemo(() => {
    if (!tree?.byId.has(detailId)) return null;
    const q = tree.byId.get(detailId);
    const { required, started } = prerequisitesOf(tree, detailId);
    const named = (ids) => [...ids].map((id) => ({ id, name: tree.byId.get(id)?.name || id }))
      .sort((a, b) => a.name.localeCompare(b.name));
    const label = [q.level > 1 ? `Level ${q.level}` : '', ...(q.loyalty || []).map((g) => `${g.trader} LL${g.ll}`)]
      .filter(Boolean).join(' · ') || 'No level or loyalty gate';
    return {
      label,
      reasons: lockReasons(tree, status, doneSet, detailId, gates),
      required: named(required),
      started: named(started),
    };
  }, [tree, detailId, status, doneSet, gates]);

  const toggle = useCallback((id) => {
    if (!tree) return;
    const name = tree.byId.get(id)?.name || id;
    if (done.includes(id)) {
      const { done: next, removed } = untickQuest(tree, done, id);
      update('questsDone', next);
      setUndo({ prev: done, text: `Unticked ${name}${removed.length ? ` and ${plural(removed.length, 'quest')} after it` : ''}.` });
    } else {
      const { done: next, added, started } = tickQuest(tree, done, id);
      update('questsDone', next);
      setUndo({
        prev: done,
        text: `Ticked ${name}${added.length ? ` and ${plural(added.length, 'earlier quest')} it needed finished` : ''}.`,
        started,
        startedText: started.length
          ? `It only needed ${started.map((x) => tree.byId.get(x)?.name || x).join(', ')} started, so ${started.length === 1 ? 'that one is' : 'those are'} not ticked.`
          : '',
      });
    }
  }, [tree, done, update]);

  const tickStarted = () => {
    const extra = undo.started.filter((x) => !done.includes(x));
    let next = done;
    for (const x of extra) next = tickQuest(tree, next, x).done;
    update('questsDone', next);
    setUndo({ prev: undo.prev, ...('prevProfile' in undo ? { prevProfile: undo.prevProfile } : {}), text: `${undo.text} Also ticked ${extra.map((x) => tree.byId.get(x)?.name || x).join(', ')}.` });
  };

  const onDetailToggle = useCallback((idOrIds, force) => {
    if (!Array.isArray(idOrIds)) { toggle(idOrIds); return; }
    const next = force ? [...new Set([...done, ...idOrIds])] : done.filter((x) => !idOrIds.includes(x));
    update('questsDone', next);
    setUndo({ prev: done, text: `Ticked ${plural(next.length - done.length, 'earlier quest')}.` });
  }, [toggle, done, update]);

  // --- fill from screenshots -------------------------------------------------------------------------------------------
  const [shotOpen, setShotOpen] = useState(false);
  const [shot, setShot] = useState({});
  const [shotIds, setShotIds] = useState([]);
  const shotNames = useMemo(() => shotIds.map((id) => ({ id, name: tree?.byId.get(id)?.name || id })), [shotIds, tree]);
  const shotPlan = useMemo(() => (tree ? fillFromActive(tree, done, shotIds, gates) : null), [tree, done, shotIds, gates]);

  const readShots = useCallback(async (files) => {
    if (!tree) return;
    setShotOpen(true);
    setShot({ reading: true, label: 'Loading the text reader…', progress: 0 });
    try {
      const lines = await readScreenshotLines(files, ({ status, progress, shot: n, of }) => setShot({
        reading: true,
        label: /recogni/i.test(status) ? `Reading screenshot ${n} of ${of}…` : 'Loading the text reader…',
        progress,
      }));
      const found = readQuestNames(lines, tree.quests);
      if (!found.length) {
        setShot({ error: true, message: 'No quest names found. Are these screenshots of the in-game quest list?' });
        return;
      }
      const add = found.map((x) => x.id).filter((id) => !shotIds.includes(id));
      const fresh = add.length;
      setShotIds([...shotIds, ...add]);
      const unsure = found.filter((x) => x.couldBe)
        .map((x) => ` Could not read which part "${x.line.trim()}" is, so I listed ${x.name}; it could be ${x.couldBe.join(' or ')}.`);
      setShot({ message: `Read ${plural(found.length, 'quest')}${fresh < found.length ? `, ${fresh} new` : ''}. Remove any that are wrong with ×.${unsure.join('')}` });
    } catch (err) {
      setShot({ error: true, message: `Could not read those images (${err?.message || err}).` });
    }
  }, [tree, shotIds]);

  useEffect(() => {
    const onPaste = (e) => {
      const files = imagesFrom(e.clipboardData);
      if (!files.length) return;
      e.preventDefault();
      readShots(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [readShots]);

  const fillTree = () => {
    const { done: next, added, started, alreadyDone, raiseLevel, raiseLoyalty } = shotPlan;
    const prevProfile = profile;
    update('questsDone', next);
    if (raiseLevel || Object.keys(raiseLoyalty).length) {
      update('profile', (p) => {
        const traders = { ...p?.traders };
        for (const [t, ll] of Object.entries(raiseLoyalty)) traders[traderKey(t)] = ll;
        return { ...p, ...(raiseLevel ? { playerLevel: raiseLevel } : {}), traders };
      });
    }
    const nameOf = (x) => tree.byId.get(x)?.name || x;
    setUndo({
      prev: done,
      prevProfile,
      text: `Filled from your quest list: ticked ${plural(added.length, 'earlier quest')}`
        + `${raiseLevel ? `, level ${raiseLevel}` : ''}${Object.entries(raiseLoyalty).map(([t, ll]) => `, ${t} LL${ll}`).join('')}.`
        + `${alreadyDone.length ? ` ${alreadyDone.map(nameOf).join(', ')} ${alreadyDone.length === 1 ? 'is' : 'are'} on your list but ticked done; untick ${alreadyDone.length === 1 ? 'it' : 'them'} if still running.` : ''}`,
      started,
      startedText: started.length
        ? `${started.map(nameOf).join(', ')} only had to be started, so ${started.length === 1 ? 'it is' : 'they are'} not ticked.`
        : '',
    });
  };

  // --- canvas size, pan and zoom -------------------------------------------------------------------------------------
  const [availH, setAvailH] = useState(0);
  const fitRef = useRef(null);
  const measure = useCallback((node) => {
    if (fitRef.current) { window.removeEventListener('resize', fitRef.current); fitRef.current = null; }
    if (!node) return;
    const fit = () => setAvailH(Math.max(420, window.innerHeight - node.getBoundingClientRect().top - 14));
    fitRef.current = fit;
    fit();
    window.addEventListener('resize', fit);
  }, []);

  const boxRef = useRef(null);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 0.8 });
  const dragRef = useRef(null);
  const pinchRef = useRef(null);
  const movedRef = useRef(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      setView((v) => {
        const zoom = clamp(v.zoom * (e.deltaY > 0 ? 1 / 1.12 : 1.12), ZOOM_MIN, ZOOM_MAX);
        const wx = (cx - v.x) / v.zoom;
        const wy = (cy - v.y) / v.zoom;
        return { zoom, x: cx - wx * zoom, y: cy - wy * zoom };
      });
    };
    const onTouchMove = (e) => {
      if (!dragRef.current && !pinchRef.current) return;
      e.preventDefault();
      if (e.touches.length === 2 && pinchRef.current) {
        const p = pinchRef.current;
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        const zoom = clamp(p.zoom * (dist / p.dist), ZOOM_MIN, ZOOM_MAX);
        const wx = (p.cx - p.x) / p.zoom;
        const wy = (p.cy - p.y) / p.zoom;
        setView({ zoom, x: p.cx - wx * zoom, y: p.cy - wy * zoom });
        movedRef.current = true;
      } else if (e.touches.length === 1 && dragRef.current) {
        const d = dragRef.current;
        const dx = e.touches[0].clientX - d.sx;
        const dy = e.touches[0].clientY - d.sy;
        if (Math.abs(dx) + Math.abs(dy) > 8) movedRef.current = true;
        setView((v) => ({ ...v, x: d.x + dx, y: d.y + dy }));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchmove', onTouchMove);
    };
  }, [availH]);

  const startDrag = (e) => {
    movedRef.current = false;
    if (e.button !== 0 || e.target.closest('button, select')) return;
    dragRef.current = { sx: e.clientX, sy: e.clientY, x: view.x, y: view.y };
  };
  const moveDrag = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) movedRef.current = true;
    setView((v) => ({ ...v, x: d.x + dx, y: d.y + dy }));
  };
  const endDrag = () => { dragRef.current = null; };
  const touchStart = (e) => {
    movedRef.current = false;
    if (e.touches.length === 2) {
      const rect = boxRef.current.getBoundingClientRect();
      pinchRef.current = {
        dist: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY),
        cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left,
        cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top,
        ...view,
      };
      dragRef.current = null;
    } else if (e.touches.length === 1 && !e.target.closest('button, select')) {
      pinchRef.current = null;
      dragRef.current = { sx: e.touches[0].clientX, sy: e.touches[0].clientY, x: view.x, y: view.y };
    }
  };
  const touchEnd = () => { dragRef.current = null; pinchRef.current = null; };

  const zoomBy = (f) => {
    const el = boxRef.current;
    if (!el) return;
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    setView((v) => {
      const zoom = clamp(v.zoom * f, ZOOM_MIN, ZOOM_MAX);
      return { zoom, x: cx - ((cx - v.x) / v.zoom) * zoom, y: cy - ((cy - v.y) / v.zoom) * zoom };
    });
  };
  const fitAll = () => {
    const el = boxRef.current;
    if (!el) return;
    const zoom = clamp(Math.min((el.clientWidth - 24) / layout.width, (el.clientHeight - 24) / layout.height), ZOOM_MIN, 1);
    setView({ zoom, x: (el.clientWidth - layout.width * zoom) / 2, y: 12 });
  };

  const [focusId, setFocusId] = useState(null);
  useEffect(() => {
    if (!focusId) return;
    const n = nodeById.get(focusId);
    const el = boxRef.current;
    if (!n || !el) return;
    setView((v) => {
      const zoom = Math.max(v.zoom, 0.7);
      return { zoom, x: el.clientWidth / 2 - (n.x + NODE_W / 2) * zoom, y: el.clientHeight / 2 - (n.y + NODE_H / 2) * zoom };
    });
    setSelected(focusId);
    setFocusId(null);
  }, [focusId, nodeById]);

  // --- search ----------------------------------------------------------------------------------------------------------
  const [query, setQuery] = useState('');
  const results = useMemo(() => (tree ? searchTreeQuests(tree, query) : []), [tree, query]);
  const showQuest = (id) => {
    const q = tree.byId.get(id);
    if (status.get(id) === 'locked' && !showLocked) setPref('questTreeLocked', true);
    if (traderFilter !== 'all' && q && q.trader !== traderFilter) setPref('questTreeTrader', 'all');
    setFocusId(id);
    setQuery('');
  };

  const openDetail = (id) => { if (!movedRef.current) setDetailId(id); };

  if (!tree) {
    return <div className="eft-qt"><p className="eft-qt-hint">Loading the quest tree…</p></div>;
  }

  return (
    <div className="eft-qt" ref={measure} style={availH ? { height: availH } : undefined}>
      <div className="eft-qt-bar">
        <div className="eft-qt-search">
          <input
            className="eft-input"
            type="search"
            placeholder="Find a quest, even a locked one"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Find a quest"
          />
          {results.length ? (
            <ul className="eft-qt-results">
              {results.map((q) => {
                const st = status.get(q.id);
                return (
                  <li key={q.id}>
                    <button type="button" className="eft-qt-result" onClick={() => showQuest(q.id)}>
                      <span className="eft-qt-result-name">{q.name}</span>
                      <span className="eft-qt-result-meta">{q.trader} · Lvl {q.level || 'any'} · {STATUS_LABEL[st]}</span>
                    </button>
                    <button type="button" className="eft-btn eft-btn-sm" onClick={() => { toggle(q.id); showQuest(q.id); }}>
                      {st === 'done' ? 'Untick' : 'Tick done'}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
        <label className="eft-qt-field">
          Your level
          <input
            className="eft-input eft-qt-level"
            type="number"
            min={1}
            max={79}
            value={profile?.playerLevel ?? ''}
            onChange={(e) => update('profile', (p) => ({ ...p, playerLevel: e.target.value === '' ? '' : Number(e.target.value) }))}
          />
        </label>
        {tree.factionQuests ? (
          <div className="eft-qt-field" title={`${plural(tree.factionQuests, 'quest')} differ between BEAR and USEC`}>
            Faction
            <Seg
              options={[{ value: 'USEC', label: 'USEC' }, { value: 'BEAR', label: 'BEAR' }]}
              value={faction}
              onChange={(f) => update('profile', (p) => ({ ...p, faction: f }))}
            />
          </div>
        ) : null}
        <label className="eft-qt-field">
          Trader
          <select className="eft-input" value={traderFilter} onChange={(e) => setPref('questTreeTrader', e.target.value)}>
            <option value="all">All traders</option>
            {traders.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="eft-qt-field eft-qt-check">
          <input type="checkbox" checked={showLocked} onChange={(e) => setPref('questTreeLocked', e.target.checked)} />
          Show locked quests
        </label>
        <button type="button" className={`eft-btn eft-btn-sm${shotOpen ? ' eft-is-on' : ''}`} onClick={() => setShotOpen((o) => !o)}
          title="Read screenshots of your in-game quest list and tick what those quests prove you finished">
          Fill from screenshots
        </button>
        <WipeButton label="Reset quests" done="Every quest set back to not done" onWipe={() => update('questsDone', [])} />
        <span className="eft-qt-counts">
          <b>{counts.done}</b> done · <b>{counts.open}</b> open · <b>{counts.locked}</b> locked
        </span>
      </div>

      {shotOpen && shotPlan ? (
        <ShotFill
          shot={shot}
          plan={shotPlan}
          names={shotNames}
          onImages={readShots}
          onRemove={(id) => setShotIds((prev) => prev.filter((x) => x !== id))}
          onFill={fillTree}
          onClear={() => { setShotIds([]); setShot({}); }}
        />
      ) : null}

      {undo ? (
        <div className="eft-qt-undo" role="status">
          <span>{undo.text}{undo.startedText ? ` ${undo.startedText}` : ''}</span>
          {undo.started?.length ? (
            <button type="button" className="eft-btn eft-btn-sm" onClick={tickStarted}>
              {undo.started.length === 1 ? 'I finished it too' : 'I finished those too'}
            </button>
          ) : null}
          <button
            type="button"
            className="eft-btn eft-btn-sm"
            onClick={() => { update('questsDone', undo.prev); if ('prevProfile' in undo) update('profile', undo.prevProfile); setUndo(null); }}
          >
            Undo
          </button>
          <button type="button" className="eft-btn eft-btn-sm" onClick={() => setUndo(null)}>Dismiss</button>
        </div>
      ) : null}

      <div
        ref={boxRef}
        className="eft-qt-canvas"
        onMouseDown={startDrag}
        onMouseMove={moveDrag}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onTouchStart={touchStart}
        onTouchEnd={touchEnd}
      >
        {!layout.nodes.length ? (
          <p className="eft-qt-empty">
            {level ? `No quests are open at level ${level}. Raise your level above, or turn on "Show locked quests".` : 'No quests to show.'}
          </p>
        ) : null}
        <div
          className="eft-qt-surface"
          style={{ width: layout.width, height: layout.height, transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}
        >
          {layout.lanes.map((lane, i) => (
            <div key={lane.trader} className={`eft-qt-lane${i % 2 ? ' eft-is-alt' : ''}`} style={{ top: lane.y, height: lane.height, width: layout.width }}>
              <span className="eft-qt-lane-name" style={{ width: LANE_LABEL_W }}>
                {lane.trader}
                <small>{lane.count}</small>
                {loyaltyTraders.has(lane.trader) ? (
                  <select
                    className="eft-input eft-qt-ll"
                    value={loyalty[lane.trader] || 1}
                    onChange={(e) => setLoyalty(lane.trader, Number(e.target.value))}
                    aria-label={`Your ${lane.trader} loyalty level`}
                    title="Your loyalty level with this trader (the same setting as on the Settings tab)"
                  >
                    {[1, 2, 3, 4].map((ll) => <option key={ll} value={ll}>LL{ll}</option>)}
                  </select>
                ) : null}
              </span>
            </div>
          ))}
          <svg className="eft-qt-edges" width={layout.width} height={layout.height}>
            {layout.edges.map((e) => {
              const a = nodeById.get(e.from);
              const b = nodeById.get(e.to);
              if (!a || !b) return null;
              const x1 = a.x + NODE_W;
              const y1 = a.y + NODE_H / 2;
              const x2 = b.x;
              const y2 = b.y + NODE_H / 2;
              const mid = (x1 + x2) / 2;
              const lit = selected && (e.from === selected || e.to === selected);
              const cross = !lit && a.quest.trader !== b.quest.trader;
              const cls = `eft-qt-edge${status.get(e.from) === 'done' ? ' eft-is-done' : ''}${lit ? ' eft-is-lit' : ''}${cross ? ' eft-is-cross' : ''}`;
              const anyOf = routesOf(b.quest).length > 1;
              return <path key={`${e.from}>${e.to}`} className={`${cls}${anyOf ? ' eft-is-anyof' : ''}`} d={`M${x1} ${y1} C${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`} />;
            })}
          </svg>
          {layout.nodes.map((n) => {
            const c = n.quest.counter && tree.counters[n.quest.counter.group];
            return (
              <QuestNode
                key={n.id}
                node={n}
                status={status.get(n.id)}
                selected={selected === n.id}
                onToggle={toggle}
                onOpen={openDetail}
                movedRef={movedRef}
                reasons={lockReasons(tree, status, doneSet, n.id, gates)}
                count={c ? { ...c, need: n.quest.counter.need, have: counterCount(tree, doneSet, n.quest.counter.group) } : null}
              />
            );
          })}
        </div>
        <div className="eft-qt-zoom">
          <button type="button" className="eft-btn eft-btn-sm" onClick={() => zoomBy(1.25)} aria-label="Zoom in">+</button>
          <button type="button" className="eft-btn eft-btn-sm" onClick={() => zoomBy(0.8)} aria-label="Zoom out">−</button>
          <button type="button" className="eft-btn eft-btn-sm" onClick={fitAll}>Fit</button>
        </div>
      </div>

      {detailId ? (
        <QuestDetail
          index={questIndex}
          questId={detailId}
          items={items}
          done={done}
          onToggleDone={onDetailToggle}
          unlock={detailUnlock}
          onOpen={setDetailId}
          onClose={() => setDetailId(null)}
        />
      ) : null}
    </div>
  );
}
