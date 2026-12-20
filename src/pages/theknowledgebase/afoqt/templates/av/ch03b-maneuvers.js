// Chapter 3 (applied) - load factor and stall speed as numbers, what raises or lowers the stall speed, spin recovery in
// order, and the basic flight maneuvers (turns, climbs, descents). Barron's ch. 7 "Basic Flight Maneuvers" covers the
// maneuvers and its Test 2 item 1 asks that load factor in a level turn depends only on bank angle; the bank had no
// maneuvers at all. Numbers: PHAK ch. 5 load factor chart (30 deg 1.15 G, 45 deg 1.41 G, 60 deg 2 G, ~75 deg ~4 G).

import { registerTemplate } from '../../engine/generator.js';
import { W, check, fmt, scenarioFamily } from './applied.js';

const LF = { 30: 1.15, 45: 1.41, 60: 2, 75: 3.86 };
const sayG = (n) => `${n} G`;

registerTemplate({
  id: 'ai-load-factor',
  subtest: 'AI',
  band: 3,
  name: 'Load factor in a level turn: G, felt weight, stall speed',
  concepts: ['load-factor', 'stall-aerodynamics'],
  generate: (rng, h) => {
    const kind = h.pick(['g', 'g', 'weight', 'stall', 'bank']);
    if (kind === 'g') {
      const b = Number(h.pick(Object.keys(LF)));
      check(Math.abs(LF[b] - 1 / Math.cos((b * Math.PI) / 180)) < 0.02, `load factor ${b}`);
      const others = Object.entries(LF).filter(([k]) => Number(k) !== b).map(([k, v]) => W(sayG(v), 'similar-situation', `${v} G is the load factor at ${k} degrees`));
      return {
        stem: h.pick([`An aircraft is in a level, coordinated turn at a ${b}-degree bank. What is its load factor?`, `What load factor does a level ${b}-degree banked turn put on the wings?`, `A pilot holds altitude in a ${b}-degree bank. About how many G does the aircraft pull?`]),
        ...h.choices(sayG(LF[b]), [W(sayG(1), 'assumed-no-effect', 'a level turn always loads the wings above 1 G'), ...others]),
        variant: `g:${b}`, tags: ['ai', 'load-factor'],
        explanation: `Load factor in a level turn = 1 / cos(bank). At ${b} degrees that is about ${LF[b]} G. The anchor to remember: 60 degrees = exactly 2 G.`,
      };
    }
    if (kind === 'weight') {
      const who = h.pick([['an aircraft weighing', 100, 2000, 4000, 'aircraft'], ['a pilot weighing', 5, 150, 220, 'pilot']]);
      const wgt = h.int(who[2] / who[1], who[3] / who[1]) * who[1];
      const ans = wgt * 2;
      check(ans / wgt === LF[60], 'weight');
      return {
        stem: who[4] === 'pilot'
          ? h.pick([`In a level 60-degree banked turn, a pilot who weighs ${fmt(wgt)} pounds feels as heavy as how much?`, `A pilot weighing ${fmt(wgt)} pounds flies a level 60-degree banked turn. What is the pilot's effective weight?`])
          : h.pick([`In a level 60-degree banked turn, ${who[0]} ${fmt(wgt)} pounds is supported as if it weighed how much?`, `What load do the wings carry when ${who[0]} ${fmt(wgt)} pounds holds a level 60-degree bank?`]),
        ...h.choices(`${fmt(ans)} pounds`, [
          W(`${fmt(wgt)} pounds`, 'assumed-no-effect', 'a level turn loads the wings above the weight'),
          W(`${fmt(wgt * 4)} pounds`, 'linear-not-squared', '2 G doubles the load; it is not squared'),
          ...(Number.isInteger(wgt * 1.5) ? [W(`${fmt(wgt * 1.5)} pounds`, 'similar-situation', '1.5 G is about a 48-degree bank')] : []),
          ...(Number.isInteger(wgt / 2) ? [W(`${fmt(wgt / 2)} pounds`, 'effect-reversed', 'turning adds load, never removes it')] : []),
          W(`${fmt(wgt + 1000)} pounds`, 'arithmetic-slip', 'load factor multiplies the weight; it does not add a fixed amount'),
          W(`${fmt(Math.round(wgt * 1.41))} pounds`, 'similar-situation', '1.41 G is the 45-degree bank'),
        ]),
        variant: `weight:${who[4]}`, tags: ['ai', 'load-factor'],
        explanation: `A level 60-degree bank is 2 G, so the effective weight doubles: ${fmt(wgt)} x 2 = ${fmt(ans)} pounds.`,
      };
    }
    if (kind === 'stall') {
      const vs = h.int(8, 14) * 5;
      const ans = Math.round(vs * Math.SQRT2);
      check(Math.abs(ans / vs - 1.414) < 0.02, 'stall');
      return {
        stem: h.pick([`An aircraft stalls at ${vs} knots in level flight. About what speed will it stall at in a level 60-degree bank?`, `Wings-level stall speed is ${vs} knots. In a level 60-degree banked turn, the stall speed is about`]),
        ...h.choices(`${ans} knots`, [
          W(`${vs * 2} knots`, 'linear-not-squared', 'stall speed rises with the SQUARE ROOT of load factor, not the load factor itself'),
          W(`${vs} knots`, 'assumed-no-effect', 'a banked turn raises the stall speed'),
          W(`${Math.round(vs / Math.SQRT2)} knots`, 'effect-reversed', 'the stall speed goes up in a turn, not down'),
          W(`${Math.round(vs * 1.07)} knots`, 'similar-situation', '+7% is the 30-degree bank'),
          W(`${Math.round(vs * 1.19)} knots`, 'similar-situation', '+19% is the 45-degree bank'),
        ]),
        variant: 'stall:60', tags: ['ai', 'load-factor'],
        explanation: `60 degrees = 2 G. Stall speed rises with the square root of load factor: ${vs} x 1.41 = about ${ans} knots, 41% higher. A stall above the wings-level stall speed is an accelerated stall.`,
      };
    }
    const g = h.pick([[2, 60], [1.41, 45], [1.15, 30]]);
    return {
      stem: h.pick([`At about what bank angle does a level turn produce a load factor of ${g[0]} G?`, `A level turn is putting ${g[0]} G on the airframe. About what is the bank angle?`]),
      ...h.choices(`${g[1]} degrees`, [30, 45, 60, 75, 90].filter((d) => d !== g[1]).map((d) => W(`${d} degrees`, 'similar-situation', d === 90 ? 'a level turn at 90 degrees is impossible: the load factor would be infinite' : `${d} degrees gives ${LF[d]} G`))),
      variant: `bank:${g[1]}`, tags: ['ai', 'load-factor'],
      explanation: '30 degrees = 1.15 G, 45 = 1.41 G, 60 = 2 G, about 75 = 4 G. Load factor in a level turn depends only on the bank angle, not on the aircraft, its speed or its altitude.',
    };
  },
});

const STALL5 = ['The stall speed increases', 'The stall speed decreases', 'The stall speed does not change', 'The critical angle of attack increases', 'The critical angle of attack decreases'];
const stall = (v, ask, aIdx, x, whyWrong) => ({
  v, ask, a: STALL5[aIdx], x,
  w: STALL5.filter((_, i) => i !== aIdx).map((o) => [o, o.includes('critical') ? 'similar-situation' : (o.endsWith('not change') ? 'assumed-no-effect' : 'effect-reversed'), o.includes('critical') ? 'the critical angle of attack is fixed for a given wing configuration; it is the SPEED that moves' : whyWrong]),
});
scenarioFamily({
  id: 'ai-stall-factors',
  band: 3,
  name: 'What raises or lowers the stall speed',
  concepts: ['stall-aerodynamics', 'maneuvering-speed'],
  items: [
    stall('weight-up', ['An aircraft is loaded more heavily. What happens?', 'How does adding weight affect the stall?'], 0, 'More weight needs more lift, so every speed needs a higher angle of attack, and the critical angle arrives at a higher speed. The critical angle itself does not change.', 'more weight raises it'),
    stall('weight-down', ['An aircraft burns off much of its fuel and is now lighter. What happens to its stall?', 'How does reducing weight affect the stall?'], 1, 'Less weight needs less lift, so the wing reaches its critical angle at a lower speed.', 'less weight lowers it'),
    stall('bank-up', ['A pilot steepens the bank in a level turn. What happens?', 'How does a steeper level turn affect the stall?'], 0, 'A steeper bank raises the load factor, and stall speed rises with its square root: 41% higher at 60 degrees.', 'a steeper bank raises it'),
    stall('flaps-down', ['A pilot extends the flaps. What happens to the stall speed?', 'How does lowering the flaps affect the stall speed?'], 1, 'Flaps add camber and lift, so the wing holds the aircraft up at a lower speed. That is why the white arc starts lower than the green.', 'flaps lower it'),
    stall('cg-forward', ['The center of gravity is moved forward. What happens?', 'How does a forward center of gravity affect the stall speed?'], 0, 'A forward CG needs more tail-down force, which the wing must also lift. More effective weight, higher stall speed (but the aircraft is more stable).', 'a forward CG raises it'),
    stall('cg-aft', ['The center of gravity is moved aft, still within limits. What happens to the stall speed?', 'How does an aft center of gravity affect the stall speed?'], 1, 'An aft CG needs less tail-down force, so the wing carries less load: a lower stall speed, but less stability and a harder stall recovery.', 'an aft CG lowers it'),
    stall('frost', ['Frost forms on the upper surface of the wing. What happens to the stall speed?', 'How does frost or ice on the wing affect the stall?'], 0, 'Frost roughens the surface and disrupts the airflow, so the wing makes less lift and stalls at a higher speed (and often a lower angle). It must be removed before flight.', 'contamination raises it'),
    stall('altitude', ['An aircraft climbs from sea level to 8,000 feet. What happens to its INDICATED stall speed?', 'Does the indicated airspeed at which an aircraft stalls change with altitude?'], 2, 'The airspeed indicator reads dynamic pressure, which is what the wing feels, so the indicated stall speed stays the same at any altitude. (The TRUE airspeed at the stall is higher up high.)', 'the indicated stall speed stays the same'),
    stall('load-factor', ['A pilot pulls back sharply, raising the load factor to 3 G. What happens?', 'How does a higher load factor affect the stall?'], 0, 'Stall speed rises with the square root of load factor. At 4 G it doubles. A stall at high load factor is an accelerated stall.', 'more G raises it'),
  ],
});

scenarioFamily({
  id: 'ai-spin-recovery',
  band: 4,
  name: 'Spin recovery and the spiral dive, in order',
  concepts: ['spin-mechanics'],
  items: [
    { v: 'spin:first', ask: ['In a standard spin recovery, what is the FIRST step?', 'An aircraft enters an unintended spin. What does the pilot do first?'],
      a: 'Reduce the power to idle', w: [['Apply full rudder in the direction of the spin', 'effect-reversed', 'rudder goes OPPOSITE the rotation, and comes after power and ailerons'], ['Pull the stick fully back', 'effect-reversed', 'back stick keeps the wing stalled'], ['Apply full aileron against the spin', 'wrong-step', 'ailerons go NEUTRAL, and only after the power'], ['Lower the flaps', 'wrong-surface', 'flaps are not part of spin recovery']],
      x: 'PARE: Power idle, Ailerons neutral, Rudder full opposite the rotation, Elevator briskly forward. Then neutralize the rudder and recover from the dive.' },
    { v: 'spin:rudder', ask: ['In a spin recovery, which way is full rudder applied?', 'During spin recovery, the rudder is applied how?'],
      a: 'Opposite to the direction of rotation', w: [['In the same direction as the rotation', 'effect-reversed', 'that drives the spin'], ['Not at all; ailerons stop the rotation', 'wrong-surface', 'aileron can deepen a spin; they go neutral'], ['Alternating left and right', 'wrong-step', 'full, steady opposite rudder'], ['Toward the higher wing', 'similar-situation', 'the rule is against the ROTATION, read from the turn coordinator']],
      x: 'Full rudder opposite the rotation stops the yaw. Only then does forward elevator break the stall.' },
    { v: 'spin:after-rudder', ask: ['In spin recovery, what comes immediately after full opposite rudder?', 'After the pilot applies full rudder against the rotation, what is next?'],
      a: 'Move the elevator control briskly forward to break the stall', w: [['Pull the elevator control fully back', 'effect-reversed', 'back stick keeps the wing stalled'], ['Add full power', 'effect-reversed', 'power stays at idle; it can flatten the spin'], ['Neutralize the ailerons', 'wrong-step', 'that came before the rudder'], ['Extend the flaps', 'wrong-surface', 'flaps are not used']],
      x: 'Power, Ailerons, Rudder, Elevator. Forward elevator reduces the angle of attack below critical, ending the stall that drives the spin.' },
    { v: 'spin:cause', ask: ['What two conditions must both exist for a spin to develop?', 'A spin needs which two things at once?'],
      a: 'A stalled wing and yaw', w: [['High speed and a steep bank', 'similar-situation', 'that is a spiral dive'], ['Low power and flaps down', 'similar-situation', 'neither is required'], ['A stalled wing and level wings', 'wrong-case', 'it takes yaw to make one wing more stalled than the other'], ['Yaw and high airspeed', 'similar-situation', 'without a stall there is no spin']],
      x: 'A spin is an aggravated stall with autorotation: one wing more stalled than the other because of yaw. No stall, no spin.' },
    { v: 'spiral-vs-spin', ask: ['An aircraft is descending in a tightening turn with the airspeed rising fast. What is it in, and what is the first step?', 'In a spiral dive, how does a pilot recover?'],
      a: 'A spiral dive: reduce power, level the wings, then ease the nose up', w: [['A spin: full opposite rudder, then elevator forward', 'similar-situation', 'in a spin the airspeed stays LOW and the wing is stalled'], ['A spiral dive: pull back hard first', 'wrong-step', 'pulling first only tightens the spiral and overstresses the airframe'], ['A stall: add power and lower the nose', 'similar-situation', 'airspeed rising fast is not a stall'], ['A spin: add full power', 'similar-situation', 'neither the maneuver nor the action is right']],
      x: 'Rising airspeed means the wing is flying: a spiral dive, not a spin. Power off, wings level with coordinated controls, THEN raise the nose gently. Pulling while banked tightens it.' },
  ],
});

// How a level turn answers a change in bank or in airspeed. Turn rate goes with tan(bank) / V and radius with
// V^2 / tan(bank); load factor is 1 / cos(bank) and stall speed goes with its square root. The answer pair is computed
// from those, not looked up, so a wrong table entry cannot ship.
const TURN_CRAFT = [['A pilot', 9, 18], ['A student pilot', 8, 12], ['A T-6 pilot', 15, 25], ['A pilot in a light trainer', 8, 12], ['A transport pilot', 16, 25]];
const UPDOWN = (from, to) => { const d = (to - from) / Math.abs(from); return d > 1e-9 ? 'increases' : d < -1e-9 ? 'decreases' : 'does not change'; };
registerTemplate({
  id: 'ai-turn-performance',
  subtest: 'AI',
  band: 2,
  name: 'What more or less bank, or more or less speed, does to a level turn',
  concepts: ['flight-maneuvers', 'load-factor'],
  generate: (rng, h) => {
    const change = h.pick(['bank-up', 'bank-down', 'speed-up', 'speed-down']);
    const ask = h.pick(['turn', 'turn', 'load']);
    const rad = (d) => (d * Math.PI) / 180;
    const [who, vlo, vhi] = h.pick(TURN_CRAFT);
    let b1 = h.int(2, 9) * 5; let b2 = b1; let v1 = h.int(vlo, vhi - 2) * 10; let v2 = v1;
    if (change === 'bank-up') b2 = b1 + h.int(1, 4) * 5;
    if (change === 'bank-down') { b1 = h.int(5, 12) * 5; b2 = b1 - h.int(1, 4) * 5; }
    if (change === 'speed-up') v2 = v1 + h.int(1, 2) * 10;
    if (change === 'speed-down') { v1 = h.int(vlo + 2, vhi) * 10; v2 = v1 - h.int(1, 2) * 10; }
    const rate = (b, v) => Math.tan(rad(b)) / v;
    const radius = (b, v) => (v * v) / Math.tan(rad(b));
    const lf = (b) => 1 / Math.cos(rad(b));
    const setup = change.startsWith('bank')
      ? h.pick([`${who} in a level, coordinated turn at ${v1} knots ${change === 'bank-up' ? 'steepens' : 'shallows'} the bank from ${b1} to ${b2} degrees, holding the airspeed and the altitude.`,
        `${who} holds ${v1} knots and level flight while changing the bank from ${b1} to ${b2} degrees.`])
      : h.pick([`${who} in a level, coordinated ${b1}-degree banked turn ${change === 'speed-up' ? 'speeds up' : 'slows down'} from ${v1} to ${v2} knots, holding the bank and the altitude.`,
        `${who} keeps a ${b1}-degree bank in a level turn and changes the airspeed from ${v1} to ${v2} knots.`]);
    if (ask === 'turn') {
      const r = UPDOWN(rate(b1, v1), rate(b2, v2)); const R = UPDOWN(radius(b1, v1), radius(b2, v2));
      check(r !== R && r !== 'does not change', 'rate and radius move opposite ways');
      const say = (a, b) => `The rate of turn ${a} and the radius ${b}`;
      const flip = (s) => (s === 'increases' ? 'decreases' : 'increases');
      return {
        stem: `${setup} ${h.pick(['What happens to the rate and the radius of the turn?', 'How do the rate of turn and the turn radius change?'])}`,
        ...h.choices(say(r, R), [
          W(say(flip(r), flip(R)), 'effect-reversed', change.startsWith('bank') ? 'more bank turns the aircraft faster and tighter' : 'more speed at the same bank turns it slower and wider'),
          W(say(r, r), 'similar-situation', 'a faster turn is always a tighter one: rate and radius move opposite ways'),
          W(say(flip(r), flip(r)), 'similar-situation', 'rate and radius always move opposite ways'),
          W('Neither the rate nor the radius changes', 'assumed-no-effect', change.startsWith('bank') ? 'bank is the main control of the turn' : 'airspeed changes the turn even at a fixed bank'),
        ]),
        variant: `${change}:turn`, tags: ['ai', 'flight-maneuvers'],
        explanation: `More bank at the same speed: faster rate, smaller radius. More speed at the same bank: slower rate, larger radius. Here the ${change.startsWith('bank') ? `bank went ${change === 'bank-up' ? 'up' : 'down'}` : `speed went ${change === 'speed-up' ? 'up' : 'down'}`}, so the rate of turn ${r} and the radius ${R}.`,
      };
    }
    const g = UPDOWN(lf(b1), lf(b2));
    const say = (a, b) => `The load factor ${a} and the stall speed ${b}`;
    const opts = [['increases', 'increases'], ['decreases', 'decreases'], ['does not change', 'does not change'], ['increases', 'does not change'], ['does not change', 'increases']];
    const why = {
      'increases|increases': 'only a change of BANK moves the load factor in a level turn',
      'decreases|decreases': change === 'bank-up' ? 'more bank adds load' : 'only bank changes the load factor in a level turn',
      'does not change|does not change': 'bank sets the load factor in a level turn',
      'increases|does not change': 'stall speed rises with the square root of the load factor, so it moves with it',
      'does not change|increases': 'the stall speed moves only because the load factor moves',
    };
    return {
      stem: `${setup} ${h.pick(['What happens to the load factor and the stall speed?', 'How do the load factor and the stall speed change?'])}`,
      ...h.choices(say(g, g), opts.filter(([a, b]) => !(a === g && b === g)).map(([a, b]) => W(say(a, b), a === b && a !== 'does not change' ? 'effect-reversed' : (a === b ? 'assumed-no-effect' : 'similar-situation'), why[`${a}|${b}`]))),
      variant: `${change}:load`, tags: ['ai', 'load-factor'],
      explanation: `Load factor in a level turn = 1 / cos(bank): it depends ONLY on bank, never on speed. Stall speed rises with the square root of the load factor. Here the ${change.startsWith('bank') ? `bank changed, so both ${g === 'increases' ? 'increase' : 'decrease'}` : 'speed changed and the bank did not, so neither changes'}.`,
    };
  },
});

// The inclinometer ball. "Step on the ball": rudder on the side the ball has gone to. Ball to the inside of the turn is a
// slip (too little rudder for the bank), to the outside a skid (too much).
const BALL_INST = ['turn coordinator', 'turn-and-slip indicator', 'inclinometer'];
registerTemplate({
  id: 'ai-coordination-ball',
  subtest: 'AI',
  band: 2,
  name: 'Slip, skid and the ball: which rudder fixes it',
  concepts: ['flight-maneuvers'],
  generate: (rng, h) => {
    const dir = h.pick(['left', 'right']);
    const other = dir === 'left' ? 'right' : 'left';
    const state = h.pick(['slip', 'skid', 'slip', 'skid', 'coordinated']);
    const inst = h.pick(BALL_INST);
    if (state !== 'coordinated' && h.rng() < 0.4) {
      const rudder = state === 'slip' ? 'too little' : 'too much';
      const side = state === 'slip' ? dir : other;
      const say = (s, k) => `To the ${s}: ${k === 'slip' ? 'a slip' : 'a skid'}`;
      return {
        stem: h.pick([`A pilot rolls into a ${dir} turn using ${rudder} ${dir} rudder for the bank. Where does the ball of the ${inst} go?`,
          `In a level ${dir} turn the pilot is holding ${rudder} ${dir} rudder for the amount of bank. Which way is the ball displaced, and what is it called?`]),
        ...h.choices(say(side, state), [
          W(say(side === 'left' ? 'right' : 'left', state === 'slip' ? 'skid' : 'slip'), 'wrong-case', 'that is the other error'),
          W(say(side === 'left' ? 'right' : 'left', state), 'effect-reversed', 'a slip puts the ball INSIDE the turn, a skid OUTSIDE'),
          W(say(side, state === 'slip' ? 'skid' : 'slip'), 'wrong-case', 'the side is right but the name is the other error'),
          W('It stays centered: the turn is coordinated', 'assumed-no-effect', 'the ball centers only when the rudder matches the bank'),
        ]),
        variant: `rudder-to-ball:${state}`, tags: ['ai', 'flight-maneuvers'],
        explanation: `${rudder === 'too little' ? 'Too little rudder for the bank: the aircraft slips toward the inside of the turn and the ball goes INSIDE' : 'Too much rudder: the tail skids outward and the ball goes OUTSIDE'}, here to the ${side}. Step on the ball: ${side} rudder pressure fixes it.`,
      };
    }
    const ball = state === 'slip' ? dir : state === 'skid' ? other : null;
    const say = (k, r) => (k === 'coordinated' ? 'Coordinated; no correction is needed' : `${k === 'slip' ? 'Slipping' : 'Skidding'}; add ${r} rudder`);
    const ansRudder = ball;
    const opts = [['slip', 'left'], ['slip', 'right'], ['skid', 'left'], ['skid', 'right'], ['coordinated', null]];
    return {
      stem: ball
        ? h.pick([`In a level ${dir} turn, the ball of the ${inst} is displaced to the ${ball}. What is happening, and what corrects it?`,
          `A pilot in a ${dir} turn sees the ${inst}'s ball off to the ${ball}. What is the aircraft doing, and which rudder fixes it?`])
        : h.pick([`In a level ${dir} turn, the ball of the ${inst} is centered. What is the aircraft doing?`, `A pilot in a ${dir} turn sees the ${inst}'s ball centered. What does that show?`]),
      ...h.choices(say(state, ansRudder), opts.filter(([k, r]) => !(k === state && r === ansRudder)).map(([k, r]) => W(say(k, r),
        k === 'coordinated' ? 'assumed-no-effect' : (k !== state && state !== 'coordinated' ? 'wrong-case' : 'effect-reversed'),
        k === 'coordinated' ? 'coordinated means the ball is centered' : state === 'coordinated' ? 'a centered ball needs no rudder correction' : k !== state ? `ball to the ${state === 'slip' ? 'INSIDE' : 'OUTSIDE'} of the turn is a ${state}` : 'step on the ball: rudder on the side the ball is'))),
      variant: `ball:${state}`, tags: ['ai', 'flight-maneuvers'],
      explanation: ball
        ? `The turn is to the ${dir}, so the ball to the ${ball} is ${state === 'slip' ? 'INSIDE the turn: a slip (too little rudder)' : 'OUTSIDE the turn: a skid (too much rudder)'}. Step on the ball: ${ball} rudder.`
        : 'A centered ball means the rudder matches the bank: a coordinated turn.',
    };
  },
});

// Three cockpit rules of thumb with numbers. FAA Instrument Flying Handbook: standard-rate bank is about TAS / 10 + 7;
// lead a level-off by about 10% of the vertical speed. Descent time is altitude to lose divided by the rate.
registerTemplate({
  id: 'ai-maneuver-numbers',
  subtest: 'AI',
  band: 3,
  name: 'Maneuver rules of thumb: standard-rate bank, level-off lead, descent time',
  concepts: ['flight-maneuvers'],
  generate: (rng, h) => {
    const kind = h.pick(['bank', 'leveloff', 'descent']);
    if (kind === 'bank') {
      const tas = h.int(8, 20) * 10;
      const ans = tas / 10 + 7;
      check(ans === Math.round(tas * 0.1 + 7), 'bank rule');
      return {
        stem: h.pick([`About what bank angle gives a standard-rate turn at ${tas} knots true airspeed?`, `A pilot flying at ${tas} knots wants a standard-rate (3 degrees per second) turn. Roughly how much bank is that?`]),
        ...h.choices(`${ans} degrees`, [
          W(`${tas / 10} degrees`, 'wrong-rule-of-thumb', 'divide by 10, then ADD 7'),
          W(`${tas / 10 - 7} degrees`, 'applied-it-backwards', 'add the 7; do not subtract it'),
          W(`${tas / 5 + 7} degrees`, 'arithmetic-slip', 'divide the airspeed by 10, not 5'),
          W('30 degrees', 'similar-situation', '30 degrees is a medium bank picked from habit, not the rule'),
          W('45 degrees', 'similar-situation', '45 degrees is a steep turn, far more than standard rate needs at these speeds'),
        ]),
        variant: 'standard-rate-bank', tags: ['ai', 'flight-maneuvers'],
        explanation: `Rule of thumb: bank for a standard-rate turn = true airspeed / 10 + 7. ${tas} / 10 + 7 = ${ans} degrees.`,
      };
    }
    if (kind === 'leveloff') {
      const climb = h.rng() < 0.5;
      const vs = h.int(5, 20) * 100;
      const target = h.int(30, 120) * 100;
      const lead = vs / 10;
      const ans = climb ? target - lead : target + lead;
      return {
        stem: climb
          ? h.pick([`A pilot is climbing at ${fmt(vs)} feet per minute to level off at ${fmt(target)} feet. At about what altitude should the level-off begin?`, `Climbing at ${fmt(vs)} feet per minute toward an assigned ${fmt(target)} feet, when should the pilot start to level off?`])
          : h.pick([`A pilot is descending at ${fmt(vs)} feet per minute to level off at ${fmt(target)} feet. At about what altitude should the level-off begin?`, `Descending at ${fmt(vs)} feet per minute toward an assigned ${fmt(target)} feet, when should the pilot start to level off?`]),
        ...h.choices(`${fmt(ans)} feet`, [
          W(`${fmt(target)} feet`, 'assumed-no-effect', 'waiting for the target altitude overshoots it'),
          W(`${fmt(climb ? target + lead : target - lead)} feet`, 'applied-it-backwards', 'the lead comes BEFORE the altitude, on the side the aircraft is coming from'),
          W(`${fmt(climb ? target - vs / 2 : target + vs / 2)} feet`, 'wrong-rule-of-thumb', 'the lead is 10 percent of the vertical speed, not half'),
          W(`${fmt(climb ? target - vs : target + vs)} feet`, 'wrong-rule-of-thumb', 'that leads by the whole vertical speed, a full minute early'),
        ]),
        variant: `leveloff:${climb ? 'climb' : 'descent'}`, tags: ['ai', 'flight-maneuvers'],
        explanation: `Lead the level-off by about 10% of the vertical speed: ${fmt(vs)} / 10 = ${fmt(lead)} feet, so start at ${fmt(ans)} feet.`,
      };
    }
    const rate = h.pick([500, 500, 1000]);
    let from; let to;
    do { to = h.int(4, 20) * 500; from = to + h.int(4, 16) * 500; } while (from % rate !== 0 || to % rate !== 0 || from > 12500 || from === 2 * to
      || new Set([from - to, from, to, from + to, (from - to) * rate / 100, rate === 1000 ? (from - to) * 2 : (from - to) / 2].map((x) => x / rate)).size < 6);
    const ans = (from - to) / rate;
    return {
      stem: h.pick([`A pilot descends from ${fmt(from)} feet to ${fmt(to)} feet at ${fmt(rate)} feet per minute. How long does the descent take?`, `How many minutes does it take to descend from ${fmt(from)} to ${fmt(to)} feet at ${fmt(rate)} feet per minute?`]),
      ...h.choices(`${ans} minutes`, [
        W(`${from / rate} minutes`, 'wrong-starting-point', 'that divides the starting altitude, not the altitude to LOSE'),
        W(`${to / rate} minutes`, 'wrong-starting-point', 'that divides the target altitude'),
        W(`${(from + to) / rate} minutes`, 'applied-it-backwards', 'subtract the altitudes; do not add them'),
        ...[rate === 1000 ? (from - to) / 500 : (from - to) / 1000].filter(Number.isInteger).map((m) => W(`${m} minutes`, 'arithmetic-slip', `divide by the rate given, ${fmt(rate)} feet per minute`)),
        W(`${(from - to) / 100} minutes`, 'arithmetic-slip', 'divide by the descent rate, not by 100'),
      ]),
      variant: 'descent-time', tags: ['ai', 'flight-maneuvers'],
      explanation: `Altitude to lose = ${fmt(from)} - ${fmt(to)} = ${fmt(from - to)} feet. ${fmt(from - to)} / ${fmt(rate)} = ${ans} minutes.`,
    };
  },
});

scenarioFamily({
  id: 'ai-maneuvers',
  band: 2,
  name: 'Basic flight maneuvers: the four fundamentals and turns',
  concepts: ['flight-maneuvers'],
  items: [
    { v: 'four-fundamentals', ask: ['Which are the four fundamental flight maneuvers that all flying is built from?', 'All controlled flight is made of which four basic maneuvers?'],
      a: 'Straight-and-level flight, turns, climbs and descents', w: [['Takeoffs, landings, stalls and spins', 'similar-situation', 'those are built FROM the four fundamentals'], ['Roll, pitch, yaw and throttle', 'wrong-surface', 'those are control motions, not maneuvers'], ['Chandelles, lazy eights, loops and rolls', 'similar-situation', 'those are advanced maneuvers'], ['Lift, weight, thrust and drag', 'similar-situation', 'those are the four forces']],
      x: 'Barron\'s: four fundamental maneuvers - straight and level, turns, climbs, descents. Everything else combines them.' },
    { v: 'turn:shallow', ask: ['In a shallow turn (less than about 20 degrees of bank), what does the aircraft tend to do?', 'What happens in a shallow bank if the pilot releases the aileron pressure?'],
      a: 'Roll back toward wings level, because of its lateral stability', w: [['Hold the bank by itself', 'similar-situation', 'that is a medium turn, about 20 to 45 degrees'], ['Roll steeper, from the overbanking tendency', 'similar-situation', 'overbanking is the steep turn, 45 degrees or more'], ['Pitch sharply nose up', 'wrong-surface', 'bank does not pitch the nose up on its own'], ['Stall immediately', 'effect-reversed', 'a shallow bank adds almost no load']],
      x: 'Shallow (under ~20 degrees): stability rolls the wings level, so the pilot holds some aileron. Medium (~20-45): stays put. Steep (45+): overbanking tendency, so the pilot holds opposite aileron.' },
    { v: 'turn:medium', ask: ['In a medium turn (about 20 to 45 degrees of bank), what does the aircraft tend to do once the pilot neutralizes the ailerons?', 'Which bank range tends to hold itself once established, with the ailerons neutral?', 'After rolling into a 30-degree bank and centering the ailerons, what does the bank do?'],
      a: 'Hold the bank by itself', w: [['Roll back toward wings level', 'similar-situation', 'that is the shallow turn, under about 20 degrees'], ['Keep steepening on its own', 'similar-situation', 'that overbanking tendency is the steep turn, 45 degrees or more'], ['Pitch nose up and climb', 'wrong-surface', 'bank alone does not pitch the nose up'], ['Yaw out of the turn until level', 'similar-situation', 'adverse yaw lasts only while the ailerons are deflected']],
      x: 'Medium turns, about 20 to 45 degrees, hold their bank with the ailerons neutral. Shallow ones roll out; steep ones overbank.' },
    { v: 'turn:steep', ask: ['In a steep turn (45 degrees of bank or more), what tendency must the pilot correct?', 'What does an aircraft tend to do in a steep bank?'],
      a: 'An overbanking tendency: the bank keeps increasing', w: [['A tendency to roll back to wings level', 'similar-situation', 'that is a shallow turn'], ['A tendency to hold the bank exactly', 'similar-situation', 'that is a medium turn'], ['A tendency to yaw out of the turn permanently', 'similar-situation', 'adverse yaw is only during the roll-in'], ['No tendency at all', 'assumed-no-effect', 'the outer wing is faster, so it makes more lift']],
      x: 'In a steep bank the outside wing travels faster and makes more lift, so the bank increases unless the pilot holds a little opposite aileron.' },
    { v: 'turn:back-pressure', ask: ['To hold altitude in a turn, why must the pilot add back pressure?', 'Why does a level turn need more angle of attack than straight-and-level flight?'],
      a: 'Lift is tilted, so the wing must make more total lift for its vertical part to equal weight', w: [['To stop the nose yawing out of the turn', 'wrong-surface', 'yaw is the rudder\'s job'], ['To slow down for the turn', 'similar-situation', 'the reason is the tilted lift, not speed'], ['Because thrust falls in a turn', 'wrong-instrument', 'the engine is unaffected'], ['It is not needed; a level turn needs no extra lift', 'assumed-no-effect', 'without it the aircraft descends in the turn']],
      x: 'Bank tilts the lift. Only its vertical part holds the weight up, so total lift must increase: more angle of attack (back pressure), more load factor, more induced drag.' },
    { v: 'turn:rate', ask: ['At a constant airspeed, a pilot steepens the bank. What happens to the turn?', 'Holding the same airspeed, what does more bank do to the rate and radius of turn?'],
      a: 'The rate of turn increases and the radius decreases', w: [['The rate of turn decreases and the radius increases', 'effect-reversed', 'more bank turns faster and tighter'], ['Both the rate and the radius increase', 'effect-reversed', 'a faster turn is a tighter one'], ['Nothing changes; only airspeed changes a turn', 'assumed-no-effect', 'bank is the main control of the turn'], ['The rate stays the same and the radius decreases', 'similar-situation', 'both change together']],
      x: 'More bank, same speed: faster and tighter turn. More speed, same bank: slower and wider turn.' },
    { v: 'turn:speed', ask: ['At a constant bank angle, a pilot increases airspeed. What happens to the turn?', 'Holding the same bank, what does more airspeed do to the turn?'],
      a: 'The radius increases and the rate of turn decreases', w: [['The radius decreases and the rate increases', 'effect-reversed', 'that is what more BANK does'], ['Both the radius and the rate increase', 'effect-reversed', 'a wider turn takes longer'], ['The load factor increases', 'similar-situation', 'load factor in a level turn depends only on bank'], ['Nothing changes', 'assumed-no-effect', 'speed widens the turn']],
      x: 'At a fixed bank, a faster aircraft flies a wider circle and takes longer to come around. The load factor stays the same because it depends only on bank.' },
    { v: 'power-pitch', ask: ['A light aircraft is held at a fixed, slightly nose-up attitude. What decides whether it climbs, descends or stays level?', 'At a given pitch attitude, what determines whether the aircraft climbs or descends?'],
      a: 'The amount of power', w: [['The amount of flap', 'wrong-surface', 'flaps change lift and drag, but the rule of thumb is power'], ['The rudder position', 'wrong-surface', 'the rudder yaws'], ['The altimeter setting', 'wrong-instrument', 'the setting changes the reading, not the aircraft'], ['Nothing; the attitude alone decides it', 'assumed-no-effect', 'the same attitude can climb or descend']],
      x: 'Barron\'s rule of thumb: at any pitch attitude, the power decides climb, descent or level flight. Pitch sets the airspeed; power sets climb or descent.' },
    { v: 'slip-skid', ask: ['In a turn, the turn coordinator\'s ball sits toward the INSIDE of the turn. What is the aircraft doing, and how is it fixed?', 'The ball is displaced to the inside of the turn. What is wrong?'],
      a: 'Slipping; add rudder toward the ball', w: [['Skidding; add rudder away from the ball', 'similar-situation', 'a skid puts the ball to the OUTSIDE'], ['Slipping; add rudder away from the ball', 'effect-reversed', 'step on the ball'], ['Coordinated; nothing is wrong', 'assumed-no-effect', 'coordinated means the ball is centered'], ['Stalled; push the stick forward', 'similar-situation', 'ball position shows coordination, not a stall']],
      x: 'Ball inside = slip (too little rudder for the bank). Ball outside = skid (too much rudder). "Step on the ball": rudder on the side the ball is.' },
  ],
});

scenarioFamily({
  id: 'ai-climb-descent',
  band: 2,
  name: 'Climbs, descents and crosswind landings: which one, and why',
  concepts: ['flight-maneuvers'],
  items: [
    { v: 'climb:vx', ask: ['After takeoff, a pilot must clear a tall obstacle close to the end of the runway. Which speed should be flown?', 'Which climb speed gives the most altitude in the shortest horizontal distance?'],
      a: 'Best angle of climb, Vx', w: [['Best rate of climb, Vy', 'similar-situation', 'Vy is the most altitude in the least TIME'], ['A normal or cruise climb speed', 'similar-situation', 'that is faster and shallower, for cooling and visibility'], ['Maneuvering speed, Va', 'similar-situation', 'Va is for turbulence and abrupt control use'], ['The never-exceed speed, Vne', 'similar-situation', 'that is the red line']],
      x: 'Vx (best ANGLE) = most altitude per distance, for obstacles. Vy (best RATE) = most altitude per minute. Vx is slower than Vy.' },
    { v: 'climb:vy', ask: ['A pilot wants to reach cruising altitude in the least time. Which climb speed is that?', 'Which climb speed gives the greatest gain in altitude per minute?'],
      a: 'Best rate of climb, Vy', w: [['Best angle of climb, Vx', 'similar-situation', 'Vx is the steepest climb, for obstacles'], ['The slowest speed the aircraft will fly', 'similar-situation', 'that is near the stall'], ['Maneuvering speed, Va', 'similar-situation', 'Va is for turbulence'], ['The maximum structural cruising speed, Vno', 'similar-situation', 'that is the top of the green arc']],
      x: 'Vy is the speed with the most excess POWER: the most feet per minute. Vx has the most excess THRUST: the most feet per mile.' },
    { v: 'climb:normal', ask: ['Why is a normal (cruise) climb flown a little faster than the best-rate speed?', 'What does a normal climb at a speed above Vy buy the pilot?'],
      a: 'Better engine cooling, easier control and a better view over the nose', w: [['A steeper climb angle over obstacles', 'similar-situation', 'that is Vx, which is slower'], ['The most altitude per minute', 'similar-situation', 'that is Vy itself'], ['Less load on the wings', 'assumed-no-effect', 'load factor is 1 G either way'], ['A lower stall speed', 'assumed-no-effect', 'stall speed does not depend on the climb speed chosen']],
      x: 'Barron\'s: the normal climb is somewhat faster than Vy for engine cooling, easier control and visibility over the nose.' },
    { v: 'descent:msa', ask: ['A pilot must descend steeply over obstacles to a short runway, nose high with power. What kind of descent is this?', 'Which descent is nose-high, power-assisted, flown no faster than 1.3 times the landing-configuration stall speed?'],
      a: 'A descent at minimum safe airspeed', w: [['A partial-power cruise descent', 'similar-situation', 'that is the normal en route descent, about 400-500 feet per minute'], ['A glide', 'similar-situation', 'a glide uses little or no power'], ['A spiral dive', 'similar-situation', 'that is an emergency, with rising airspeed'], ['A forward slip', 'similar-situation', 'a slip is crossed controls to lose height without gaining speed']],
      x: 'Barron\'s three descents: partial power (normal, en route, 400-500 fpm), minimum safe airspeed (nose high, power on, steep, short-field obstacles, at most 1.3 Vso) and the glide (little or no power).' },
    { v: 'descent:glide', ask: ['A descent with little or no engine power, in which gravity keeps the aircraft moving forward, is called', 'The engine is at idle and the aircraft descends along a sloping path at a steady speed. What is this?'],
      a: 'A glide', w: [['A partial-power descent', 'similar-situation', 'that uses some power'], ['A descent at minimum safe airspeed', 'similar-situation', 'that is power-assisted'], ['A stall', 'similar-situation', 'a glide is flown well above the stall'], ['A spin', 'similar-situation', 'a spin is stalled and rotating']],
      x: 'A glide trades altitude for forward motion with little or no power. Best glide speed (max L/D) gives the most distance.' },
    { v: 'crosswind:slip', ask: ['On final approach in a crosswind, a pilot lowers the upwind wing and holds opposite rudder to keep the nose aligned with the runway. What is this?', 'Which crosswind technique uses a wing low into the wind with opposite rudder?'],
      a: 'A sideslip (wing-low method)', w: [['A crab', 'similar-situation', 'a crab points the nose INTO the wind with the wings level'], ['A skid', 'similar-situation', 'a skid is uncoordinated flight sliding to the outside of a turn'], ['A go-around', 'similar-situation', 'a go-around abandons the landing'], ['A spiral', 'similar-situation', 'a spiral is a descending turn']],
      x: 'Sideslip (wing-low): bank into the wind, opposite rudder keeps the nose straight down the runway. Crab: wings level, nose pointed into the wind, then kicked straight just before touchdown.' },
    { v: 'crosswind:crab', ask: ['On approach in a crosswind, a pilot keeps the wings level and turns the nose partly into the wind so the aircraft tracks the runway centerline. What is this?', 'Which crosswind method points the nose into the wind with the wings level?'],
      a: 'Crabbing', w: [['A sideslip', 'similar-situation', 'a sideslip banks the wing into the wind'], ['A forward slip to lose altitude', 'similar-situation', 'a forward slip is for losing height, nose off the track'], ['A skid', 'similar-situation', 'a skid is uncoordinated'], ['A chandelle', 'similar-situation', 'a chandelle is a climbing turn maneuver']],
      x: 'A crab corrects for drift by heading into the wind. Just before touchdown the pilot aligns the nose with the runway so the wheels do not land sideways.' },
    { v: 'forward-slip', ask: ['A pilot is too high on final approach in an airplane without flaps. Which maneuver loses altitude quickly without building airspeed?', 'What lets a pilot steepen the descent on final without picking up speed when no flaps are available?', 'Crossed controls on final, with the nose yawed well off the runway heading, to lose height fast: what is this?'],
      a: 'A forward slip', w: [['A crab', 'similar-situation', 'a crab corrects for drift; it does not steepen the descent'], ['A sideslip', 'similar-situation', 'a sideslip keeps the nose ON the runway heading, to cancel crosswind drift'], ['Lowering the nose to dive', 'effect-reversed', 'diving builds the airspeed the pilot is trying to avoid'], ['Adding power', 'effect-reversed', 'power flattens the descent']],
      x: 'A forward slip: aileron one way, opposite rudder, nose yawed off the track. The fuselage meets the air sideways, drag rises and the aircraft descends steeply without speeding up.' },
    { v: 'vx-vy-altitude', ask: ['As an aircraft climbs higher, what happens to its best-angle (Vx) and best-rate (Vy) climb speeds?', 'How do the indicated Vx and Vy change with altitude?', 'Where do the best-angle and best-rate climb speeds meet?'],
      a: 'Vx increases and Vy decreases until they meet at the absolute ceiling', w: [['Both stay the same at every altitude', 'assumed-no-effect', 'they move toward each other as the air thins'], ['Vx decreases and Vy increases', 'effect-reversed', 'it is Vx that rises and Vy that falls'], ['Both increase together', 'similar-situation', 'they converge, so they cannot move the same way'], ['They move farther apart until the service ceiling', 'effect-reversed', 'they converge, meeting at the ABSOLUTE ceiling']],
      x: 'PHAK: as altitude increases, Vx (indicated) increases and Vy decreases. Where they meet, the aircraft can no longer climb: the absolute ceiling.' },
    { v: 'go-around', ask: ['On short final, a pilot sees an aircraft still on the runway. What should the pilot do?', 'An approach becomes unsafe close to the runway. What is the standard response?'],
      a: 'Go around: add full power, stop the descent, climb and clean up', w: [['Land anyway and brake hard', 'similar-situation', 'never land on an occupied runway'], ['Pull the power to idle and glide', 'effect-reversed', 'a go-around needs full power'], ['Retract the flaps all at once first', 'wrong-step', 'power first; flaps come up in stages once climbing'], ['Continue and land long, past the hazard', 'similar-situation', 'an unsafe approach is abandoned, not pressed']],
      x: 'A go-around (rejected landing): full power, pitch to stop the descent, then retract flaps in stages and climb. It is always an option.' },
  ],
});
