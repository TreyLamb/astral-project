// Sell (/EFTsh/sell): what in the scanned stash is safe to sell, and what it is worth. The bag scanner
// (trey-ops/eft/eftscan, "Send to Sell page") opens this page with the stash in the link; the rules are in
// eftSellLogic.js. The quests you have finished come from the Quest Tree, the hideout goals from the Shopping List,
// the keep numbers from My Crafts.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useEft } from '../eftContext';
import { Panel, ItemCell, fmtRub } from '../EftBits';
import { buildCraftIndex } from '../eftCraftGraph';
import { buildQuestTree } from '../eftQuestTree';
import { pendingLevels, buildShoppingList } from '../eftHideoutLogic';
import { keepCounts, resolveCraft, resolveBarter } from '../eftKeepLists';
import { decodeScan, questHandIns, planSale, haveCountsFromScan, storageKindOf } from '../eftSellLogic';
import { loadSpaceIndex } from '../eftSpaceLogic';
import gearCatalog from '../data/gearCatalog.json';
import barterSnapshot from '../data/barterSnapshot.json';
import itemNames from '../data/itemNames.json';

const NAMES = new Map(itemNames.rows.map((r) => [r[0], r[1]]));
const KIND_CLASS = { hideout: 'eft-is-info', quest: 'eft-is-quest', craft: 'eft-is-craft', barter: 'eft-is-trader', saved: 'eft-is-fir' };
const MODE_LABEL = { pve: 'PvE', regular: 'PvP' };

function Reasons({ reasons }) {
  return (
    <div className="eft-sell-reasons">
      {reasons.map((r, i) => (
        <span key={`${r.label}-${i}`} className={`eft-chip ${KIND_CLASS[r.kind] || ''}${r.count ? '' : ' eft-is-toggled-off'}`}
          title={r.note || (r.plant ? 'You plant this one during the quest' : undefined)}>
          {r.label}{r.count ? ` ×${r.count}` : `: ${r.note}`}{r.all ? ' (keep all)' : ''}
        </span>
      ))}
    </div>
  );
}

// Trey, 2026-12-27: "just make it save x and i enter x and hit save". Copies saved here are held back on top of
// everything else; 0 or blank clears it.
function SaveCount({ saved, onSave }) {
  const [x, setX] = useState(saved ? String(saved) : '');
  const n = Math.max(0, Math.floor(Number(x)) || 0);
  return (
    <form className="eft-sell-save" onSubmit={(e) => { e.preventDefault(); onSave(n); }}>
      <span>Save</span>
      <input className="eft-input" type="number" min="0" inputMode="numeric" value={x} onChange={(e) => setX(e.target.value)} aria-label="Copies to save" />
      <button type="submit" className="eft-btn eft-btn-sm" disabled={n === (saved || 0)}>Save</button>
    </form>
  );
}

function Each({ row }) {
  const { flea, trader, vendor } = row.price;
  const atTrader = trader ? <>{fmtRub(trader)} <span className="eft-sell-where">{vendor}</span></> : <span className="eft-sell-where">no trader buys it</span>;
  if (row.fir != null && row.sellFir === 0) return atTrader;
  if (flea <= trader) return atTrader;
  const atFlea = <>{fmtRub(flea)} <span className="eft-sell-where">flea</span></>;
  // Found-in-raid copies to the flea, the rest to a trader.
  if (row.fir != null && row.sellPlain > 0) {
    return <>{row.sellFir} × {atFlea}<div>{row.sellPlain} × {atTrader}</div></>;
  }
  return atFlea;
}

export default function SellView() {
  const {
    data, items, stations, levels, targets, disabled, inventory, stash, questsDone, profile, prefs, setPref,
    gameMode, setGameMode, priceOf, myCrafts, myBarters, sellSaves, update,
  } = useEft();
  const location = useLocation();
  const navigate = useNavigate();

  // Read once, when the scanner opens the page; the link is then cleared so a reload does not apply it again.
  const [arrival] = useState(() => (window.location.hash.startsWith('#scan=') ? decodeScan(window.location.hash) : null));
  useEffect(() => {
    if (!arrival) return;
    if (arrival.ok) update('stash', { ...arrival.scan, receivedAt: Date.now(), haveFill: null });
    navigate(location.pathname, { replace: true });
  }, [arrival, update, navigate, location.pathname]);

  const [snapshot, setSnapshot] = useState(null);
  useEffect(() => {
    let live = true;
    import('../data/questTree.json').then((m) => { if (live) setSnapshot(m.default); });
    return () => { live = false; };
  }, []);

  // Bags, rigs and cases are told apart by category, so the list waits for the category data.
  const [storageKind, setStorageKind] = useState(null);
  useEffect(() => {
    let live = true;
    loadSpaceIndex().then((space) => { if (live) setStorageKind(() => storageKindOf(space.containers, gearCatalog.items)); });
    return () => { live = false; };
  }, []);

  const collector = prefs.sellCollector !== false;
  const lightkeeper = prefs.sellLightkeeper !== false;
  const questRows = useMemo(() => {
    if (!snapshot) return [];
    const done = new Set(questsDone || []);
    const tree = buildQuestTree(snapshot, { mode: gameMode, faction: profile?.faction || null });
    return questHandIns(tree.quests.filter((q) => !done.has(q.id)), { collector, lightkeeper });
  }, [snapshot, questsDone, gameMode, profile?.faction, collector, lightkeeper]);

  const hideoutRows = useMemo(() => buildShoppingList(
    pendingLevels(stations, { levels, targets, disabled, scope: 'all', soloStation: null }), items, {},
  ).rows, [stations, levels, targets, disabled, items]);

  const craftIndex = useMemo(() => buildCraftIndex(data), [data]);
  const keeps = useMemo(() => keepCounts({
    crafts: (myCrafts || []).map((e) => ({ craft: resolveCraft(craftIndex, e), runs: e.runs })).filter((c) => c.craft),
    barters: (myBarters || []).map((e) => ({ barter: resolveBarter(barterSnapshot.barters, e), runs: e.runs })).filter((b) => b.barter),
  }), [myCrafts, myBarters, craftIndex]);

  // Fill the hideout "have" counts from a scan that just arrived, once the hideout data has loaded.
  const filled = useRef(false);
  useEffect(() => {
    if (filled.current || !arrival?.ok || !stations.length) return;
    filled.current = true;
    const { next, changed } = haveCountsFromScan(arrival.scan, hideoutRows, inventory);
    if (changed.length) update('inventory', next);
    update('stash', (s) => (s ? { ...s, haveFill: { changed: changed.length, prev: inventory } } : s));
  }, [arrival, stations.length, hideoutRows, inventory, update]);

  const nameOf = (id) => items[id]?.name || NAMES.get(id) || id;
  const plan = useMemo(() => (stash && storageKind ? planSale({
    stash: stash.rows, hideoutRows, questRows, keeps, priceOf, nameOf: (id) => items[id]?.name || NAMES.get(id) || id, storageKind,
    saves: sellSaves || {},
  }) : null), [stash, hideoutRows, questRows, keeps, priceOf, items, storageKind, sellSaves]);

  const undoFill = () => {
    update('inventory', stash.haveFill.prev);
    update('stash', (s) => ({ ...s, haveFill: { ...s.haveFill, undone: true } }));
  };

  const saveCount = (id, n) => update('sellSaves', (prev) => {
    const next = { ...(prev || {}) };
    if (n > 0) next[id] = n; else delete next[id];
    return next;
  });
  const cell = (id) => <ItemCell item={items[id] || { id, name: nameOf(id) }} noAdd />;
  const savedCell = (id) => (
    <>
      {cell(id)}
      <SaveCount key={sellSaves?.[id] || 0} saved={sellSaves?.[id] || 0} onSave={(n) => saveCount(id, n)} />
    </>
  );
  const help = (
    <>
      What in your stash is safe to sell. It holds back what your hideout still needs (the stations and goal levels on
      the Shopping List), what quests you have not finished take (minus items a quest gives you when you start it), and
      the keep numbers on <Link to="/EFTsh/mycrafts">My Crafts</Link>, and any copies you save with Save under an item. Tick finished quests on the{' '}
      <Link to="/EFTsh/quests">Quest Tree</Link>. Only found-in-raid copies can go on the flea, so other copies are
      priced at the best trader. Flea prices are the 24-hour average, before the listing fee.
    </>
  );

  if (!stash) {
    return (
      <Panel title="Sell" help={help}>
        {arrival && !arrival.ok ? <div className="eft-banner eft-is-error">{arrival.error}</div> : null}
        <ol className="eft-sell-steps">
          <li>Open the <strong>EFT Bag Scan</strong> app on your PC.</li>
          <li>Use Tally mode and scan your stash a screen at a time, or press <strong>Add screenshot files</strong> on the Tally tab to add screenshots you saved.</li>
          <li>Press <strong>Send to Sell page</strong>. This page opens with your stash.</li>
        </ol>
      </Panel>
    );
  }

  if (!plan) return <Panel title="Sell" help={help}><div className="eft-empty">Loading…</div></Panel>;

  const fill = stash.haveFill;
  const when = stash.at ? new Date(stash.at).toLocaleString() : 'unknown time';

  return (
    <>
      <Panel
        title={`Sell: ${fmtRub(plan.total)} to sell`}
        help={help}
        actions={(
          <>
            <label className="eft-sell-switch" title="Collector: Fence's 44 found-in-raid collectibles">
              <input type="checkbox" checked={collector} onChange={(e) => setPref('sellCollector', e.target.checked)} />
              Keep Collector items
            </label>
            <label className="eft-sell-switch" title="The Lightkeeper's quests">
              <input type="checkbox" checked={lightkeeper} onChange={(e) => setPref('sellLightkeeper', e.target.checked)} />
              Keep Lightkeeper items
            </label>
          </>
        )}
      >
        {arrival && !arrival.ok ? <div className="eft-banner eft-is-error">{arrival.error}</div> : null}
        <p className="eft-sell-meta">
          Scan from {when}: {stash.rows.length} kinds of item from {stash.shots} screenshot{stash.shots === 1 ? '' : 's'}.
          {' '}{plan.sell.length} to sell, keep every copy of {plan.keep.length}
          {plan.unsure.length ? `, ${plan.unsure.length} the scanner was not sure of` : ''}.
          {snapshot ? '' : ' Loading quests…'}
        </p>
        {plan.skipped.length ? (
          <p className="eft-sell-meta">Left out, since bags, rigs and cases are never sold: {plan.skipped.map((r) => r.name).join(', ')}.</p>
        ) : null}
        {stash.mode !== gameMode ? (
          <div className="eft-banner">
            This scan used {MODE_LABEL[stash.mode]} prices and the page is on {MODE_LABEL[gameMode]}.{' '}
            <button type="button" className="eft-btn eft-btn-sm" onClick={() => setGameMode(stash.mode)}>Switch to {MODE_LABEL[stash.mode]}</button>
          </div>
        ) : null}
        {fill && !fill.undone ? (
          <div className="eft-banner">
            {fill.changed
              ? `Filled your hideout "have" counts for ${fill.changed} item${fill.changed === 1 ? '' : 's'} from this scan (only items the scanner was sure of). `
              : 'Your hideout "have" counts already matched this scan. '}
            {fill.changed ? <button type="button" className="eft-btn eft-btn-sm" onClick={undoFill}>Undo</button> : null}
          </div>
        ) : null}

        {plan.sell.length ? (
          <div className="eft-tablewrap">
            <table className="eft-table eft-sell-table">
              <thead><tr><th>Item</th><th>Sell</th><th>Each</th><th>Worth</th><th>Keeping back</th></tr></thead>
              <tbody>
                {plan.sell.map((r) => (
                  <tr key={r.itemId}>
                    <td>{savedCell(r.itemId)}</td>
                    <td className="eft-num-cell">
                      {r.sell}{r.keep ? <span className="eft-sell-where"> of {r.have}</span> : null}
                      {r.fir != null ? <div className="eft-sell-where">{r.sellFir} found in raid</div> : null}
                    </td>
                    <td className="eft-num-cell"><Each row={r} /></td>
                    <td className="eft-num-cell">{r.value ? fmtRub(r.value) : '—'}</td>
                    <td>{r.keep || r.reasons.length ? <Reasons reasons={r.reasons} /> : <span className="eft-sell-where">nothing needs it</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="eft-empty">Nothing in this scan is safe to sell.</div>}
      </Panel>

      <Panel title="Keep all of these" collapsible minimize defaultOpen={false} summary={`${plan.keep.length} items`}>
        {plan.keep.length ? (
          <div className="eft-tablewrap">
            <table className="eft-table eft-sell-table">
              <thead><tr><th>Item</th><th>Have</th><th>Needed for</th></tr></thead>
              <tbody>
                {plan.keep.map((r) => (
                  <tr key={r.itemId}>
                    <td>{savedCell(r.itemId)}</td>
                    <td className="eft-num-cell">{r.have}</td>
                    <td><Reasons reasons={r.reasons} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="eft-empty">Nothing.</div>}
      </Panel>

      {plan.unsure.length ? (
        <Panel title="Check these yourself" collapsible minimize summary={`${plan.unsure.length} items`}>
          <p className="eft-sell-meta">
            The scanner was not sure what these are, so they are not on the sell list and did not change your have counts.
          </p>
          <div className="eft-tablewrap">
            <table className="eft-table eft-sell-table">
              <thead><tr><th>Scanner&apos;s best guess</th><th>Count</th><th>Found in raid</th></tr></thead>
              <tbody>
                {plan.unsure.map((r) => (
                  <tr key={r.itemId}>
                    <td>{cell(r.itemId)}</td>
                    <td className="eft-num-cell">{r.count}</td>
                    <td className="eft-sell-where">{r.fir == null ? 'not read' : r.fir}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : null}
    </>
  );
}
