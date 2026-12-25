// Contract tests for the two static Garvey pages in public/garvey/:
// the DM helper owns the game, the battle map only shows what the DM page broadcasts.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.cwd(), 'public/garvey');
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const dm = read('dm/index.html');
const sync = read('garvey-sync.js');
// the map embeds a huge base64 picture on one line; drop it so assertions read the real code
const map = read('map/index.html').split('\n').filter((l) => !l.startsWith('const GARVEY_IMG=')).join('\n');
const mapMarkup = map.slice(0, map.indexOf('<script>'));
const mapScript = map.slice(map.indexOf('<script>'));
const action = (name) => new RegExp(`^ {2}${name}:`, 'm').test(dm);

describe('battle map is display-only', () => {
  it('has none of the old controls', () => {
    for (const id of ['fight', 'next', 'size', 'cols', 'rows', 'bgbtn', 'bgname', 'addbtn', 'heal', 'clearfx', 'reset', 'hide', 'show', 'menu', 'bgs', 'adds']) {
      expect(mapMarkup, `id="${id}"`).not.toContain(`id="${id}"`);
    }
    expect(mapMarkup).not.toMatch(/<select|<input|data-a="/);
  });

  it('keeps only the board label and full screen', () => {
    expect(mapMarkup).toContain('id="boardname"');
    expect(mapMarkup).toContain('id="full"');
    expect([...mapMarkup.matchAll(/<button/g)]).toHaveLength(1);
  });

  it('never writes anything back to the DM page', () => {
    expect(mapScript).not.toMatch(/sendEv|garvey-mapq|type:'ev'|\.postMessage\(/);
    expect(mapScript).not.toContain("setItem(SHARED");
    expect(mapScript).not.toContain('setItem(DMKEY');
  });

  it('the plain page cannot save, drag or pick anything', () => {
    expect(mapScript).toContain('function save(){if(!DM_MODE)return;');
    expect(mapScript).toContain("addEventListener('pointerdown',e=>{if(!DM_MODE)return;");
  });

  it('every control exists only in the ?dm=1 window', () => {
    const i = mapScript.indexOf('if(DM_MODE){');
    expect(i).toBeGreaterThan(0);
    const plain = mapScript.slice(0, i);
    expect(plain).not.toMatch(/bgbtn|addbtn|id="cols"|id="menu"/);
    expect([...plain.matchAll(/\.onclick=|\.onchange=/g)]).toHaveLength(1); // Full screen
    const dmPart = mapScript.slice(i);
    for (const id of ['bgbtn', 'addbtn', 'cols', 'rows', 'menu']) expect(dmPart, id).toContain(id);
    expect(mapScript).toContain("/[?&]dm(=|&|$)/.test(location.search)");
  });

  it('shows which board the DM is on and when no fight is running', () => {
    expect(mapScript).toContain('DM board: ${S.dmName}');
    expect(mapScript).toContain('No fight running on the DM page');
    expect(mapScript).toContain('Waiting for the DM page');
  });

  it('has a board for every fight the DM page can start', () => {
    const f = dm.slice(dm.indexOf('const F=['), dm.indexOf('\n];', dm.indexOf('const F=[')));
    const dmIds = [...f.matchAll(/\{id:'([a-z0-9]+)',(?:path|arena)/g)].map((m) => m[1]);
    expect(dmIds.length).toBeGreaterThan(15);
    const d2m = mapScript.match(/const DM2MAP=\{([^}]*)\}/)[1];
    const mapped = Object.fromEntries([...d2m.matchAll(/(\w+):'(\w+)'/g)].map((m) => [m[1], m[2]]));
    const boards = [...mapScript.matchAll(/\{g:'[^']*',id:'(\w+)'/g)].map((m) => m[1]);
    for (const id of dmIds) {
      expect(mapped[id], `DM fight ${id}`).toBeTruthy();
      expect(boards, `board for ${id}`).toContain(mapped[id]);
    }
  });
});

describe('DM page broadcasts the board and holds every control the map had', () => {
  it('publishes the fight id and name, or null when no fight', () => {
    expect(dm).toMatch(/fight:f\?\{sid:f\.sid,id:f\.id,name:f\.name/);
    expect(dm).toContain('GarveySync?.publish(shared())');
  });

  it('links to the DM map window and the view-only map', () => {
    expect(dm).toContain('href="../map/index.html?dm=1"');
    expect(dm).toContain('href="../map/index.html" target="garvey-map"');
  });

  it('no longer reads events from the map', () => {
    expect(dm).not.toMatch(/takeEvs|onEvents|SEENKEY|mapKilled/);
    expect(sync).not.toMatch(/onEvents|queue\(|QKEY/);
    expect(sync).toMatch(/publish\(/);
    expect(sync).toMatch(/read\(/);
  });

  it('HP -1 / +1 / full per kid', () => {
    expect(dm).toMatch(/data-a="kid" data-x="\$\{kid\}\|-1"/);
    expect(dm).toMatch(/data-a="kid" data-x="\$\{kid\}\|1"/);
    expect(dm).toMatch(/data-a="kfull" data-x="\$\{kid\}"/);
    expect(action('kid') && action('kfull')).toBe(true);
  });

  it('set and clear each effect on a kid', () => {
    expect(dm).toContain('data-a="setfx"');
    expect(dm).toContain('data-a="clearfx"');
    expect(action('setfx') && action('clearfx')).toBe(true);
  });

  it('mark monsters down and back up, remove from a custom fight', () => {
    expect(dm).toContain('data-a="mdown"');
    expect(dm).toContain('data-a="mup"');
    expect(dm).toContain('data-a="mdel"');
    expect(action('mdown') && action('mup') && action('mdel')).toBe(true);
  });

  it('critters -1 and -5, any number, and adding monsters', () => {
    expect(dm).toContain('data-x="${s.wave}|1">Hit −1');
    expect(dm).toContain('data-x="${s.wave}|5">Hit −5');
    expect(dm).toContain('data-a="killn"');
    expect(dm).toContain('data-a="addm"');
  });

  it('reset / end a fight and pick the board', () => {
    expect(action('reset') && action('end') && action('start')).toBe(true);
    expect(dm).toContain('data-a="start"');
  });
});

describe('rule picks', () => {
  it('Moon Arrow kills 2 critters of a swarm', () => {
    expect(dm).toMatch(/d:d\[0\]\+3,kill:2,shell:1,txt:`Moon Arrow/);
  });

  it('every kid starts the next fight at full HP, even one who was down once', () => {
    const fn = dm.match(/function backIn\(\)\{[^\n]*\}/)[0];
    expect(fn).toContain('k.hp=mx');
    expect(fn).toMatch(/k\.out\|\|k\.hp<mx/);
  });

  it('the Bog Witch hex hits every kid for 1 and ignores Melee -1 and Protect', () => {
    expect(dm).toContain("dmg:miss?0:(m.type==='witch'?base:cut(k.id,base))");
    expect(dm).toContain("let ks=up();");
    expect(dm).toMatch(/base=m\.type==='witch'\?1:2/);
  });
});
