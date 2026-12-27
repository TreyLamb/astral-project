export const VIDEO_STATUSES = ['queued', 'downloading', 'transcribed', 'done', 'failed'];

// Firestore caps a document at 1 MiB; leave room for the other fields.
export const MAX_TRANSCRIPT_CHARS = 500000;

const URL_RE = /https?:\/\/[^\s<>"']+/i;

// Share sheets often send the caption plus the link as one string.
export function extractUrl(text) {
  if (typeof text !== 'string') return null;
  const m = text.match(URL_RE);
  return m ? m[0].replace(/[).,;!?]+$/, '') : null;
}

export function newVideoId(now = Date.now()) {
  return `v_${now.toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function newVideoItem(sourceText, now = Date.now()) {
  return {
    id: newVideoId(now),
    url: extractUrl(sourceText),
    sourceText,
    status: 'queued',
    createdAt: now,
    updatedAt: now,
    transcript: null,
    transcriptPath: null,
    resultPath: null,
    error: null,
  };
}

const OPTIONAL_STRINGS = ['transcript', 'transcriptPath', 'resultPath', 'error'];

export function buildStatusUpdate(body, now = Date.now()) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Expected a JSON object' };
  if (typeof body.id !== 'string' || !body.id.trim()) return { error: 'Missing "id"' };
  if (!VIDEO_STATUSES.includes(body.status)) {
    return { error: `"status" must be one of: ${VIDEO_STATUSES.join(', ')}` };
  }
  const update = { status: body.status, updatedAt: now };
  for (const key of OPTIONAL_STRINGS) {
    if (body[key] === undefined) continue;
    if (body[key] !== null && typeof body[key] !== 'string') return { error: `"${key}" must be a string` };
    update[key] = body[key];
  }
  if (typeof update.transcript === 'string' && update.transcript.length > MAX_TRANSCRIPT_CHARS) {
    return { error: `"transcript" is over ${MAX_TRANSCRIPT_CHARS} characters; save it to a file and send transcriptPath` };
  }
  return { id: body.id.trim(), update };
}

export function parseStatusFilter(value) {
  if (value === undefined || value === null || value === '') return 'queued';
  if (value === 'all') return 'all';
  return VIDEO_STATUSES.includes(value) ? value : null;
}
