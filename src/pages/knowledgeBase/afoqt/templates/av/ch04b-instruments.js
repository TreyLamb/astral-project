// Chapter 4 (applied) - what each instrument SHOWS when something fails, both directions (blockage -> reading, readings ->
// which blockage), the compass errors as a rule over heading x action, standard-rate turns, and the altimeter and
// true-airspeed rules of thumb as quick numbers.
// Source: PHAK ch. 8 (blockage of the pitot-static system, alternate static source, compass turning and acceleration errors,
// standard-rate turn 3 degrees per second). The handoff asked for exactly this: "what happens to the altimeter if the static
// port blocks".

import { registerTemplate } from '../../engine/generator.js';
import { W, check, fmt, scenarioFamily } from './applied.js';

const OPTS = {
  asi: { name: 'airspeed indicator', Z: 'It drops to zero', HI: 'It reads higher than the actual airspeed', LO: 'It reads lower than the actual airspeed', OK: 'It reads correctly', FZ: 'It stays fixed even as the airspeed changes' },
  alt: { name: 'altimeter', Z: 'It drops to zero', HI: 'It reads higher than the actual altitude', LO: 'It reads lower than the actual altitude', OK: 'It reads correctly', FZ: 'It freezes at the altitude where the blockage happened' },
  vsi: { name: 'vertical speed indicator', Z: 'It reads zero', HI: 'It briefly shows a climb', LO: 'It shows a descent', OK: 'It reads correctly', FZ: 'It sticks at the last rate shown' },
};
// What each failure does, per instrument and flight phase. '*' = every phase.
const FAIL = {
  'pitot-inlet': { says: ['ice blocks the ram-air inlet of the pitot tube, but its drain hole stays open', 'the pitot tube\'s inlet clogs while its drain hole remains clear'],
    asi: { '*': 'Z' }, alt: { '*': 'OK' }, vsi: { '*': 'OK' } },
  'pitot-both': { says: ['ice blocks both the pitot tube\'s inlet and its drain hole', 'the pitot tube\'s inlet and drain hole are both blocked'],
    asi: { climb: 'HI', descent: 'LO', level: 'FZ' }, alt: { '*': 'OK' }, vsi: { '*': 'OK' } },
  static: { says: ['the static port ices over', 'the static port becomes blocked'],
    asi: { climb: 'LO', descent: 'HI' }, alt: { '*': 'FZ' }, vsi: { '*': 'Z' } },
  'alternate-static': { says: ['the pilot of an unpressurized aircraft switches to the alternate static source inside the cabin', 'the alternate static source, which vents into the unpressurized cabin, is selected'],
    asi: { '*': 'HI' }, alt: { '*': 'HI' }, vsi: { level: 'HI' } },
};
const PHASE = { climb: 'during a climb', descent: 'during a descent', level: 'in level flight' };
const WHY = {
  'pitot-inlet': 'With the inlet blocked and the drain open, the pressure in the line drains away to static pressure: no difference, so the airspeed indicator falls to zero. The altimeter and VSI use only static pressure and are unaffected.',
  'pitot-both': 'With inlet and drain both blocked, the trapped pressure stays fixed while static pressure changes with altitude, so the airspeed indicator acts like an altimeter: it reads higher as the aircraft climbs, lower as it descends, and ignores real speed changes in level flight.',
  static: 'A blocked static port traps the pressure of the altitude where it blocked: the altimeter freezes there and the VSI reads zero. The airspeed indicator reads LOW in a climb and HIGH in a descent (dangerous: it can hide an overspeed).',
  'alternate-static': 'Cabin air in an unpressurized aircraft is at slightly LOWER pressure than outside (venturi effect), so the altimeter reads higher, the airspeed indicator reads faster and the VSI shows a momentary climb.',
};
const CASES = [];
for (const [f, d] of Object.entries(FAIL)) for (const inst of ['asi', 'alt', 'vsi']) for (const ph of Object.keys(PHASE)) {
  const code = d[inst][ph] ?? d[inst]['*'];
  if (code) CASES.push({ f, inst, ph, code });
}

registerTemplate({
  id: 'ai-pitot-static-failure',
  subtest: 'AI',
  band: 3,
  name: 'Pitot-static blockage -> what each instrument shows',
  concepts: ['pitot-static-instruments', 'instrument-failures'],
  generate: (rng, h) => {
    const c = h.pick(CASES);
    const o = OPTS[c.inst];
    const cause = h.pick(FAIL[c.f].says);
    const stem = h.pick([
      `${PHASE[c.ph][0].toUpperCase() + PHASE[c.ph].slice(1)}, ${cause}. What does the ${o.name} do?`,
      `If ${cause} ${PHASE[c.ph]}, how will the ${o.name} behave?`,
    ]);
    const wrong = Object.entries(o).filter(([k]) => k !== 'name' && k !== c.code).map(([k, v]) => W(v,
      k === 'OK' ? 'assumed-no-effect' : (['HI', 'LO'].includes(k) && ['HI', 'LO'].includes(c.code)) ? 'effect-reversed' : 'similar-situation',
      k === 'OK' ? `the ${o.name} IS affected by this failure` : 'that is how a different failure shows'));
    check(o[c.code], `${c.f} ${c.inst}`);
    return { stem, ...h.choices(o[c.code], wrong), variant: `${c.f}:${c.inst}`, tags: ['ai', 'instruments'], explanation: WHY[c.f] };
  },
});

const SYMPTOMS = [
  { f: 'static', says: ['In a climb, the altimeter stops moving and the vertical speed indicator shows zero', 'The altimeter is stuck at one altitude and the VSI reads zero while the aircraft is clearly descending'] },
  { f: 'pitot-inlet', says: ['The airspeed indicator falls to zero, while the altimeter and VSI work normally', 'In cruise, the airspeed needle drops to zero; the other pitot-static instruments are normal'] },
  { f: 'pitot-both', says: ['In a climb at constant power and attitude, the airspeed indicator shows a steadily increasing airspeed, and the altimeter is normal', 'The airspeed indicator rises in climbs and falls in descents, and does not respond to power changes in level flight'] },
  { f: 'vacuum', says: ['The attitude indicator and the heading indicator both begin to drift and tilt, while the turn coordinator is normal', 'The attitude and heading indicators fail together, but the airspeed indicator, altimeter and turn coordinator work'] },
];
const FAILNAME = {
  static: 'A blocked static port', 'pitot-inlet': 'A blocked pitot inlet with the drain hole open', 'pitot-both': 'A blocked pitot inlet and drain hole',
  vacuum: 'A failed vacuum pump', 'alternate-static': 'Use of the alternate static source', electrical: 'A failed electrical system',
};
registerTemplate({
  id: 'ai-instrument-diagnose',
  subtest: 'AI',
  band: 4,
  name: 'Instrument readings -> which system failed',
  concepts: ['instrument-failures', 'gyroscopic-instruments', 'pitot-static-instruments'],
  stemSpace: 8,
  generate: (rng, h) => {
    const s = h.pick(SYMPTOMS);
    const wrong = Object.keys(FAILNAME).filter((k) => k !== s.f).map((k) => W(FAILNAME[k], 'wrong-instrument', 'that failure shows differently'));
    return {
      stem: `${h.pick(s.says)}. What is the most likely cause?`,
      ...h.choices(FAILNAME[s.f], wrong), variant: `diagnose:${s.f}`, tags: ['ai', 'instruments'],
      explanation: s.f === 'vacuum'
        ? 'In a typical light aircraft the attitude and heading indicators are vacuum-driven gyros and the turn coordinator is electric. Two vacuum instruments failing together, with the electric one fine, points at the vacuum pump.'
        : WHY[s.f],
    };
  },
});

// Compass errors, Northern Hemisphere. Turning error is greatest on north and south; acceleration error on east and west.
const C = {
  LAG: 'It briefly shows a turn in the opposite direction',
  LEAD: 'It shows more turn than the aircraft has made',
  NORTH: 'It shows a turn toward north',
  SOUTH: 'It shows a turn toward south',
  OK: 'It reads about correctly',
};
const COMPASS = [];
for (const hd of ['north', 'south', 'east', 'west']) {
  for (const act of ['turn-left', 'turn-right', 'accelerate', 'decelerate']) {
    let a;
    if (act.startsWith('turn')) a = hd === 'north' ? 'LAG' : hd === 'south' ? 'LEAD' : 'OK';
    else a = (hd === 'east' || hd === 'west') ? (act === 'accelerate' ? 'NORTH' : 'SOUTH') : 'OK';
    COMPASS.push({ hd, act, a });
  }
}
const ACT = { 'turn-left': 'begins a turn to the left', 'turn-right': 'begins a turn to the right', accelerate: 'accelerates', decelerate: 'slows down' };
registerTemplate({
  id: 'ai-compass-errors',
  subtest: 'AI',
  band: 4,
  name: 'Magnetic compass turning and acceleration errors',
  concepts: ['magnetic-compass'],
  stemSpace: 32,
  generate: (rng, h) => {
    const c = h.pick(COMPASS);
    const stem = h.pick([
      `In the Northern Hemisphere, an aircraft heading ${c.hd} ${ACT[c.act]}. What does the magnetic compass show at first?`,
      `Flying a heading of ${c.hd} in the Northern Hemisphere, the pilot ${ACT[c.act].replace('begins', 'starts')}. How does the magnetic compass respond?`,
    ]);
    const wrong = Object.entries(C).filter(([k]) => k !== c.a).map(([k, v]) => W(v,
      (k === 'NORTH' && c.a === 'SOUTH') || (k === 'SOUTH' && c.a === 'NORTH') || (k === 'LAG' && c.a === 'LEAD') || (k === 'LEAD' && c.a === 'LAG') ? 'effect-reversed' : k === 'OK' ? 'assumed-no-effect' : 'wrong-case',
      k === 'NORTH' || k === 'SOUTH' ? 'acceleration error shows on east and west headings: ANDS, accelerate north, decelerate south' : 'turning error is greatest on north and south: it lags turning from north and leads turning from south'));
    return {
      stem, ...h.choices(C[c.a], wrong), variant: `compass:${c.act.startsWith('turn') ? 'turn' : 'speed'}:${c.hd}`, tags: ['ai', 'compass'],
      explanation: 'Northern Hemisphere: turning from NORTH the compass lags (first shows the opposite turn); turning from SOUTH it leads. On EAST or WEST headings, accelerating shows a turn toward north and decelerating toward south (ANDS). Turning error is small on east and west; acceleration error is nil on north and south.',
    };
  },
});

registerTemplate({
  id: 'ai-instrument-numbers',
  subtest: 'AI',
  band: 3,
  name: 'Instrument rules of thumb: standard-rate turns, true airspeed, altimeter settings',
  concepts: ['gyroscopic-instruments', 'airspeed-types', 'pitot-static-instruments'],
  generate: (rng, h) => {
    const kind = h.pick(['rate', 'rate', 'tas', 'setting', 'pa']);
    if (kind === 'rate') {
      const deg = h.pick([30, 60, 90, 120, 150, 180, 270, 360]);
      const s = deg / 3;
      check(s * 3 === deg, 'rate');
      const t = (x) => (x >= 60 && x % 60 === 0 ? `${x / 60} minute${x === 60 ? '' : 's'}` : x > 60 ? `${Math.floor(x / 60)} minute${x >= 120 ? 's' : ''} ${x % 60} seconds` : `${x} seconds`);
      return {
        stem: h.pick([`At standard rate, how long does a ${deg}-degree turn take?`, `A pilot makes a ${deg}-degree heading change at a standard-rate turn. About how long will it take?`]),
        ...h.choices(t(s), [
          [deg / 2, 'wrong-case', 'standard rate is 3 degrees per second, not 2'],
          [deg, 'wrong-case', 'that is 1 degree per second'],
          [deg / 6, 'wrong-case', '6 degrees per second is a double-standard-rate turn'],
          [deg / 4, 'wrong-case', 'standard rate is 3 degrees per second, not 4'],
          [deg * 3, 'applied-it-backwards', 'multiplied by 3 instead of dividing'],
        ].filter(([x]) => Number.isInteger(x)).map(([x, e, why]) => W(t(x), e, why))),
        variant: `rate:${deg}`, tags: ['ai', 'instruments'],
        explanation: `A standard-rate turn is 3 degrees per second, a full circle in 2 minutes. ${deg} / 3 = ${s} seconds. The turn coordinator's index marks standard rate.`,
      };
    }
    if (kind === 'tas') {
      const ias = h.pick([100, 150, 200, 250]);
      const k = h.int(3, 10);
      const tas = ias + (ias * 2 * k) / 100;
      check(Number.isInteger(tas), 'tas');
      return {
        stem: h.pick([`An aircraft flies at ${ias} knots indicated at ${fmt(k * 1000)} feet. Using the rule of thumb of 2% per 1,000 feet, what is its approximate true airspeed?`, `Indicated airspeed is ${ias} knots at ${fmt(k * 1000)} feet. About what is the true airspeed (2% per 1,000 feet)?`]),
        ...h.choices(`${tas} knots`, [
          W(`${ias} knots`, 'assumed-no-effect', 'true airspeed is HIGHER than indicated at altitude'),
          W(`${ias - (ias * 2 * k) / 100} knots`, 'effect-reversed', 'thin air makes the indicator read LOW, so true airspeed is higher'),
          ...(Number.isInteger((ias * k) / 100) ? [W(`${ias + (ias * k) / 100} knots`, 'arithmetic-slip', 'the rule is 2% per thousand, not 1%')] : []),
          W(`${ias + 2 * k} knots`, 'arithmetic-slip', 'added 2 knots per thousand feet instead of 2 percent'),
          W(`${ias + (ias * 4 * k) / 100} knots`, 'arithmetic-slip', 'the rule is 2% per thousand, not 4%'),
        ]),
        variant: 'tas', tags: ['ai', 'airspeed'],
        explanation: `True airspeed rises about 2% per 1,000 feet over indicated: ${ias} + ${2 * k}% = ${tas} knots. Thinner air pushes less on the pitot tube, so the indicator reads below the true speed.`,
      };
    }
    if (kind === 'setting') {
      const alt = h.int(4, 12) * 500;
      const s1 = h.pick(['30.15', '30.20', '30.10', '30.05', '30.25']);
      const d = h.int(1, 4);
      const s2 = (Number(s1) - d / 10).toFixed(2);
      const ans = alt - d * 100;
      check(Math.round((Number(s1) - Number(s2)) * 1000) === d * 100, 'setting');
      return {
        stem: h.pick([`A pilot sets the altimeter to ${s1} and flies toward an area where the setting is ${s2}, without resetting it. The altimeter reads ${fmt(alt)} feet. About what is the true altitude?`, `Flying from an area with an altimeter setting of ${s1} into one of ${s2}, a pilot forgets to reset the altimeter. It shows ${fmt(alt)} feet. The aircraft is actually at about`]),
        ...h.choices(`${fmt(ans)} feet`, [
          W(`${fmt(alt + d * 100)} feet`, 'effect-reversed', 'HIGH to LOW, look out below: the aircraft is lower than indicated'),
          W(`${fmt(alt)} feet`, 'assumed-no-effect', 'the setting difference shifts the reading'),
          W(`${fmt(alt - d * 1000)} feet`, 'arithmetic-slip', '1 inch of mercury is 1,000 feet, so 0.1 inch is 100 feet'),
          W(`${fmt(alt - d * 10)} feet`, 'arithmetic-slip', '0.1 inch is 100 feet, not 10'),
        ]),
        variant: 'setting', tags: ['ai', 'altimeter'],
        explanation: `About 1,000 feet per inch of mercury: ${s1} - ${s2} = ${(d / 10).toFixed(1)} inch = ${d * 100} feet. From high pressure to low, the altimeter reads HIGH, so the aircraft is ${d * 100} feet lower: ${fmt(ans)} feet. "High to low, look out below."`,
      };
    }
    const elev = h.int(4, 24) * 250;
    const d = h.pick([-3, -2, -1, 1, 2, 3]);
    const set = (29.92 + d / 10).toFixed(2);
    const pa = elev - d * 100;
    check(Math.round((29.92 - Number(set)) * 1000) === -d * 100, 'pa');
    return {
      stem: h.pick([`An airport sits at ${fmt(elev)} feet and the altimeter setting is ${set}. What is the pressure altitude?`, `Field elevation is ${fmt(elev)} feet with an altimeter setting of ${set}. Find the pressure altitude.`]),
      ...h.choices(`${fmt(pa)} feet`, [
        W(`${fmt(elev + d * 100)} feet`, 'applied-it-backwards', 'a setting BELOW 29.92 makes the pressure altitude HIGHER than the field'),
        W(`${fmt(elev)} feet`, 'assumed-no-effect', 'pressure altitude equals field elevation only when the setting is 29.92'),
        W(`${fmt(elev - d * 1000)} feet`, 'arithmetic-slip', '0.1 inch is 100 feet'),
        W(`${fmt(elev + d * 1000)} feet`, 'arithmetic-slip', 'backwards, and 0.1 inch is 100 feet'),
        W(`${fmt(elev - d * 10)} feet`, 'arithmetic-slip', '0.1 inch is 100 feet, not 10'),
        W(`${fmt(elev + 2 * d * 100)} feet`, 'applied-it-backwards', 'backwards and doubled'),
      ].filter((w) => !w.value.startsWith('-') && w.value !== '0 feet')),
      variant: 'pressure-altitude', tags: ['ai', 'altimeter'],
      explanation: `Pressure altitude = elevation + (29.92 - setting) x 1,000 = ${fmt(elev)} + (${(-d / 10).toFixed(1)} x 1,000) = ${fmt(pa)} feet. It is what the altimeter reads with 29.92 set.`,
    };
  },
});

scenarioFamily({
  id: 'ai-instrument-scenarios',
  band: 3,
  name: 'Gyros, the altimeter and temperature',
  concepts: ['gyroscopic-instruments', 'pitot-static-instruments', 'magnetic-compass'],
  items: [
    { v: 'cold-altimeter', ask: ['An aircraft flies into air much colder than standard with the altimeter set correctly. Compared with what the altimeter shows, the aircraft is', 'In colder-than-standard air, how does true altitude compare with indicated altitude?'],
      a: 'Lower than indicated', w: [['Higher than indicated', 'effect-reversed', 'cold air is dense and compressed: the pressure levels sit lower'], ['Exactly as indicated', 'assumed-no-effect', 'the altimeter assumes standard temperature'], ['Higher only above 18,000 feet', 'wrong-case', 'the error applies at every altitude'], ['Lower only during a descent', 'wrong-case', 'it applies whenever the air is colder than standard']],
      x: 'The altimeter assumes standard temperature. Cold air packs the pressure levels closer to the ground, so the aircraft is LOWER than indicated. "From hot to cold, or high to low, look out below."' },
    { v: 'heading-reset', ask: ['Why must a heading indicator be reset to the magnetic compass periodically?', 'What makes a pilot reset the heading indicator about every 15 minutes?'],
      a: 'Gyroscopic precession makes it drift', w: [['The compass drifts and the heading indicator corrects it', 'effect-reversed', 'the compass is the reference; the gyro drifts'], ['Its vacuum pressure rises at altitude', 'similar-situation', 'the drift is precession from friction'], ['It shows magnetic dip on north headings', 'similar-situation', 'that is the compass\'s error, which the gyro does not have'], ['It is never reset; it is self-correcting', 'assumed-no-effect', 'a "free" gyro must be reset (a slaved one is automatic)']],
      x: 'Friction causes precession, so a free heading indicator drifts. It is set to the compass in straight, unaccelerated flight, when the compass reads correctly.' },
    { v: 'gyro-principles', ask: ['Which two properties of a gyroscope make gyroscopic flight instruments work?', 'Gyroscopic instruments rely on which two gyroscope properties?'],
      a: 'Rigidity in space and precession', w: [['Inertia and momentum of the wings', 'similar-situation', 'the gyro rotor, not the wings'], ['Dynamic pressure and static pressure', 'wrong-instrument', 'those run the pitot-static instruments'], ['Magnetic dip and variation', 'wrong-instrument', 'those are compass terms'], ['Lift and drag of the rotor', 'similar-situation', 'the rotor is not an airfoil']],
      x: 'Rigidity in space keeps the attitude and heading gyros fixed while the aircraft moves around them. Precession (a force acts 90 degrees later) drives the turn coordinator.' },
    { v: 'turn-coordinator', ask: ['What does a turn coordinator show that a turn-and-slip indicator does not?', 'Besides rate of turn, what else does the turn coordinator display?'],
      a: 'The rate of roll as well as the rate of turn', w: [['The bank angle in degrees', 'similar-situation', 'the attitude indicator shows bank angle'], ['The heading in degrees', 'wrong-instrument', 'that is the heading indicator'], ['The pitch attitude', 'wrong-instrument', 'that is the attitude indicator'], ['The vertical speed', 'wrong-instrument', 'that is the VSI']],
      x: 'The turn coordinator\'s gyro is canted about 30 degrees, so it senses roll as well as yaw: rate of roll and rate of turn. The turn-and-slip indicator shows rate of turn only. Neither shows bank angle.' },
    { v: 'rollout-north', ask: ['Turning in the Northern Hemisphere to a heading of north, when should the pilot roll out, using the magnetic compass?', 'Using only the magnetic compass, how does a pilot roll out on a heading of north?'],
      a: 'Before the compass reaches north (undershoot)', w: [['After the compass passes north (overshoot)', 'effect-reversed', 'overshoot is for SOUTH'], ['Exactly when the compass reads north', 'assumed-no-effect', 'the compass lags near north'], ['When the compass reads south', 'similar-situation', 'that is the opposite heading'], ['Only after the compass stops swinging for 30 seconds', 'similar-situation', 'the lead must be planned into the rollout']],
      x: 'UNOS: Undershoot North, Overshoot South. The compass lags near north, so stop the turn before it gets there; it leads near south, so let it pass.' },
    { v: 'rollout-south', ask: ['Turning in the Northern Hemisphere to a heading of south, when should the pilot roll out, using the magnetic compass?', 'Using only the magnetic compass, how does a pilot roll out on a heading of south?'],
      a: 'After the compass passes south (overshoot)', w: [['Before the compass reaches south (undershoot)', 'effect-reversed', 'undershoot is for NORTH'], ['Exactly when the compass reads south', 'assumed-no-effect', 'the compass leads near south'], ['When the compass reads north', 'similar-situation', 'that is the opposite heading'], ['Only on an east or west heading', 'wrong-case', 'east and west have little turning error']],
      x: 'UNOS: Undershoot North, Overshoot South. Near south the compass runs ahead of the turn, so roll out after it passes.' },
  ],
});
