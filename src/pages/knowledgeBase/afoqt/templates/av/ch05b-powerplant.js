// Chapter 5 (applied) - the engine as sequences (four strokes, the turbine's five sections) asked forward, backward and
// by description, then engine situations: carburetor ice, mixture, detonation, the left-turning tendencies by when they
// appear. Barron's Test 1 asks how a turbojet develops thrust and what a ramjet lacks. Source: PHAK ch. 7.

import { registerTemplate } from '../../engine/generator.js';
import { W, scenarioFamily } from './applied.js';

const SEQ = {
  stroke: {
    name: 'stroke', of: 'a four-stroke piston engine',
    parts: ['the intake stroke', 'the compression stroke', 'the power stroke', 'the exhaust stroke'],
    extra: [W('the ignition stroke', 'wrong-step', 'there is no ignition stroke: the spark fires at the top of compression and starts the power stroke'),
      W('the scavenging stroke', 'wrong-step', 'scavenging belongs to two-stroke engines')],
    does: [
      'the piston moves down and the fuel-air mixture is drawn into the cylinder',
      'both valves are closed and the piston moves up, squeezing the mixture',
      'the spark plug has fired and the burning gases force the piston down',
      'the exhaust valve is open and the piston moves up, pushing out the burned gases',
    ],
  },
  jet: {
    name: 'section', of: 'a turbojet engine',
    parts: ['the inlet', 'the compressor', 'the combustion chamber', 'the turbine', 'the exhaust nozzle'],
    extra: [W('the propeller', 'wrong-step', 'a turbojet has no propeller; a turboprop does')],
    does: [
      'outside air is brought in and slowed for the engine',
      'the air is squeezed to high pressure by rows of rotating blades',
      'fuel is mixed with the compressed air and burned',
      'the hot gases spin blades that drive the compressor',
      'the hot gases accelerate out the back to produce thrust',
    ],
  },
};
registerTemplate({
  id: 'ai-engine-sequence',
  subtest: 'AI',
  band: 3,
  name: 'Engine sequences: four strokes and the turbine\'s sections',
  concepts: ['four-stroke-cycle', 'engine-types'],
  stemSpace: 40,
  generate: (rng, h) => {
    const s = SEQ[h.pick(['stroke', 'jet'])];
    const n = s.parts.length;
    const ask = h.pick(['after', 'before', 'does']);
    let i; let stem; let ref = null;
    if (ask === 'does') {
      i = h.int(0, n - 1);
      stem = h.pick([`In ${s.of}, which ${s.name} is it when ${s.does[i]}?`, `In ${s.of}, ${s.does[i]} during which ${s.name}?`]);
    } else {
      i = ask === 'after' ? h.int(1, n - 1) : h.int(0, n - 2);
      ref = s.parts[ask === 'after' ? i - 1 : i + 1];
      stem = ask === 'after'
        ? h.pick([`In ${s.of}, which ${s.name} comes immediately after ${ref}?`, `In ${s.of}, what follows ${ref}?`])
        : h.pick([`In ${s.of}, which ${s.name} comes immediately before ${ref}?`, `In ${s.of}, what comes just ahead of ${ref}?`]);
    }
    const wrong = s.parts.filter((p, k) => k !== i && p !== ref).map((p) => W(p, 'wrong-step', `${p} is step ${s.parts.indexOf(p) + 1} of ${n}`));
    wrong.push(...s.extra);
    const cap = (x) => x[0].toUpperCase() + x.slice(1);
    return {
      stem, ...h.choices(cap(s.parts[i]), wrong.map((w) => ({ ...w, value: cap(w.value) }))),
      variant: `${s.name}:${ask}:${i}`, tags: ['ai', 'powerplant'],
      explanation: `${cap(s.of)}: ${s.parts.join(' -> ')}.${s.name === 'stroke' ? ' "Suck, squeeze, bang, blow." Only the power stroke makes power.' : ' "Suck, squeeze, bang, blow" again: the turbine drives the compressor, and the exhaust makes the thrust. A ramjet has no compressor or turbine.'}`,
    };
  },
});

scenarioFamily({
  id: 'ai-engine-scenarios',
  band: 3,
  name: 'Engine situations: carburetor ice, mixture, detonation, engine types',
  concepts: ['induction-and-fuel', 'engine-types', 'engine-instruments'],
  items: [
    { v: 'carb-ice:fixed', ask: ['In an aircraft with a fixed-pitch propeller, what is the first sign of carburetor ice?', 'A pilot flying a fixed-pitch propeller aircraft on a humid day notices the first sign of carburetor ice. What is it?'],
      a: 'A loss of RPM', w: [['A rise in RPM', 'effect-reversed', 'ice chokes the airflow, so power falls'], ['A drop in manifold pressure', 'wrong-case', 'that is the sign with a CONSTANT-SPEED propeller, where RPM is held'], ['A rise in oil pressure', 'wrong-instrument', 'oil pressure is unaffected'], ['A negative ammeter reading', 'wrong-instrument', 'that is the alternator']],
      x: 'Ice narrows the venturi and chokes the engine. With a fixed-pitch propeller the first sign is a drop in RPM; with a constant-speed propeller (RPM held by the governor) it is a drop in manifold pressure.' },
    { v: 'carb-ice:heat', ask: ['A pilot suspects carburetor ice and applies full carburetor heat. If ice was present, what happens to the RPM?', 'With carburetor ice present, what does the RPM do when carburetor heat is applied?'],
      a: 'It drops at first, then rises as the ice melts', w: [['It rises at once and stays up', 'similar-situation', 'warm air is less dense, so it drops first'], ['It drops and stays down', 'similar-situation', 'that is what happens with NO ice: the warm air costs a little power'], ['It does not change', 'assumed-no-effect', 'the warm, less dense air always changes it'], ['The engine stops immediately', 'effect-reversed', 'carburetor heat is the cure']],
      x: 'Heated air is less dense, so RPM drops at first. If ice was there, melting it restores airflow and the RPM rises above where it was. If RPM just drops and stays, there was no ice.' },
    { v: 'carb-ice:when', ask: ['Under which conditions is carburetor ice most likely?', 'Carburetor ice is most likely on a day that is'],
      a: 'Humid, with temperatures between about 20 F and 70 F', w: [['Dry and below 0 F', 'effect-reversed', 'it needs moisture, and very cold air holds little'], ['Only when there is visible ice on the wings', 'similar-situation', 'it forms in clear air on a warm day'], ['Only above 18,000 feet', 'wrong-case', 'it is a low-altitude, humid-air problem'], ['Only in fuel-injected engines', 'effect-reversed', 'fuel-injected engines have no carburetor to ice']],
      x: 'Fuel vaporizing in the venturi can cool the air by 60 F or more. On a humid day between about 20 F and 70 F that is enough to freeze moisture inside the carburetor, even with no visible moisture outside.' },
    { v: 'mixture:climb', ask: ['As a piston-engine aircraft climbs, why must the pilot lean the mixture?', 'What happens to the fuel-air mixture as an aircraft climbs, if the pilot does not adjust it?'],
      a: 'The air thins, so the same fuel flow makes the mixture too rich', w: [['The air thickens, so the mixture becomes too lean', 'effect-reversed', 'air gets THINNER with altitude'], ['The engine needs more fuel at altitude', 'effect-reversed', 'it needs LESS fuel for the thinner air'], ['Leaning prevents carburetor ice', 'similar-situation', 'carburetor heat does that'], ['The mixture does not change with altitude', 'assumed-no-effect', 'fuel flow stays the same while the air thins']],
      x: 'Less dense air at altitude means fewer pounds of air for the same fuel, so the mixture gets richer. The pilot leans it. Descending, the pilot enriches it again.' },
    { v: 'detonation', ask: ['Which condition is most likely to cause detonation?', 'A pilot climbs at high power with the mixture too lean on a hot day. What is the danger?'],
      a: 'Detonation: an explosive, uncontrolled burn in the cylinders', w: [['Carburetor ice', 'similar-situation', 'ice needs cool, humid induction air'], ['Pre-ignition: the mixture lighting before the spark from a hot spot', 'similar-situation', 'close, but detonation is the explosion after the spark caused by heat and a lean mixture'], ['Vapor lock in the oil system', 'similar-situation', 'that is not how lean high-power operation fails'], ['A rich-mixture power loss', 'effect-reversed', 'too LEAN, not too rich']],
      x: 'Detonation: the charge explodes instead of burning evenly, caused by high cylinder temperatures - too lean, too low-grade fuel, high power with poor cooling. Fix it by enriching the mixture, reducing power and lowering the nose for cooling.' },
    { v: 'fuel-grade', ask: ['If the correct grade of aviation fuel is not available, what should a pilot use?', 'A pilot cannot get the specified fuel grade. Which substitute is acceptable?'],
      a: 'The next higher grade', w: [['The next lower grade', 'effect-reversed', 'lower grade fuel can cause detonation'], ['Automobile gasoline of any grade', 'similar-situation', 'only with an approved certificate for that aircraft'], ['Jet fuel', 'similar-situation', 'jet fuel in a piston engine causes detonation and failure'], ['Any fuel, if the mixture is leaned', 'similar-situation', 'leaning makes the problem worse']],
      x: 'Use the next higher grade, never lower. A lower grade can cause detonation and engine damage.' },
    { v: 'magneto-hot', ask: ['Why is a propeller treated as dangerous even with the ignition switch off?', 'Why should a person never assume a propeller is safe to touch just because the magnetos are switched off?'],
      a: 'A broken magneto ground wire can leave the engine able to fire', w: [['The battery can start the engine by itself', 'similar-situation', 'the starter needs the switch; the magneto needs nothing'], ['The alternator keeps the spark plugs firing', 'wrong-instrument', 'magnetos are self-powered and independent of the electrical system'], ['The fuel injectors keep spraying fuel', 'similar-situation', 'it is ignition, not fuel'], ['It is not dangerous once the switch is off', 'assumed-no-effect', 'a "hot mag" can fire the engine']],
      x: 'Magnetos make their own spark. "Off" works by grounding them; if that ground wire is broken, turning the propeller by hand can start the engine. Always treat a propeller as live.' },
    { v: 'oil-pressure', ask: ['After starting a piston engine, the oil pressure does not rise within about 30 seconds. What should the pilot do?', 'What is the correct action if oil pressure fails to come up shortly after engine start?'],
      a: 'Shut the engine down', w: [['Increase the power to raise the pressure', 'effect-reversed', 'that destroys an unlubricated engine faster'], ['Lean the mixture', 'wrong-instrument', 'mixture does not drive oil pressure'], ['Apply carburetor heat', 'wrong-instrument', 'carburetor heat has nothing to do with oil'], ['Take off and watch it in flight', 'similar-situation', 'never fly on an engine with no oil pressure']],
      x: 'Oil pressure must show within about 30 seconds (60 in very cold weather). If it does not, shut down before the engine is damaged.' },
    { v: 'ramjet', ask: ['Which engine has no compressor or turbine and cannot produce thrust until it is already moving fast?', 'An engine compresses air only by its own forward speed through the inlet. What is it?'],
      a: 'A ramjet', w: [['A turbojet', 'similar-situation', 'a turbojet has a compressor driven by a turbine'], ['A turbofan', 'similar-situation', 'a turbofan has a fan, compressor and turbine'], ['A turboprop', 'similar-situation', 'a turboprop drives a propeller through a turbine'], ['A reciprocating engine', 'similar-situation', 'a piston engine compresses in its cylinders']],
      x: 'A ramjet is an inlet, a combustion zone and a nozzle. With no compressor it relies on ram air from high speed, so it cannot start from a standstill.' },
    { v: 'turboshaft', ask: ['Which engine is the usual powerplant of a modern helicopter?', 'A turbine engine that drives a rotor through a shaft and gearbox rather than making jet thrust is a'],
      a: 'A turboshaft', w: [['A turboprop', 'similar-situation', 'a turboprop drives a propeller'], ['A turbofan', 'similar-situation', 'a turbofan\'s thrust comes from a ducted fan'], ['A ramjet', 'similar-situation', 'a ramjet cannot work at a hover'], ['A turbojet', 'similar-situation', 'a turbojet makes all its thrust from the exhaust']],
      x: 'Turboprop ends at a propeller; turboshaft ends at a shaft, usually turning a helicopter rotor.' },
    { v: 'constant-speed', ask: ['In an aircraft with a constant-speed propeller, what does the propeller control set?', 'On a constant-speed propeller, which control sets the engine RPM?'],
      a: 'The propeller control sets RPM; the throttle sets manifold pressure', w: [['The throttle sets RPM; the propeller control sets manifold pressure', 'effect-reversed', 'the two are swapped'], ['The mixture sets RPM', 'wrong-instrument', 'the mixture sets the fuel-air ratio'], ['The throttle sets both', 'similar-situation', 'that is a fixed-pitch propeller'], ['The propeller control feathers the blades only', 'similar-situation', 'feathering is one position of it, not its whole job']],
      x: 'Constant-speed: the propeller (blue) control selects RPM and a governor changes blade angle to hold it; the throttle (black) controls manifold pressure.' },
  ],
});

scenarioFamily({
  id: 'ai-left-turning',
  band: 3,
  name: 'Left-turning tendencies by situation',
  concepts: ['propeller-effects'],
  items: [
    { v: 'p-factor', ask: ['A single-engine propeller aircraft climbs slowly at full power and a high angle of attack. Which left-turning tendency is greatest because one propeller blade takes a bigger bite of air?', 'At a high angle of attack and high power, the descending blade on the right side makes more thrust than the ascending blade. What is this called?'],
      a: 'P-factor (asymmetric thrust)', w: [['Torque', 'similar-situation', 'torque ROLLS the aircraft opposite the propeller; it is not about one blade'], ['Spiraling slipstream', 'similar-situation', 'that is propeller wash striking the tail'], ['Gyroscopic precession', 'similar-situation', 'that only acts while the pitch attitude is changing'], ['Adverse yaw', 'wrong-surface', 'adverse yaw comes from the ailerons']],
      x: 'P-factor: at high angles of attack the descending blade (on the right, for a propeller turning clockwise as seen from the cockpit) meets the air at a bigger angle and pulls harder, yawing the nose left.' },
    { v: 'precession', ask: ['A tailwheel aircraft is on its takeoff roll and the pilot raises the tail. The nose swings left. Which tendency is responsible?', 'Which left-turning tendency acts only while the pitch attitude of the propeller disc is changing?'],
      a: 'Gyroscopic precession', w: [['P-factor', 'similar-situation', 'P-factor is a steady high-angle-of-attack effect'], ['Torque', 'similar-situation', 'torque is constant with power'], ['Spiraling slipstream', 'similar-situation', 'slipstream acts whenever power is high, not just while pitching'], ['Ground effect', 'similar-situation', 'ground effect changes drag, not yaw']],
      x: 'The propeller is a gyroscope. Tilting it forward (raising the tail) applies a force at the top of the disc, which takes effect 90 degrees later in the rotation: a yaw to the left.' },
    { v: 'slipstream', ask: ['At high power and low airspeed, the propeller\'s wash corkscrews around the fuselage and strikes the left side of the vertical fin. What is this?', 'Which left-turning tendency comes from propeller wash hitting the vertical stabilizer?'],
      a: 'Spiraling slipstream', w: [['P-factor', 'similar-situation', 'P-factor is one blade biting more air'], ['Torque', 'similar-situation', 'torque is the reaction to the turning propeller'], ['Gyroscopic precession', 'similar-situation', 'that needs a changing pitch attitude'], ['Wake turbulence', 'similar-situation', 'that comes from another aircraft']],
      x: 'The slipstream spirals around the fuselage and pushes on the left side of the fin, yawing the nose left. Strongest at high power and low speed, as on the takeoff roll.' },
    { v: 'torque', ask: ['By Newton\'s third law, the turning propeller tries to turn the aircraft the opposite way. Which tendency is this, and what does it do?', 'What is torque effect in a propeller aircraft?'],
      a: 'Torque: it rolls the aircraft to the left', w: [['Torque: it yaws the nose to the right', 'effect-reversed', 'torque rolls left, opposite a propeller turning clockwise from the cockpit'], ['P-factor: it pitches the nose up', 'similar-situation', 'P-factor is a yaw from one blade'], ['Precession: it rolls the aircraft to the right', 'similar-situation', 'precession needs a changing attitude'], ['Slipstream: it rolls the aircraft to the left', 'similar-situation', 'slipstream acts on the fin, which yaws']],
      x: 'Torque reaction: the propeller turns clockwise (seen from the cockpit), so the aircraft tries to roll counter-clockwise, to the left. On the ground it presses the left tire down harder, adding a left pull.' },
    { v: 'correct-with', ask: ['On the takeoff roll at full power, a single-engine aircraft pulls to the left. What does the pilot use to keep it straight?', 'How does a pilot counter the left-turning tendencies during a full-power climb?'],
      a: 'Right rudder', w: [['Left rudder', 'effect-reversed', 'that adds to the left turn'], ['Left aileron', 'wrong-surface', 'aileron does not fix a yaw, and left adds to it'], ['Forward elevator', 'wrong-surface', 'the elevator pitches'], ['Less right rudder as power increases', 'effect-reversed', 'more power needs MORE right rudder']],
      x: 'All four tendencies point the nose left, so the fix is right rudder, more of it the higher the power and the slower the speed.' },
  ],
});

// Which WAY each tendency pushes, and the mirror rule. PHAK ch. 5 describes a propeller turning clockwise as seen from
// the cockpit; turn it the other way and every one of the four effects, and the rudder that corrects them, reverses.
// Asking both directions tests the mechanism instead of the memorized word "left".
const PROP_ASK = {
  torque: { what: 'torque reaction', kind: 'Roll', x: 'Torque rolls the aircraft OPPOSITE the propeller' },
  pfactor: { what: 'P-factor at a high angle of attack', kind: 'Yaw', x: 'The descending blade takes the bigger bite, so the nose yaws toward the side of the ascending blade' },
  slipstream: { what: 'the spiraling slipstream at high power and low speed', kind: 'Yaw', x: 'The corkscrewing wash strikes one side of the fin' },
  precession: { what: 'gyroscopic precession as the pilot raises the tail on the takeoff roll', kind: 'Yaw', x: 'The force on the top of the disc acts 90 degrees later in the direction of rotation' },
};
registerTemplate({
  id: 'ai-prop-direction',
  subtest: 'AI',
  band: 3,
  name: 'Which way each left-turning tendency pushes, and its mirror image',
  concepts: ['propeller-effects'],
  generate: (rng, h) => {
    const cw = h.rng() < 0.55;
    const turn = cw ? 'left' : 'right';
    const other = cw ? 'right' : 'left';
    const rot = cw
      ? h.pick(['A single-engine airplane\'s propeller turns clockwise as seen from the pilot\'s seat, the usual direction for American engines.', 'The propeller of a single-engine trainer turns clockwise when viewed from the cockpit.'])
      : h.pick(['A single-engine airplane\'s propeller turns COUNTER-clockwise as seen from the pilot\'s seat.', 'This airplane\'s engine turns its propeller counter-clockwise when viewed from the cockpit, the opposite of most American engines.']);
    const ask = h.pick(['torque', 'pfactor', 'slipstream', 'precession', 'rudder', 'rudder']);
    if (ask === 'rudder') {
      return {
        stem: `${rot} ${h.pick(['On the takeoff roll at full power, which rudder keeps it straight?', 'During a slow, full-power climb, which rudder does the pilot hold to keep the ball centered?'])}`,
        ...h.choices(`${other[0].toUpperCase()}${other.slice(1)} rudder`, [
          W(`${turn[0].toUpperCase()}${turn.slice(1)} rudder`, 'effect-reversed', `the tendencies push the nose ${turn}, so the fix is ${other} rudder`),
          W(`${other[0].toUpperCase()}${other.slice(1)} aileron`, 'wrong-surface', 'the problem is a yaw; rudder fixes yaw'),
          W(`${turn[0].toUpperCase()}${turn.slice(1)} aileron`, 'wrong-surface', 'ailerons roll; the fix is rudder'),
          W('No rudder; the tendencies cancel out', 'assumed-no-effect', 'all four push the same way'),
        ]),
        variant: `rudder:${cw ? 'cw' : 'ccw'}`, tags: ['ai', 'propeller-effects'],
        explanation: `With the propeller turning ${cw ? 'clockwise' : 'counter-clockwise'} from the cockpit, all four tendencies push the nose ${turn}, so the pilot holds ${other} rudder: more at high power and low speed.${cw ? '' : ' It is the mirror image of the usual "right rudder" rule.'}`,
      };
    }
    const a = PROP_ASK[ask];
    const say = (k, d) => (k === 'None' ? 'No turning tendency at all' : `${k} to the ${d}`);
    const ans = say(a.kind, turn);
    const opts = [['Roll', 'left'], ['Roll', 'right'], ['Yaw', 'left'], ['Yaw', 'right'], ['None', null]];
    return {
      stem: `${rot} ${h.pick([`Which way does ${a.what} move the aircraft?`, `What does ${a.what} do to the aircraft?`])}`,
      ...h.choices(ans, opts.filter(([k, d]) => say(k, d) !== ans).map(([k, d]) => W(say(k, d),
        k === 'None' ? 'assumed-no-effect' : k === a.kind ? 'effect-reversed' : 'similar-situation',
        k === 'None' ? 'every one of the four is real' : k === a.kind ? `with this rotation it goes to the ${turn}; reverse the propeller and it reverses` : (a.kind === 'Roll' ? 'torque is a ROLL, not a yaw' : 'this tendency is a YAW, not a roll')))),
      variant: `${ask}:${cw ? 'cw' : 'ccw'}`, tags: ['ai', 'propeller-effects'],
      explanation: `${a.x}. With a propeller turning ${cw ? 'clockwise' : 'counter-clockwise'} from the cockpit that is a ${a.kind.toLowerCase()} to the ${turn}. Reverse the propeller and every tendency reverses.`,
    };
  },
});
