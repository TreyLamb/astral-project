// Reads a quest-list screenshot in the browser (Tesseract.js: free, no key, nothing sent to a paid service).
// The library and its English model (~10 MB together) are fetched only the first time a screenshot is read,
// then the browser caches them. Which quests the text names is decided by eftQuestLayer.readQuestNames.

// The in-game list renders at about 20 px text; below roughly 1000 px wide (a phone photo of a crop, a
// small snip) the reader starts dropping letters, so small images are scaled up first.
const MIN_WIDTH = 1200;

async function toCanvas(file) {
  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width < MIN_WIDTH ? MIN_WIDTH / bitmap.width : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas;
}

/**
 * @param {Blob} file   the screenshot (pasted, dropped or picked)
 * @param {(p: { status: string, progress: number }) => void} [onProgress]
 * @returns {Promise<string[]>} the text, one entry per line the reader found
 */
export async function readScreenshotLines(file, onProgress) {
  const [{ createWorker }, canvas] = await Promise.all([import('tesseract.js'), toCanvas(file)]);
  const worker = await createWorker('eng', 1, {
    logger: (m) => onProgress?.({ status: m.status, progress: m.progress || 0 }),
  });
  try {
    const { data } = await worker.recognize(canvas);
    return String(data.text || '').split('\n');
  } finally {
    await worker.terminate();
  }
}

/** The first image in a paste or drop, or null. */
export function imageFrom(dataTransfer) {
  for (const item of dataTransfer?.items || []) {
    if (item.kind === 'file' && item.type.startsWith('image/')) return item.getAsFile();
  }
  for (const file of dataTransfer?.files || []) {
    if (file.type.startsWith('image/')) return file;
  }
  return null;
}
