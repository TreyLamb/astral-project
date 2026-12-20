// Chapter 6 (applied) - runway numbers as a rule applied both ways (with the L/R swap at the far end), which runway the
// wind favors, headwind and crosswind components, the heading of every pattern leg, pattern altitude, ATC light-gun
// signals, and the visual approach lights. Two of the ten OATTS items and Barron's Test 1 items 2, 5 and 6 sit here.
// Sources: Aeronautical Information Manual (AIM) 2-3, 4-3 and table 4-3-1 (light gun signals); PHAK ch. 14.

import { registerTemplate } from '../../engine/generator.js';
import { W, check, hdg, norm360, rwy, fmt, scenarioFamily } from './applied.js';

const recip = (n) => ((n + 17) % 36) + 1;
const SWAP = { L: 'R', R: 'L', C: 'C', '': '' };

registerTemplate({
  id: 'ai-runway-numbers',
  subtest: 'AI',
  band: 2,
  name: 'Runway numbers: heading to number, number to heading, the far end',
  concepts: ['runway-numbering'],
  generate: (rng, h) => {
    const kind = h.pick(['to-number', 'to-heading', 'far-end', 'far-end']);
    const n = h.int(1, 36);
    if (kind === 'to-number') {
      const d = h.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      const H = norm360(n * 10 + d) || 360;
      const ans = Math.round(H / 10) || 36;
      check(ans === n, 'to-number');
      const wrong = [
        W(`Runway ${rwy(recip(n))}`, 'opposite-end', 'that is the number at the other end'),
        W(`Runway ${rwy((n % 36) + 1)}`, 'arithmetic-slip', 'rounded the wrong way'),
        W(`Runway ${rwy(((n + 34) % 36) + 1)}`, 'arithmetic-slip', 'rounded the wrong way'),
        W(`Runway ${rwy(recip((n % 36) + 1))}`, 'opposite-end', 'the other end, and rounded wrongly'),
      ];
      return {
        stem: h.pick([`A runway is aligned with a magnetic heading of ${hdg(H)} degrees. What is its runway number?`, `Taking off on a magnetic heading of ${hdg(H)}, which runway is the aircraft using?`]),
        ...h.choices(`Runway ${rwy(n)}`, wrong), variant: 'to-number', tags: ['ai', 'runways'],
        explanation: `Round the magnetic heading to the nearest 10 degrees and drop the last zero: ${hdg(H)} -> ${hdg(n * 10)} -> runway ${rwy(n)}.`,
      };
    }
    if (kind === 'to-heading') {
      const wrong = [
        W(`${hdg(recip(n) * 10)} degrees magnetic`, 'opposite-end', 'that is the heading of the other end'),
        W(`${hdg(n * 10)} degrees true`, 'wrong-case', 'runways are numbered from MAGNETIC north'),
        W(`${hdg(n * 10 + 10)} degrees magnetic`, 'arithmetic-slip', 'one runway number too high'),
        W(`${hdg(n * 10 - 10)} degrees magnetic`, 'arithmetic-slip', 'one runway number too low'),
      ];
      return {
        stem: h.pick([`An aircraft is lined up on runway ${rwy(n)}. About what is its heading?`, `Runway ${rwy(n)} points in what direction?`]),
        ...h.choices(`${hdg(n * 10)} degrees magnetic`, wrong), variant: 'to-heading', tags: ['ai', 'runways'],
        explanation: `Add a zero: runway ${rwy(n)} is about ${hdg(n * 10)} degrees MAGNETIC. The other end is ${rwy(recip(n))}, 180 degrees away.`,
      };
    }
    const suf = h.pick(['', '', 'L', 'R', 'C']);
    const r = recip(n);
    check(Math.abs(r * 10 - n * 10) === 180, 'far-end');
    const wrong = [
      ...(suf === 'L' || suf === 'R' ? [W(`${rwy(r)}${suf}`, 'wrong-case', 'the letter flips: the left runway seen from one end is the right runway from the other')] : []),
      W(`${rwy(n)}${SWAP[suf]}`.replace(/^(\d\d)$/, '$1'), 'opposite-end', 'the number changes at the other end'),
      W(`${rwy(((n + 8) % 36) + 1)}${SWAP[suf]}`, 'arithmetic-slip', 'the ends differ by 18, not 9'),
      W(`${rwy(((r + 36) % 36) + 1)}${SWAP[suf]}`, 'arithmetic-slip', 'one too many'),
      W(`${rwy(((r + 34) % 36) + 1)}${SWAP[suf]}`, 'arithmetic-slip', 'one too few'),
    ].filter((w) => w.value !== `${rwy(r)}${SWAP[suf]}`);
    return {
      stem: h.pick([`What number is painted at the opposite end of runway ${rwy(n)}${suf}?`, `A pilot lands on runway ${rwy(n)}${suf}. What is the same strip called when used in the other direction?`]),
      ...h.choices(`${rwy(r)}${SWAP[suf]}`, wrong), variant: `far-end${suf ? ':letter' : ''}`, tags: ['ai', 'runways'],
      explanation: `The two ends face 180 degrees apart, so their numbers differ by 18: ${rwy(n)} and ${rwy(r)}.${suf === 'L' || suf === 'R' ? ` The letter flips too: the ${suf === 'L' ? 'left' : 'right'} runway from one end is the ${suf === 'L' ? 'right' : 'left'} runway from the other, so ${rwy(n)}${suf} is ${rwy(r)}${SWAP[suf]}.` : suf === 'C' ? ' Center stays center.' : ''}`,
    };
  },
});

registerTemplate({
  id: 'ai-runway-wind',
  subtest: 'AI',
  band: 3,
  name: 'Which runway the wind favors, and its headwind and crosswind parts',
  concepts: ['runway-numbering', 'traffic-pattern'],
  generate: (rng, h) => {
    const kind = h.pick(['choose', 'cross', 'head']);
    if (kind === 'choose') {
      const a = h.int(1, 18);
      const b = ((a + h.int(5, 7) - 1) % 18) + 1;
      const c3 = ((b + h.int(5, 7) - 1) % 18) + 1;
      const ends = [a, recip(a), b, recip(b), c3, recip(c3)];
      const pickEnd = h.pick(ends);
      const wind = norm360(pickEnd * 10 + h.pick([-10, 0, 10])) || 360;
      const best = ends.reduce((m, e) => (Math.min(Math.abs(wind - e * 10), 360 - Math.abs(wind - e * 10)) < Math.min(Math.abs(wind - m * 10), 360 - Math.abs(wind - m * 10)) ? e : m), ends[0]);
      check(best === pickEnd, 'choose');
      const wnum = Math.round(wind / 10) || 36;
      const wrong = ends.filter((e) => e !== best).map((e) => W(`Runway ${rwy(e)}`, e === recip(best) ? 'opposite-end' : 'similar-situation', e === recip(best) ? 'that would be a downwind takeoff' : 'that runway is well off the wind'));
      if (wnum !== best) wrong.push(W(`Runway ${rwy(wnum)}`, 'similar-situation', 'there is no such runway here; pick the existing one closest to the wind'));
      wrong.push(W(`Runway ${rwy(recip(wnum))}`, 'opposite-end', 'that points downwind'));
      return {
        stem: h.pick([`An airport has runways ${rwy(a)}/${rwy(recip(a))}, ${rwy(b)}/${rwy(recip(b))} and ${rwy(c3)}/${rwy(recip(c3))}. The wind is from ${hdg(wind)} degrees at 15 knots. Which runway should be used?`, `The tower reports wind from ${hdg(wind)} at 12 knots. The runways are ${rwy(a)}/${rwy(recip(a))}, ${rwy(b)}/${rwy(recip(b))} and ${rwy(c3)}/${rwy(recip(c3))}. Which runway is best for takeoff?`]),
        ...h.choices(`Runway ${rwy(best)}`, wrong), variant: 'choose-runway', tags: ['ai', 'runways'],
        explanation: `Take off and land into the wind: pick the runway whose heading is closest to the direction the wind comes FROM. Wind ${hdg(wind)} -> runway ${rwy(best)} (${hdg(best * 10)}).`,
      };
    }
    const n = h.int(1, 36);
    const ang = h.pick([30, 45, 60, 90, 0, 30, 60]);
    const side = h.pick([1, -1]);
    const v = h.pick([10, 12, 14, 16, 18, 20, 24, 30]);
    const wind = norm360(n * 10 + side * ang) || 360;
    const rad = (ang * Math.PI) / 180;
    const cross = Math.round(v * Math.sin(rad));
    const head = Math.round(v * Math.cos(rad));
    const ans = kind === 'cross' ? cross : head;
    const other = kind === 'cross' ? head : cross;
    check(Math.abs(Math.hypot(cross, head) - v) <= 1 && cross === Math.round(v * Math.cos(((90 - ang) * Math.PI) / 180)), 'components');
    const wrong = [
      W(`${other} knots`, 'swapped-components', kind === 'cross' ? 'that is the headwind part' : 'that is the crosswind part'),
      W(`${v} knots`, 'ignored-the-angle', 'only a wind straight across (or straight down) the runway gives its full strength'),
      W(`${Math.round(v / 2)} knots`, 'wrong-case', 'half the wind is the 30-degree crosswind (or the 60-degree headwind)'),
      W(`${Math.round(v * 0.7)} knots`, 'wrong-case', 'about 0.7 of the wind is the 45-degree case'),
      W(`${Math.round(v * 0.9)} knots`, 'wrong-case', 'about 0.9 of the wind is the 60-degree crosswind'),
      W('0 knots', 'assumed-no-effect', 'there is a component unless the wind is exactly along or across'),
    ];
    return {
      stem: h.pick([`An aircraft is landing on runway ${rwy(n)}. The wind is from ${hdg(wind)} degrees at ${v} knots. About what is the ${kind === 'cross' ? 'crosswind' : 'headwind'} component?`, `Runway ${rwy(n)}, wind ${hdg(wind)} at ${v} knots. What ${kind === 'cross' ? 'crosswind' : 'headwind'} component should the pilot expect?`]),
      ...h.choices(`${ans} knots`, wrong), variant: `${kind}:${ang}`, tags: ['ai', 'runways'],
      explanation: `The wind is ${ang} degrees off the runway (${hdg(n * 10)} vs ${hdg(wind)}). Crosswind = wind x sine of the angle, headwind = wind x cosine. Rule of thumb: 30 degrees -> crosswind 1/2, 45 -> about 0.7, 60 -> about 0.9, 90 -> all of it; the headwind part runs the other way. Here: crosswind about ${cross} knots, headwind about ${head} knots.`,
    };
  },
});

const LEG = ['upwind', 'crosswind', 'downwind', 'base', 'final'];
registerTemplate({
  id: 'ai-pattern-legs',
  subtest: 'AI',
  band: 3,
  name: 'Traffic pattern: the heading of each leg, turns, pattern altitude',
  concepts: ['traffic-pattern'],
  generate: (rng, h) => {
    const kind = h.pick(['leg', 'leg', 'turn', 'altitude']);
    const n = h.int(1, 36);
    const H = n * 10;
    const right = h.rng() < 0.4;
    const t = right ? 'right' : 'left';
    if (kind === 'altitude') {
      const e = h.int(2, 60) * 100;
      return {
        stem: h.pick([`An airport's elevation is ${fmt(e)} feet. At the usual pattern altitude for a light aircraft, what will the altimeter read on downwind?`, `Field elevation is ${fmt(e)} feet MSL. What is the standard traffic pattern altitude for a propeller aircraft?`]),
        ...h.choices(`${fmt(e + 1000)} feet MSL`, [
          W('1,000 feet MSL', 'wrong-case', 'pattern altitude is 1,000 feet ABOVE THE FIELD; the altimeter reads MSL'),
          W(`${fmt(e + 500)} feet MSL`, 'arithmetic-slip', 'the usual figure is 1,000 feet above the field'),
          W(`${fmt(e + 1500)} feet MSL`, 'wrong-case', '1,500 feet above the field is typical for large and turbine aircraft'),
          W(`${fmt(e + 2000)} feet MSL`, 'arithmetic-slip', 'too high'),
          W(`${fmt(e)} feet MSL`, 'assumed-no-effect', 'that is the ground'),
        ]),
        variant: 'altitude', tags: ['ai', 'pattern'],
        explanation: `Pattern altitude is typically 1,000 feet above ground level for light aircraft (1,500 for large and turbine aircraft). The altimeter shows MSL, so add the field elevation: ${fmt(e)} + 1,000 = ${fmt(e + 1000)} feet.`,
      };
    }
    if (kind === 'turn') {
      const from = h.pick(['upwind', 'crosswind', 'downwind', 'base']);
      const to = LEG[LEG.indexOf(from) + 1];
      return {
        stem: h.pick([`In a standard ${t}-hand traffic pattern, which way does the pilot turn from ${from} onto ${to}?`, `${right ? 'Right' : 'Left'} traffic is in use. Turning from the ${from} leg to the ${to} leg, the pilot turns`]),
        ...h.choices(`${right ? 'Right' : 'Left'}, about 90 degrees`, [
          W(`${right ? 'Left' : 'Right'}, about 90 degrees`, 'effect-reversed', `in ${t} traffic every turn is to the ${t}`),
          W(`${right ? 'Right' : 'Left'}, about 180 degrees`, 'wrong-leg', 'each turn in the pattern is a quarter turn'),
          W(`${right ? 'Left' : 'Right'}, about 45 degrees`, 'wrong-leg', '45 degrees is the angle of the entry to downwind'),
          W('No turn; the legs are straight ahead of each other', 'assumed-no-effect', 'the legs form a rectangle'),
        ]),
        variant: `turn:${from}`, tags: ['ai', 'pattern'],
        explanation: `The pattern is a rectangle flown upwind -> crosswind -> downwind -> base -> final, with every turn about 90 degrees in the pattern direction. Left traffic is standard unless published otherwise.`,
      };
    }
    const sgn = right ? 1 : -1;
    const legH = { upwind: H, crosswind: H + sgn * 90, downwind: H + 180, base: H + 180 + sgn * 90, final: H };
    const leg = h.pick(['crosswind', 'downwind', 'base', 'downwind', 'base']);
    const ans = hdg(legH[leg]);
    check(norm360(legH.base - legH.crosswind) === 180, 'legs');
    const wrong = [
      ...Object.entries(legH).filter(([k, v]) => hdg(v) !== ans).map(([k, v]) => W(hdg(v), 'wrong-leg', `${hdg(v)} is the ${k} heading`)),
      W(hdg(H + 180 - sgn * 90), 'effect-reversed', `that leg heading belongs to ${right ? 'left' : 'right'} traffic`),
      W(hdg(H + 180 - sgn * 45), 'wrong-leg', 'that is 45 degrees off the downwind, not a pattern leg'),
    ];
    return {
      stem: h.pick([`An aircraft is landing on runway ${rwy(n)} with ${t} traffic. What is its heading on the ${leg} leg?`, `Runway ${rwy(n)} is in use with a ${t}-hand pattern. About what heading does the pilot fly on ${leg}?`]),
      ...h.choices(ans, wrong), variant: `leg:${leg}:${t}`, tags: ['ai', 'pattern'],
      explanation: `Runway ${rwy(n)} = ${hdg(H)}. Upwind and final ${hdg(H)}; downwind is the reverse, ${hdg(H + 180)}. With ${t} turns, crosswind is ${hdg(legH.crosswind)} and base is ${hdg(legH.base)} (each a ${t} turn of 90 degrees from the leg before).`,
    };
  },
});

// AIM table 4-3-1. A signal means different things to an aircraft on the ground and in the air.
const GUN = {
  'steady green': { ground: 'Cleared for takeoff', air: 'Cleared to land' },
  'flashing green': { ground: 'Cleared to taxi', air: 'Return for landing (a steady green will follow)' },
  'steady red': { ground: 'Stop', air: 'Give way to other aircraft and continue circling' },
  'flashing red': { ground: 'Taxi clear of the runway in use', air: 'Airport unsafe; do not land' },
  'flashing white': { ground: 'Return to the starting point on the airport' },
  'alternating red and green': { ground: 'Exercise extreme caution', air: 'Exercise extreme caution' },
};
const GUNCASES = [];
for (const [sig, m] of Object.entries(GUN)) for (const where of ['ground', 'air']) if (m[where]) GUNCASES.push({ sig, where });
registerTemplate({
  id: 'ai-light-gun',
  subtest: 'AI',
  band: 3,
  name: 'ATC light-gun signals, both directions, on the ground and in the air',
  concepts: ['airport-lighting'],
  stemSpace: 44,
  generate: (rng, h) => {
    const c = h.pick(GUNCASES);
    const where = c.where === 'air' ? h.pick(['in flight', 'in the air', 'on approach']) : h.pick(['on the ground', 'taxiing', 'holding short of the runway']);
    const answer = GUN[c.sig][c.where];
    if (h.rng() < 0.6) {
      const wrong = [];
      const flip = c.where === 'air' ? 'ground' : 'air';
      if (GUN[c.sig][flip] && GUN[c.sig][flip] !== answer) wrong.push(W(GUN[c.sig][flip], 'wrong-case', `that is what ${c.sig} means ${flip === 'air' ? 'in the air' : 'on the ground'}`));
      for (const [s, m] of Object.entries(GUN)) if (s !== c.sig && m[c.where] && m[c.where] !== answer) wrong.push(W(m[c.where], 'similar-situation', `that is ${s}`));
      return {
        stem: h.pick([`An aircraft with a failed radio is ${where} and the tower shows ${/^a/.test(c.sig) ? 'an' : 'a'} ${c.sig} light. What does it mean?`, `${where[0].toUpperCase() + where.slice(1)}, a pilot without a radio sees ${/^a/.test(c.sig) ? 'an' : 'a'} ${c.sig} light-gun signal from the tower. What should the pilot understand?`]),
        ...h.choices(answer, wrong), variant: `gun:meaning:${c.where}`, tags: ['ai', 'airport'],
        explanation: 'Light gun (AIM 4-3-13). Steady green: ground - cleared for takeoff; air - cleared to land. Flashing green: ground - cleared to taxi; air - return for landing. Steady red: ground - stop; air - give way and keep circling. Flashing red: ground - taxi clear of the runway; air - airport unsafe, do not land. Flashing white: ground - return to starting point. Alternating red and green: exercise extreme caution.',
      };
    }
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    const wrong = Object.keys(GUN).filter((s) => s !== c.sig && GUN[s][c.where] !== answer).map((s) => W(cap(s), 'similar-situation', `${s} means "${GUN[s][c.where] ?? GUN[s].ground}"`));
    return {
      stem: h.pick([`Which light-gun signal tells a pilot ${where} "${answer.toLowerCase()}"?`, `A tower controller wants to tell a pilot ${where} with no radio: "${answer}". Which light does the controller show?`]),
      ...h.choices(cap(c.sig), wrong), variant: `gun:signal:${c.where}`, tags: ['ai', 'airport'],
      explanation: `${cap(c.sig)} ${c.where === 'air' ? 'in the air' : 'on the ground'} means "${answer}". Green = go (takeoff, land, taxi), red = stop or do not land, flashing white = go back to start (ground only), red and green alternating = extreme caution.`,
    };
  },
});

// PAPI: four lights in a row. Count the whites.
const PAPI = [
  [4, 'Well above the glide path'], [3, 'Slightly above the glide path'], [2, 'On the glide path'], [1, 'Slightly below the glide path'], [0, 'Well below the glide path'],
];
registerTemplate({
  id: 'ai-papi',
  subtest: 'AI',
  band: 3,
  name: 'Reading a PAPI or VASI',
  concepts: ['airport-lighting'],
  stemSpace: 18,
  generate: (rng, h) => {
    if (h.rng() < 0.65) {
      const [w, a] = h.pick(PAPI);
      const r = 4 - w;
      const lights = `${w === 0 ? 'no' : w} white light${w === 1 ? '' : 's'} and ${r === 0 ? 'no' : r} red light${r === 1 ? '' : 's'}`;
      return {
        stem: h.pick([`On final approach, a pilot sees the PAPI showing ${lights}. Where is the aircraft?`, `A four-light PAPI shows ${lights}. What does that tell the pilot?`]),
        ...h.choices(a, PAPI.filter(([x]) => x !== w).map(([x, t]) => W(t, x < w ? 'effect-reversed' : x > w ? 'effect-reversed' : 'similar-situation', `${x} white light${x === 1 ? '' : 's'} means ${t.toLowerCase()}`))),
        variant: `papi:${w}`, tags: ['ai', 'airport'],
        explanation: 'PAPI: count the WHITE lights. Two white and two red = on the glide path. More white = high (three = slightly high, four = well high). More red = low (three red = slightly low, four red = well low).',
      };
    }
    const V = [['red over white', 'On the glide path'], ['white over white', 'Above the glide path'], ['red over red', 'Below the glide path']];
    const [look, a] = h.pick(V);
    return {
      stem: h.pick([`A two-bar VASI shows ${look}. Where is the aircraft?`, `On approach, the VASI lights appear ${look}. What should the pilot conclude?`, `The VASI shows ${look}. What is the aircraft\'s position relative to the glide path?`]),
      ...h.choices(a, [
        ...V.filter(([l]) => l !== look).map(([l, t]) => W(t, 'effect-reversed', `${l} means ${t.toLowerCase()}`)),
        W('Lined up left of the centerline', 'wrong-case', 'a VASI shows height on the glide path, not left-right alignment'),
        W('Too fast for the approach', 'wrong-case', 'a VASI shows the glide path, not speed'),
      ]),
      variant: `vasi:${look}`, tags: ['ai', 'airport'],
      explanation: '"Red over white, you\'re all right. White over white, you\'ll fly all night (too high). Red over red, you\'re dead (too low)."',
    };
  },
});

scenarioFamily({
  id: 'ai-airport-scenarios',
  band: 3,
  name: 'Airport situations: beacons, markings, signs and position lights',
  concepts: ['airport-markings', 'airport-lighting'],
  items: [
    { v: 'beacon:military', ask: ['At night a pilot sees a rotating beacon flashing two quick white flashes between each green. What kind of airport is it?', 'A beacon shows dual-peaked white flashes alternating with green. What does it identify?'],
      a: 'A military airport', w: [['A civilian land airport', 'similar-situation', 'civil land airports alternate ONE white with green'], ['A water (seaplane) airport', 'similar-situation', 'that is white and yellow'], ['A heliport', 'similar-situation', 'that is green, yellow and white'], ['A closed airport', 'similar-situation', 'a closed airport does not run its beacon']],
      x: 'Beacons: white-green = civil land airport; two quick whites then green = military; white-yellow = water airport; green-yellow-white = heliport.' },
    { v: 'beacon:civil', ask: ['A rotating beacon alternates single white and green flashes. What does it mark?', 'What kind of airport does an alternating white and green beacon identify?'],
      a: 'A lighted civilian land airport', w: [['A military airport', 'similar-situation', 'military shows two quick whites between greens'], ['A seaplane base', 'similar-situation', 'white and yellow'], ['A heliport', 'similar-situation', 'green, yellow and white'], ['A runway closed to landings', 'similar-situation', 'closure is marked with a yellow or white X, not a beacon']],
      x: 'White and green alternating = lighted land airport (civil). Military adds a second white flash.' },
    { v: 'beacon:day', ask: ['The airport beacon at a towered field is on in the middle of a sunny-looking day. What does that usually mean?', 'Why might a control-zone airport\'s beacon be operating during daylight?'],
      a: 'Weather is below basic VFR minimums (ceiling under 1,000 feet or visibility under 3 miles)', w: [['The airport is closed', 'similar-situation', 'a closed airport turns its beacon off'], ['The runway lights are inoperative', 'similar-situation', 'the beacon is not about the runway lights'], ['The tower is closed and pilots should self-announce', 'similar-situation', 'that is shown by the airport directory, not the beacon'], ['Nothing; beacons run all day', 'assumed-no-effect', 'in daylight it often signals IFR conditions']],
      x: 'In Class B, C, D or E surface areas, the beacon running in daylight often means the ceiling is below 1,000 feet and/or visibility below 3 miles: IFR. It is not a guarantee, so check the weather.' },
    { v: 'hold-short', ask: ['A pilot taxiing toward a runway comes to a hold-short marking of two solid and two dashed yellow lines. The solid lines are nearest the pilot. What must the pilot do?', 'Approaching a runway hold-short line from the side with the solid lines, what is required?'],
      a: 'Stop and hold until cleared onto or across the runway', w: [['Continue across; solid lines need no clearance', 'effect-reversed', 'the SOLID side is the side you hold on'], ['Stop only at night', 'wrong-case', 'the marking applies at all times'], ['Slow down and look both ways, then cross', 'similar-situation', 'at a towered field, crossing needs a clearance'], ['Hold only if the runway lights are on', 'wrong-case', 'the lights do not change the rule']],
      x: 'Solid lines toward you = hold here. Dashed side toward you = you are exiting the runway and may cross to clear it.' },
    { v: 'displaced', ask: ['White arrows lead along the centerline to a white bar across the runway. What may the area with the arrows be used for?', 'A runway has a displaced threshold marked with white arrows. What may that portion be used for?'],
      a: 'Taxiing, takeoff and landing rollout, but not touchdown', w: [['Nothing at all; it is not usable', 'similar-situation', 'that is a blast pad, marked with yellow chevrons'], ['Touchdown only', 'effect-reversed', 'touchdown is exactly what it is NOT for'], ['Parking aircraft', 'similar-situation', 'it is runway pavement'], ['Helicopter landings only', 'similar-situation', 'no such rule']],
      x: 'Displaced threshold (white arrows): usable for taxi, takeoff and the landing rollout from the other direction, not for landing on. Blast pad or stopway (yellow chevrons): not usable at all.' },
    { v: 'closed', ask: ['A large X is painted at each end of a runway. What does it mean?', 'What does a yellow or white X on a runway indicate?'],
      a: 'The runway is closed', w: [['The runway is for takeoffs only', 'similar-situation', 'there is no such marking'], ['It marks the touchdown zone', 'similar-situation', 'touchdown zone bars are rectangles'], ['It marks a helicopter landing area', 'similar-situation', 'that is an H'], ['It marks the runway intersection', 'similar-situation', 'intersections carry no X']],
      x: 'An X on a runway (or taxiway) means closed.' },
    { v: 'sign:location', ask: ['A sign with yellow letters on a black background reads "B". What does it tell the pilot?', 'What does a yellow-on-black taxiway sign show?'],
      a: 'The pilot is on taxiway B', w: [['Taxiway B is ahead, in the direction of the arrow', 'similar-situation', 'that is a black-on-yellow DIRECTION sign'], ['The pilot must hold short of taxiway B', 'similar-situation', 'mandatory signs are white on red'], ['Taxiway B is closed', 'similar-situation', 'closure is marked with an X'], ['There are 2,000 feet of runway left', 'similar-situation', 'distance remaining signs are white numbers on black']],
      x: 'Yellow on black = location (where you ARE). Black on yellow = direction (where you can GO). White on red = mandatory.' },
    { v: 'sign:mandatory', ask: ['A sign with white letters on a red background reads "18-36". What must the pilot do?', 'What does a white-on-red runway sign at a taxiway tell the pilot?'],
      a: 'Hold short; do not enter runway 18-36 without a clearance', w: [['Turn onto runway 18-36 here', 'similar-situation', 'a direction sign is black on yellow'], ['Runway 18-36 is closed', 'similar-situation', 'closure is shown with an X'], ['The pilot is now on runway 18-36', 'similar-situation', 'a runway location sign is yellow on black'], ['Expect a crosswind from 18 or 36', 'similar-situation', 'signs do not report wind']],
      x: 'White on red = mandatory instruction: a runway holding position. Do not cross without clearance.' },
    { v: 'nav-lights:head-on', ask: ['At night, a pilot sees another aircraft\'s red position light on the right and its green light on the left. What is the other aircraft doing?', 'Another aircraft at night shows its green wingtip light on your left and its red one on your right. Which way is it pointing?'],
      a: 'Coming toward you, head on', w: [['Flying away from you', 'effect-reversed', 'going away you would see its white tail light'], ['Crossing from your left to your right', 'similar-situation', 'you would see only its green light'], ['Crossing from your right to your left', 'similar-situation', 'you would see only its red light'], ['Parked with its engines running', 'similar-situation', 'that is shown by the red anti-collision beacon']],
      x: 'Red is on the LEFT wingtip, green on the RIGHT, white on the tail. If its red appears on your right and its green on your left, its left wing is on your right: it is facing you.' },
    { v: 'nav-lights:white', ask: ['At night, a pilot sees only a steady white light from another aircraft at the same altitude. What is it doing?', 'Seeing only another aircraft\'s white position light, what can the pilot tell?'],
      a: 'It is flying away from the pilot', w: [['It is coming straight toward the pilot', 'effect-reversed', 'head on you would see red and green'], ['It is crossing from left to right', 'similar-situation', 'you would see its green light'], ['It is landing', 'similar-situation', 'the light does not show that'], ['It has its anti-collision beacon on', 'similar-situation', 'the anti-collision light flashes red or white']],
      x: 'The white position light is on the tail, so seeing only white means you are behind it.' },
    { v: 'runway-edge-amber', ask: ['On an instrument runway, the white runway edge lights turn amber near the end. What does that mean?', 'What do amber (yellow) runway edge lights mark on an instrument runway?'],
      a: 'The last 2,000 feet of runway (or half the runway, if shorter)', w: [['The first 2,000 feet of runway', 'effect-reversed', 'they mark the END you are rolling toward'], ['A taxiway exit', 'similar-situation', 'taxiway edges are blue'], ['A closed portion of the runway', 'similar-situation', 'closure is marked by an X'], ['The touchdown zone', 'similar-situation', 'touchdown zone lights are white bars in the pavement']],
      x: 'Runway edge lights are white; on instrument runways the last 2,000 feet (or half the length) are amber, a caution zone.' },
  ],
});
