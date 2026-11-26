import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Trey, 2026-11-23: an open Zones/Routes/Presets panel squeezed the Filters panel and its list ran on
// underneath the next panel, so filters were unreachable unless every other menu stayed shut. The fix
// is pure CSS, so this pins the rules that make it hold.
const css = fs.readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'EftShopping.css'),
  'utf8',
);

describe('map filter rail never lets one panel cover another', () => {
  it('rail panels do not shrink below their content (the rail scrolls instead)', () => {
    expect(css).toMatch(/\.eft-map-rail > \* \{ flex-shrink: 0; \}/);
  });

  // 2026-11-24: letting the list shrink to a floor fixed the overlap but left the filters "scrunched".
  it('the filter list keeps a fixed, generous height; nothing squeezes it', () => {
    const m = css.match(/\.eft-map-rail \.eft-panel-filters \.eft-map-filters \{[^}]*max-height: (\d+)vh/);
    expect(m).toBeTruthy();
    expect(Number(m[1])).toBeGreaterThanOrEqual(50);
    expect(css).not.toMatch(/\.eft-panel-filters:not\(\.eft-is-closed\) \{[^}]*flex: 0 1/);
  });

  it('the Filters panel carries the class those rules target', () => {
    const view = fs.readFileSync(
      path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'views', 'MapView.jsx'),
      'utf8',
    );
    expect(view).toMatch(/title="Filters"\s+className="eft-panel-filters"/);
  });
});
