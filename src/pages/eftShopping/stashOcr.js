// Runs the stash reader (eftStashRead.js) in the browser. The text model is PaddleOCR's PP-OCRv4 recognizer
// (Apache-2.0), the same one the PC scanner's RapidOCR uses, as packaged by @gutenye/ocr-models (MIT) and served by
// jsDelivr; onnxruntime-web runs it, its wasm also from jsDelivr. About 20 MB the first time, then the browser cache.
import { readShot } from './eftStashRead';

const ORT_VERSION = '1.27.0';   // the onnxruntime-web in package.json: the wasm must be the same version
const MODELS = 'https://cdn.jsdelivr.net/npm/@gutenye/ocr-models@1.4.2/assets/';

let engine = null;

async function fetchOk(url, as) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`could not download the text reader (${res.status})`);
  return res[as]();
}

function load() {
  engine ||= (async () => {
    const ort = await import('onnxruntime-web/wasm');
    ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
    ort.env.wasm.numThreads = 1;
    const [model, keys] = await Promise.all([
      fetchOk(`${MODELS}ch_PP-OCRv4_rec_infer.onnx`, 'arrayBuffer'),
      fetchOk(`${MODELS}ppocr_keys_v1.txt`, 'text'),
    ]);
    const session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
    return { ort, session, dict: ['', ...keys.split('\n'), ' '] };
  })();
  engine.catch(() => { engine = null; });
  return engine;
}

async function pixels(file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close?.();
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/**
 * @param files  screenshots, read in order
 * @param index  buildNameIndex(itemNames rows)
 * @param onProgress  ({ loading } | { shot, of })
 * @returns {Promise<{name: string, labels: object[] | null}[]>}  labels null: no inventory grid in that picture
 */
export async function readStashScreenshots(files, index, onProgress) {
  onProgress?.({ loading: true });
  const { ort, session, dict } = await load();
  let calls = 0;
  const recognize = async (t) => {
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', t.data, [1, 3, t.height, t.width]) });
    const o = out[session.outputNames[0]];
    calls += 1;
    if (calls % 8 === 0) await new Promise((r) => { setTimeout(r, 0); });   // let the page repaint between strips
    return { data: o.data, T: o.dims[1], classes: o.dims[2] };
  };
  const results = [];
  for (let i = 0; i < files.length; i += 1) {
    onProgress?.({ shot: i + 1, of: files.length });
    const res = await readShot(await pixels(files[i]), recognize, dict, index);
    results.push({ name: files[i].name || `Screenshot ${i + 1}`, labels: res ? res.labels : null });
  }
  return results;
}
