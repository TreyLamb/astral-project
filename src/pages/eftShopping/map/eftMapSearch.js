// The map's search box. Trey, 2026-11-27: "Is there a reason why there's not every single quest location on here
// at least as a pin that can be searched? They don't need to permanently be ON the map but should be searchable."
//
// Three things stopped a search finding a marker that was in the data all along:
//   1. it only narrowed what the category filters already showed, so a quest marker in a switched-off category
//      could never be found - searching now reaches every marker on the map, whatever is ticked;
//   2. mapgenie names quests as they were when it drew them ("Developer's Secrets - Part 1" is Corporate Perks),
//      so the marker also carries the quest's current name (data/markerQuests.json, `npm run eft:markerquests`);
//   3. mapgenie's own typos ("Chemical Labotary") - so a long word may be off by a letter or two.

const STRIP = [
  [/\[([^\]]+)\]\([^)]*\)/g, '$1'],   // [text](url) -> text
  [/https?:\/\/\S+/g, ' '],
  [/[*_`#>]/g, ' '],
];

const words = (s) => String(s || '').toLowerCase().match(/[a-z0-9]+/g) || [];

/** Everything a marker can be found by, as one lowercase string plus its separate words. */
export function markerSearchText(marker, category, questRow) {
  let desc = String(marker?.desc || '');
  for (const [re, to] of STRIP) desc = desc.replace(re, to);
  const parts = [marker?.title, desc, category?.title, category?.group];
  if (questRow) parts.push(...questRow.quests.map((q) => q.quest));
  const text = parts.filter(Boolean).join(' ').toLowerCase().replace(/\s+/g, ' ');
  return { text, words: [...new Set(words(text))] };
}

function editDistance(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > cap) return cap + 1;
    prev = cur;
  }
  return prev[b.length];
}

// How many letters a typed word may be off by. Short words must match exactly, or "lab" would find "tab".
// "laboratory" -> mapgenie's "labotary" is three edits, hence 3 for the longest words.
const slack = (len) => (len >= 10 ? 3 : len >= 7 ? 2 : len >= 5 ? 1 : 0);

function tokenHits(token, entry) {
  if (entry.text.includes(token)) return true;
  const cap = slack(token.length);
  if (!cap) return false;
  // Against the whole word ("laboratory" ~ "labotary") and against its start, so a half-typed word still
  // finds a misspelt one ("labora" ~ "labota").
  // The first letter must agree: without that, "apartment" found "department".
  return entry.words.some((w) => w[0] === token[0] && w.length >= token.length - cap
    && (editDistance(token, w, cap) <= cap || editDistance(token, w.slice(0, token.length), cap) <= cap));
}

/** -> (entry) => boolean, or null for an empty query. Every word typed must be found. */
export function searchMatcher(query) {
  const tokens = words(query);
  if (!tokens.length) return null;
  return (entry) => tokens.every((t) => tokenHits(t, entry));
}
