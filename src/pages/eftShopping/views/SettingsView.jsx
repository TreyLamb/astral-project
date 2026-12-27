import { useMemo, useState } from 'react';
import { useEft } from '../eftContext';
import {
  Panel, Seg, EditableLines, fmtAgo, WipeButton,
} from '../EftBits';
import { wipeStars } from '../eftStars';
import { exportAll, importAll, resetAll } from '../eftStorage';
import { SEED_HIDEOUT_NEEDS } from '../data/eftSeeds';
import { statusRows } from '../eftDataStatus';
import dataStatus from '../data/dataStatus.json';

const FRESH_LABEL = {
  fresh: 'up to date',
  old: 'past its age limit',
  patched: 'built before the latest patch',
  unknown: 'no build date',
};

const SOURCE_LABEL = {
  'tarkov.dev-json': 'tarkov.dev (live game data)',
  'game-files': 'SPT game files (frozen Aug 2026)',
  'fandom-wiki': 'the wiki',
};

/** Every kind of EFT data: how old it is, where it came from, and what the last audit found. */
function DataFreshness() {
  const rows = statusRows(dataStatus);
  const findings = (dataStatus.audit?.findings || []).filter((f) => f.level !== 'ok' && !f.check.startsWith('fresh:'));
  return (
    <Panel title="Data freshness">
      {dataStatus.lastPatch ? (
        <p className="eft-note">
          Latest patch seen: {dataStatus.lastPatch.title} ({new Date(dataStatus.lastPatch.at).toLocaleDateString()}, {dataStatus.lastPatch.source}).
        </p>
      ) : null}
      <table className="eft-table">
        <thead>
          <tr><th>Data</th><th>Built</th><th>State</th><th>Source</th><th>Refresh</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td>{r.label}</td>
              <td>{r.generatedAt ? fmtAgo(r.generatedAt) : '-'}</td>
              <td className={`eft-fresh-${r.state}`}>{FRESH_LABEL[r.state]}</td>
              <td>{SOURCE_LABEL[r.source] || r.source || '-'}</td>
              <td>
                {r.auto ? (r.lastRun ? `${r.lastRun.ok ? 'ok' : 'failed'} ${fmtAgo(Date.parse(r.lastRun.at))}` : 'daily') : 'by hand'}
                {r.lastRun && !r.lastRun.ok ? <span className="eft-note" title={r.lastRun.error}> ⚠</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {findings.length ? (
        <>
          <h3 className="eft-note" style={{ marginTop: 12 }}>Accuracy audit, {fmtAgo(Date.parse(dataStatus.audit.at))}</h3>
          {findings.map((f) => (
            <div key={f.check}>
              <div className={`eft-audit-${f.level}`}>{f.message}</div>
              {f.samples?.length ? <ul className="eft-audit-samples">{f.samples.slice(0, 6).map((x) => <li key={x}>{x}</li>)}</ul> : null}
            </div>
          ))}
        </>
      ) : null}
      <p className="eft-note">
        Refreshed automatically every day. Anything built before the latest patch shows as out of date. Map markers are reviewed by hand.
        <code>npm run eft:refresh · eft:audit</code>
      </p>
    </Panel>
  );
}

const LL_OPTIONS = [
  { value: 1, label: 'I' },
  { value: 2, label: 'II' },
  { value: 3, label: 'III' },
  { value: 4, label: 'IV' },
];

export default function SettingsView() {
  const {
    profile, sights, traders, stations, update, reloadStore, showToast,
    status, gameMode, refreshPrices, prefs, setPref,
  } = useEft();

  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Only skills that actually gate a hideout upgrade matter for the Build
  // Order view's blocker calculation — no point asking for every game skill.
  const skillNames = useMemo(() => {
    const set = new Set();
    for (const st of stations) {
      for (const lv of st.levels) {
        for (const req of lv.skillRequirements) {
          if (req.name) set.add(req.name);
        }
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [stations]);

  const setPlayerLevel = (n) => update('profile', (p) => ({ ...p, playerLevel: n }));
  const setTraderLL = (normalizedName, ll) => update('profile', (p) => ({
    ...p, traders: { ...p.traders, [normalizedName]: ll },
  }));
  const setSkillLevel = (name, lvl) => update('profile', (p) => ({
    ...p, skills: { ...p.skills, [name]: lvl },
  }));

  const doExport = () => {
    const json = exportAll();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eft-shopping-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded.');
  };

  const doImportText = (text) => {
    const result = importAll(text);
    if (result.ok) {
      reloadStore();
      setImportError(null);
      setImportText('');
      showToast(`Imported ${result.keys.length} section${result.keys.length === 1 ? '' : 's'}.`);
    } else {
      setImportError(result.error);
      showToast(result.error);
    }
  };

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => doImportText(String(reader.result || ''));
    reader.readAsText(file);
    e.target.value = '';
  };

  const doReset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    resetAll();
    reloadStore();
    setConfirmReset(false);
    showToast('Everything reset to defaults.');
  };

  return (
    <>
      <DataFreshness />
      {/* The live refresh lives here rather than in the top bar. It is a power action with
          real caveats — tarkov.dev's GraphQL has been down for weeks and its REST fallback
          silently ignores the game mode — and a prominent "Get prices" button next to a page
          already full of prices invited you to replace good numbers with worse ones. */}
      <Panel title="Data source">
        <dl className="eft-kv">
          <dt>Hideout, crafts, stations</dt>
          <dd>
            {status.source === 'tarkov.dev-json'
              ? 'tarkov.dev\u2019s game-data export'
              : 'BSG\u2019s own game files via the SPT mirror'}, built {fmtAgo(status.generatedAt)}.
            <code>npm run eft:snapshot</code>
          </dd>

          <dt>Prices</dt>
          <dd>
            {status.priceSource === 'snapshot' ? (
              <>
                Committed <b>{status.priceMode}</b> snapshot — {status.pricedItems} of this
                tool&rsquo;s items priced, scanned {fmtAgo(status.pricesFetchedAt)}.
                <code>npm run eft:prices</code>
                <span className="eft-note">
                  Flea and trader prices come from a public upstream that serves each economy
                  separately, so the PVP/PVE switch really does switch markets. Prices move
                  hourly — rebuild when they start looking wrong, and always after a wipe.
                </span>
              </>
            ) : status.priceSource === 'tarkov.dev' ? (
              <>
                A live tarkov.dev fetch from {fmtAgo(status.pricesFetchedAt)}, sitting on top of
                the committed snapshot.
                <span className="eft-note">
                  ⚠ tarkov.dev&rsquo;s REST endpoint ignores the game-mode parameter, so these
                  may be PVP numbers whatever you have selected. Clear it to fall back to the
                  snapshot.
                </span>
              </>
            ) : (
              <>
                None for <b>{gameMode}</b>. Build one with{' '}
                <code>npm run eft:prices -- --mode={gameMode}</code>.
              </>
            )}
          </dd>

          <dt>Quests, barters, gear, ammo, maps</dt>
          <dd>
            Their own committed snapshots — the wiki, eft-ammo.com and mapgenie.
            <code>npm run eft:quests · eft:barters · eft:gear · eft:ammo · eft:markers</code>
          </dd>
        </dl>

        <div className="eft-row" style={{ gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="eft-btn eft-btn-sm"
            onClick={refreshPrices}
            disabled={status.pricesLoading}
            title="Try a live pull from tarkov.dev and layer it over the snapshot. Usually fails — its GraphQL has been down for weeks — and its REST fallback is PVP-only."
          >
            {status.pricesLoading ? 'Fetching…' : 'Try a live tarkov.dev refresh'}
          </button>
          {status.priceError ? <span className="eft-note">Last attempt: {status.priceError}</span> : null}
        </div>
      </Panel>

      <Panel title="Profile">
        <div className="eft-field" style={{ maxWidth: 160, marginBottom: 16 }}>
          <label htmlFor="player-level">Player level</label>
          <input
            id="player-level"
            type="number"
            className="eft-input eft-num"
            min={1}
            value={profile.playerLevel}
            onChange={(e) => setPlayerLevel(Math.max(1, Number(e.target.value) || 1))}
          />
        </div>

        <h3 style={{
          margin: '0 0 8px', fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--eft-text-faint)',
        }}
        >
          Trader loyalty levels
        </h3>
        {!traders.length ? (
          <div className="eft-empty">Trader list unavailable until the API loads.</div>
        ) : (
          <div className="eft-cols" style={{ marginBottom: 18 }}>
            {traders.map((t) => (
              <div className="eft-card" key={t.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  {t.imageLink ? (
                    <img src={t.imageLink} alt="" style={{
                      width: 26, height: 26, objectFit: 'contain', border: '1px solid var(--eft-line-bright)', background: '#0f0f0c',
                    }}
                    />
                  ) : null}
                  <h4 style={{ margin: 0 }}>{t.name}</h4>
                </div>
                <Seg
                  options={LL_OPTIONS}
                  value={profile.traders[t.normalizedName] || 1}
                  onChange={(v) => setTraderLL(t.normalizedName, v)}
                />
              </div>
            ))}
          </div>
        )}

        <h3 style={{
          margin: '0 0 8px', fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--eft-text-faint)',
        }}
        >
          Skill levels
        </h3>
        {!skillNames.length ? (
          <div className="eft-empty">No skill-gated upgrades found in the current hideout data.</div>
        ) : (
          <div className="eft-cols">
            {skillNames.map((name) => (
              <div className="eft-card" key={name}>
                <h4>{name}</h4>
                <input
                  type="number"
                  className="eft-input eft-num"
                  min={0}
                  max={51}
                  value={profile.skills[name] ?? 0}
                  onChange={(e) => setSkillLevel(name, Math.max(0, Math.min(51, Number(e.target.value) || 0)))}
                />
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Sights">
        <div className="eft-cols">
          <div className="eft-card">
            <h4>Like</h4>
            <EditableLines
              lines={sights.like}
              onChange={(lines) => update('sights', (s) => ({ ...s, like: lines }))}
              placeholder="Add a sight…"
            />
          </div>
          <div className="eft-card">
            <h4>Meh</h4>
            <EditableLines
              lines={sights.meh}
              onChange={(lines) => update('sights', (s) => ({ ...s, meh: lines }))}
              placeholder="Add a sight…"
            />
          </div>
          <div className="eft-card">
            <h4>Dogshit</h4>
            <EditableLines
              lines={sights.dogshit}
              onChange={(lines) => update('sights', (s) => ({ ...s, dogshit: lines }))}
              placeholder="Add a sight…"
            />
          </div>
        </div>
      </Panel>

      <Panel title="Original sheet notes — hideout needs (reference only)">
        <div className="eft-tablewrap">
          <table className="eft-table">
            <thead><tr><th>Item</th><th>Amount</th></tr></thead>
            <tbody>
              {SEED_HIDEOUT_NEEDS.map(([name, qty]) => (
                <tr key={name}><td>{name}</td><td>{qty}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Sell list">
        <label className="eft-sell-switch" title="Collector: Fence's 44 found-in-raid collectibles">
          <input type="checkbox" checked={prefs.sellCollector !== false} onChange={(e) => setPref('sellCollector', e.target.checked)} />
          Keep Collector items off the Sell list
        </label>{' '}
        <label className="eft-sell-switch" title="The Lightkeeper's quests">
          <input type="checkbox" checked={prefs.sellLightkeeper !== false} onChange={(e) => setPref('sellLightkeeper', e.target.checked)} />
          Keep Lightkeeper items off the Sell list
        </label>
      </Panel>

      {/* Trey, 2026-12-27: wipe buttons "in case i do an account reset". Each one clears one thing; Reset everything
          under Backup clears them all at once. */}
      <Panel title="Account reset">
        <div className="eft-sp-wipes">
          <WipeButton label="Wipe all craft stars" done="Craft stars wiped" onWipe={() => update('stars', (prev) => wipeStars(prev, 'craft'))} />
          <WipeButton label="Wipe all stars" done="Every star wiped" onWipe={() => update('stars', {})} />
          <WipeButton label="Clear My Crafts and My Barters" done="My Crafts and My Barters cleared"
            onWipe={() => { update('myCrafts', []); update('myBarters', []); }} />
          <WipeButton label="Reset quests" done="Every quest set back to not done" onWipe={() => update('questsDone', [])} />
          <WipeButton label="Reset hideout levels and counts" done="Hideout levels and have counts reset"
            onWipe={() => { update('levels', {}); update('inventory', {}); }} />
          <WipeButton label="Clear the stash scan" done="Stash scan cleared" onWipe={() => update('stash', null)} />
        </div>
      </Panel>

      <Panel title="Backup">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button type="button" className="eft-btn eft-is-primary" onClick={doExport}>Export JSON</button>
          <label className="eft-btn eft-btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
            Import file…
            <input type="file" accept="application/json" onChange={onFileChange} style={{ display: 'none' }} />
          </label>
        </div>

        <div className="eft-field">
          <label htmlFor="import-paste">Or paste backup JSON</label>
          <textarea
            id="import-paste"
            className="eft-textarea"
            value={importText}
            placeholder="Paste exported JSON here…"
            onChange={(e) => setImportText(e.target.value)}
          />
        </div>
        <div style={{ marginTop: 8 }}>
          <button
            type="button"
            className="eft-btn eft-btn-sm"
            disabled={!importText.trim()}
            onClick={() => doImportText(importText)}
          >
            Import pasted JSON
          </button>
        </div>

        {importError ? <div className="eft-banner eft-is-error" style={{ marginTop: 12 }}>{importError}</div> : null}

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--eft-line)' }}>
          <button
            type="button"
            className={`eft-btn eft-btn-sm eft-is-danger${confirmReset ? ' eft-is-on' : ''}`}
            onClick={doReset}
          >
            {confirmReset ? 'Click again to confirm — this cannot be undone' : 'Reset everything'}
          </button>
          {confirmReset ? (
            <button type="button" className="eft-btn eft-btn-sm" style={{ marginLeft: 8 }} onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          ) : null}
        </div>
      </Panel>
    </>
  );
}
