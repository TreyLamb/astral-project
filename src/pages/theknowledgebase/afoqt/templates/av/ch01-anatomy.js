// Chapter 1 - The parts of the airplane and its three axes. The control surfaces moved to
// ch02c-controls.js (2026-12-20), after the forces chapter that their explanation depends on.
//
// The from-zero chapter of the from-zero subtest. Aviation Information is the highest-ROI
// subtest on the test for someone with no aviation background, for the blunt reason that no
// background means no points and every point here is learnable in an evening.
//
// Everything in this file is standard FAA Pilot's Handbook of Aeronautical Knowledge material
// (FAA-H-8083-25, US Government work, free and public). Two official AFOQT items calibrate the
// level directly: *"An aircraft's elevator functions to"* -> change pitch, and *"The cowling is
// located"* -> around the engine. That is the register - name the part, say what it does. It is
// not an engineering exam.
//
// The distractors are the confusions people actually make, declared per fact.

import { registerFacts, factTemplates } from '../../engine/facts.js';

const CH = 'av-01-anatomy';

registerFacts([
  // --- band 1: the parts you can point at -------------------------------------------------
  {
    id: 'av-fuselage', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'the fuselage', gloss: 'is the central body that carries the crew, passengers and cargo',
    recallStem: 'Which structure is the central body an aircraft is built around?',
    confusions: ['av-empennage', 'av-nacelle', 'av-cowling'],
  },
  {
    id: 'av-empennage', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'the empennage', gloss: 'is the tail assembly - the fin, the tailplane and their surfaces',
    recallStem: 'What is the tail assembly of an aircraft called?',
    confusions: ['av-fuselage', 'av-vertical-stabilizer', 'av-horizontal-stabilizer'],
  },
  {
    id: 'av-cowling', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'the cowling', gloss: 'is the removable covering around the engine',
    recallStem: 'What is the removable covering around an aircraft engine called?',
    confusions: ['av-nacelle', 'av-fuselage', 'av-fairing'],
    source: 'AFPC pamphlet, Aviation Information sample item 2',
  },
  {
    id: 'av-nacelle', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'a nacelle', gloss: 'is the streamlined housing that holds an engine, separate from the fuselage',
    recallStem: 'What is the streamlined housing that carries an engine away from the fuselage called?',
    confusions: ['av-cowling', 'av-fairing', 'av-fuselage'],
  },
  {
    id: 'av-fairing', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'a fairing', gloss: 'is a non-structural cover fitted purely to smooth the airflow',
    recallStem: 'What is a non-structural cover fitted only to reduce drag called?',
    confusions: ['av-cowling', 'av-nacelle', 'av-winglet'],
  },
  {
    id: 'av-vertical-stabilizer', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'the vertical stabilizer', gloss: 'is the fixed fin that gives an aircraft directional stability',
    recallStem: 'Which part of the tail gives an aircraft its directional stability?',
    confusions: ['av-horizontal-stabilizer', 'av-empennage', 'av-winglet'],
  },
  {
    id: 'av-horizontal-stabilizer', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'the horizontal stabilizer', gloss: 'is the fixed tailplane that gives an aircraft longitudinal stability',
    recallStem: 'Which part of the tail gives an aircraft its longitudinal stability?',
    confusions: ['av-vertical-stabilizer', 'av-empennage', 'av-fuselage'],
  },
  {
    id: 'av-winglet', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'a winglet', gloss: 'reduces drag by weakening the vortex that forms at the wingtip',
    recallStem: 'Which wingtip device is fitted to reduce induced drag?',
    confusions: ['av-fairing', 'av-vertical-stabilizer', 'av-nacelle'],
    source: 'OATTS Knowledge Check, Aircraft Function',
    why: 'A winglet weakens the wingtip vortex, which is the source of induced drag. It is a drag device, not a lift device.',
  },
  {
    id: 'av-landing-gear-tricycle', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'tricycle gear', gloss: 'places the third wheel under the nose, ahead of the main wheels',
    recallStem: 'Which landing gear arrangement puts the third wheel under the nose?',
    confusions: ['av-landing-gear-conventional'],
  },
  {
    id: 'av-landing-gear-conventional', chapter: CH, concepts: ['airframe-structure'], band: 1,
    term: 'conventional gear', gloss: 'places the third wheel at the tail, behind the main wheels',
    recallStem: 'Which landing gear arrangement puts the third wheel at the tail?',
    confusions: ['av-landing-gear-tricycle'],
  },

  // --- the three axes the aircraft turns about ------------------------------------------------
  {
    id: 'av-longitudinal-axis', chapter: CH, concepts: ['axes-of-flight'], band: 1,
    term: 'the longitudinal axis', gloss: 'runs nose to tail, and is the axis an aircraft rolls about',
    recallStem: 'Which axis does an aircraft roll about?',
    confusions: ['av-lateral-axis', 'av-vertical-axis'],
  },
  {
    id: 'av-lateral-axis', chapter: CH, concepts: ['axes-of-flight'], band: 1,
    term: 'the lateral axis', gloss: 'runs wingtip to wingtip, and is the axis an aircraft pitches about',
    recallStem: 'Which axis does an aircraft pitch about?',
    confusions: ['av-longitudinal-axis', 'av-vertical-axis'],
  },
  {
    id: 'av-vertical-axis', chapter: CH, concepts: ['axes-of-flight'], band: 1,
    term: 'the vertical axis', gloss: 'runs top to bottom through the centre of gravity, and is the axis an aircraft yaws about',
    recallStem: 'Which axis does an aircraft yaw about?',
    confusions: ['av-longitudinal-axis', 'av-lateral-axis'],
  },
]);

export default [
  ...factTemplates({ subtest: 'AI', chapter: CH, band: 1, idBase: 'av-anatomy-b1', name: 'Airframe parts and the axes' }),
];
