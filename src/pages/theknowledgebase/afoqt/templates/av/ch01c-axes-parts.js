// Chapter 1 (applied) - the three axes from a described movement, and the parts of the airplane from where they sit and
// what a person would do with them. Uses only chapter-1 words: the controls come in av-02b, after the forces.
//
// Source: FAA Pilot's Handbook of Aeronautical Knowledge (FAA-H-8083-25C) 3-3 to 3-8 (major components) and 5-12 (axes);
// NASA Beginner's Guide to Aeronautics, "Rotation - Control Axes".

import { registerTemplate } from '../../engine/generator.js';
import { W, check, scenarioFamily } from './applied.js';

const MOTIONS = {
  roll: { axis: 'longitudinal', runs: 'nose to tail' },
  pitch: { axis: 'lateral', runs: 'wingtip to wingtip' },
  yaw: { axis: 'vertical', runs: 'top to bottom' },
};

// Each scene is one physical description of a rotation. `m` is the motion it shows.
const SCENES = [
  { m: 'roll', say: 'the left wing drops and the right wing rises, while the nose keeps pointing the same way' },
  { m: 'roll', say: 'the right wingtip goes down and the left wingtip comes up' },
  { m: 'roll', say: 'the airplane tilts its wings to bank, turning about a line through its nose and tail', motionOnly: true },
  { m: 'roll', say: 'seen from behind, the wings rotate clockwise like the hands of a clock' },
  { m: 'pitch', say: 'the nose rises and the tail goes down' },
  { m: 'pitch', say: 'the nose drops toward the horizon while the wings stay level' },
  { m: 'pitch', say: 'the airplane raises its nose to climb, rotating about a line through both wingtips', motionOnly: true },
  { m: 'pitch', say: 'seen from the side, the nose and tail see-saw up and down' },
  { m: 'yaw', say: 'the nose swings to the left while the wings stay level' },
  { m: 'yaw', say: 'the nose slides right and the tail slides left, like a weather vane turning' },
  { m: 'yaw', say: 'seen from above, the airplane turns flat like a car on a road, wings level' },
  { m: 'yaw', say: 'the nose points a few degrees off to one side without any bank' },
];

const AXIS_ASK = [
  (s) => `An airplane moves so that ${s.say}. About which axis is it rotating?`,
  (s) => `In flight, ${s.say}. Which axis is this rotation about?`,
];
const MOTION_ASK = [
  (s) => `An airplane moves so that ${s.say}. What is this motion called?`,
  (s) => `A pilot sees that ${s.say}. Which of the three motions is this?`,
];
const name = (m) => m[0].toUpperCase() + m.slice(1);
const axisName = (m) => `The ${MOTIONS[m].axis} axis`;

registerTemplate({
  id: 'ai-axes-motion',
  subtest: 'AI',
  band: 1,
  name: 'The three axes: name the motion or the axis from what the airplane does',
  concepts: ['axes-of-flight'],
  stemSpace: SCENES.length * (AXIS_ASK.length + MOTION_ASK.length) + 9,
  generate: (rng, h) => {
    const kind = h.pick(['axis', 'axis', 'motion', 'motion', 'line']);
    if (kind === 'line') {
      // From the axis's line through the airplane to the motion about it, or back.
      const m = h.pick(Object.keys(MOTIONS));
      const back = h.pick([false, true]);
      const others = Object.keys(MOTIONS).filter((x) => x !== m);
      if (!back) {
        const stem = h.pick([
          `The ${MOTIONS[m].axis} axis runs from ${MOTIONS[m].runs}. Which motion is a rotation about it?`,
          `Which motion turns the airplane about the axis that runs ${MOTIONS[m].runs}?`,
          `Rotation about the ${MOTIONS[m].axis} axis is called`,
        ]);
        const { choices, correctIndex, errors, whys } = h.choices(name(m), [
          ...others.map((o) => W(name(o), 'similar-situation', `${o} is about the ${MOTIONS[o].axis} axis, which runs ${MOTIONS[o].runs}`)),
          W('Slip', 'similar-situation', 'a slip is not one of the three rotations'),
          W('Spin', 'similar-situation', 'a spin is a whole flight condition, not a single rotation'),
        ]);
        return { stem, choices, correctIndex, errors, whys, variant: `line:${m}`, tags: ['ai', 'axes-of-flight'],
          explanation: `${name(m)} is rotation about the ${MOTIONS[m].axis} axis, the line that runs ${MOTIONS[m].runs}.` };
      }
      const stem = h.pick([
        `The axis an airplane ${m}s about runs from`,
        `Which line through the airplane is the axis of ${m}?`,
      ]);
      const { choices, correctIndex, errors, whys } = h.choices(`${MOTIONS[m].runs[0].toUpperCase()}${MOTIONS[m].runs.slice(1)}`, [
        ...others.map((o) => W(`${MOTIONS[o].runs[0].toUpperCase()}${MOTIONS[o].runs.slice(1)}`, 'similar-situation', `that line is the ${MOTIONS[o].axis} axis, the axis of ${o}`)),
        W('Propeller to tail fin', 'similar-situation', 'that is not an axis; all three axes pass through the center of gravity'),
        W('Wing root to landing gear', 'similar-situation', 'that is not an axis'),
      ]);
      return { stem, choices, correctIndex, errors, whys, variant: `runs:${m}`, tags: ['ai', 'axes-of-flight'],
        explanation: `${name(m)} happens about the ${MOTIONS[m].axis} axis, which runs ${MOTIONS[m].runs}. All three axes cross at the center of gravity.` };
    }
    // A scene that names its own line would hand over the axis, so those only ask for the motion.
    const s = h.pick(kind === 'axis' ? SCENES.filter((x) => !x.motionOnly) : SCENES);
    const others = Object.keys(MOTIONS).filter((x) => x !== s.m);
    if (kind === 'axis') {
      const { choices, correctIndex, errors, whys } = h.choices(axisName(s.m), [
        ...others.map((o) => W(axisName(o), 'similar-situation', `the ${MOTIONS[o].axis} axis is the axis of ${o}`)),
        W('The center-of-gravity axis', 'similar-situation', 'there is no such axis; all three axes pass THROUGH the center of gravity'),
        W('The horizontal axis', 'similar-situation', 'two of the axes are horizontal; the names are longitudinal and lateral'),
      ]);
      check(MOTIONS[s.m].axis, s.m);
      return { stem: h.pick(AXIS_ASK)(s), choices, correctIndex, errors, whys, variant: `axis:${s.m}`, tags: ['ai', 'axes-of-flight'],
        explanation: `That is ${s.m}, a rotation about the ${MOTIONS[s.m].axis} axis (${MOTIONS[s.m].runs}).` };
    }
    const { choices, correctIndex, errors, whys } = h.choices(name(s.m), [
      ...others.map((o) => W(name(o), 'similar-situation', `${o} would ${o === 'roll' ? 'tilt the wings' : o === 'pitch' ? 'move the nose up or down' : 'swing the nose sideways'}`)),
      W('Bank and yaw together', 'similar-situation', 'only one rotation is described'),
      W('Slip', 'similar-situation', 'a slip is not one of the three rotations'),
    ]);
    return { stem: h.pick(MOTION_ASK)(s), choices, correctIndex, errors, whys, variant: `motion:${s.m}`, tags: ['ai', 'axes-of-flight'],
      explanation: `That is ${s.m}, a rotation about the ${MOTIONS[s.m].axis} axis (${MOTIONS[s.m].runs}).` };
  },
});

scenarioFamily({
  id: 'ai-parts-where',
  band: 1,
  name: 'Parts of the airplane: where each one is and what it is for',
  concepts: ['airframe-structure'],
  items: [
    { v: 'where:cowling', ask: ['A mechanic wants to look at the engine of a single-engine airplane. What does she remove first?', 'What covers the engine at the front of a single-engine airplane?'],
      a: 'The cowling', w: [['The nacelle', 'similar-situation', 'a nacelle is a housing for an engine out on the wing, away from the fuselage'], ['The fairing', 'similar-situation', 'a fairing only smooths airflow over a joint'], ['The empennage', 'similar-situation', 'the empennage is the tail'], ['The fuselage', 'similar-situation', 'the fuselage is the whole body']],
      x: 'The cowling is the removable covering around the engine. A nacelle is the streamlined housing an engine sits in when it is not in the fuselage.' },
    { v: 'where:nacelle', ask: ['A twin-engine airplane carries an engine on each wing. What is the streamlined housing around each engine called?', 'Where would you find a nacelle?'],
      a: 'A nacelle, the housing that holds an engine away from the fuselage', w: [['A cowling, the covering inside the fuselage', 'similar-situation', 'the cowling is the engine cover; the housing on a wing is a nacelle'], ['A fairing at the wing root', 'similar-situation', 'a fairing smooths a joint and holds nothing'], ['A winglet at the wingtip', 'similar-situation', 'a winglet is a wingtip device'], ['The empennage at the tail', 'similar-situation', 'the empennage is the tail assembly']],
      x: 'A nacelle is a streamlined housing for an engine (or landing gear) outside the fuselage. Its removable panels are cowling.' },
    { v: 'where:empennage', ask: ['Which group of parts makes up the empennage?', 'The empennage is made of'],
      a: 'The vertical and horizontal stabilizers and the surfaces hinged to them', w: [['The wings and the fuselage', 'similar-situation', 'those are separate major components'], ['The engine, cowling and propeller', 'similar-situation', 'that is the powerplant'], ['The wheels, struts and brakes', 'similar-situation', 'that is the landing gear'], ['The wingtips and winglets', 'similar-situation', 'the empennage is the TAIL']],
      x: 'Empennage = the tail assembly: the vertical stabilizer (fin), the horizontal stabilizer, and the movable surfaces on them.' },
    { v: 'where:vertical-fin', ask: ['Which tail surface keeps the nose from swinging left and right on its own?', 'What does the vertical stabilizer give the airplane?'],
      a: 'The vertical stabilizer, which gives directional stability', w: [['The horizontal stabilizer, which gives directional stability', 'similar-situation', 'the horizontal stabilizer steadies the nose UP and DOWN'], ['The winglet, which gives directional stability', 'similar-situation', 'winglets reduce wingtip drag'], ['The cowling, which gives directional stability', 'similar-situation', 'the cowling covers the engine'], ['The fuselage, which gives lateral stability', 'similar-situation', 'the fin is the part that does this']],
      x: 'The vertical stabilizer (fin) steadies the airplane in yaw, so it keeps pointing where it is going.' },
    { v: 'where:horizontal', ask: ['Which tail surface keeps the nose from bobbing up and down on its own?', 'What does the horizontal stabilizer give the airplane?'],
      a: 'The horizontal stabilizer, which gives longitudinal stability', w: [['The vertical stabilizer, which gives longitudinal stability', 'similar-situation', 'the vertical stabilizer steadies the nose LEFT and RIGHT'], ['The winglet, which gives longitudinal stability', 'similar-situation', 'winglets reduce wingtip drag'], ['The landing gear, which gives longitudinal stability', 'similar-situation', 'the gear supports the airplane on the ground'], ['The nacelle, which gives longitudinal stability', 'similar-situation', 'a nacelle houses an engine']],
      x: 'The horizontal stabilizer steadies the airplane in pitch, about the lateral axis.' },
    { v: 'where:fairing', ask: ['A smooth cover is fitted over the joint where the wing meets the fuselage, only to reduce drag. What is it?', 'A part that carries no load and exists only to smooth the airflow is called'],
      a: 'A fairing', w: [['A cowling', 'similar-situation', 'a cowling covers the engine'], ['A nacelle', 'similar-situation', 'a nacelle houses an engine'], ['A winglet', 'similar-situation', 'a winglet sits at the wingtip'], ['A stabilizer', 'similar-situation', 'stabilizers are tail surfaces that steady the airplane']],
      x: 'A fairing is a non-structural shell that smooths the airflow over a joint or a bump.' },
    { v: 'where:winglet', ask: ['Many airliners have a small upturned surface at the end of each wing. What is it, and why is it there?', 'What is the upturned tip at the end of an airliner\'s wing for?'],
      a: 'A winglet, to reduce drag from the wingtip vortex', w: [['A vertical stabilizer, to steady the nose', 'similar-situation', 'the vertical stabilizer is on the tail'], ['A fairing, to cover a joint', 'similar-situation', 'a fairing smooths a joint'], ['A nacelle, to hold an engine', 'similar-situation', 'a nacelle holds an engine'], ['A winglet, to make the wing lighter', 'similar-situation', 'a winglet is there to reduce drag']],
      x: 'Air spills around the wingtip and forms a swirling vortex that costs drag. A winglet weakens that vortex.' },
    { v: 'where:fuselage', ask: ['Which major part carries the crew, passengers and cargo, and holds the other parts together?', 'What is the fuselage?'],
      a: 'The fuselage, the central body', w: [['The empennage, the tail assembly', 'similar-situation', 'the empennage is the tail'], ['The nacelle, the engine housing', 'similar-situation', 'a nacelle holds an engine'], ['The cowling, the engine cover', 'similar-situation', 'the cowling covers the engine'], ['The powerplant, the engine and propeller', 'similar-situation', 'the powerplant makes thrust']],
      x: 'The five major parts are the fuselage, wings, empennage, landing gear and powerplant. The fuselage is the body they attach to.' },
    { v: 'where:powerplant', ask: ['In the FAA handbook, the powerplant is', 'Which parts make up the powerplant?'],
      a: 'The engine and the propeller', w: [['The wings and the flaps', 'similar-situation', 'the wings make lift'], ['The fuselage and the cockpit', 'similar-situation', 'that is the body'], ['The landing gear and brakes', 'similar-situation', 'that is the landing gear'], ['The fuel and the cabin heater', 'similar-situation', 'the powerplant is the engine and propeller']],
      x: 'The powerplant is the engine and the propeller. The engine turns the propeller, and the propeller makes thrust.' },
  ],
});
