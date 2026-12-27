// Sell (/EFTsh/sell): what in the scanned stash is safe to sell, and what it is worth. The bag scanner
// (trey-ops/eft/eftscan, "Send to Sell page") opens this page with the stash in the link; the rules are in
// eftSellLogic.js. The quests you have finished come from the Quest Tree, the hideout goals from the Shopping List,
// the keep numbers from My Crafts. Stash screenshots can also be dropped straight on this page (SellShots).
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useEft } from '../eftContext';
import { Panel, ItemCell, MineStar, fmtRub } from '../EftBits';
import { buildCraftIndex } from '../eftCraftGraph';
import { buildQuestTree } from '../eftQuestTree';
import { pendingLevels, buildShoppingList } from '../eftHideoutLogic';
import { keepCounts, resolveCraft, resolveBarter, usesByItem, barterSig } from '../eftKeepLists';
import { decodeScan, questHandIns, planSale, haveCountsFromScan, storageKindOf } from '../eftSellLogic';
import { loadSpaceIndex } from '../eftSpaceLogic';
import { buildNameIndex, toScanRows } from '../eftStashRead';
import { imagesFrom } from '../map/questScreenshot';
import gearCatalog from '../data/gearCatalog.json';
import barterSnapshot from '../data/barterSnapshot.json';
import itemNames from '../data/itemNames.json';

const NAMES = new Map(itemNames.rows.map((r) => [r[0], r[1]]));
const KIND_CLASS = { hideout: 'eft-is-info', quest: 'eft-is-quest', craft: 'eft-is-craft', barter: 'eft-is-trader' };
const MODE_LABEL = { pve: 'PvE', regular: 'PvP' };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Stash screenshots read in the browser (Trey, 2026-12-25: "the sell page also needs a method to just opload
// screenshots en-mass the same as the quest page"), the quest page's Fill from screenshots on this page: each paste
// adds to the list, a wrong picture comes off with ×, and nothing changes until "Use these screenshots".
function SellShots({ shots, reading, message, onImages, onRemove, onUse, onClear }) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const labels = shots.flatMap((s) => s.labels || []);
  return (
    <div className="eft-qt-shot">
      <div
        className={`eft-qt-shot-drop${dragging ? ' eft-is-on' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = imagesFrom(e.dataTransfer); if (f.length) onImages(f); }}
      >
        {reading ? <span className="eft-qt-shot-status">{reading}</span> : (
          <>
            <span>
              Screenshot your stash in game a screen at a time, then press <b>Ctrl+V</b>, drop the screenshots here, or
              choose them. Each one adds to the list. Two screenshots that show the same items count them twice.
            </span>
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
      {message ? <div className={`eft-qt-shot-msg${message.error ? ' eft-is-bad' : ''}`}>{message.text}</div> : null}
      {shots.length ? (
        <>
          <ul className="eft-qt-shot-list" aria-label="Screenshots read">
            {shots.map((s) => (
              <li key={s.id}>
                {s.name}: {s.labels ? plural(s.labels.filter((l) => l.lookup).length, 'item') : 'no stash grid found'}
                <button type="button" className="eft-qt-shot-x" onClick={() => onRemove(s.id)} aria-label={`Remove ${s.name}`} title="Remove this screenshot">×</button>
              </li>
            ))}
          </ul>
          <div className="eft-qt-shot-actions">
            <button type="button" className="eft-btn eft-btn-sm" disabled={!labels.length || !!reading} onClick={onUse}>
              Use {shots.length === 1 ? 'this screenshot' : `these ${shots.length} screenshots`}
            </button>
            <span className="eft-qt-shot-plan">This replaces the scan below. Found in raid is not read from screenshots.</span>
            <button type="button" className="eft-btn eft-btn-sm" onClick={onClear}>Clear list</button>
          </div>
        </>
      ) : null}
    </div>
  );
}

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

// "Save for" under each item (Trey, 2026-12-27: "There's nothing made for marking what common barters/crafts i want
// saved for"): the crafts and barters that use it, starred onto My Crafts from here. A new star keeps every copy until
// its number is set on My Crafts, the same as a star on Item Uses.
function SaveFor({ uses, craftOn, barterOn, onCraft, onBarter }) {
  const rows = [
    ...uses.crafts.map((u) => ({
      key: `c${u.craft.id}`, on: craftOn(u.craft), toggle: () => onCraft(u.craft), what: 'craft',
      text: `${u.tool ? 'Tool for' : `${u.count}× into`} ${u.craft.outputs.map((o) => o.name).join(' + ')}`,
      where: `${u.craft.stationName} ${u.craft.level}`, sort: `0${u.craft.stationName}${u.craft.level}`,
    })),
    ...uses.barters.map((u) => ({
      key: `b${u.barter.id}`, on: barterOn(u.barter), toggle: () => onBarter(u.barter), what: 'barter',
      text: `Pay ${u.count}× for ${u.barter.get?.name}`,
      where: `${u.barter.trader} LL${u.barter.level}`, sort: `1${u.barter.trader}${u.barter.level}`,
    })),
  ].sort((a, b) => (b.on - a.on) || a.sort.localeCompare(b.sort));
  return (
    <ul className="eft-sell-savefor">
      {rows.map((r) => (
        <li key={r.key}>
          <MineStar on={r.on} onClick={r.toggle} what={r.what} />
          <span>{r.text}</span>
          <span className="eft-sell-where">{r.where}</span>
        </li>
      ))}
    </ul>
  );
}

// "nothing needs it" read as "the game has no use for it" when it meant "nothing on your lists holds it back"
// (Trey, 2026-12-27, on Magnet: "magnet is part of a craft. it says its not used for anything").
function NotKept({ uses }) {
  const n = (k, word) => (k ? `${k} ${word}${k === 1 ? '' : 's'}` : null);
  const used = [n(uses?.crafts.length, 'craft'), n(uses?.barters.length, 'barter')].filter(Boolean).join(', ');
  return <span className="eft-sell-where">{used ? `not kept: used in ${used}, none on My Crafts or your hideout and quest lists` : 'no craft or barter uses it, and your hideout and quests do not need it'}</span>;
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
    gameMode, setGameMode, priceOf, myCrafts, myBarters, update, showToast,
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

  // --- stash screenshots ---------------------------------------------------------------------------------------------
  const nameIndex = useMemo(() => buildNameIndex(itemNames.rows), []);
  const [shots, setShots] = useState([]);
  const [shotReading, setShotReading] = useState('');
  const [shotMsg, setShotMsg] = useState(null);
  const shotId = useRef(0);
  const readShots = useCallback(async (files) => {
    setShotMsg(null);
    try {
      const { readStashScreenshots } = await import('../stashOcr');
      const read = await readStashScreenshots(files, nameIndex, (p) => setShotReading(
        p.loading ? 'Loading the text reader (about 20 MB the first time)…' : `Reading screenshot ${p.shot} of ${p.of}…`,
      ));
      setShots((prev) => [...prev, ...read.map((r) => { shotId.current += 1; return { ...r, id: shotId.current }; })]);
      const none = read.filter((r) => !r.labels).length;
      if (none) setShotMsg({ error: true, text: `${plural(none, 'screenshot')} showed no stash grid. Are they screenshots of your stash?` });
    } catch (err) {
      setShotMsg({ error: true, text: `Could not read those images (${err?.message || err}).` });
    } finally {
      setShotReading('');
    }
  }, [nameIndex]);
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
  }) : null), [stash, hideoutRows, questRows, keeps, priceOf, items, storageKind]);

  const undoFill = () => {
    update('inventory', stash.haveFill.prev);
    update('stash', (s) => ({ ...s, haveFill: { ...s.haveFill, undone: true } }));
  };

  const applyShots = () => {
    const { rows, unread } = toScanRows(shots.flatMap((sh) => sh.labels || []), (id) => !!priceOf(id));
    const scan = { at: new Date().toISOString(), mode: gameMode, shots: shots.length, rows };
    const { next, changed } = haveCountsFromScan(scan, hideoutRows, inventory);
    if (changed.length) update('inventory', next);
    update('stash', { ...scan, receivedAt: Date.now(), haveFill: { changed: changed.length, prev: inventory } });
    setShots([]);
    setShotMsg({ text: `Read ${plural(rows.reduce((n, r) => n + r.count, 0), 'item')}${unread.length ? `; ${plural(unread.length, 'label')} named no item and ${unread.length === 1 ? 'was' : 'were'} left out` : ''}.` });
  };
  const shotPanel = (
    <SellShots
      shots={shots}
      reading={shotReading}
      message={shotMsg}
      onImages={readShots}
      onRemove={(id) => setShots((prev) => prev.filter((x) => x.id !== id))}
      onUse={applyShots}
      onClear={() => { setShots([]); setShotMsg(null); }}
    />
  );

  const uses = useMemo(() => usesByItem(craftIndex, barterSnapshot.barters), [craftIndex]);
  const [openSave, setOpenSave] = useState(() => new Set());
  const craftOn = (c) => (myCrafts || []).some((e) => e.id === c.id);
  const barterOn = (b) => (myBarters || []).some((e) => e.id === b.id || e.sig === barterSig(b));
  const onCraft = (c) => {
    const on = craftOn(c);
    const name = c.outputs.map((o) => o.name).join(' + ');
    update('myCrafts', (prev) => (on ? prev.filter((e) => e.id !== c.id) : [...prev, { id: c.id, runs: null }]));
    showToast(on ? `Removed the ${name} craft from My Crafts` : `${name} craft added to My Crafts: it keeps every copy until you set its number there`);
  };
  const onBarter = (b) => {
    const on = barterOn(b);
    const sig = barterSig(b);
    update('myBarters', (prev) => (on ? prev.filter((e) => e.id !== b.id && e.sig !== sig) : [...prev, { id: b.id, sig, runs: null }]));
    showToast(on ? `Removed the ${b.get?.name} barter from My Crafts` : `${b.get?.name} barter added to My Crafts: it keeps every copy until you set its number there`);
  };
  const saveToggle = (id) => setOpenSave((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const cell = (id) => {
    const u = uses.get(id);
    const n = u ? u.crafts.length + u.barters.length : 0;
    const sub = n ? (
      <button type="button" className="eft-btn eft-btn-sm eft-sell-savebtn" aria-expanded={openSave.has(id)} onClick={() => saveToggle(id)}
        title="The crafts and barters that use this item. Star one to keep this item for it.">
        Save for… ({n})
      </button>
    ) : null;
    return <ItemCell item={items[id] || { id, name: nameOf(id) }} noAdd sub={sub} />;
  };
  const saveRow = (id, cols) => (openSave.has(id) && uses.get(id) ? (
    <tr className="eft-sell-saverow">
      <td colSpan={cols}>
        <SaveFor uses={uses.get(id)} craftOn={craftOn} barterOn={barterOn} onCraft={onCraft} onBarter={onBarter} />
      </td>
    </tr>
  ) : null);
  const help = (
    <>
      What in your stash is safe to sell. It holds back what your hideout still needs (the stations and goal levels on
      the Shopping List), what quests you have not finished take (minus items a quest gives you when you start it), and
      the keep numbers on <Link to="/EFTsh/mycrafts">My Crafts</Link>. Tick finished quests on the{' '}
      <Link to="/EFTsh/quests">Quest Tree</Link>. Only found-in-raid copies can go on the flea, so other copies are
      priced at the best trader. Flea prices are the 24-hour average, before the listing fee.
    </>
  );

  if (!stash) {
    return (
      <Panel title="Sell" help={help}>
        {arrival && !arrival.ok ? <div className="eft-banner eft-is-error">{arrival.error}</div> : null}
        {shotPanel}
        <p className="eft-sell-meta">Or with the bag scanner on your PC:</p>
        <ol className="eft-sell-steps">
          <li>Open the <strong>EFT Bag Scan</strong> app on your PC.</li>
          <li>Use Tally mode and scan your stash a screen at a time.</li>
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
        {shotPanel}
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
                  <Fragment key={r.itemId}>
                    <tr>
                      <td>{cell(r.itemId)}</td>
                      <td className="eft-num-cell">
                        {r.sell}{r.keep ? <span className="eft-sell-where"> of {r.have}</span> : null}
                        {r.fir != null ? <div className="eft-sell-where">{r.sellFir} found in raid</div> : null}
                      </td>
                      <td className="eft-num-cell"><Each row={r} /></td>
                      <td className="eft-num-cell">{r.value ? fmtRub(r.value) : '—'}</td>
                      <td>{r.keep || r.reasons.length ? <Reasons reasons={r.reasons} /> : <NotKept uses={uses.get(r.itemId)} />}</td>
                    </tr>
                    {saveRow(r.itemId, 5)}
                  </Fragment>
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
                  <Fragment key={r.itemId}>
                    <tr>
                      <td>{cell(r.itemId)}</td>
                      <td className="eft-num-cell">{r.have}</td>
                      <td><Reasons reasons={r.reasons} /></td>
                    </tr>
                    {saveRow(r.itemId, 3)}
                  </Fragment>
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
                {plan.unsure.map((r, i) => (
                  <tr key={`${r.itemId}-${i}`}>
                    <td>
                      {cell(r.itemId)}
                      {r.maybe ? <div className="eft-sell-where">could be {r.maybe.join(', ')}</div> : null}
                    </td>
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
