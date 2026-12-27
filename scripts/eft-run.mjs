// Runs one EFT fetch script with its arguments, then refreshes data/dataStatus.json, so a
// hand-run `npm run eft:<x> -- --flag` still leaves the status file describing the files.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { updateStatus } from './eft-status.mjs';

const [script, ...args] = process.argv.slice(2);
const res = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), script), ...args], { stdio: 'inherit' });
if (res.status === 0) updateStatus();
process.exit(res.status ?? 1);
