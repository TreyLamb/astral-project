// Patch and wipe watch. Runs at the start of every .github/workflows/eft-data.yml run (daily,
// plus a weekly check); when it sees something new it says so, and the workflow refreshes.
//
//   node scripts/eft-patch-watch.mjs          (or: npm run eft:watch)
//
// Two signals, either one is enough:
//   1. BSG's own announcements on Steam (app 3932890), through Steam's public news API.
//      A post whose title reads like a patch, hotfix, update or wipe is a patch. Its date
//      becomes `lastPatch`, and every snapshot built before it shows as out of date.
//   2. A fingerprint of json.tarkov.dev's hideout, crafts and barters (recipes, levels,
//      inputs, loyalty levels; not prices). It changes when tarkov.dev picks up a patch
//      or a fix, even one BSG never posted about.
//
// State lives in data/patchWatch.json. Writes `changed=true|false` to $GITHUB_OUTPUT.

import fs from 'node:fs';
import crypto from 'node:crypto';
import { getJson, td } from './eft-sources.mjs';
import { WATCH, updateStatus } from './eft-status.mjs';

const STEAM_APP = 3932890;
const STEAM_NEWS = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${STEAM_APP}&count=30&maxlength=300&format=json`;
const PATCH_WORDS = /\b(patch|hotfix|hot-fix|update|wipe|reset|maintenance)\b|\b\d+\.\d+(\.\d+)+\b/i;

export const isPatchPost = (item) => item.feedname === 'steam_community_announcements' && PATCH_WORDS.test(item.title || '');

const hash = (v) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 16);

async function fingerprints() {
  const [hideout, crafts, barters] = await Promise.all([td('regular', 'hideout'), td('regular', 'crafts'), td('regular', 'barters')]);
  const list = (d) => (Array.isArray(d) ? d : Object.values(d || {}));
  const items = (rows) => (rows || []).map((r) => `${r.item}x${r.count}`).sort();
  return {
    hideout: hash(list(hideout.data).map((s) => [s.id, (s.levels || []).map((l) => [l.level, items(l.itemRequirements),
      (l.stationLevelRequirements || []).map((r) => `${r.station}@${r.level}`), (l.traderRequirements || []).map((r) => `${r.trader}@${r.value}`)])]).sort()),
    crafts: hash(list(crafts.data).map((c) => [c.id, c.station, c.level, items(c.requiredItems), c.productItem?.item, c.productItem?.count]).sort()),
    barters: hash(list(barters.data).map((b) => [b.id, b.trader, b.minTraderLevel, b.taskUnlock || '', items(b.requiredItems.filter((r) => Number.isInteger(r.count))), b.offeredItem?.item]).sort()),
  };
}

async function main() {
  const state = fs.existsSync(WATCH) ? JSON.parse(fs.readFileSync(WATCH, 'utf8')) : {};
  const reasons = [];
  const now = new Date().toISOString();

  try {
    const news = await getJson(STEAM_NEWS);
    const posts = (news.appnews?.newsitems || []).filter(isPatchPost).sort((a, b) => b.date - a.date);
    const newest = posts[0];
    if (newest && newest.gid !== state.steam?.gid) {
      const at = new Date(newest.date * 1000).toISOString();
      reasons.push(`Steam: "${newest.title}" (${at.slice(0, 10)})`);
      state.steam = { gid: newest.gid, title: newest.title, at };
      if (!state.lastPatch || at > state.lastPatch.at) state.lastPatch = { at, title: newest.title, source: 'BSG on Steam' };
    }
  } catch (err) {
    console.warn(`Steam news unavailable: ${err.message}`);
  }

  try {
    const fp = await fingerprints();
    const before = state.fingerprints || {};
    const moved = Object.keys(fp).filter((k) => before[k] && before[k] !== fp[k]);
    if (!before.hideout) reasons.push('first tarkov.dev fingerprint');
    if (moved.length) {
      reasons.push(`tarkov.dev ${moved.join(', ')} changed`);
      state.upstreamChangedAt = now;
    }
    state.fingerprints = fp;
  } catch (err) {
    console.warn(`json.tarkov.dev unavailable: ${err.message}`);
  }

  fs.writeFileSync(WATCH, `${JSON.stringify(state, null, 1)}\n`);
  updateStatus();
  console.log(reasons.length ? `changed: ${reasons.join('; ')}` : 'nothing new');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${reasons.length ? 'true' : 'false'}\n`);
}

if (process.argv[1]?.endsWith('eft-patch-watch.mjs')) main().catch((err) => { console.error(err); process.exit(1); });
