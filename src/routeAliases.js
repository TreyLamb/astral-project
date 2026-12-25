// Tools whose NAME is an abbreviation get that abbreviation as their URL
// (/MFT, /VV, /TKB…). Two consequences this file exists to handle:
//
//  1. React Router paths are case-sensitive, so /mft would NOT match /MFT.
//     Typing a URL by hand is the whole point of a short path, and nobody
//     hits shift for it — so every segment is matched case-insensitively and
//     redirected to its canonical casing.
//  2. Old paths are already bookmarked and already synced into Google
//     Calendar event links, so they redirect instead of 404ing.

// old path segment -> canonical segment
export const LEGACY_SEGMENTS = {
  'fitness-tracker': 'MFT',
  'fitnesstracker': 'MFT',
  'myfitnesstracker': 'MFT',
  'vocab-vault': 'VV',
  'lang': 'VV',
  'qa-tracker': 'QA',
  'rs-market': 'RS',
  'pgo-tracker': 'POGO',
  'pgo': 'POGO',
  'pogo-accs': 'POGO-RAIDS',
  'python-game': 'code-trials',
  'planning-tool': 'planning-sheet',
  'lexicon': 'VV/lexicon',
};

// Pages renamed on 2026-12-25 (refactor #4), as first segments. Saved per-page state keyed by the old segment (the
// notes panel) or by the old path (the Home layout) moves to the new one instead of being lost.
export const RENAMED_SEGMENTS = { 'lexicon': 'vv', 'pogo-accs': 'pogo-raids', 'python-game': 'code-trials', 'planning-tool': 'planning-sheet' };
export const RENAMED_PATHS = { '/POGO-ACCS': '/POGO-RAIDS', '/python-game': '/code-trials', '/planning-tool': '/planning-sheet' };

// Every first segment the app actually routes, in its canonical casing.
export const CANONICAL_SEGMENTS = [
  'MFT', 'VV', 'TKB', 'DLAB', 'QA', 'RS', 'POGO', 'POGO-RAIDS', 'EFTsh', 'TT', 'AFROTC',
  'daily-idiom', 'daily-idiom-widget', 'schedule-widget', 'google-photos', 'mymdb',
  'gitmon', 'bashmon', 'signal-lost', 'pokered', 'code-trials',
  'antiquityquest', 'stashmap', 'medaldex', 'timer-tool', 'league-build',
  'orbit', 'planning-sheet',
];

const BY_LOWER = new Map(CANONICAL_SEGMENTS.map((s) => [s.toLowerCase(), s]));

// Lowercased first path segment, used as a storage key - stable across the casing redirect
// above (`/tkb` and `/TKB` must key to the same notes/prefs, not two different ones).
export function firstSegment(pathname) {
  return (pathname || '').replace(/^\/+/, '').split('/')[0]?.toLowerCase() || '';
}

// Human-facing name for that segment, in its canonical casing where one is known.
export function segmentLabel(pathname) {
  const seg = firstSegment(pathname);
  if (!seg) return 'Home';
  return BY_LOWER.get(seg) || seg;
}

// Returns the path this one should redirect to, or null if it's already
// canonical (or genuinely unknown — the caller renders Not Found for that).
export function canonicalPathFor(pathname) {
  const parts = pathname.replace(/^\/+/, '').split('/');
  const first = parts[0] || '';
  if (!first) return null;
  const lower = first.toLowerCase();
  const target = LEGACY_SEGMENTS[lower] || BY_LOWER.get(lower) || null;
  if (!target || target === first) return null;
  return '/' + [target, ...parts.slice(1)].join('/');
}
