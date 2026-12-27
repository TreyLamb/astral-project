// Contract tests for the static Garvey site in public/garvey/:
// the fight tracker (helper/) owns the fight, the DM view (dm/) owns the world map and drives the player screen (play/),
// and the battle map only shows what they broadcast.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.cwd(), 'public/garvey');
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const dm = read('helper/index.html');
const dmView = read('dm/index.html');
const play = read('play/index.html');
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

  it('lives inside the DM view, which also holds the DM battle map', () => {
    expect(dmView).toContain('src="../helper/index.html?embed=1"');
    expect(read('stage.js')).toContain("map/index.html?embed=1${dm?'&dm=1':''}");
    expect(dm).toContain('href="../dm/index.html"');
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

describe('the player screen has no controls', () => {
  it('has no buttons, inputs or actions of its own', () => {
    expect(play).not.toMatch(/<button|<input|<select|data-a=/);
    expect(play).not.toMatch(/publish\(|setItem\(/);
  });
  it('the stage only draws DM marks and buttons in the DM view', () => {
    const w = read('world.js');
    expect(w).toMatch(/data-a="iused"/);
    expect(w).toMatch(/\$\{dm\?` data-a="iused"/);
  });
});

describe('game content', () => {
  const window = {};
  new Function('window', read('game.js'))(window);
  const G = window.GARVEY, BY = G.byId;
  const rightMaps = ['cabin', 'woods', 'bridge', 'hill', 'snowy', 'hollow', 'door'];

  it('every exit and every from points at a real place', () => {
    for (const p of G.places) {
      for (const e of p.exits || []) expect(BY[e.to], `${p.id} -> ${e.to}`).toBeTruthy();
      if (p.from) expect(BY[p.from], `${p.id} from`).toBeTruthy();
    }
  });

  it('every right-path map to the Stone Door has 2 wrong paths: one stops at once, one runs 2 or 3 maps', () => {
    for (const id of rightMaps) {
      const wrong = BY[id].exits.map((e) => BY[e.to]).filter((q) => q.kind === 'wrong');
      expect(wrong, id).toHaveLength(2);
      const now = wrong.filter((q) => q.stop && !q.path), long = wrong.filter((q) => q.path);
      expect(now, id).toHaveLength(1);
      expect(long, id).toHaveLength(1);
      const chain = G.places.filter((q) => q.path === long[0].path).sort((a, b) => a.step - b.step);
      expect([2, 3], id).toContain(chain.length);
      chain.forEach((q, i) => { expect(q.step).toBe(i + 1); expect(q.of).toBe(chain.length); expect(!!q.stop).toBe(i === chain.length - 1) });
    }
  });

  it('every wrong map has turn-back lines, and every hard stop says what stops them and the way back', () => {
    for (const p of G.places.filter((q) => q.kind === 'wrong')) {
      expect(p.dm.turn && p.dm.turn.length, p.id).toBeGreaterThan(0);
      if (p.stop) { expect(p.dm.stop, p.id).toBeTruthy(); expect(p.dm.back, p.id).toBeTruthy() }
    }
  });

  it('every fight a place starts exists in the fight tracker', () => {
    const f = dm.slice(dm.indexOf('const F=['), dm.indexOf('\n];', dm.indexOf('const F=[')));
    const ids = [...f.matchAll(/\{id:'([a-z0-9]+)',/g)].map((m) => m[1]);
    for (const p of G.places) for (const [id] of p.fights || []) expect(ids, `${p.id}: ${id}`).toContain(id);
  });

  it('no hint, turn-back line or hard stop leans on a treasure before the kids can have it', () => {
    const order = ['cabin', 'woods', 'bridge', 'hill', 'snowy', 'hollow', 'door', 'cave', 'gate'];
    const root = (q) => (q.kind === 'wrong' ? root(BY[q.from]) : q);
    for (const p of G.places) {
      const i = order.indexOf(root(p).id);
      if (i < 0) continue;
      const d = p.dm || {}, text = [...(d.hints || []), ...(d.turn || []), d.stop || '', d.back || ''].join(' ');
      const also = { mack: 'sword', duncan: 'bow|rope arrow', teagan: 'hammer', london: 'dagger|wand' };
      for (const [kid, it] of Object.entries(G.items)) {
        if (!new RegExp(`\\b(${it.name.split(' ').pop()}${also[kid] ? '|' + also[kid] : ''})s?\\b`, 'i').test(text)) continue;
        const at = order.indexOf(it.at), ok = at < i || (p.kind === 'wrong' && at === i && it.at !== 'cabin');
        expect(ok, `${p.id} leans on the ${it.name}, found at ${it.at}`).toBe(true);
      }
    }
  });
});

describe("Owl's Eye", () => {
  it('shows three states: full, hurt, below half', () => {
    const lvl = new Function(`${dm.match(/const lvl=m=>[^\n]*;/)[0]} return lvl;`)();
    expect(lvl({ hp: 20, max: 20 })).toBe('full');
    expect(lvl({ hp: 11, max: 20 })).toBe('hurt');
    expect(lvl({ hp: 10, max: 20 })).toBe('low');
    expect(lvl({ hp: 0, max: 20 })).toBe('beaten');
    for (const k of ['full', 'hurt', 'low']) expect(mapScript).toMatch(new RegExp(`\\b${k}:\\['`));
  });
  it('keeps the swoop', () => {
    expect(dm).toMatch(/Owl makes a monster miss/);
  });
});

describe('world map fog', () => {
  const window = {};
  new Function('window', read('game.js'))(window);
  new Function('window', 'BroadcastChannel', 'addEventListener', 'localStorage', read('world.js'))(window, undefined, () => {}, { getItem: () => null });
  const Wd = window.GarveyWorld, G = window.GARVEY;
  const ws = { ...Wd.fresh(), party: 'cabin', seen: { cabin: 1 } };
  const names = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].toLowerCase());
  for (const signs of [false, true]) {
    it(`players see only the cabin and its exit signs (${signs ? 'local' : 'world'} map)`, () => {
      const t = names(Wd.mapSVG(ws, { signs }));
      const signsHere = signs ? G.byId.cabin.exits.map((e) => e.label.toLowerCase()) : [];
      for (const p of G.places) if (p.id !== 'cabin' && !signsHere.includes(p.name.toLowerCase())) expect(t, p.name).not.toContain(p.name.toLowerCase());
      expect(t.join(' ')).not.toMatch(/town road/);
      if (signs) expect(t).toContain('into the woods');
    });
  }
  it('the DM still sees every place', () => {
    const t = names(Wd.mapSVG(ws, { dm: true, signs: true }));
    expect(t).toContain('the fox track');
    expect(t.join(' ')).toMatch(/town road/);
  });
});

describe('player screen borders', () => {
  const css = read('stage.css'), js = read('stage.js');
  it('kids, items, trail powers and clues sit on the left border', () => {
    expect(css).toMatch(/\.railbox\{[^}]*left:0/);
    expect(css).toMatch(/\.pane\{left:var\(--rail\)\}/);
    expect(js).toMatch(/<aside class="railbox"><div class="railk"><\/div><div class="cluebar"><\/div><\/aside>/);
  });
  it('the turn strip runs across the top of the battle map', () => {
    expect(js).toMatch(/class="pane battle"[^>]*><div class="turntop">/);
    expect(js).toMatch(/until \$\{esc\(x\.n\)\}/);
    expect(map).toMatch(/html\.embed #turnbar\{display:none/);
  });
});

describe('DM view reaches everything', () => {
  const window = {};
  new Function('window', read('brief.js'))(window);
  const B = window.GARVEY_BRIEF;
  it('has the whole DM brief, stop by stop, with every monster', () => {
    const t = B.sections.map((s) => s.t).join(' | ');
    for (const k of ['Opening', 'The heroes', 'Stop 1', 'Stop 2', 'Stop 3', 'Stop 4', 'Stop 5', 'Finale', 'Stop 6', 'The Wrong Path']) expect(t).toContain(k);
    expect(B.monsters.length).toBeGreaterThanOrEqual(15);
    expect(t).not.toMatch(/Screen setup/);
    expect(B.sections.map((s) => s.h).join('')).not.toMatch(/<script|<img|onerror/i);
  });
  it('has Brief, Kids and Monsters tabs and opens a sheet for any kid or monster', () => {
    expect(dmView).toMatch(/\['brief','Brief'\],\['kids','Kids'\],\['mons','Monsters'\]/);
    expect(dmView).toMatch(/kid:x=>openSheet/);
    expect(dmView).toMatch(/mon:x=>openSheet/);
    expect(read('world.js')).toMatch(/data-a="kid"/);
    expect(dm).toMatch(/window\.GarveyDM=\{data:/);
  });
  it('the player view loads none of it', () => {
    expect(play).not.toMatch(/brief\.js/);
  });
});
