// Big files the site no longer keeps in public/ (Trey, 2026-12-25). `npm run afrotc:pdfs-upload` fills cloudFiles.json
// with each file's Firebase Storage address; until it has, a file is served from public/ as before.
import CLOUD from './cloudFiles.json';

export const fileUrl = (publicPath) => CLOUD[publicPath] ?? publicPath;
