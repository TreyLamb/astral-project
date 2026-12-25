// Chapter 1 (applied) - what a control input actually does: to the surfaces, to the aircraft, about which axis, and
// the inverse ("to lower the nose the pilot..."). Then trim tabs, combined surfaces and adverse yaw.
//
// The inputs are DATA (INPUTS below): every question is computed from one input's roll/pitch/yaw effect, so a stem and
// its answer cannot disagree. Source: FAA Pilot's Handbook of Aeronautical Knowledge (PHAK, FAA-H-8083-25C) ch. 6.

import { registerTemplate } from '../../engine/generator.js';
import { W, check, scenarioFamily } from './applied.js';

const MOTION = {
  'roll-left': 'It rolls to the left', 'roll-right': 'It rolls to the right',
  'pitch-up': 'It pitches nose up', 'pitch-down': 'It pitches nose down',
  'yaw-left': 'It yaws nose left', 'yaw-right': 'It yaws nose right',
};
const AXIS = { roll: 'longitudinal', pitch: 'lateral', yaw: 'vertical' };
const OPP = { 'roll-left': 'roll-right', 'roll-right': 'roll-left', 'pitch-up': 'pitch-down', 'pitch-down': 'pitch-up', 'yaw-left': 'yaw-right', 'yaw-right': 'yaw-left' };

// `does` is the input phrase after "The pilot ...", `to` the same input as an instruction.
const INPUTS = [
  { id: 'stick-left', motion: 'roll-left', does: (c) => `moves the ${c} to the left`, to: (c) => `Move the ${c} to the left` },
  { id: 'stick-right', motion: 'roll-right', does: (c) => `moves the ${c} to the right`, to: (c) => `Move the ${c} to the right` },
  { id: 'stick-back', motion: 'pitch-up', does: (c) => `pulls the ${c} back`, to: (c) => `Pull the ${c} back` },
  { id: 'stick-fwd', motion: 'pitch-down', does: (c) => `pushes the ${c} forward`, to: (c) => `Push the ${c} forward` },
  { id: 'pedal-left', motion: 'yaw-left', does: () => 'presses the left rudder pedal', to: () => 'Press the left rudder pedal' },
  { id: 'pedal-right', motion: 'yaw-right', does: () => 'presses the right rudder pedal', to: () => 'Press the right rudder pedal' },
];
const CONTROLLER = ['control stick', 'control wheel'];
const byMotion = (m) => INPUTS.find((i) => i.motion === m);

// What the surfaces do for each motion, and the four wrong pictures a person forms of them.
const SURFACES = {
  roll: {
    name: 'the ailerons',
    say: (dir) => (dir === 'left'
      ? 'The left aileron rises and the right aileron lowers'
      : 'The right aileron rises and the left aileron lowers'),
    wrong: (dir) => [
      W(dir === 'left' ? 'The right aileron rises and the left aileron lowers' : 'The left aileron rises and the right aileron lowers', 'effect-reversed', 'that is the opposite roll: the aileron RISES on the side the wing goes down'),
      W('Both ailerons rise together', 'wrong-surface', 'ailerons always move in opposite directions; both rising is an elevon pulling the nose up'),
      W('Both ailerons lower together', 'wrong-surface', 'both lowering together is flaperons acting as flaps'),
      W(`The ailerons stay level and the rudder moves ${dir}`, 'wrong-surface', 'the rudder is on the pedals, not the stick'),
    ],
  },
  pitch: {
    name: 'the elevator',
    say: (dir) => (dir === 'up'
      ? 'Its trailing edge rises, pushing the tail down'
      : 'Its trailing edge lowers, lifting the tail'),
    wrong: (dir) => [
      W(dir === 'up' ? 'Its trailing edge lowers, lifting the tail' : 'Its trailing edge rises, pushing the tail down', 'effect-reversed', 'that is the opposite input'),
      W(dir === 'up' ? 'Its trailing edge rises, lifting the tail' : 'Its trailing edge lowers, pushing the tail down', 'effect-reversed', 'a surface deflected one way pushes its tail the OTHER way'),
      W('It stays put while the ailerons move', 'wrong-surface', 'fore and aft on the stick works the elevator, not the ailerons'),
      W('It stays put while the rudder moves', 'wrong-surface', 'the rudder is on the pedals'),
    ],
  },
  yaw: {
    name: 'the rudder',
    say: (dir) => `Its trailing edge moves ${dir}, swinging the nose ${dir}`,
    wrong: (dir) => {
      const o = dir === 'left' ? 'right' : 'left';
      return [
        W(`Its trailing edge moves ${o}, swinging the nose ${o}`, 'effect-reversed', 'that is the other pedal'),
        W(`Its trailing edge moves ${o}, swinging the nose ${dir}`, 'effect-reversed', 'the rudder deflects toward the pedal you press'),
        W(`Its trailing edge moves ${dir}, swinging the nose ${o}`, 'effect-reversed', 'the tail is pushed away from the deflection, so the nose swings toward it'),
        W('It stays put while the ailerons move', 'wrong-surface', 'the pedals work the rudder'),
      ];
    },
  },
};

registerTemplate({
  id: 'ai-controls-input',
  subtest: 'AI',
  band: 2,
  name: 'Control input -> what the aircraft does, the surfaces, the axis',
  concepts: ['primary-control-surfaces', 'axes-of-flight'],
  generate: (rng, h) => {
    const inp = h.pick(INPUTS);
    const c = h.pick(CONTROLLER);
    const [kind, dir] = inp.motion.split('-');
    const ask = h.pick(['motion', 'surfaces', 'axis']);
    const lead = h.pick([`In flight, the pilot ${inp.does(c)}.`, `A pilot ${inp.does(c)}.`, `During straight-and-level flight, the pilot ${inp.does(c)}.`]);
    let stem; let correct; let wrong;
    if (ask === 'motion') {
      stem = `${lead} ${h.pick(['What does the aircraft do?', 'Which way does the aircraft move?'])}`;
      correct = MOTION[inp.motion];
      const others = Object.keys(MOTION).filter((m) => m !== inp.motion && m !== OPP[inp.motion]);
      wrong = [
        W(MOTION[OPP[inp.motion]], 'effect-reversed', 'that is the opposite input'),
        ...others.map((m) => W(MOTION[m], 'wrong-surface', `${m.split('-')[0]} comes from ${m.startsWith('roll') ? 'the ailerons' : m.startsWith('pitch') ? 'the elevator' : 'the rudder'}`)),
      ];
    } else if (ask === 'surfaces') {
      const s = SURFACES[kind];
      stem = `${lead} What does ${s.name === 'the ailerons' ? 'that do to the ailerons' : `that do to ${s.name}`}?`;
      correct = s.say(dir);
      wrong = s.wrong(dir);
    } else {
      stem = `${lead} ${h.pick(['The aircraft moves about which axis?', 'Which motion results, and about which axis?'])}`;
      const label = (k, a) => `A ${k} about the ${a} axis`;
      correct = label(kind, AXIS[kind]);
      const near = []; const far = [];
      for (const k of ['roll', 'pitch', 'yaw']) for (const a of Object.values(AXIS)) {
        if (k === kind && a === AXIS[kind]) continue;
        (k === kind || a === AXIS[kind] ? near : far).push(W(label(k, a), 'wrong-surface', `${k} is about the ${AXIS[k]} axis`));
      }
      // The closest mistakes first: the right motion on the wrong axis, or the wrong motion on the right axis.
      wrong = [...near.sort(() => h.rng() - 0.5), ...far];
    }
    check(MOTION[inp.motion].toLowerCase().includes(kind === 'yaw' ? 'yaws' : kind === 'roll' ? 'rolls' : 'pitches'), inp.id);
    const r = h.choices(correct, wrong);
    return {
      stem, ...r,
      variant: `${ask}:${inp.id}`,
      tags: ['ai', 'controls'],
      explanation: `${inp.to(c)} = ${kind} ${kind === 'pitch' ? (dir === 'up' ? 'nose up' : 'nose down') : dir}, worked by ${SURFACES[kind].name}, about the ${AXIS[kind]} axis. ${SURFACES[kind].say(dir)}. Stick left-right = ailerons = roll = longitudinal axis; stick fore-aft = elevator = pitch = lateral axis; pedals = rudder = yaw = vertical axis.`,
    };
  },
});

registerTemplate({
  id: 'ai-controls-inverse',
  subtest: 'AI',
  band: 2,
  name: 'Wanted motion or surface position -> the control input',
  concepts: ['primary-control-surfaces', 'axes-of-flight'],
  generate: (rng, h) => {
    const c = h.pick(CONTROLLER);
    const GOALS = [
      ['raise the nose', 'pitch-up'], ['lower the nose', 'pitch-down'], ['roll the aircraft to the right', 'roll-right'],
      ['roll the aircraft to the left', 'roll-left'], ['yaw the nose to the left', 'yaw-left'], ['yaw the nose to the right', 'yaw-right'],
      ['raise the left aileron', 'roll-left'], ['raise the right aileron', 'roll-right'], ['lower the left aileron', 'roll-right'],
      ['lower the right aileron', 'roll-left'], ['raise the elevator\'s trailing edge', 'pitch-up'], ['lower the elevator\'s trailing edge', 'pitch-down'],
      ['deflect the rudder\'s trailing edge to the left', 'yaw-left'], ['deflect the rudder\'s trailing edge to the right', 'yaw-right'],
    ];
    const [goal, m] = h.pick(GOALS);
    const right = byMotion(m);
    const stem = h.pick([`To ${goal}, what does the pilot do?`, `Which control input will ${goal}?`, `A pilot wants to ${goal}. What input does that take?`]);
    const wrong = [W(byMotion(OPP[m]).to(c), 'effect-reversed', 'that is the opposite input'),
      ...INPUTS.filter((i) => i !== right && i.motion !== OPP[m]).map((i) => W(i.to(c), 'wrong-surface', `that ${i.motion.split('-')[0]}s the aircraft`))];
    const r = h.choices(right.to(c), wrong);
    return {
      stem, ...r,
      variant: `inverse:${m}${goal.includes('aileron') || goal.includes('trailing') ? ':surface' : ''}`,
      tags: ['ai', 'controls'],
      explanation: `${right.to(c)}. ${goal.includes('aileron') ? 'An aileron RISES on the side the wing goes DOWN, so the stick goes toward the side whose aileron rises.' : ''} Stick left-right rolls, stick fore-aft pitches, pedals yaw.`.replace('  ', ' '),
    };
  },
});

// Trim tabs move OPPOSITE to the surface they hold: the air pushes the tab, the tab pushes the surface the other way.
const TABS = [
  { on: 'elevator', tab: 'down', holds: 'The elevator up, holding the nose up', wrong: ['The elevator down, holding the nose down', 'The elevator up, holding the nose down', 'The elevator down, holding the nose up'] },
  { on: 'elevator', tab: 'up', holds: 'The elevator down, holding the nose down', wrong: ['The elevator up, holding the nose up', 'The elevator down, holding the nose up', 'The elevator up, holding the nose down'] },
  { on: 'rudder', tab: 'to the left', holds: 'The rudder to the right, holding the nose right', wrong: ['The rudder to the left, holding the nose left', 'The rudder to the right, holding the nose left', 'The rudder to the left, holding the nose right'] },
  { on: 'rudder', tab: 'to the right', holds: 'The rudder to the left, holding the nose left', wrong: ['The rudder to the right, holding the nose right', 'The rudder to the left, holding the nose right', 'The rudder to the right, holding the nose left'] },
];
registerTemplate({
  id: 'ai-controls-trim-tab',
  subtest: 'AI',
  band: 3,
  name: 'Trim tab deflection -> where it holds the surface',
  concepts: ['trim-devices'],
  stemSpace: 12,
  generate: (rng, h) => {
    const t = h.pick(TABS);
    const stem = h.pick([
      `The ${t.on} trim tab is deflected ${t.tab}. Where does it hold the ${t.on}, and what does the nose do?`,
      `A pilot trims so that the ${t.on} trim tab sits ${t.tab}. What is the result?`,
      `With the ${t.on} trim tab deflected ${t.tab}, which way is the ${t.on} held?`,
    ]);
    const r = h.choices(t.holds, [
      W(t.wrong[0], 'effect-reversed', 'a trim tab moves OPPOSITE to the surface it holds'),
      W(t.wrong[1], 'effect-reversed', 'the surface position is right but the nose goes the way the surface sends it'),
      W(t.wrong[2], 'effect-reversed', 'both halves are backwards'),
      W(`Neither; a trim tab only reduces drag on the ${t.on}`, 'assumed-no-effect', 'a trim tab holds the surface where the pilot wants it, to take the pressure off the controls'),
    ]);
    return {
      stem, ...r, variant: `trim:${t.on}:${t.tab}`, tags: ['ai', 'controls'],
      explanation: `A trim tab moves opposite to its surface. The airflow pushes the tab ${t.tab}, which pushes the ${t.on}'s trailing edge the other way: ${t.holds.toLowerCase()}. Its job is to relieve control pressure so the pilot does not have to hold it.`,
    };
  },
});

// Surfaces that do two jobs, and adverse yaw. Authored situations, each with its own wrong answers.
scenarioFamily({
  id: 'ai-controls-combined',
  band: 3,
  name: 'Combined surfaces and adverse yaw',
  concepts: ['primary-control-surfaces', 'secondary-control-surfaces'],
  items: [
    { v: 'elevons:pitch', ask: ['A delta-wing aircraft has elevons instead of separate ailerons and elevator. The pilot pulls the stick back. What do the elevons do?', 'On a flying wing with elevons, what do the elevons do when the pilot pulls back on the stick?'],
      a: 'Both rise together', w: [['Both lower together', 'effect-reversed', 'both lowering pushes the nose down'], ['The left rises and the right lowers', 'wrong-surface', 'that is a roll to the left'], ['The right rises and the left lowers', 'wrong-surface', 'that is a roll to the right'], ['They stay put; the rudder pitches the aircraft', 'wrong-surface', 'the rudder yaws']],
      x: 'Elevons combine elevator and aileron. Together they act as an elevator (both up = nose up); split, they act as ailerons.' },
    { v: 'elevons:roll', ask: ['A delta-wing aircraft has elevons. The pilot moves the stick to the left. What do the elevons do?', 'On an aircraft with elevons, what happens to the elevons when the pilot moves the stick to the left?'],
      a: 'The left rises and the right lowers', w: [['The right rises and the left lowers', 'effect-reversed', 'that rolls right'], ['Both rise together', 'wrong-surface', 'that pitches the nose up'], ['Both lower together', 'wrong-surface', 'that pitches the nose down'], ['They stay put; the rudder rolls the aircraft', 'wrong-surface', 'the rudder yaws']],
      x: 'Split, elevons act as ailerons: the surface rises on the side the wing is to go down.' },
    { v: 'stabilator', ask: ['An aircraft has a stabilator. What is it?', 'Instead of a fixed stabilizer with a hinged elevator, some aircraft use a stabilator. What does it do?'],
      a: 'The whole horizontal tail moves as one piece to control pitch', w: [['The whole vertical tail moves as one piece to control yaw', 'wrong-surface', 'that is an all-moving fin, not a stabilator'], ['It combines the ailerons and the flaps', 'wrong-surface', 'those are flaperons'], ['It combines the elevator and the rudder on a V-tail', 'wrong-surface', 'those are ruddervators'], ['A fixed tail surface that keeps the aircraft stable in pitch', 'wrong-surface', 'that is the horizontal stabilizer']],
      x: 'A stabilator is a one-piece, all-moving horizontal stabilizer: it does the elevator\'s job (pitch) by pivoting the whole surface.' },
    { v: 'ruddervators', ask: ['An aircraft has a V-tail. What are its two moving tail surfaces called, and what do they control?', 'What are the movable surfaces on a V-tail, and what do they do?'],
      a: 'Ruddervators, which control both pitch and yaw', w: [['Elevons, which control both pitch and roll', 'wrong-surface', 'elevons are on the wings of a delta'], ['Flaperons, which act as flaps and ailerons', 'wrong-surface', 'flaperons are on the wing'], ['Stabilators, which control pitch only', 'wrong-surface', 'a stabilator is an all-moving horizontal tail'], ['Spoilerons, which control roll only', 'wrong-surface', 'spoilers on the wing used for roll']],
      x: 'A V-tail replaces the rudder and elevator with two ruddervators. Moving together they pitch; moving differentially they yaw.' },
    { v: 'flaperons', ask: ['What are flaperons?', 'Some light aircraft have flaperons along the trailing edge of the wing. What do they do?'],
      a: 'Surfaces that act as ailerons and can also lower together as flaps', w: [['Surfaces that act as elevator and aileron on a delta wing', 'wrong-surface', 'those are elevons'], ['Surfaces on a V-tail that act as rudder and elevator', 'wrong-surface', 'those are ruddervators'], ['Panels that rise from the top of the wing to destroy lift', 'wrong-surface', 'those are spoilers'], ['Leading-edge devices that delay the stall', 'wrong-surface', 'those are slats']],
      x: 'Flaperons combine flaps and ailerons: they move opposite each other for roll and droop together for extra lift.' },
    { v: 'adverse-yaw:left', ask: ['A pilot rolls into a left turn using the ailerons alone, with no rudder. Which way does the nose yaw at first, and why?', 'Entering a left bank with aileron and no rudder, the nose first swings which way?'],
      a: 'Right, because the lowered aileron on the rising right wing makes more drag', w: [['Left, because the lowered aileron on the left wing makes more drag', 'effect-reversed', 'the RIGHT aileron is the lowered one in a left roll'], ['Left, into the turn, because lift is tilted that way', 'effect-reversed', 'the tilted lift turns the aircraft later; the first yaw is the other way'], ['It does not yaw; ailerons only roll the aircraft', 'assumed-no-effect', 'that yaw is adverse yaw, and it is why rudder is needed'], ['Right, because of P-factor from the propeller', 'similar-situation', 'P-factor is a power and angle-of-attack effect, not caused by the ailerons']],
      x: 'Adverse yaw: the rising wing\'s aileron is DOWN and makes more induced drag, so the nose swings AWAY from the turn. Left rudder fixes it: coordinated aileron and rudder.' },
    { v: 'adverse-yaw:right', ask: ['A pilot rolls into a right turn using the ailerons alone. Which way does the nose yaw at first?', 'Rolling into a right bank with no rudder, what does the nose do first?'],
      a: 'It yaws left, away from the turn', w: [['It yaws right, into the turn', 'effect-reversed', 'adverse yaw is away from the turn'], ['It pitches down', 'wrong-surface', 'adverse yaw is about the vertical axis'], ['It does not move; ailerons only roll the aircraft', 'assumed-no-effect', 'the extra drag on the lowered aileron yaws the nose'], ['It yaws left because of engine torque', 'similar-situation', 'torque rolls the aircraft left; the yaw here comes from aileron drag']],
      x: 'In a right roll the LEFT wing rises with its aileron down, making more drag, so the nose swings left (adverse yaw). Right rudder with the right aileron fixes it.' },
    { v: 'adverse-yaw:fix', ask: ['What does a pilot use to counter adverse yaw when rolling into a turn?', 'Adverse yaw is cancelled by what?'],
      a: 'Rudder in the same direction as the turn', w: [['Rudder opposite the direction of the turn', 'effect-reversed', 'that would add to the adverse yaw'], ['Forward pressure on the elevator', 'wrong-surface', 'the elevator pitches; adverse yaw is a yaw'], ['More aileron into the turn', 'wrong-surface', 'more aileron makes more adverse yaw'], ['Extending the flaps', 'wrong-surface', 'flaps change lift and drag on both wings equally']],
      x: 'Coordinated flight: aileron and rudder together, same direction. The turn coordinator ball stays centred.' },
    { v: 'turn-cause', ask: ['In a banked turn, what actually turns the aircraft?', 'Which force turns an airplane in a coordinated turn?'],
      a: 'The horizontal part of lift, tilted by the bank', w: [['The rudder, by swinging the nose around', 'similar-situation', 'the rudder only coordinates the turn; Barron\'s: "the rudder does not turn the airplane"'], ['Thrust, pointed into the turn', 'wrong-surface', 'thrust points along the flight path'], ['Weight, pulling the low wing down', 'wrong-surface', 'weight always acts straight down'], ['Drag on the lowered aileron', 'similar-situation', 'that drag is adverse yaw, which works against the turn']],
      x: 'Bank the wings and lift tilts. Its horizontal component pulls the aircraft around the turn; its vertical component still holds the weight up.' },
  ],
});

// Landing gear arrangements. Barron's aviation chapter teaches conventional (tailwheel) versus tricycle gear and the bank
// had no question on it (found 2026-12-20). PHAK ch. 3 "Landing Gear".
scenarioFamily({
  id: 'ai-landing-gear',
  band: 2,
  name: 'Landing gear: tailwheel versus tricycle, fixed versus retractable',
  concepts: ['airframe-structure'],
  items: [
    { v: 'gear:conventional', ask: ['Landing gear with two main wheels and a small third wheel under the tail is called', 'A "taildragger" has which type of landing gear?', 'What is conventional landing gear?'],
      a: 'Conventional (tailwheel) landing gear', w: [['Tricycle landing gear', 'similar-situation', 'tricycle gear puts the third wheel under the NOSE'], ['Tandem landing gear', 'similar-situation', 'tandem gear has main wheels in a line fore and aft'], ['Retractable landing gear', 'similar-situation', 'retractable describes whether it folds away, not its layout'], ['Skid landing gear', 'similar-situation', 'skids are for helicopters']],
      x: 'Conventional gear = two main wheels plus a tailwheel. Tricycle gear = two main wheels plus a nosewheel.' },
    { v: 'gear:tricycle', ask: ['Which landing gear arrangement puts the third wheel under the nose?', 'Most modern trainers sit level on the ground on two main wheels and a nosewheel. What is this gear called?'],
      a: 'Tricycle landing gear', w: [['Conventional landing gear', 'similar-situation', 'conventional gear has a TAILwheel'], ['Tandem landing gear', 'similar-situation', 'tandem wheels are in a line'], ['Float gear', 'similar-situation', 'floats are for water'], ['Skid landing gear', 'similar-situation', 'skids are for helicopters']],
      x: 'Tricycle gear: the nosewheel is ahead of the center of gravity, which keeps the aircraft straight on the ground.' },
    { v: 'gear:ground-loop', ask: ['Which kind of airplane is most prone to a ground loop on landing?', 'Why is a tailwheel airplane prone to ground looping?'],
      a: 'A tailwheel airplane, because its center of gravity is behind the main wheels', w: [['A tricycle-gear airplane, because its center of gravity is ahead of the main wheels', 'effect-reversed', 'a CG ahead of the main wheels is what keeps the tricycle STRAIGHT'], ['Any airplane with retractable gear', 'similar-situation', 'retractable gear changes drag, not ground stability'], ['A seaplane on floats', 'similar-situation', 'the question is about wheels on a runway'], ['A tailwheel airplane, because its nose is too low', 'similar-situation', 'its nose is HIGH; the cause is the CG behind the main gear']],
      x: 'With the CG behind the main wheels, any swerve tends to swing the tail around further: a ground loop. A tricycle\'s CG ahead of the main wheels straightens a swerve out.' },
    { v: 'gear:s-turns', ask: ['Why does a tailwheel airplane often taxi in gentle S-turns?', 'A taildragger pilot weaves left and right while taxiing. Why?'],
      a: 'Its high nose blocks the view straight ahead', w: [['To cool the brakes', 'similar-situation', 'the reason is what the pilot cannot see'], ['To counter P-factor', 'similar-situation', 'P-factor is a high-power, high-angle-of-attack effect'], ['To keep the engine cool', 'similar-situation', 'the weave is about visibility'], ['To lower the tail', 'similar-situation', 'the tail is already down']],
      x: 'Sitting tail-low, the nose blocks the view ahead, so the pilot S-turns to look past it.' },
    { v: 'gear:tricycle-advantage', ask: ['Which is an advantage of tricycle landing gear over a tailwheel?', 'Compared with a taildragger, what does a nosewheel airplane gain?'],
      a: 'Better forward visibility and better directional stability on the ground', w: [['Better on rough, unimproved fields', 'similar-situation', 'that is the TAILwheel\'s advantage'], ['Less weight and less drag', 'similar-situation', 'that is also the tailwheel design\'s advantage'], ['A greater tendency to ground loop', 'effect-reversed', 'that is the tailwheel\'s weakness'], ['A nose-high attitude on the ground', 'similar-situation', 'that describes the taildragger']],
      x: 'Tricycle: level on the ground, good view, CG ahead of the mains for stability, easier braking. Tailwheel: lighter, less drag, better propeller clearance on rough fields.' },
    { v: 'gear:retractable', ask: ['Why do faster aircraft retract their landing gear after takeoff?', 'What is gained by folding the landing gear away in flight?'],
      a: 'Less parasite drag', w: [['Less induced drag', 'similar-situation', 'induced drag comes from making lift; gear makes PARASITE drag'], ['A lower stall speed', 'similar-situation', 'gear does not change the stall speed'], ['More lift from the wing', 'similar-situation', 'the wing is unchanged'], ['A forward center of gravity', 'similar-situation', 'the reason is drag, not balance']],
      x: 'Extended gear is pure parasite (form) drag. Retracting it lets the aircraft fly faster on the same power; the cost is weight and complexity.' },
  ],
});
