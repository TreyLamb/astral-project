// Flight controls - the fact rows for the primary controls, flaps and leading-edge devices, and trim.
//
// Moved out of chapter 1 on 2026-12-20. The FAA Pilot's Handbook explains every control with airfoil, camber, angle of
// attack, stall and stability, which chapter 1 had not taught, so the controls now come after the forces chapter
// (Trey: the lessons "use words that aren't taught yet to teach new words"). The rows are unchanged; only their chapter is.

import { registerFacts, factTemplates } from '../../engine/facts.js';

const CH = 'av-02b-controls';

registerFacts([
  {
    id: 'av-aileron', chapter: CH, concepts: ['primary-control-surfaces'], band: 2,
    term: 'the aileron', gloss: 'controls roll about the longitudinal axis',
    recallStem: 'Which primary control surface controls roll?',
    confusions: ['av-elevator', 'av-rudder', 'av-flaperon'],
    why: 'Ailerons are on the outer trailing edge of each wing and move in opposite directions - one up, one down - which rolls the aircraft about its nose-to-tail axis.',
  },
  {
    id: 'av-elevator', chapter: CH, concepts: ['primary-control-surfaces'], band: 2,
    term: 'the elevator', gloss: 'controls pitch about the lateral axis',
    recallStem: 'Which primary control surface controls pitch?',
    confusions: ['av-aileron', 'av-rudder', 'av-stabilator'],
    source: 'OATTS Knowledge Check, Aircraft Function',
    why: 'The elevator is hinged to the horizontal stabilizer and moves the nose up and down about the wingtip-to-wingtip axis.',
  },
  {
    id: 'av-rudder', chapter: CH, concepts: ['primary-control-surfaces'], band: 2,
    term: 'the rudder', gloss: 'controls yaw about the vertical axis',
    recallStem: 'Which primary control surface controls yaw?',
    confusions: ['av-aileron', 'av-elevator', 'av-trim-tab'],
    why: 'The rudder is hinged to the vertical stabilizer and swings the nose left and right. It does NOT turn the aircraft - ailerons do that; the rudder coordinates the turn.',
  },
  {
    id: 'av-flap', chapter: CH, concepts: ['secondary-control-surfaces'], band: 2,
    term: 'a flap', gloss: 'increases both lift and drag so an aircraft can fly slower on approach',
    recallStem: 'Which surface is extended to increase lift and drag for a slower approach?',
    confusions: ['av-slat', 'av-spoiler', 'av-aileron'],
    why: 'Flaps increase camber, raising the lift the wing makes at a given speed AND the drag. The extra drag is useful: it lets you descend steeply without gaining speed.',
  },
  {
    id: 'av-slat', chapter: CH, concepts: ['secondary-control-surfaces'], band: 2,
    term: 'a slat', gloss: 'extends from the leading edge to delay the stall to a higher angle of attack',
    why: 'A slat comes out of the LEADING edge and lets the wing keep flying at a steeper angle. A flap comes out of the TRAILING edge and adds lift and drag. That is the pair people swap.',
    recallStem: 'Which leading-edge device delays the stall to a higher angle of attack?',
    confusions: ['av-flap', 'av-spoiler', 'av-slot'],
  },
  {
    id: 'av-slot', chapter: CH, concepts: ['secondary-control-surfaces'], band: 2,
    term: 'a slot', gloss: 'is a fixed gap near the leading edge that feeds high-energy air over the upper surface',
    recallStem: 'Which fixed leading-edge feature ducts air onto the upper wing surface?',
    confusions: ['av-slat', 'av-flap'],
  },
  {
    id: 'av-spoiler', chapter: CH, concepts: ['secondary-control-surfaces'], band: 2,
    term: 'a spoiler', gloss: 'destroys lift and adds drag by disrupting the airflow over the upper wing',
    recallStem: 'Which surface is raised to destroy lift and increase drag?',
    confusions: ['av-flap', 'av-slat', 'av-aileron'],
    why: 'Spoilers "spoil" the lift - used in flight to descend or slow down, and on touchdown to put the aircraft weight onto the wheels so the brakes work.',
  },
  {
    id: 'av-trim-tab', chapter: CH, concepts: ['trim-devices'], band: 2,
    term: 'a trim tab', gloss: 'holds a control surface in position so the pilot does not have to hold pressure on it',
    recallStem: 'Which device relieves the pilot of holding continuous control pressure?',
    confusions: ['av-antiservo-tab', 'av-elevator', 'av-flap'],
  },

  // --- band 3: the parts that get confused with the ones above -----------------------------
  {
    id: 'av-stabilator', chapter: CH, concepts: ['primary-control-surfaces'], band: 3,
    term: 'a stabilator', gloss: 'is a one-piece horizontal tail surface that pivots as a whole instead of having a separate elevator',
    recallStem: 'What is a one-piece pivoting horizontal tail surface called?',
    confusions: ['av-elevator', 'av-antiservo-tab', 'av-servo-tab'],
  },
  {
    id: 'av-antiservo-tab', chapter: CH, concepts: ['trim-devices'], band: 3,
    term: 'an antiservo tab', gloss: 'moves in the same direction as the surface, to make a stabilator feel less sensitive',
    recallStem: 'Which tab moves in the same direction as the surface it is fitted to?',
    confusions: ['av-trim-tab', 'av-servo-tab', 'av-stabilator'],
    why: 'A stabilator is powerful and would be twitchy, so the antiservo tab deliberately adds resistance. A trim tab moves the OPPOSITE way; this one moves with the surface.',
  },
  {
    id: 'av-servo-tab', chapter: CH, concepts: ['trim-devices'], band: 3,
    term: 'a servo tab', gloss: 'moves opposite to the surface so the airflow does the work of deflecting it',
    recallStem: 'Which tab deflects opposite to its surface so the airflow moves the surface for you?',
    confusions: ['av-antiservo-tab', 'av-trim-tab'],
  },
  {
    id: 'av-flaperon', chapter: CH, concepts: ['secondary-control-surfaces'], band: 3,
    term: 'a flaperon', gloss: 'is a single surface that acts as both an aileron and a flap',
    recallStem: 'What is a surface that serves as both an aileron and a flap called?',
    confusions: ['av-aileron', 'av-flap', 'av-spoiler'],
  },
  {
    id: 'av-krueger-flap', chapter: CH, concepts: ['secondary-control-surfaces'], band: 3,
    term: 'a Krueger flap', gloss: 'is a leading-edge flap hinged at its front that folds down out of the lower wing surface',
    recallStem: 'Which leading-edge device folds down out of the underside of the wing?',
    confusions: ['av-slat', 'av-flap', 'av-slot'],
  },
  {
    id: 'av-adverse-yaw', chapter: CH, concepts: ['primary-control-surfaces'], band: 3,
    term: 'adverse yaw', gloss: 'is the yaw away from a turn caused by the rising wing producing more drag as well as more lift',
    recallStem: 'What is the tendency of an aircraft to yaw away from the direction of a rolled turn called?',
    confusions: ['av-rudder', 'av-differential-ailerons', 'av-frise-aileron'],
    why: 'The outside wing goes up because its aileron made it lift more - and more lift means more induced drag, which drags that wing back. Rudder in the direction of the turn is what corrects it.',
  },
  {
    id: 'av-differential-ailerons', chapter: CH, concepts: ['primary-control-surfaces'], band: 3,
    term: 'differential ailerons', gloss: 'deflect the up-going aileron further than the down-going one to reduce adverse yaw',
    recallStem: 'Which aileron design deflects one further than the other to reduce adverse yaw?',
    confusions: ['av-adverse-yaw', 'av-aileron', 'av-frise-aileron'],
  },
  {
    id: 'av-frise-aileron', chapter: CH, concepts: ['primary-control-surfaces'], band: 3,
    term: 'a Frise aileron', gloss: 'projects its leading edge into the airflow when raised, adding drag on the down-going wing',
    recallStem: 'Which aileron design pushes its own nose into the airstream to counter adverse yaw?',
    confusions: ['av-differential-ailerons', 'av-aileron', 'av-adverse-yaw'],
  },
]);

export default [
  ...factTemplates({ subtest: 'AI', chapter: CH, band: 2, idBase: 'av-controls-b2', name: 'Primary and secondary controls' }),
  ...factTemplates({ subtest: 'AI', chapter: CH, band: 3, idBase: 'av-controls-b3', name: 'Control surfaces in detail' }),
];
