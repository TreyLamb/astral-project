// The bag scanner's unknown items, for naming on /EFTsh/idk (Trey, 2026-12-27: "if the website has a similar method
// then I can fix a lot of 'unsure' items very fast"; the app sends them "when closing").
//
//   users/{uid}/eft_idk/{key}  { key, guess, name, label, seen, image (base64 PNG cut-out), status, answer, at }
//   status: open (waiting) -> fixed (named on the site) -> learned (the scanner took the name back)
//
// Two callers, told apart by the bearer token:
//   - the scanner app (trey-ops/eft/eftscan/idk.py sync): EFT_IDK_SECRET, writing to EFT_UID's documents.
//     POST {items:[...]} adds cut-outs (an existing named one is left alone), POST {ack:[keys]} marks them learned,
//     GET -> {fixed:[{key, answer}]}.
//   - the page, signed in: a Firebase ID token, its own documents. GET -> {open:[...]}, POST {fix:{key, answer}}.
import { adminAuth, adminDb } from './_lib/firebaseAdmin.js';

const MAX_IMAGE = 300_000;   // base64 characters; a 2x2 cut-out is about 30k

async function caller(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  if (process.env.EFT_IDK_SECRET && token === process.env.EFT_IDK_SECRET) {
    return process.env.EFT_UID ? { app: true, uid: process.env.EFT_UID } : { error: 'EFT_UID is not set' };
  }
  try {
    const decoded = await adminAuth().verifyIdToken(token);
    return { app: false, uid: decoded.uid };
  } catch {
    return null;
  }
}

const clean = (s, n = 200) => (s == null ? null : String(s).slice(0, n));
const safeKey = (k) => String(k || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40);

export default async function handler(req, res) {
  const who = await caller(req);
  if (!who) { res.status(401).json({ error: 'Unauthorized' }); return; }
  if (who.error) { res.status(500).json({ error: `Server misconfigured: ${who.error}` }); return; }
  const col = adminDb().collection(`users/${who.uid}/eft_idk`);
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

  if (req.method === 'GET') {
    const status = who.app ? 'fixed' : 'open';
    const snap = await col.where('status', '==', status).limit(300).get();
    const rows = snap.docs.map((d) => d.data());
    res.status(200).json(who.app
      ? { fixed: rows.map((r) => ({ key: r.key, answer: r.answer })) }
      : { open: rows.sort((a, b) => (b.seen || 0) - (a.seen || 0)) });
    return;
  }
  if (req.method !== 'POST') { res.status(405).json({ error: 'GET or POST' }); return; }

  if (who.app && Array.isArray(body.items)) {
    let added = 0;
    for (const it of body.items.slice(0, 60)) {
      const key = safeKey(it.key);
      if (!key || typeof it.image !== 'string' || it.image.length > MAX_IMAGE) continue;
      const ref = col.doc(key);
      const had = await ref.get();
      if (had.exists && had.data().status !== 'open') continue;
      await ref.set({
        key, guess: clean(it.guess, 40), name: clean(it.name), label: clean(it.label, 80),
        seen: Number(it.seen) || 1, image: it.image, status: 'open', answer: null, at: Date.now(),
      });
      added++;
    }
    res.status(200).json({ ok: true, added });
    return;
  }
  if (who.app && Array.isArray(body.ack)) {
    for (const k of body.ack.slice(0, 300).map(safeKey).filter(Boolean)) {
      await col.doc(k).set({ status: 'learned', image: null }, { merge: true });
    }
    res.status(200).json({ ok: true });
    return;
  }
  if (!who.app && body.fix) {
    const key = safeKey(body.fix.key);
    const answer = clean(body.fix.answer, 40);
    if (!key || !answer) { res.status(400).json({ error: 'fix needs key and answer' }); return; }
    await col.doc(key).set({ status: 'fixed', answer, fixedAt: Date.now() }, { merge: true });
    res.status(200).json({ ok: true });
    return;
  }
  res.status(400).json({ error: 'Nothing to do' });
}
