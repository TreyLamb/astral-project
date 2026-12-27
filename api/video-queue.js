// The PC worker's side of the video queue that orbit-capture fills when a
// Shortcut sends "queue": "video". Same machine-caller secret as capture.
//   GET  ?status=queued|downloading|transcribed|done|failed|all  -> { items }
//   POST { id, status, transcript?, transcriptPath?, resultPath?, error? }
import { requireSecret } from './_lib/auth.js';
import { adminDb } from './_lib/firebaseAdmin.js';
import { buildStatusUpdate, parseStatusFilter } from './_lib/videoQueue.js';

const LIST_LIMIT = 100;

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') { res.status(405).json({ error: 'GET or POST only' }); return; }
  if (!requireSecret(req, res, 'ORBIT_CAPTURE_SECRET')) return;

  const uid = process.env.ORBIT_UID || process.env.FITNESS_UID;
  if (!uid) { res.status(500).json({ error: 'Server misconfigured — ORBIT_UID (or FITNESS_UID) is not set' }); return; }

  let db;
  try {
    db = adminDb();
  } catch (e) {
    res.status(500).json({ error: e.message });
    return;
  }
  const col = db.collection(`users/${uid}/video_queue`);

  if (req.method === 'GET') {
    const status = parseStatusFilter(req.query?.status);
    if (!status) { res.status(400).json({ error: 'Unknown status filter' }); return; }
    // Sorted here, not in the query, so Firestore needs no composite index.
    const snap = status === 'all' ? await col.get() : await col.where('status', '==', status).get();
    const items = snap.docs.map((d) => d.data()).sort((a, b) => a.createdAt - b.createdAt).slice(0, LIST_LIMIT);
    res.status(200).json({ status, count: items.length, items });
    return;
  }

  const parsed = buildStatusUpdate(req.body);
  if (parsed.error) { res.status(400).json({ error: parsed.error }); return; }
  const ref = col.doc(parsed.id);
  const doc = await ref.get();
  if (!doc.exists) { res.status(404).json({ error: `No queued video with id ${parsed.id}` }); return; }
  await ref.update(parsed.update);
  res.status(200).json({ id: parsed.id, ...parsed.update });
}
