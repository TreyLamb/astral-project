// A chat reply (markdown) -> the sentences a voice should actually say.
//
// The reply arrives as whatever the Claude app's Copy gives, which is markdown: **bold**, `code`,
// [links](https://...), tables, bullets, file paths, emoji. Read raw, a voice says "asterisk
// asterisk" and spells out URLs. Every rule below drops or rewrites one of those, and keeps the
// words a person reading the reply would hear in their head.

const CODE_EXT = /\.(jsx?|tsx?|mjs|cjs|css|json|md|py|ps1|sh|html|ya?ml|txt|csv|pdf|docx|xlsx|pptx|png|jpe?g)$/i;

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'a link';
  }
}

// `src/pages/listen/Listen.jsx:42` -> "Listen". A path is read by its file name, because the folders
// are noise to an ear; the extension and a line number are dropped for the same reason.
function speakCode(code) {
  let s = code.trim();
  if (/[\\/]/.test(s) && !/\s/.test(s)) {
    s = s.split(/[\\/]/).filter(Boolean).pop() || s;
  }
  s = s.replace(/:\d+(-\d+)?$/, '').replace(CODE_EXT, '');
  return s;
}

export function cleanInline(line) {
  let s = line;
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  s = s.replace(/\[([^\]]+)\]\(([^)]*)\)/g, (_, text, url) => (/^https?:\/\//.test(text) ? hostOf(url || text) : text));
  s = s.replace(/<(https?:\/\/[^>\s]+)>/g, (_, url) => hostOf(url));
  s = s.replace(/https?:\/\/[^\s)>\]]+/g, (url) => hostOf(url));
  s = s.replace(/`([^`]+)`/g, (_, code) => speakCode(code));
  s = s.replace(/<\/?[a-z][^>]*>/gi, ' ');
  s = s.replace(/\*\*|__|~~/g, '');
  s = s.replace(/(^|[\s(])[*_]([^*_\s][^*_]*?)[*_](?=[\s).,;:!?]|$)/g, '$1$2');
  s = s.replace(/\p{Extended_Pictographic}|️|‍/gu, '');
  s = s.replace(/\s*(→|->|=>|⟶)\s*/g, ', then ');
  s = s.replace(/\s*(←|<-)\s*/g, ' from ');
  s = s.replace(/\s+[—–]\s+|—/g, ', ');
  s = s.replace(/(\d)\s*[–-]\s*(\d)/g, '$1 to $2');
  s = s.replace(/\s&\s/g, ' and ');
  s = s.replace(/(^|\s)[~≈](?=\d)/g, '$1about ');
  s = s.replace(/(\d)\s*[×x]\s*(\d)/g, '$1 by $2');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

const endsSentence = (s) => /[.!?:;]["')\]]?$/.test(s);
const terminate = (s) => (endsSentence(s) ? s.replace(/[:;]$/, '.') : `${s}.`);

// Markdown -> paragraphs of plain text. Each heading, bullet and table row becomes its own
// paragraph, because each is said as its own thought; wrapped prose lines are joined back up.
export function toParagraphs(markdown) {
  const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
  const paras = [];
  let buf = [];
  let inFence = false;
  const flush = () => {
    const text = cleanInline(buf.join(' '));
    if (text && /[\p{L}\p{N}]/u.test(text)) paras.push(terminate(text));
    buf = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) {
      flush();
      if (!inFence) paras.push('Code block skipped.');
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (!line) { flush(); continue; }
    if (/^([-*_])\s*(\1\s*){2,}$/.test(line)) { flush(); continue; }
    if (/^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(line)) continue;
    if (line.startsWith('|')) {
      flush();
      const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => cleanInline(c)).filter(Boolean);
      if (cells.length) buf.push(cells.join(', '));
      flush();
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) { flush(); buf.push(heading[1]); flush(); continue; }
    const item = line.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (item) { flush(); buf.push(item[1].replace(/^\[[ xX]\]\s*/, '')); continue; }
    buf.push(line.replace(/^>\s?/, ''));
  }
  flush();
  return paras;
}

// Kokoro reads up to ~500 phoneme tokens per call and sounds best on one sentence at a time, and a
// sentence is also the unit the page highlights and lets you skip by. Tiny fragments ride along with
// a neighbour (a lone "Done." costs a model call and a gap); long run-ons split at a comma or semicolon.
const MIN = 40;
const MAX = 260;

function splitLong(s) {
  if (s.length <= MAX) return [s];
  const mid = s.length / 2;
  let best = -1;
  for (const m of s.matchAll(/[;,]\s/g)) {
    if (best < 0 || Math.abs(m.index - mid) < Math.abs(best - mid)) best = m.index;
  }
  if (best < 0) {
    const sp = s.lastIndexOf(' ', MAX);
    best = sp > 0 ? sp - 1 : MAX;
  }
  return [...splitLong(s.slice(0, best + 1).trim()), ...splitLong(s.slice(best + 1).trim())];
}

export function toSentences(paragraph) {
  const parts = paragraph.split(/(?<=[.!?]["')\]]?)\s+(?=["'(\[]?[\p{Lu}\p{N}])/u).filter(Boolean);
  const out = [];
  for (const p of parts) {
    const last = out[out.length - 1];
    if (last && (last.length < MIN || p.length < MIN) && last.length + p.length < MAX) {
      out[out.length - 1] = `${last} ${p}`;
    } else {
      out.push(p);
    }
  }
  return out.flatMap(splitLong);
}

/** The reply as an ordered list of {para, text}: what is said, and which paragraph it sits in. */
export function toChunks(markdown) {
  return toParagraphs(markdown).flatMap((p, para) => toSentences(p).map((text) => ({ para, text })));
}
