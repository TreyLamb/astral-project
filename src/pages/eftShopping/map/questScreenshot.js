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
 * @param {Blob|Blob[]} files  one screenshot or several (a quest list that runs over a few screens), read in order
 * @param {(p: { status: string, progress: number, shot: number, of: number }) => void} [onProgress]
 * @returns {Promise<string[]>} the text, one entry per line the reader found, screenshot after screenshot
 */
export async function readScreenshotLines(files, onProgress) {
  const list = Array.isArray(files) ? files : [files];
  let shot = 1;
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng', 1, {
    logger: (m) => onProgress?.({ status: m.status, progress: m.progress || 0, shot, of: list.length }),
  });
  try {
    const lines = [];
    for (const file of list) {
      const { data } = await worker.recognize(await toCanvas(file));
      lines.push(...String(data.text || '').split('\n'));
      shot += 1;
    }
    return lines;
  } finally {
    await worker.terminate();
  }
}

/** Every image in a paste or drop, in order. */
export function imagesFrom(dataTransfer) {
  const fromItems = [...(dataTransfer?.items || [])]
    .filter((item) => item.kind === 'file' && item.type.startsWith('image/')).map((item) => item.getAsFile());
  if (fromItems.length) return fromItems;
  return [...(dataTransfer?.files || [])].filter((file) => file.type.startsWith('image/'));
}

/** The first image in a paste or drop, or null. */
export const imageFrom = (dataTransfer) => imagesFrom(dataTransfer)[0] || null;
