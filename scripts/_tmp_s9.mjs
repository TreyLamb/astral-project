import fs from 'node:fs';
import { PDFParse } from 'pdf-parse';
const [,, pdf, pages, outDir] = process.argv;
const p = new PDFParse({ data: new Uint8Array(fs.readFileSync(pdf)) });
for (const n of pages.split(',').map(Number)) {
  const r = await p.getScreenshot({ first: n, last: n, scale: 1.3 });
  fs.writeFileSync(`${outDir}/c13c-${n}.png`, Buffer.from(String(r.pages[0].dataUrl).split(',').pop(), 'base64'));
}
console.log('ok');
