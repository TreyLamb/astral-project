// Moves the AFROTC PDFs and slides that have no public source copy to Firebase Storage (Trey, 2026-12-25: option 3).
// Waits until Trey has put the Firebase project on the Blaze plan; Storage does not work on Spark.
//
//   npm run afrotc:pdfs-upload             list what would go up, change nothing
//   npm run afrotc:pdfs-upload -- --go     upload, then write each address into src/pages/afrotc/cloudFiles.json
//
// Needs FIREBASE_SERVICE_ACCOUNT_KEY (the same JSON api/_lib/firebaseAdmin.js uses) and FIREBASE_STORAGE_BUCKET.
// Each file gets a download token, so the link works for anyone without opening the bucket's rules. The files in
// public/ are left in place: delete them in a separate commit once the live site opens every link.
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAP = path.join(ROOT, 'src/pages/afrotc/cloudFiles.json');
const cloud = JSON.parse(fs.readFileSync(MAP, 'utf8'));

const files = execFileSync('git', ['ls-files', '--', 'public/afrotc'], { cwd: ROOT }).toString().split('\n')
  .filter((f) => /\.(pdf|pptx)$/i.test(f))
  .map((f) => ({ disk: path.join(ROOT, f), publicPath: f.replace(/^public/, '') }))
  .filter((f) => !cloud[f.publicPath]);

let total = 0;
for (const f of files) {
  const mb = fs.statSync(f.disk).size / 1e6;
  total += mb;
  console.log(`${mb.toFixed(1).padStart(6)} MB  ${f.publicPath}`);
}
console.log(`${total.toFixed(1).padStart(6)} MB  in ${files.length} files`);
if (!process.argv.includes('--go')) process.exit(0);

const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
const bucketName = process.env.FIREBASE_STORAGE_BUCKET;
if (!key || !bucketName) { console.error('Set FIREBASE_SERVICE_ACCOUNT_KEY and FIREBASE_STORAGE_BUCKET first.'); process.exit(1); }

const { initializeApp, cert } = await import('firebase-admin/app');
const { getStorage } = await import('firebase-admin/storage');
initializeApp({ credential: cert(JSON.parse(key)), storageBucket: bucketName });
const bucket = getStorage().bucket();

for (const f of files) {
  const dest = f.publicPath.replace(/^\//, '');
  const token = randomUUID();
  await bucket.upload(f.disk, {
    destination: dest,
    metadata: {
      contentType: dest.endsWith('.pdf') ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      cacheControl: 'public, max-age=31536000',
      metadata: { firebaseStorageDownloadTokens: token },
    },
  });
  cloud[f.publicPath] = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(dest)}?alt=media&token=${token}`;
  fs.writeFileSync(MAP, `${JSON.stringify(cloud, null, 2)}\n`);
  console.log(`uploaded ${f.publicPath}`);
}
