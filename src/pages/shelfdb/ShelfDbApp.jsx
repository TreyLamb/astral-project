import { useEffect, useMemo, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import HubLink from '../../components/HubLink';
import itemsData from './data/items.json';
import storesData from './data/stores.json';
import { rankOffers, UNIT_LABEL } from './engine/units.js';
import './ShelfDb.css';

const COMPARE_KEY = 'sdb_compare_v1';
const money = (n) => (n == null ? '—' : `$${n.toFixed(n < 1 ? 3 : 2)}`);

function loadCompare() {
  try {
    const saved = JSON.parse(localStorage.getItem(COMPARE_KEY));
    if (saved?.rows?.length) return saved;
  } catch { /* private mode or bad JSON: start blank */ }
  return { itemId: 'motor-oil-5w30-syn', rows: [{ store: '', price: '', size: '' }, { store: '', price: '', size: '' }] };
}

function CompareView() {
  const [state, setState] = useState(loadCompare);
  const item = itemsData.items.find((i) => i.id === state.itemId) ?? itemsData.items[0];
  const unit = item.compareUnit;

  useEffect(() => {
    try { localStorage.setItem(COMPARE_KEY, JSON.stringify(state)); } catch { /* not critical */ }
  }, [state]);

  const filled = state.rows
    .map((r, i) => ({ ...r, row: i, price: Number(r.price) }))
    .filter((r) => r.size.trim() && r.price > 0);
  const ranked = rankOffers(filled, unit);
  const setRow = (i, patch) => setState((s) => ({ ...s, rows: s.rows.map((r, k) => (k === i ? { ...r, ...patch } : r)) }));

  return (
    <section className="sdb-panel">
      <h2>Which size or store is cheaper?</h2>
      <p className="sdb-dim">
        Type what's on the shelf tags. Every option is turned into the price per {UNIT_LABEL[unit]} so a single bottle,
        a big jug and a multipack can be compared fairly.
      </p>
      <label className="sdb-field">
        <span>Item</span>
        <select value={item.id} onChange={(e) => setState((s) => ({ ...s, itemId: e.target.value }))}>
          {itemsData.categories.map((c) => (
            <optgroup key={c.id} label={c.name}>
              {itemsData.items.filter((i) => i.category === c.id).map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <p className="sdb-dim sdb-small">Sizes like: {item.typicalSizes.join(', ')}</p>

      <div className="sdb-rows">
        {state.rows.map((r, i) => (
          <div className="sdb-row" key={i}>
            <input placeholder="Store" value={r.store} onChange={(e) => setRow(i, { store: e.target.value })} />
            <input placeholder="Price" inputMode="decimal" value={r.price} onChange={(e) => setRow(i, { price: e.target.value })} />
            <input placeholder={`Size, e.g. ${item.typicalSizes[0]}`} value={r.size} onChange={(e) => setRow(i, { size: e.target.value })} />
            <button type="button" className="sdb-x" aria-label="Remove row"
              onClick={() => setState((s) => ({ ...s, rows: s.rows.length > 1 ? s.rows.filter((_, k) => k !== i) : s.rows }))}>✕</button>
          </div>
        ))}
      </div>
      <button type="button" className="sdb-btn" onClick={() => setState((s) => ({ ...s, rows: [...s.rows, { store: '', price: '', size: '' }] }))}>
        + Add another
      </button>

      {ranked.length > 0 && (
        <ol className="sdb-ranked">
          {ranked.map((o) => (
            <li key={o.row} className={o.overCheapest === 0 ? 'sdb-best' : ''}>
              <strong>{o.store || `Option ${o.row + 1}`}</strong> · {o.size} at {money(o.price)}
              <span className="sdb-unit">
                {o.unitPrice == null
                  ? `can't read "${o.size}" as ${UNIT_LABEL[unit]}`
                  : `${money(o.unitPrice)} per ${UNIT_LABEL[unit]}${o.overCheapest > 0 ? ` · ${Math.round(o.overCheapest * 100)}% more` : ' · cheapest'}`}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function ItemsView() {
  return (
    <section className="sdb-panel">
      <h2>Tracked items ({itemsData.items.length})</h2>
      <p className="sdb-dim">Starter list. No prices have been collected yet; each item will get a price history per store.</p>
      {itemsData.categories.map((c) => (
        <div key={c.id} className="sdb-group">
          <h3>{c.name}</h3>
          <ul className="sdb-list">
            {itemsData.items.filter((i) => i.category === c.id).map((i) => (
              <li key={i.id}>
                <div className="sdb-li-top"><strong>{i.name}</strong><span className="sdb-chip">per {UNIT_LABEL[i.compareUnit]}</span></div>
                <div className="sdb-dim sdb-small">Counts as the same item when: {i.match.join('; ')}</div>
                {i.notes && <div className="sdb-dim sdb-small">{i.notes}</div>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function StoresView() {
  const byKind = useMemo(() => {
    const m = new Map();
    for (const s of storesData.stores) m.set(s.kind, [...(m.get(s.kind) ?? []), s]);
    return [...m.entries()];
  }, []);
  return (
    <section className="sdb-panel">
      <h2>Candidate stores ({storesData.stores.length})</h2>
      <p className="sdb-dim">Around Orem. You pick the ones you actually shop at; addresses are shown only where a source confirmed them.</p>
      {byKind.map(([kind, list]) => (
        <div key={kind} className="sdb-group">
          <h3>{kind.replace('-', ' ')}</h3>
          <ul className="sdb-list">
            {list.map((s) => (
              <li key={s.id}>
                <div className="sdb-li-top">
                  <strong>{s.name}</strong>
                  {s.membership && <span className="sdb-chip">membership</span>}
                </div>
                <div className="sdb-dim sdb-small">{s.address ?? 'Address not verified yet'}</div>
                <div className="sdb-dim sdb-small">Price data: {s.source}</div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function ShelfDbApp() {
  return (
    <div className="sdb-app">
      <header className="sdb-bar">
        <HubLink className="sdb-hub" />
        <h1>ShelfDB</h1>
        <nav className="sdb-tabs">
          <NavLink to="/shelfdb/compare">Compare</NavLink>
          <NavLink to="/shelfdb/items">Items</NavLink>
          <NavLink to="/shelfdb/stores">Stores</NavLink>
        </nav>
      </header>
      <p className="sdb-banner">Early build: price history collection hasn't started yet.</p>
      <Routes>
        <Route index element={<Navigate to="compare" replace />} />
        <Route path="compare" element={<CompareView />} />
        <Route path="items" element={<ItemsView />} />
        <Route path="stores" element={<StoresView />} />
        <Route path="*" element={<Navigate to="compare" replace />} />
      </Routes>
    </div>
  );
}
