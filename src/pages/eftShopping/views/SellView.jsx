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
import { decodeScan, questHandIns, planSale, haveCountsFromScan } from '../eftSellLogic';
import barterSnapshot from '../data/barterSnapshot.json';
import itemNames from '../data/itemNames.json';

const NAMES = new Map(itemNames.rows.map((r) => [r[0], r[1]]));
const KIND_CLASS = { hideout: 'eft-is-info', quest: 'eft-is-quest', craft: 'eft-is-craft', barter: 'eft-is-trader' };
const MODE_LABEL = { pve: 'PvE', regular: 'PvP' };

// A made-up stash so the page can be seen before the bag scanner has sent a real one. Never saved.
const SAMPLE_SCAN = {
  at: '', mode: 'pve', shots: 3, sample: true,
  rows: [
    ['59faff1d86f7746c51718c9c', 2, 2], ['57347ca924597744596b4e71', 3, 1], ['59faf7ca86f7740dbe19f6c2', 1, 1],
    ['5734758f24597738025ee253', 4, 4], ['590de71386f774347051a052', 2, 2], ['590a3efd86f77437d351a25b', 3, 0],
    ['57347c5b245977448d35f6e1', 6, 6], ['57347c1124597737fb1379e3', 5, 2], ['59e35cbb86f7741778269d83', 4, 4],
    ['5d0378d486f77420421a5ff4', 2, 2], ['5734779624597737e04bf329', 3, 3], ['5d1b392c86f77425243e98fe', 2, 0],
    ['577e1c9d2459773cd707c525', 3, 3], ['5c13cef886f774072e618e82', 2, 2], ['5af0484c86f7740f02001f7f', 2, 2],
    ['544fb45d4bdc2dee738b4568', 3, 1, false],
  ].map(([itemId, count, fir, sure = true]) => ({ itemId, count, fir, sure })),
};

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

// The same split Each shows: found-in-raid copies to the flea when it pays more, the rest to the best trader.
function whereItGoes(rows) {
  const totals = new Map();
  const add = (where, rub) => { if (rub > 0) totals.set(where, (totals.get(where) || 0) + rub); };
  for (const r of rows) {
    const { flea, trader, vendor } = r.price;
    const toTrader = vendor || 'No trader';
    if (flea <= trader || (r.fir != null && r.sellFir === 0)) add(toTrader, r.sell * trader);
    else if (r.fir == null) add('Flea market', r.sell * flea);
    else { add('Flea market', r.sellFir * flea); add(toTrader, r.sellPlain * trader); }
  }
  return [...totals].sort((a, b) => b[1] - a[1]);
}

export default function SellView() {
  const {
    data, items, stations, levels, targets, disabled, inventory, stash, questsDone, profile, prefs, setPref,
    gameMode, setGameMode, priceOf, myCrafts, myBarters, update,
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

  const [sample, setSample] = useState(null);
  const scan = stash || sample;

  const [snapshot, setSnapshot] = useState(null);
  useEffect(() => {
    let live = true;
    import('../data/questTree.json').then((m) => { if (live) setSnapshot(m.default); });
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
  const plan = useMemo(() => (scan ? planSale({
    stash: scan.rows, hideoutRows, questRows, keeps, priceOf, nameOf: (id) => items[id]?.name || NAMES.get(id) || id,
  }) : null), [scan, hideoutRows, questRows, keeps, priceOf, items]);

  const undoFill = () => {
    update('inventory', stash.haveFill.prev);
    update('stash', (s) => ({ ...s, haveFill: { ...s.haveFill, undone: true } }));
  };

  const cell = (id) => <ItemCell item={items[id] || { id, name: nameOf(id) }} noAdd />;
  const help = (
    <>
      What in your stash is safe to sell. It holds back what your hideout still needs (the stations and goal levels on
      the Shopping List), what quests you have not finished take (minus items a quest gives you when you start it), and
      the keep numbers on <Link to="/EFTsh/mycrafts">My Crafts</Link>. Tick finished quests on the{' '}
      <Link to="/EFTsh/quests">Quest Tree</Link>. Only found-in-raid copies can go on the flea, so other copies are
      priced at the best trader. Flea prices are the 24-hour average, before the listing fee.
    </>
  );

  if (!scan) {
    return (
      <div className="eft-sell-page">
        <div className="eft-sell-main">
          <Panel title="Sell" help={help}>
            {arrival && !arrival.ok ? <div className="eft-banner eft-is-error">{arrival.error}</div> : null}
            <ol className="eft-sell-steps">
              <li>Open the <strong>EFT Bag Scan</strong> app on your PC.</li>
              <li>Use Tally mode and scan your stash a screen at a time.</li>
              <li>Press <strong>Send to Sell page</strong>. This page opens with your stash.</li>
            </ol>
            <div className="eft-sell-sample">
              <button type="button" className="eft-btn" onClick={() => setSample(SAMPLE_SCAN)}>Show a sample stash</button>
              <span className="eft-sell-where">See how the page works before you scan. Nothing is saved.</span>
            </div>
          </Panel>
        </div>
      </div>
    );
  }

  const fill = scan.haveFill;
  const when = scan.at ? new Date(scan.at).toLocaleString() : 'unknown time';
  const destinations = whereItGoes(plan.sell);

  return (
    <div className="eft-sell-page">
      <div className="eft-sell-main">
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
          {scan.sample ? (
            <div className="eft-banner">
              This is a sample stash, not yours. Scan your stash with the bag scanner to see your own.{' '}
              <button type="button" className="eft-btn eft-btn-sm" onClick={() => setSample(null)}>Hide the sample</button>
            </div>
          ) : null}
          <p className="eft-sell-meta">
            {scan.sample ? 'Sample' : `Scan from ${when}`}: {scan.rows.length} kinds of item from {scan.shots} screenshot{scan.shots === 1 ? '' : 's'}.
            {' '}{plan.sell.length} to sell, keep every copy of {plan.keep.length}
            {plan.unsure.length ? `, ${plan.unsure.length} the scanner was not sure of` : ''}.
            {snapshot ? '' : ' Loading quests…'}
          </p>
          {!scan.sample && scan.mode !== gameMode ? (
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
                      <td>{cell(r.itemId)}</td>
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
      </div>

      <aside className="eft-sell-rail">
        {destinations.length ? (
          <Panel title="Where it goes">
            <ul className="eft-sell-dest">
              {destinations.map(([where, rub]) => (
                <li key={where}><span>{where}</span><strong>{fmtRub(rub)}</strong></li>
              ))}
              <li className="eft-sell-dest-total"><span>Total</span><strong>{fmtRub(plan.total)}</strong></li>
            </ul>
          </Panel>
        ) : null}

        <Panel title="Keep all of these" collapsible minimize summary={`${plan.keep.length} items`} className="eft-sell-scroll">
          {plan.keep.length ? (
            <div className="eft-tablewrap">
              <table className="eft-table eft-sell-table">
                <thead><tr><th>Item</th><th>Have</th><th>Needed for</th></tr></thead>
                <tbody>
                  {plan.keep.map((r) => (
                    <tr key={r.itemId}>
                      <td>{cell(r.itemId)}</td>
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
          <Panel title="Check these yourself" collapsible minimize className="eft-sell-scroll eft-sell-warn" summary={`${plan.unsure.length} items`}>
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
      </aside>
    </div>
  );
}
