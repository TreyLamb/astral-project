// Chapter 2 (applied) - how lift and drag RESPOND: to speed, air density and wing area (worked as ratios), and the
// cause-and-effect items Barron's practice tests ask (flaps, a heavy aircraft's longer runway, thin air at altitude).
// Source: PHAK ch. 5 (lift equation: lift and parasite drag vary with the square of airspeed; induced drag varies inversely
// with its square in level flight).

import { registerTemplate } from '../../engine/generator.js';
import { W, check, scenarioFamily } from './applied.js';

const RATIO = new Map([
  [9, 'Nine times as great'], [4, 'Four times as great'], [3, 'Three times as great'], [2, 'Twice as great'], [1, 'Unchanged'],
  [1 / 2, 'Half as great'], [1 / 3, 'One third as great'], [1 / 4, 'One quarter as great'], [1 / 9, 'One ninth as great'],
]);
const say = (r) => {
  for (const [k, v] of RATIO) if (Math.abs(k - r) < 1e-9) return v;
  throw new Error(`no wording for ratio ${r}`);
};

// [what changes, its factor, the quantity asked, how the quantity scales with the factor (exponent)]
const CASES = [
  { q: 'lift', change: 'speed', exp: 2, cond: 'at the same angle of attack' },
  { q: 'parasite drag', change: 'speed', exp: 2, cond: '' },
  { q: 'induced drag', change: 'speed', exp: -2, cond: 'in level flight at the same weight' },
  { q: 'lift', change: 'density', exp: 1, cond: 'at the same true airspeed and angle of attack' },
  { q: 'lift', change: 'area', exp: 1, cond: 'at the same airspeed and angle of attack' },
];
const CHANGE = {
  speed: { 2: 'doubles its airspeed', 3: 'triples its airspeed', 0.5: 'slows to half its airspeed' },
  density: { 0.5: 'flies where the air is half as dense', 2: 'flies where the air is twice as dense' },
  area: { 2: 'is built with twice the wing area', 0.5: 'is built with half the wing area' },
};

registerTemplate({
  id: 'ai-forces-scaling',
  subtest: 'AI',
  band: 3,
  name: 'Lift and drag as ratios: speed, density, wing area',
  concepts: ['lift-and-drag', 'drag-types'],
  stemSpace: 30,
  generate: (rng, h) => {
    const c = h.pick(CASES);
    const k = Number(h.pick(Object.keys(CHANGE[c.change])));
    const r = k ** c.exp;
    check(Math.abs(r - (c.exp === 2 ? k * k : c.exp === -2 ? 1 / (k * k) : k)) < 1e-9, `${c.q} ${k}`);
    const lin = k ** Math.sign(c.exp);
    const wrong = [
      W(say(lin), 'linear-not-squared', `${c.q} goes with the ${Math.abs(c.exp) === 2 ? 'SQUARE' : 'first power'} of ${c.change === 'speed' ? 'airspeed' : c.change}`),
      W(say(1 / r), 'effect-reversed', c.q === 'induced drag' ? 'induced drag FALLS as speed rises: a fast wing needs less angle of attack' : `more ${c.change} means more ${c.q}`),
      W(say(1), 'assumed-no-effect', `${c.q} depends on ${c.change === 'speed' ? 'airspeed' : c.change}`),
      ...(Math.abs(c.exp) === 1 ? [W(say(r * r), 'linear-not-squared', 'only airspeed is squared in the lift equation')] : []),
      W(say(1 / lin), 'effect-reversed', 'backwards, and not squared'),
      ...(Math.abs(c.exp) === 1 ? [W(say(1 / (r * r)), 'effect-reversed', 'backwards, and squared as well')] : []),
    ].filter((w) => w.value !== say(r));
    const subj = h.pick(['An aircraft', 'An airplane', 'A light aircraft']);
    const stem = h.pick([
      `${subj} ${CHANGE[c.change][k]}${c.cond ? `, ${c.cond}` : ''}. What happens to its ${c.q}?`,
      `If ${subj.toLowerCase()} ${CHANGE[c.change][k]}${c.cond ? ` ${c.cond}` : ''}, its ${c.q} becomes what?`,
    ]);
    return {
      stem, ...h.choices(say(r), wrong), variant: `${c.q}:${c.change}`, tags: ['ai', 'lift-and-drag'],
      explanation: c.change === 'speed'
        ? (c.q === 'induced drag'
          ? `Induced drag varies with 1 / speed squared in level flight: speed x${k} gives induced drag x${r === 0.25 ? '1/4' : r === 1 / 9 ? '1/9' : r}. The faster wing needs less angle of attack, so it makes weaker vortices.`
          : `${c.q[0].toUpperCase() + c.q.slice(1)} varies with the SQUARE of airspeed: speed x${k} gives x${k * k === 0.25 ? '1/4' : k * k}.`)
        : `Lift is directly proportional to ${c.change === 'density' ? 'air density' : 'wing area'}: x${k === 0.5 ? '1/2' : k} gives x${k === 0.5 ? '1/2' : k}. Only airspeed is squared.`,
    };
  },
});

scenarioFamily({
  id: 'ai-forces-cause-effect',
  band: 3,
  name: 'Forces and the wing: cause and effect',
  concepts: ['four-forces', 'lift-and-drag', 'wing-performance', 'drag-types'],
  items: [
    { v: 'flaps-down', ask: ['When the wing flaps are lowered, what happens?', 'A pilot extends the flaps for landing. What do they do to the wing?', 'What is the main effect of lowering the flaps?'],
      a: 'Lift and drag both increase, allowing a slower, steeper approach', w: [['Lift increases and drag decreases, so the aircraft speeds up', 'effect-reversed', 'flaps ADD drag; that is why the approach can be steeper'], ['Lift decreases and drag increases, so the aircraft sinks', 'effect-reversed', 'flaps add camber, which adds lift'], ['The aircraft rolls toward the side with more flap', 'wrong-surface', 'flaps move together on both wings'], ['Only drag increases, like a speed brake', 'similar-situation', 'that is a spoiler or speed brake; flaps add lift too']],
      x: 'Flaps hinge down from the trailing edge, increasing camber: more lift AND more drag. The aircraft can fly slower and descend at a steeper angle without gaining speed.' },
    { v: 'heavy-runway', ask: ['Why does a heavily loaded aircraft need a longer runway to take off?', 'A transport is loaded to its maximum weight. Why does its takeoff roll get longer?'],
      a: 'It must reach a higher speed to make enough lift, and it accelerates more slowly', w: [['Its wings produce less lift at every speed', 'similar-situation', 'the wing makes the same lift at a given speed; the aircraft just needs more of it'], ['Its engines produce less thrust when heavy', 'wrong-instrument', 'thrust does not depend on the load'], ['It must take off downwind', 'similar-situation', 'every aircraft takes off into the wind when it can'], ['Its stall speed is lower, so it must hold the nose down longer', 'effect-reversed', 'more weight RAISES the stall speed']],
      x: 'Lift must equal a bigger weight, so the aircraft needs a higher speed before it can fly, and the same thrust accelerates more mass more slowly. Both lengthen the roll.' },
    { v: 'thin-air', ask: ['Why is a wing or rotor blade less efficient at high altitude?', 'What reduces an airfoil\'s lift at high altitude, at the same airspeed and angle of attack?'],
      a: 'The air is less dense', w: [['The air is colder', 'similar-situation', 'cold air is actually denser; it is the thin air that costs lift'], ['The air is moister', 'similar-situation', 'humidity matters little at altitude; density is the cause'], ['Gravity is weaker', 'assumed-no-effect', 'gravity barely changes over a few miles of altitude'], ['The wind is stronger', 'similar-situation', 'wind moves the whole air mass; it does not change the lift the wing makes in it']],
      x: 'Lift is proportional to air density. Higher up, the air is thinner, so the same wing at the same speed and angle makes less lift. That is also why density altitude matters.' },
    { v: 'into-wind', ask: ['Why do aircraft take off and land into the wind?', 'What is gained by taking off into a headwind?'],
      a: 'A shorter ground roll, because the airspeed needed is reached at a lower groundspeed', w: [['A higher stall speed, which makes the takeoff safer', 'effect-reversed', 'wind does not change the stall speed, and a higher one would not be safer'], ['Less drag, because the wind pushes the aircraft forward', 'effect-reversed', 'a headwind blows against the aircraft'], ['Better engine cooling during the climb', 'similar-situation', 'cooling is the reason for a normal climb speed, not for the wind direction'], ['It makes no difference; runways are used in numerical order', 'assumed-no-effect', 'the runway most nearly into the wind is used']],
      x: 'The wing cares about airspeed. A headwind supplies part of it before the aircraft moves, so the aircraft reaches flying speed at a lower groundspeed: a shorter takeoff roll and landing rollout.' },
    { v: 'ground-effect:landing', ask: ['On landing, an aircraft floats farther down the runway than expected just above the surface. What causes it?', 'Why does an aircraft tend to float just before touchdown?'],
      a: 'Ground effect reduces induced drag within about one wingspan of the surface', w: [['Ground effect increases parasite drag near the surface', 'effect-reversed', 'ground effect REDUCES drag, which is why the aircraft floats'], ['Warm air rising from the runway lifts the aircraft', 'similar-situation', 'thermals exist, but floating in the flare is ground effect'], ['The flaps stop working near the ground', 'assumed-no-effect', 'the flaps work the same'], ['Wake turbulence from the aircraft ahead', 'similar-situation', 'wake turbulence makes an aircraft roll or sink, not float']],
      x: 'Within about one wingspan of the ground, the surface interrupts the wingtip vortices and downwash, so induced drag falls. The aircraft floats in the flare.' },
    { v: 'ground-effect:takeoff', ask: ['An overloaded aircraft lifts off but will not climb, then settles back toward the runway as it rises. Why?', 'Why can an aircraft lift off below a safe climbing speed and then sink back?'],
      a: 'It flew in ground effect, and induced drag rose as it climbed out of it', w: [['Its engine lost power at liftoff', 'wrong-instrument', 'the engine was fine; it was the drag that changed'], ['Ground effect increased its weight', 'assumed-no-effect', 'ground effect changes drag, not weight'], ['It entered the ground effect only after climbing', 'effect-reversed', 'ground effect is strongest at the surface'], ['Its flaps retracted themselves', 'similar-situation', 'nothing changed in the configuration']],
      x: 'Ground effect let it fly with less induced drag near the surface. Above about one wingspan the drag returns, and an aircraft at too low a speed or too much weight cannot climb.' },
    { v: 'vortex-strength', ask: ['Wingtip vortices are strongest when the aircraft generating them is', 'Which aircraft makes the most dangerous wake turbulence?'],
      a: 'Heavy, clean and slow', w: [['Light, clean and fast', 'effect-reversed', 'all three are backwards'], ['Heavy, with flaps down, and fast', 'effect-reversed', 'flaps and speed both weaken the vortices'], ['Light, with flaps down, and slow', 'effect-reversed', 'weight is the biggest factor'], ['Any aircraft at cruise altitude only', 'similar-situation', 'vortices are greatest near takeoff and landing']],
      x: 'Vortices come from making lift, so they are strongest when the wing works hardest: high weight, high angle of attack (slow), and no flaps spreading the lift (clean).' },
    { v: 'wake-avoid', ask: ['Landing behind a large aircraft, how does a pilot avoid its wake turbulence?', 'To stay out of a larger aircraft\'s wake on landing, where should a pilot fly?'],
      a: 'Stay above its approach path and land beyond its touchdown point', w: [['Stay below its approach path and land before its touchdown point', 'effect-reversed', 'vortices SINK, so below the path is where they are'], ['Fly directly behind it at the same height', 'effect-reversed', 'that is where its vortices are'], ['Land on its touchdown point exactly', 'similar-situation', 'its vortices stop where it touches down, so land past that'], ['Nothing is needed once the large aircraft has landed', 'assumed-no-effect', 'vortices persist for minutes after it passes']],
      x: 'Wake vortices sink and drift. Stay above the larger aircraft\'s flight path and land beyond where it touched down, because it stopped making vortices there.' },
    { v: 'aoa-up', ask: ['Below the critical angle, what happens as the angle of attack increases?', 'A pilot raises the angle of attack but stays below the stall. What happens to lift and induced drag?'],
      a: 'Lift increases and induced drag increases', w: [['Lift increases and induced drag decreases', 'effect-reversed', 'more lift always costs more induced drag'], ['Lift decreases and induced drag increases', 'effect-reversed', 'lift falls only PAST the critical angle'], ['Lift and drag stay the same', 'assumed-no-effect', 'angle of attack is how the pilot controls lift'], ['The aircraft stalls', 'similar-situation', 'a stall needs the critical angle to be exceeded']],
      x: 'Up to the critical angle of attack, more angle means more lift and more induced drag. Past it, the airflow separates and lift drops: the stall.' },
    { v: 'bernoulli', ask: ['According to Bernoulli\'s principle, air moving faster over the top of a wing has', 'Why does the faster air over the curved upper surface of a wing help produce lift?'],
      a: 'Lower pressure than the slower air beneath it', w: [['Higher pressure than the slower air beneath it', 'effect-reversed', 'faster air has LOWER pressure'], ['The same pressure, but more weight', 'assumed-no-effect', 'the pressure difference is the lift'], ['Lower temperature, which pulls the wing up', 'similar-situation', 'temperature is not the mechanism'], ['Higher density than the air beneath it', 'similar-situation', 'density is not what changes']],
      x: 'Faster-moving air has lower pressure. Lower pressure above the wing and higher below gives a net upward force. Newton\'s third law (air pushed down, wing pushed up) describes the same event.' },
    { v: 'climb-forces', ask: ['In a steady, straight climb, what is true of the forces?', 'What allows an aircraft to keep climbing at a steady speed?'],
      a: 'Thrust is greater than drag; the climb is limited by thrust available', w: [['Lift is much greater than weight', 'similar-situation', 'in a steady climb lift is actually slightly LESS than weight'], ['Thrust equals drag and lift equals weight', 'similar-situation', 'that is straight-and-level flight'], ['Drag is greater than thrust', 'effect-reversed', 'that would slow the aircraft'], ['Weight disappears while climbing', 'assumed-no-effect', 'weight always acts']],
      x: 'In a climb, part of the weight acts rearward along the path, adding to drag. The extra must come from thrust, so the climb is limited by the thrust (power) available.' },
    { v: 'best-glide', ask: ['At what speed does an aircraft glide the farthest with the engine off?', 'Which speed gives the greatest glide distance?'],
      a: 'The speed of the best lift-to-drag ratio', w: [['The slowest speed it can fly', 'similar-situation', 'slow means high induced drag and a steep glide'], ['Its maximum speed', 'similar-situation', 'fast means high parasite drag'], ['The speed with the least lift', 'effect-reversed', 'the glide needs lift'], ['Any speed; glide distance depends only on altitude', 'assumed-no-effect', 'speed matters a great deal']],
      x: 'Total drag is lowest where induced and parasite drag cross: the maximum lift-to-drag ratio (L/D max). That speed gives the best glide and the best range.' },
  ],
});

// High-speed flight. Barron's AFOQT Practice Test #1 asks for the Mach number by its definition, and the bank had no
// Mach content at all (found 2026-12-20 by the research pass). Numbers: PHAK ch. 5 "High Speed Flight" (subsonic below
// Mach 0.75, transonic 0.75-1.20, supersonic 1.20-5.00, hypersonic above 5.00; the speed of sound varies with temperature).
const REGIME5 = ['Subsonic', 'Transonic', 'Supersonic', 'Hypersonic', 'Critical'];
const regime = (v, ask, aIdx, x) => ({
  v, ask, a: REGIME5[aIdx], x,
  w: REGIME5.filter((_, i) => i !== aIdx).map((o) => [o, o === 'Critical' ? 'similar-situation' : 'wrong-case', o === 'Critical' ? 'critical Mach is one number, not a speed range' : 'the bands are below 0.75, 0.75-1.20, 1.20-5.00 and above 5.00']),
});
scenarioFamily({
  id: 'ai-high-speed',
  band: 3,
  name: 'Mach number, the speed of sound and high-speed flight',
  concepts: ['high-speed-flight'],
  items: [
    { v: 'mach:definition', ask: ['The ratio of an aircraft\'s speed to the speed of sound in the air around it is its', 'What is an aircraft\'s Mach number?', 'True airspeed divided by the local speed of sound gives'],
      a: 'Mach number', w: [['Critical Mach number', 'similar-situation', 'that is the Mach at which airflow somewhere on the aircraft first reaches Mach 1'], ['Lift-to-drag ratio', 'similar-situation', 'L/D compares two forces, not two speeds'], ['Compressibility factor', 'similar-situation', 'compressibility is the effect that appears near Mach 1, not the ratio'], ['Mach angle', 'similar-situation', 'the Mach angle is the angle of the shock cone']],
      x: 'Mach number = true airspeed / local speed of sound. Mach 1 is the speed of sound; Mach 2 is twice it. Named after the physicist Ernst Mach.' },
    { v: 'mach:temperature', ask: ['An aircraft holds the same true airspeed while climbing into much colder air. What happens to its Mach number?', 'Same true airspeed, colder air: what does the Mach number do?'],
      a: 'It increases, because sound travels slower in colder air', w: [['It decreases, because sound travels faster in colder air', 'effect-reversed', 'sound is SLOWER in cold air'], ['It does not change; Mach depends only on true airspeed', 'assumed-no-effect', 'Mach divides by the local speed of sound, which changes with temperature'], ['It increases, because colder air is denser', 'similar-situation', 'the answer is right but the reason is temperature, not density'], ['It decreases, because the engines make less thrust', 'similar-situation', 'thrust does not enter the ratio']],
      x: 'The speed of sound depends on the air temperature: colder air, slower sound. At the same true airspeed, a smaller speed of sound means a higher Mach number. That is why jets at altitude cruise near their Mach limit.' },
    { v: 'speed-of-sound', ask: ['The speed of sound in the atmosphere depends mainly on', 'What decides how fast sound travels through the air an aircraft flies in?'],
      a: 'The air temperature', w: [['The air pressure', 'similar-situation', 'pressure alone does not change it; temperature does'], ['The aircraft\'s weight', 'wrong-instrument', 'the aircraft has nothing to do with it'], ['The humidity alone', 'similar-situation', 'humidity has only a tiny effect'], ['The wind speed', 'similar-situation', 'wind moves the air, it does not change sound speed in it']],
      x: 'The speed of sound varies with temperature: about 661 knots at sea level on a standard 15 C day, less in the cold air higher up.' },
    regime('regime:transonic', ['Flight from about Mach 0.75 to Mach 1.20, where some of the airflow is supersonic and some is not, is called', 'Which speed range is about Mach 0.75 to 1.20?'], 1, 'Transonic: Mach 0.75-1.20, mixed subsonic and supersonic flow over the aircraft. Subsonic is below 0.75, supersonic 1.20-5.00, hypersonic above 5.00.'),
    regime('regime:supersonic', ['Flight between about Mach 1.20 and Mach 5.00 is called', 'An aircraft cruising at Mach 2 is in which speed range?'], 2, 'Supersonic: Mach 1.20-5.00, all of the airflow faster than sound.'),
    regime('regime:hypersonic', ['Flight above about Mach 5 is called', 'Which speed range lies above Mach 5.00?'], 3, 'Hypersonic: above Mach 5.00.'),
    regime('regime:subsonic', ['Flight below about Mach 0.75, where all of the airflow stays slower than sound, is called', 'A light trainer at 120 knots is in which speed range?'], 0, 'Subsonic: below Mach 0.75, every part of the airflow slower than sound.'),
    { v: 'critical-mach', ask: ['The free-stream Mach number at which the airflow somewhere on the aircraft first reaches the speed of sound is called the', 'What is the critical Mach number?'],
      a: 'Critical Mach number', w: [['Mach 1', 'similar-situation', 'local flow over the curved wing reaches Mach 1 BEFORE the aircraft itself does'], ['Never-exceed speed (Vne)', 'similar-situation', 'Vne is an airspeed limit on the indicator'], ['Mach angle', 'similar-situation', 'that is the shock cone angle'], ['Transonic limit', 'similar-situation', 'the transonic range is a band, not this single point']],
      x: 'Air speeds up over the curved upper wing, so some of it reaches Mach 1 while the aircraft is still subsonic. The aircraft\'s Mach number at that moment is the critical Mach number; above it shock waves form.' },
    { v: 'shock', ask: ['An aircraft accelerates past its critical Mach number and shock waves form on the wing. What results?', 'What does flying above the critical Mach number do to drag?'],
      a: 'A sharp rise in drag (wave drag), with possible buffet and control changes', w: [['A drop in drag, because the air is compressed', 'effect-reversed', 'shock waves ADD drag'], ['No change; shock waves only make noise', 'assumed-no-effect', 'the drag rise is the main effect'], ['A rise in induced drag only', 'similar-situation', 'induced drag is a low-speed, high-lift drag'], ['A lower stall speed', 'similar-situation', 'stall speed is not what changes']],
      x: 'Shock waves cause wave drag, a steep drag rise near Mach 1, and can separate the airflow behind them: buffet and changes in control feel.' },
    { v: 'sweep', ask: ['Why do high-speed jets have swept wings?', 'What does sweeping a wing back buy a fast jet?'],
      a: 'It delays compressibility effects to a higher Mach number', w: [['It raises the lift at low speed', 'effect-reversed', 'sweep actually costs low-speed lift'], ['It lowers the stall speed', 'effect-reversed', 'swept wings need higher landing speeds'], ['It reduces induced drag at slow speed', 'similar-situation', 'that is what a long, straight, high-aspect-ratio wing does'], ['It makes the aircraft lighter', 'similar-situation', 'sweep is about airflow, not weight']],
      x: 'The air "sees" only the part of its speed at right angles to the swept leading edge, so the wing reaches its critical Mach number later. The cost: less lift at low speed and higher landing speeds.' },
  ],
});
