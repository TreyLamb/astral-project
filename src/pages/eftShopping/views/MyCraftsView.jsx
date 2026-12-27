// My Crafts (/EFTsh/mycrafts): the crafts and barters Trey runs, each with its own keep number (Trey, 2026-12-18:
// "give me a # place to set a threshold. it will be different per item-craft/barter"). The Sell page holds back what
// these keep. Math and search: eftKeepLists.js.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useEft } from '../eftContext';
import { Panel, ItemCell } from '../EftBits';
import { itemIcon } from '../eftApi';
import { buildCraftIndex } from '../eftCraftGraph';
import {
  barterSig, resolveCraft, resolveBarter, searchCrafts, searchBarters, keepCounts,
} from '../eftKeepLists';
import { UNMATCHED_KEEP_NOTES } from '../data/eftSeeds';
import StationPicker from './StationPicker';
import barterSnapshot from '../data/barterSnapshot.json';

const BARTERS = barterSnapshot.barters;

const craftTitle = (c) => c.outputs.map((o) => o.name).join(' + ');
const barterTitle = (b) => b.get?.name || b.id;

function Need({ itemId, name, count, tool }) {
  return (
    <span className={`eft-chip eft-mc-need${tool ? ' eft-is-tool' : ''}`} title={tool ? `${name} (tool: needed, not used up)` : name}>
      {itemId ? <img src={itemIcon(itemId)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} /> : null}
      {tool ? 'tool: ' : `${count || 1}× `}{name}
    </span>
  );
}

function KeepInput({ runs, onChange, label }) {
  return (
    <label className="eft-mc-keep" title="How many runs' worth of ingredients the Sell page keeps. Leave it blank to keep all of them.">
      <span>Keep for</span>
      <input
        className="eft-input"
        type="number"
        min="0"
        inputMode="numeric"
        placeholder="all"
        aria-label={`Runs to keep for ${label}`}
        value={runs ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : Math.max(0, Math.floor(Number(e.target.value)) || 0))}
      />
      <span>runs</span>
    </label>
  );
}

// One search bar for the page (Trey, 2026-12-27: "I NEED a search bar on this page"): every craft and barter in the
// game that makes, uses or needs as a tool what you type, each with what it takes, and your own lists below narrow to
// the same words.
function SearchHits({ title, hits, has, label, sub, needs, onAdd }) {
  return (
    <div className="eft-mc-hitgroup">
      <div className="eft-mc-hitgroup-title">{title} ({hits.length})</div>
      {hits.length ? (
        <ul className="eft-mc-hits">
          {hits.map((row) => (
            <li key={row.id}>
              <button type="button" className="eft-btn eft-btn-sm" disabled={has(row)} onClick={() => onAdd(row)}>
                {has(row) ? 'On your list' : '+ Add'}
              </button>
              <span className="eft-mc-hitname">{label(row)}</span>
              <span className="eft-mc-hitsub">{sub(row)}</span>
              <span className="eft-mc-needs">{needs(row)}</span>
            </li>
          ))}
        </ul>
      ) : <div className="eft-empty">None.</div>}
    </div>
  );
}

export default function MyCraftsView() {
  const { data, items, myCrafts, myBarters, update, showToast } = useEft();
  const craftIndex = useMemo(() => buildCraftIndex(data), [data]);

  const crafts = useMemo(() => (myCrafts || []).map((e) => ({ entry: e, craft: resolveCraft(craftIndex, e) })), [myCrafts, craftIndex]);
  const barters = useMemo(() => (myBarters || []).map((e) => ({ entry: e, barter: resolveBarter(BARTERS, e) })), [myBarters]);
  const keeps = useMemo(() => [...keepCounts({
    crafts: crafts.filter((c) => c.craft).map((c) => ({ craft: c.craft, runs: c.entry.runs })),
    barters: barters.filter((b) => b.barter).map((b) => ({ barter: b.barter, runs: b.entry.runs })),
  }).values()].sort((a, b) => a.name.localeCompare(b.name)), [crafts, barters]);

  const setRuns = (key, id, runs) => update(key, (prev) => prev.map((e) => (e.id === id ? { ...e, runs } : e)));
  const remove = (key, id, name) => {
    update(key, (prev) => prev.filter((e) => e.id !== id));
    showToast(`Removed ${name}`);
  };
  const addCraft = (c) => update('myCrafts', (prev) => [...prev, { id: c.id, runs: null }]);
  const addBarter = (b) => update('myBarters', (prev) => [...prev, { id: b.id, sig: barterSig(b), runs: null }]);
  const [q, setQ] = useState('');
  const searching = q.trim().length >= 2;
  const craftHits = useMemo(() => (searching ? searchCrafts(craftIndex, q, Infinity) : []), [craftIndex, q, searching]);
  const barterHits = useMemo(() => (searching ? searchBarters(BARTERS, q, Infinity) : []), [q, searching]);
  const shownCrafts = useMemo(() => {
    if (!searching) return crafts;
    const hit = new Set(searchCrafts({ crafts: crafts.map((c) => c.craft).filter(Boolean) }, q, Infinity));
    return crafts.filter((c) => hit.has(c.craft));
  }, [crafts, q, searching]);
  const shownBarters = useMemo(() => {
    if (!searching) return barters;
    const hit = new Set(searchBarters(barters.map((b) => b.barter).filter(Boolean), q, Infinity));
    return barters.filter((b) => hit.has(b.barter));
  }, [barters, q, searching]);
  const hasCraft = (c) => crafts.some((x) => x.entry.id === c.id);
  const hasBarter = (b) => barters.some((x) => x.barter?.id === b.id);

  const help = (
    <>
      The crafts and barters you run. Each one has its own number: how many runs&apos; worth of ingredients the{' '}
      <Link to="/EFTsh/sell">Sell</Link> page keeps back. A blank number keeps every copy until you set it. A tool is
      needed but not used up, so one copy is kept however many runs. You can also star a craft or barter on{' '}
      <Link to="/EFTsh/uses">Item Uses</Link>.
    </>
  );

  return (
    <>
      <StationPicker craftIndex={craftIndex} />
      <Panel title="Search crafts and barters">
        <div className="eft-mc-add">
          <input className="eft-input" type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Item or product name, e.g. Magnet" aria-label="Search crafts and barters" />
        </div>
        {searching ? (
          <>
            <SearchHits title="Crafts" hits={craftHits} has={hasCraft} label={craftTitle} onAdd={addCraft}
              sub={(c) => `${c.stationName} ${c.level}`}
              needs={(c) => <>{c.inputs.map((i) => <Need key={`i${i.itemId || i.name}`} {...i} />)}{c.tools.map((t) => <Need key={`t${t.itemId || t.name}`} {...t} tool />)}</>} />
            <SearchHits title="Barters" hits={barterHits} has={hasBarter} label={barterTitle} onAdd={addBarter}
              sub={(b) => `${b.trader} LL${b.level}`}
              needs={(b) => (b.give || []).map((g) => <Need key={g.itemId || g.name} {...g} />)} />
          </>
        ) : <div className="eft-empty">Type at least 2 letters. Your lists below narrow to the same search.</div>}
      </Panel>

      <Panel title="My Crafts" help={help}>
        <div className="eft-mc-list">
          {shownCrafts.map(({ entry, craft }) => (craft ? (
            <div key={entry.id} className="eft-mc-row">
              <ItemCell item={items[craft.outputs[0]?.itemId] || { id: craft.outputs[0]?.itemId, name: craftTitle(craft) }} noAdd
                sub={`${craft.stationName} ${craft.level}`} />
              <KeepInput runs={entry.runs} label={craftTitle(craft)} onChange={(runs) => setRuns('myCrafts', entry.id, runs)} />
              <div className="eft-mc-needs">
                {craft.inputs.map((i) => <Need key={`i${i.itemId || i.name}`} {...i} />)}
                {craft.tools.map((t) => <Need key={`t${t.itemId || t.name}`} {...t} tool />)}
                {entry.from ? <span className="eft-mc-from">{entry.from}</span> : null}
              </div>
              <button type="button" className="eft-iconbtn" onClick={() => remove('myCrafts', entry.id, craftTitle(craft))} aria-label={`Remove ${craftTitle(craft)}`}>×</button>
            </div>
          ) : (
            <div key={entry.id} className="eft-mc-row eft-is-missing">
              <span className="eft-mc-gone">Not in the current game data</span>
              <span className="eft-mc-from">{entry.from || entry.id}</span>
              <button type="button" className="eft-iconbtn" onClick={() => remove('myCrafts', entry.id, 'that craft')} aria-label="Remove">×</button>
            </div>
          )))}
          {!shownCrafts.length ? <div className="eft-empty">{searching && crafts.length ? 'None of yours match.' : 'No crafts yet. Search above to add one.'}</div> : null}
        </div>
      </Panel>

      <Panel title="My Barters">
        <div className="eft-mc-list">
          {shownBarters.map(({ entry, barter }) => (barter ? (
            <div key={entry.id} className="eft-mc-row">
              <ItemCell item={items[barter.get?.itemId] || { id: barter.get?.itemId, name: barterTitle(barter) }} noAdd
                sub={`${barter.trader} LL${barter.level}`} />
              <KeepInput runs={entry.runs} label={barterTitle(barter)} onChange={(runs) => setRuns('myBarters', entry.id, runs)} />
              <div className="eft-mc-needs">
                <span className="eft-mc-pay">You pay</span>
                {(barter.give || []).map((g) => <Need key={g.itemId || g.name} {...g} />)}
                {entry.from ? <span className="eft-mc-from">{entry.from}</span> : null}
              </div>
              <button type="button" className="eft-iconbtn" onClick={() => remove('myBarters', entry.id, barterTitle(barter))} aria-label={`Remove ${barterTitle(barter)}`}>×</button>
            </div>
          ) : (
            <div key={entry.id} className="eft-mc-row eft-is-missing">
              <span className="eft-mc-gone">Not in the current barter data</span>
              <span className="eft-mc-from">{entry.from || entry.id}</span>
              <button type="button" className="eft-iconbtn" onClick={() => remove('myBarters', entry.id, 'that barter')} aria-label="Remove">×</button>
            </div>
          )))}
          {!shownBarters.length ? <div className="eft-empty">{searching && barters.length ? 'None of yours match.' : 'No barters yet. Search above to add one.'}</div> : null}
        </div>
      </Panel>

      <Panel title="What these keep" collapsible minimize summary={`${keeps.length} items`}>
        {keeps.length ? (
          <div className="eft-tablewrap">
            <table className="eft-table eft-mc-table">
              <thead><tr><th>Item</th><th>Keep</th><th>For</th></tr></thead>
              <tbody>
                {keeps.map((k) => (
                  <tr key={k.itemId || k.name}>
                    <td><ItemCell item={items[k.itemId] || { id: k.itemId, name: k.name }} noAdd /></td>
                    <td className="eft-num-cell">{k.keep === Infinity ? 'all' : k.keep}</td>
                    <td>{[...new Set(k.for.map((f) => `${f.label}${f.tool ? ' (tool)' : ''}`))].join(' · ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="eft-empty">Nothing kept yet.</div>}
      </Panel>

      {UNMATCHED_KEEP_NOTES.length ? (
        <Panel title="Notes from your lists with no current recipe" collapsible minimize defaultOpen={false}
          summary={`${UNMATCHED_KEEP_NOTES.length} notes`}>
          <ul className="eft-mc-notes">
            {UNMATCHED_KEEP_NOTES.map((n) => <li key={n}>{n}</li>)}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}
