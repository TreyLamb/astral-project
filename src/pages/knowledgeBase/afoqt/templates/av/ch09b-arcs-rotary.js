// Chapter 9 (applied) - read V-speeds off a described airspeed indicator (every arc end is a V-speed), and helicopter
// controls and aerodynamics as situations (Barron's ch. 7 rotary-wing section: cyclic, collective, pedals, autorotation,
// translational lift, precession, Coriolis, transverse flow). Sources: PHAK ch. 8; FAA Helicopter Flying Handbook
// (FAA-H-8083-21B) ch. 2-4, 11.

import { registerTemplate } from '../../engine/generator.js';
import { W, check, scenarioFamily } from './applied.js';

const ASK = {
  vso: ['the stall speed in the landing configuration (Vso)', 'the power-off stall speed with full flaps and gear down'],
  vs1: ['the stall speed with flaps up (Vs1)', 'the clean stall speed'],
  vfe: ['the maximum flaps-extended speed (Vfe)', 'the highest speed at which full flaps may be extended'],
  vno: ['the maximum structural cruising speed (Vno)', 'the top of the normal operating range'],
  vne: ['the never-exceed speed (Vne)', 'the speed that must never be exceeded'],
};
const NAME = { vso: 'Vso', vs1: 'Vs1', vfe: 'Vfe', vno: 'Vno', vne: 'Vne' };
const WHERE = { vso: 'the bottom of the white arc', vs1: 'the bottom of the green arc', vfe: 'the top of the white arc', vno: 'the top of the green arc, where the yellow begins', vne: 'the red line' };

registerTemplate({
  id: 'ai-asi-arcs',
  subtest: 'AI',
  band: 3,
  name: 'Reading V-speeds and ranges off the airspeed indicator',
  concepts: ['airspeed-indicator-arcs', 'v-speeds'],
  generate: (rng, h) => {
    const vso = h.int(38, 55);
    const vs1 = vso + h.int(4, 10);
    const vfe = h.int(17, 22) * 5;
    const vno = vfe + h.int(3, 9) * 5;
    const vne = vno + h.int(5, 9) * 5;
    const v = { vso, vs1, vfe, vno, vne };
    check(vso < vs1 && vs1 < vfe && vfe < vno && vno < vne, 'arc order');
    const dial = h.pick([
      `An airspeed indicator has a white arc from ${vso} to ${vfe} knots, a green arc from ${vs1} to ${vno}, a yellow arc from ${vno} to ${vne} and a red line at ${vne}.`,
      `On an aircraft's airspeed indicator, the green arc runs ${vs1}-${vno} knots, the white arc ${vso}-${vfe}, the yellow arc ${vno}-${vne}, and the red line is at ${vne}.`,
    ]);
    if (h.rng() < 0.75) {
      const key = h.pick(Object.keys(v));
      return {
        stem: `${dial} What is ${h.pick(ASK[key])}?`,
        ...h.choices(`${v[key]} knots`, Object.keys(v).filter((k) => k !== key).map((k) => W(`${v[k]} knots`, 'wrong-arc-end', `${v[k]} is ${WHERE[k]}: ${NAME[k]}`))),
        variant: `speed:${key}`, tags: ['ai', 'vspeeds'],
        explanation: `${v[key]} knots is ${WHERE[key]}. White arc = Vso to Vfe (flap range); green = Vs1 to Vno (normal); yellow = Vno to Vne (caution, smooth air only); red line = Vne.`,
      };
    }
    const R = {
      caution: [`${vno} to ${vne} knots`, 'the caution range, to be flown only in smooth air', 'yellow arc'],
      normal: [`${vs1} to ${vno} knots`, 'the normal operating range', 'green arc'],
      flaps: [`${vso} to ${vfe} knots`, 'the range in which the flaps may be used', 'white arc'],
    };
    const key = h.pick(Object.keys(R));
    const decoys = [[`${vs1} to ${vfe} knots`, 'the overlap of the white and green arcs'], [`${vso} to ${vs1} knots`, 'the gap between the two stall speeds'], [`${vfe} to ${vno} knots`, 'the green arc above the flap range']];
    return {
      stem: `${dial} Which range is ${R[key][1]}?`,
      ...h.choices(R[key][0], [
        ...Object.entries(R).filter(([k]) => k !== key).map(([, r]) => W(r[0], 'wrong-arc-end', `that is the ${r[2]}`)),
        ...decoys.map(([val, why]) => W(val, 'wrong-arc-end', `that is ${why}, not a marked range`)),
      ]),
      variant: `range:${key}`, tags: ['ai', 'vspeeds'],
      explanation: `${R[key][0]} is the ${R[key][2]}. White = flap operating range, green = normal operating range, yellow = caution (smooth air only), red line = never exceed.`,
    };
  },
});

scenarioFamily({
  id: 'ai-vspeed-scenarios',
  band: 3,
  name: 'V-speed situations: maneuvering speed, gear speeds, turbulence',
  concepts: ['v-speeds'],
  items: [
    { v: 'va-weight', ask: ['An aircraft is flown well below its maximum weight. How does its maneuvering speed (Va) change?', 'What happens to maneuvering speed as an aircraft gets lighter?'],
      a: 'It decreases', w: [['It increases', 'effect-reversed', 'a lighter aircraft is accelerated more easily, so its protective speed is LOWER'], ['It stays the same at every weight', 'assumed-no-effect', 'the published Va is for maximum weight; it falls with weight'], ['It becomes equal to Vne', 'similar-situation', 'no'], ['It becomes equal to the stall speed', 'similar-situation', 'it falls, but not that far']],
      x: 'Va falls as weight falls (roughly with the square root of the weight ratio). A lighter aircraft reaches a damaging load factor more easily.' },
    { v: 'turbulence', ask: ['A pilot flies into severe turbulence. What speed should the pilot slow to?', 'Entering severe turbulence, what is the correct airspeed?'],
      a: 'Maneuvering speed (Va) or below', w: [['The never-exceed speed (Vne)', 'effect-reversed', 'that is the fastest the aircraft may ever go'], ['The maximum structural cruising speed (Vno)', 'similar-situation', 'above Vno is for smooth air only; turbulence needs Va or less'], ['The stall speed', 'effect-reversed', 'a gust could stall it'], ['Best rate of climb (Vy)', 'similar-situation', 'Vy is a climb speed']],
      x: 'At or below Va, a gust or full control input will stall the wing before it overstresses the structure. That is the safe failure.' },
    { v: 'yellow-arc', ask: ['When may an aircraft be flown with the airspeed needle in the yellow arc?', 'The yellow arc on the airspeed indicator means what?'],
      a: 'Only in smooth air, with caution', w: [['Only with the flaps extended', 'similar-situation', 'that is the white arc'], ['Never', 'similar-situation', 'that is the red line'], ['Any time; it is the normal range', 'similar-situation', 'the normal range is green'], ['Only during takeoff', 'similar-situation', 'no']],
      x: 'Yellow arc = caution range, from Vno to Vne: smooth air only.' },
    { v: 'vle-vlo', ask: ['An aircraft\'s landing gear is already down. Which speed limit applies?', 'Which speed is the maximum with the landing gear extended (already down and locked)?'],
      a: 'Vle', w: [['Vlo', 'similar-situation', 'Vlo is for OPERATING the gear, while it is moving'], ['Vfe', 'similar-situation', 'Vfe is for the flaps'], ['Va', 'similar-situation', 'Va is maneuvering speed'], ['Vr', 'similar-situation', 'Vr is rotation on takeoff']],
      x: 'Vle: gear Extended. Vlo: gear Operating (moving), usually lower because moving doors and legs into the airflow is harder on them.' },
    { v: 'vr', ask: ['On the takeoff roll, at what speed does the pilot raise the nosewheel?', 'Which V-speed is rotation speed?'],
      a: 'Vr', w: [['Vx', 'similar-situation', 'Vx is best angle of climb'], ['Vy', 'similar-situation', 'Vy is best rate of climb'], ['V1', 'similar-situation', 'V1 is the takeoff decision speed in multi-engine aircraft'], ['Vso', 'similar-situation', 'Vso is landing-configuration stall speed']],
      x: 'Vr = rotation. In larger aircraft V1 (decision: past it, the takeoff continues even if an engine fails) comes before Vr, and V2 (takeoff safety speed) after.' },
  ],
});

scenarioFamily({
  id: 'ai-rotorcraft-scenarios',
  band: 3,
  name: 'Helicopter controls and aerodynamics',
  concepts: ['rotorcraft-controls', 'rotorcraft-aerodynamics'],
  items: [
    { v: 'cyclic', ask: ['A helicopter pilot moves the cyclic forward. What happens?', 'What does moving a helicopter\'s cyclic to the left do?'],
      a: 'The rotor disc tilts that way and the helicopter moves in that direction', w: [['All the blades change pitch together and the helicopter climbs', 'wrong-surface', 'that is the collective'], ['The tail rotor changes pitch and the nose yaws', 'wrong-surface', 'that is the anti-torque pedals'], ['The engine power increases', 'wrong-surface', 'the throttle is on the collective'], ['The helicopter moves the opposite way', 'effect-reversed', 'it moves the way the cyclic and disc tilt']],
      x: 'Cyclic: tilts the rotor disc (tip-path plane), and the helicopter moves the way it tilts - forward, back or sideways.' },
    { v: 'collective', ask: ['A helicopter pilot raises the collective. What happens?', 'What does the collective pitch control do?'],
      a: 'It increases the pitch of all main rotor blades together, so the helicopter climbs', w: [['It tilts the rotor disc forward', 'wrong-surface', 'that is the cyclic'], ['It changes the tail rotor pitch', 'wrong-surface', 'that is the pedals'], ['It decreases blade pitch so the helicopter descends', 'effect-reversed', 'raising it ADDS pitch'], ['It changes the pitch of only the advancing blade', 'similar-situation', 'collective changes all blades equally; cyclic changes them around the circle']],
      x: 'Collective: changes every main rotor blade\'s pitch at once. Up = more lift and a climb; down = a descent. The throttle twists on its grip.' },
    { v: 'torque-pedal', ask: ['In a helicopter whose main rotor turns counterclockwise seen from above, the pilot raises the collective. Which pedal is needed to hold the heading, and why?', 'Raising the collective adds power. In a typical American helicopter, which pedal keeps the nose from turning?'],
      a: 'More left pedal, because more torque swings the nose to the right', w: [['More right pedal, because torque swings the nose left', 'effect-reversed', 'a counterclockwise rotor pushes the fuselage clockwise: nose right'], ['No pedal change; torque does not change with power', 'assumed-no-effect', 'more power, more torque'], ['Forward cyclic, because the nose pitches up', 'wrong-surface', 'heading is held with the pedals'], ['Lower the collective again', 'similar-situation', 'that gives up the climb']],
      x: 'Barron\'s: increasing collective increases torque, which needs more left pedal (opposite the torque) to keep the nose in place.' },
    { v: 'tail-rotor', ask: ['What is the main job of a helicopter\'s tail rotor?', 'Why does a single-rotor helicopter need a tail rotor?'],
      a: 'To counter the torque that turns the fuselage opposite the main rotor', w: [['To push the helicopter forward', 'similar-situation', 'forward thrust comes from tilting the main rotor'], ['To provide lift for the tail', 'similar-situation', 'it pushes sideways'], ['To cool the engine', 'similar-situation', 'no'], ['To steer only on the ground', 'similar-situation', 'it controls yaw in flight']],
      x: 'The main rotor turns one way; by Newton\'s third law the fuselage tries to turn the other. The tail rotor pushes the tail back; the pedals change its pitch to yaw the nose.' },
    { v: 'autorotation', ask: ['A helicopter\'s engine fails. How does the pilot keep the rotor turning for a landing?', 'What is autorotation?'],
      a: 'Upward airflow through the rotor during the descent drives it, with the collective lowered', w: [['The battery drives the rotor through the starter', 'similar-situation', 'no electrical motor can turn the rotor'], ['The tail rotor drives the main rotor', 'effect-reversed', 'the main rotor drives the tail rotor'], ['The rotor stops and the helicopter glides on its fuselage', 'assumed-no-effect', 'a stopped rotor makes no lift'], ['The pilot raises the collective fully to hold altitude', 'effect-reversed', 'raising it would slow the rotor; it is lowered']],
      x: 'Autorotation: collective down, and air flowing up through the rotor as the helicopter descends keeps it spinning. The freewheeling unit disconnects the dead engine. The pilot flares and uses the rotor\'s energy to cushion the landing.' },
    { v: 'etl', ask: ['As a helicopter accelerates from a hover through about 16 to 24 knots, it gains extra lift. What is this?', 'What is effective translational lift?'],
      a: 'Extra rotor efficiency as the helicopter flies out of its own downwash into undisturbed air', w: [['Extra lift from being close to the ground in a hover', 'similar-situation', 'that is ground effect'], ['Lift lost when the rotor tilts forward', 'effect-reversed', 'translational lift is a GAIN'], ['Lift from the fuselage acting as a wing', 'similar-situation', 'the fuselage makes little lift'], ['Lift from the tail rotor', 'wrong-surface', 'the tail rotor pushes sideways']],
      x: 'Translational lift: moving forward, the rotor meets clean, undisturbed air instead of its own recirculating downwash, so it becomes more efficient. Effective translational lift is felt around 16-24 knots.' },
    { v: 'dissymmetry', ask: ['In forward flight, why does the advancing blade make more lift than the retreating blade?', 'What is dissymmetry of lift?'],
      a: 'The advancing blade meets the air faster than the retreating blade', w: [['The retreating blade is longer', 'similar-situation', 'all blades are the same length'], ['The tail rotor blows on the retreating side', 'similar-situation', 'no'], ['The advancing blade has more pitch set by the collective', 'wrong-surface', 'collective sets all blades equally'], ['There is no difference in forward flight', 'assumed-no-effect', 'the speed difference is the whole effect']],
      x: 'Blade airspeed = rotation speed plus forward speed on the advancing side, minus it on the retreating side. Blade flapping (and cyclic feathering) evens out the lift. At high forward speed the retreating blade can stall: retreating blade stall.' },
    { v: 'precession', ask: ['A force applied to a spinning rotor disc takes effect where?', 'Why is the cyclic input fed in about 90 degrees ahead of where the disc should tilt?'],
      a: 'About 90 degrees later in the direction of rotation (gyroscopic precession)', w: [['Exactly where it is applied', 'assumed-no-effect', 'a spinning disc responds 90 degrees later'], ['180 degrees later, on the opposite side', 'arithmetic-slip', 'the lag is 90 degrees'], ['90 degrees earlier, against the rotation', 'effect-reversed', 'it is LATER, in the direction of rotation'], ['Only at the rotor hub', 'similar-situation', 'the force acts on the whole disc']],
      x: 'Gyroscopic precession: a force on a spinning disc acts 90 degrees later in the direction of rotation. The same effect yaws a taildragger when its tail is raised.' },
    { v: 'coriolis', ask: ['When a rotor blade flaps up, its center of mass moves closer to the hub and it speeds up. What is this called?', 'Like an ice skater pulling in her arms, a rotor blade speeds up when its mass moves toward the hub. What is the effect called?'],
      a: 'Coriolis effect (conservation of angular momentum)', w: [['Gyroscopic precession', 'similar-situation', 'precession is the 90-degree lag'], ['Transverse flow effect', 'similar-situation', 'that is uneven inflow front to back'], ['Translational lift', 'similar-situation', 'that is the gain from clean air'], ['Ground resonance', 'similar-situation', 'that is a vibration on the ground']],
      x: 'Barron\'s: the Coriolis effect is the ice-skater effect: mass moving closer to the axis spins faster, mass moving out spins slower.' },
    { v: 'ground-effect-hover', ask: ['Why does a helicopter need less power to hover close to the ground than high above it?', 'What is in-ground-effect hover?'],
      a: 'The ground interrupts the downwash, reducing induced flow and making the rotor more efficient', w: [['The air is warmer near the ground', 'similar-situation', 'temperature is not the reason'], ['The tail rotor works harder near the ground', 'similar-situation', 'no'], ['Effective translational lift', 'similar-situation', 'that needs forward speed'], ['It does not; a hover takes the same power at any height', 'assumed-no-effect', 'in ground effect it takes less']],
      x: 'Within about one rotor diameter of the surface, the ground restricts the downwash and wingtip-style vortices, so the rotor needs less power: hover in ground effect (IGE) versus out of ground effect (OGE).' },
    { v: 'right-seat', ask: ['In most helicopters, where does the pilot in command sit?', 'Unlike most airplanes, the pilot in command of a helicopter usually sits in which seat?'],
      a: 'The right seat', w: [['The left seat', 'similar-situation', 'that is the airplane convention'], ['The center seat', 'similar-situation', 'no'], ['The rear seat', 'similar-situation', 'that is some tandem trainers, not the norm'], ['Either seat; there is no convention', 'assumed-no-effect', 'there is: right seat']],
      x: 'Barron\'s: a helicopter pilot in command normally sits on the right, an airplane\'s on the left.' },
  ],
});
