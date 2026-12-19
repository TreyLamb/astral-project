// The "My Quests" layer (Trey, 2026-11-27): paste a screenshot of the in-game quest list, and the map can flip
// to a second layer showing only those quests' locations, numbered, with every other setting left as it was.
//
// Reading the screenshot is a closed-set problem, not free OCR: each row only has to be recognised as one of
// the ~850 quests the site already knows (questIndex.json). The text reader returns the trader portraits and
// icons as junk letters around each name ("x A [<] Paramedic"), and the in-game search highlight garbles a
// word ("Revision - SHflBBHE of Tarkov"), so a quest is matched WORD BY WORD against a line, scored by how much
// of its name was found, never by comparing the whole line.

import { normQuest, markerQuestName } from '../eftMarkerQuests.js';

// The reader confuses i / l / 1 / | and o / 0 in the game font, so both sides are folded before comparing:
// "Is This a Reference?" read as "ls This a Reference?" was dropped outright (2026-11-29), because its first
// word never matched. The bag scanner (trey-ops/eft/eftscan/labels.py `fold`) needed the same fix for the same font.
const fold = (s) => s.replace(/[il1|!]/g, 'l').replace(/0/g, 'o');
// The reader drops the space before a part number: "Broadcast- Part2" (2026-11-29). Left fused, "part2" still
// matched "part" and the 2 was never seen, so Part 1 won the tie. A number glued to the end of a word of three or
// more letters is split off; a short scrap like "1s" (for "Is") is left alone.
const unglue = (t) => t.replace(/^([a-z]{3,})(\d+)$/, '$1 $2').split(' ');
const tokens = (s) => (String(s || '').toLowerCase().replace(/[|!]/g, 'l').match(/[a-z0-9]+/g) || [])
  .flatMap(unglue).map(fold);

function editDistance(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

const slack = (len) => (len >= 7 ? 2 : len >= 5 ? 1 : 0);

// "Firel" for "Fire!" (the reader turns ! into l), "CPSU" exactly, "Medicine" with one letter wrong.
function wordFound(word, lineTokens, numeric = false) {
  // A part number is the quest's identity: "Part 2" is never found by "Part 3", or by "part" alone, and only
  // counts right after "part" (the "I" of "I Am Speed" folds to the same letter as a 1).
  if (numeric) return lineTokens.some((t, i) => t === word && i > 0 && lineTokens[i - 1] === 'part');
  return lineTokens.some((t) => t === word
    || (t.length === word.length + 1 && t.startsWith(word))
    || (t[0] === word[0] && editDistance(word, t, slack(word.length)) <= slack(word.length)));
}

/** How much of a quest's name a line contains: share of the name's letters found, 0..1. */
export function nameCoverage(name, line) {
  const words = tokens(name);
  if (!words.length) return 0;
  const lineTokens = tokens(line);
  let found = 0;
  let total = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    total += w.length;
    if (wordFound(w, lineTokens, i > 0 && words[i - 1] === 'part')) found += w.length;
  }
  return found / total;
}

// 0.65 because the in-game search highlight can wreck one whole word of a four-word name ("Revision - Streets
// of Tarkov" reads with Streets garbled: 16 of 23 letters, 0.70), and a sibling ("Revision - Reserve") scores
// far lower, so the best match still wins.
const MIN_COVERAGE = 0.65;

/**
 * OCR lines -> the quests on them, in screen order: [{ id, name, line, coverage }].
 * The best quest per line wins; on a tie the longer name wins, so "Farming - Part 2" beats "Farming".
 * Every word of a one- or two-word name must be found (a single stray word is how junk turns into a quest).
 */
export function readQuestNames(lines, quests) {
  const out = [];
  const seen = new Set();
  for (const line of lines) {
    const lt = tokens(line);
    if (!lt.length) continue;
    let best = null;
    for (const q of quests) {
      const words = tokens(q.name);
      if (!words.length) continue;
      // The gate word is the first word, unless that is a scrap like "Is" or "A": then the longest word.
      const gate = words[0].length > 2 || words.length === 1
        ? words[0] : words.reduce((a, b) => (b.length > a.length ? b : a));
      if (!wordFound(gate, lt)) continue;
      // A one-word name must be there exactly: fuzzily, the column header "Trader" became the quest "Tracker".
      if (words.length === 1 && !lt.includes(words[0])) continue;
      const coverage = nameCoverage(q.name, line);
      const need = words.length <= 2 ? 1 : MIN_COVERAGE;
      if (coverage < need) continue;
      const len = normQuest(q.name).length;
      if (!best || coverage > best.coverage || (coverage === best.coverage && len > best.len)) {
        best = { id: q.id, name: q.name, line, coverage, len, also: [] };
      } else if (coverage === best.coverage && len === best.len) {
        best.also.push(q.name);
      }
    }
    if (best && !seen.has(best.id)) {
      seen.add(best.id);
      const hit = { id: best.id, name: best.name, line: best.line, coverage: Math.round(best.coverage * 100) / 100 };
      // Two quests fit equally ("Broadcast - Part" with the number unreadable): say so rather than guess quietly.
      if (best.also.length) hit.couldBe = best.also;
      out.push(hit);
    }
  }
  return out;
}

/**
 * Markers on one map -> Map(quest id -> [marker]). A marker belongs to a quest when its "**Quest:**" line names
 * the quest exactly, or when markerQuests.json joined its old mapgenie name to the quest (`renames`: Map of
 * marker id -> { quests: [{ id }] }).
 */
export function questSpots(markers, quests, renames) {
  const byName = new Map();
  for (const q of quests) {
    const k = normQuest(q.name);
    byName.set(k, byName.has(k) ? null : q.id);   // two quests sharing a name: not a safe join
  }
  const out = new Map();
  const add = (id, m) => {
    if (!out.has(id)) out.set(id, []);
    out.get(id).push(m);
  };
  for (const m of markers || []) {
    const joined = renames?.get(m.id);
    if (joined) { for (const q of joined.quests) add(q.id, m); continue; }
    const was = markerQuestName(m.desc);
    const id = was ? byName.get(normQuest(was)) : null;
    if (id) add(id, m);
  }
  return out;
}

/** The layer itself: the chosen quests, numbered in list order, with their spots on this map. */
export function buildLayer(questIds, quests, spots) {
  const byId = new Map(quests.map((q) => [q.id, q]));
  return questIds.map((id, i) => ({
    n: i + 1,
    id,
    name: byId.get(id)?.name || id,
    map: byId.get(id)?.map || null,
    markers: spots.get(id) || [],
  }));
}
