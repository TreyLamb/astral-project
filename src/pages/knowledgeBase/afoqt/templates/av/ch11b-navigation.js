// Chapter 11 (applied) - navigation worked as quick numbers (true -> magnetic -> compass, VOR radials, groundspeed, time,
// fuel, Zulu time) and the pilot as a system (which illusion a situation creates and which way it pushes the approach,
// which hypoxia a cause produces, vestibular illusions by name, the oxygen and alcohol rules). Navigation is an OATTS
// module. Sources: PHAK ch. 16 (navigation), ch. 17 (aeromedical factors); 14 CFR 91.17 and 91.211.

import { registerTemplate } from '../../engine/generator.js';
import { W, check, hdg, norm360, fmt, scenarioFamily } from './applied.js';

registerTemplate({
  id: 'ai-nav-headings',
  subtest: 'AI',
  band: 4,
  name: 'True, magnetic and compass headings; VOR radials',
  concepts: ['magnetic-vs-true', 'navaids'],
  generate: (rng, h) => {
    const kind = h.pick(['t2m', 'm2t', 'full', 'radial', 'radial']);
    if (kind === 'radial') {
      const r = h.int(1, 36) * 10;
      const to = norm360(r + 180);
      const ask = h.pick(['to', 'where']);
      if (ask === 'to') {
        return {
          stem: h.pick([`An aircraft is on the ${hdg(r)} radial of a VOR. What course takes it directly to the station?`, `A pilot finds the aircraft on the ${hdg(r)} radial. To fly straight to the VOR, the pilot tracks which course?`]),
          ...h.choices(hdg(to), [
            W(hdg(r), 'effect-reversed', `${hdg(r)} is the radial itself: a radial points AWAY from the station`),
            W(hdg(r + 90), 'arithmetic-slip', 'the inbound course is the reciprocal, 180 degrees off'),
            W(hdg(r - 90), 'arithmetic-slip', 'the inbound course is the reciprocal, 180 degrees off'),
            W(hdg(to + 10), 'arithmetic-slip', 'off by 10'),
          ]),
          variant: 'radial:inbound', tags: ['ai', 'navigation'],
          explanation: `Radials go OUT from the station. On the ${hdg(r)} radial the aircraft is ${hdg(r)} from the VOR, so it flies the reciprocal, ${hdg(to)}, to get there.`,
        };
      }
      const dirs = { '360': 'north', '090': 'east', '180': 'south', '270': 'west', '045': 'northeast', '135': 'southeast', '225': 'southwest', '315': 'northwest' };
      const R = h.pick(Object.keys(dirs));
      return {
        stem: h.pick([`An aircraft is on the ${R} radial of a VOR. Where is it relative to the station?`, `The VOR shows the aircraft on the ${R} radial. In which direction from the station is the aircraft?`]),
        ...h.choices(`${dirs[R][0].toUpperCase()}${dirs[R].slice(1)} of the station`, Object.entries(dirs).filter(([k]) => k !== R).sort((a, b) => (a[0] === hdg(Number(R) + 180) ? -1 : b[0] === hdg(Number(R) + 180) ? 1 : 0)).slice(0, 4).map(([k, d]) => W(`${d[0].toUpperCase()}${d.slice(1)} of the station`, k === hdg(Number(R) + 180) ? 'effect-reversed' : 'arithmetic-slip', k === hdg(Number(R) + 180) ? 'radials point out FROM the station' : `that is the ${k} radial`))),
        variant: 'radial:position', tags: ['ai', 'navigation'],
        explanation: `A radial is a magnetic bearing FROM the station, so on the ${R} radial the aircraft is ${dirs[R]} of the VOR.`,
      };
    }
    const th = h.int(1, 359);
    const v = h.int(3, 18);
    const east = h.rng() < 0.5;
    const vs = `${v} degrees ${east ? 'east' : 'west'}`;
    const mh = norm360(east ? th - v : th + v);
    check(norm360(mh + (east ? v : -v)) === th, 'variation');
    if (kind === 't2m') {
      return {
        stem: h.pick([`A pilot's true heading is ${hdg(th)}. The magnetic variation is ${vs}. What is the magnetic heading?`, `True heading ${hdg(th)}, variation ${vs}. Find the magnetic heading.`]),
        ...h.choices(hdg(mh), [
          W(hdg(east ? th + v : th - v), 'applied-it-backwards', '"East is least, west is best": SUBTRACT east, ADD west'),
          W(hdg(th), 'assumed-no-effect', 'variation must be applied'),
          W(hdg(east ? th - 2 * v : th + 2 * v), 'arithmetic-slip', 'applied the variation twice'),
          W(hdg(th + 180), 'similar-situation', 'that is the reciprocal'),
        ]),
        variant: `t2m:${east ? 'east' : 'west'}`, tags: ['ai', 'navigation'],
        explanation: `True to magnetic: "East is least (subtract), West is best (add)." ${hdg(th)} ${east ? '-' : '+'} ${v} = ${hdg(mh)}.`,
      };
    }
    if (kind === 'm2t') {
      return {
        stem: h.pick([`A pilot is flying a magnetic heading of ${hdg(mh)} where the variation is ${vs}. What is the true heading?`, `Magnetic heading ${hdg(mh)}, variation ${vs}. What is the true heading?`]),
        ...h.choices(hdg(th), [
          W(hdg(east ? mh - v : mh + v), 'applied-it-backwards', 'going from magnetic BACK to true reverses the rule: add east, subtract west'),
          W(hdg(mh), 'assumed-no-effect', 'variation must be applied'),
          W(hdg(east ? mh + 2 * v : mh - 2 * v), 'arithmetic-slip', 'applied the variation twice'),
          W(hdg(mh + 180), 'similar-situation', 'that is the reciprocal'),
        ]),
        variant: `m2t:${east ? 'east' : 'west'}`, tags: ['ai', 'navigation'],
        explanation: `"East is least, west is best" is for true to magnetic. Going the other way, reverse it: ${hdg(mh)} ${east ? '+' : '-'} ${v} = ${hdg(th)} true.`,
      };
    }
    const dev = h.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const ch = norm360(mh + dev);
    return {
      stem: `True heading ${hdg(th)}, variation ${vs}, and the compass card says to fly the magnetic heading ${dev > 0 ? 'plus' : 'minus'} ${Math.abs(dev)} for deviation. What compass heading does the pilot fly?`,
      ...h.choices(hdg(ch), [
        W(hdg(mh), 'arithmetic-slip', 'forgot the deviation'),
        W(hdg(norm360((east ? th + v : th - v) + dev)), 'applied-it-backwards', 'variation applied the wrong way'),
        W(hdg(norm360(mh - dev)), 'applied-it-backwards', 'deviation applied the wrong way'),
        W(hdg(norm360(th + dev)), 'arithmetic-slip', 'forgot the variation'),
        W(hdg(norm360((east ? th + v : th - v) - dev)), 'applied-it-backwards', 'both corrections applied the wrong way'),
        W(hdg(norm360(mh + 2 * dev)), 'arithmetic-slip', 'applied the deviation twice'),
        W(hdg(th), 'assumed-no-effect', 'neither correction applied'),
      ]),
      variant: `full:${east ? 'east' : 'west'}`, tags: ['ai', 'navigation'],
      explanation: `TVMDC: True ${hdg(th)}, ${east ? 'minus' : 'plus'} Variation ${v} = Magnetic ${hdg(mh)}, ${dev > 0 ? 'plus' : 'minus'} Deviation ${Math.abs(dev)} = Compass ${hdg(ch)}. ("True Virgins Make Dull Companions.")`,
    };
  },
});

const ZONES = [['EST', 5], ['CST', 6], ['MST', 7], ['PST', 8], ['EDT', 4], ['CDT', 5], ['MDT', 6], ['PDT', 7]];
const hhmm = (m) => { const x = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}${String(x % 60).padStart(2, '0')}`; };
registerTemplate({
  id: 'ai-nav-time-fuel',
  subtest: 'AI',
  band: 3,
  name: 'Groundspeed, time, distance, fuel and Zulu time',
  concepts: ['time-and-charts', 'navigation-methods'],
  generate: (rng, h) => {
    const kind = h.pick(['time', 'dist', 'fuel', 'zulu', 'zulu']);
    if (kind === 'zulu') {
      const [z, off] = h.pick(ZONES);
      const t = h.int(0, 95) * 15;
      const toZ = h.rng() < 0.6;
      const ans = toZ ? `${hhmm(t + off * 60)}Z` : `${hhmm(t)} ${z}`;
      const given = toZ ? `${hhmm(t)} ${z}` : `${hhmm(t + off * 60)}Z`;
      const alt = (d) => (toZ ? `${hhmm(t + d * 60)}Z` : `${hhmm(t + off * 60 - d * 60)} ${z}`);
      return {
        stem: toZ ? h.pick([`A flight departs at ${given} (UTC minus ${off} hours). What is the departure time in Zulu (UTC)?`, `Convert ${given} to Zulu time. ${z} is UTC minus ${off}.`])
          : h.pick([`A weather report is issued at ${given}. What is that in ${z} (UTC minus ${off})?`, `Convert ${given} to local ${z} time, which is UTC minus ${off} hours.`]),
        ...h.choices(ans, [
          W(toZ ? `${hhmm(t - off * 60)}Z` : `${hhmm(t + 2 * off * 60)} ${z}`, 'applied-it-backwards', 'local time in the US is BEHIND Zulu: add hours to get Zulu, subtract to get local'),
          W(alt(off + 1), 'wrong-offset', 'one hour off'),
          W(alt(off - 1), 'wrong-offset', 'one hour off'),
          W(toZ ? `${hhmm(t)}Z` : `${hhmm(t + off * 60)} ${z}`, 'assumed-no-effect', 'the time changes'),
        ]),
        variant: `zulu:${toZ ? 'to-z' : 'to-local'}`, tags: ['ai', 'navigation'],
        explanation: `Zulu (UTC) is the time in Greenwich. ${z} is UTC minus ${off}, so Zulu = local + ${off} hours. ${toZ ? `${given} + ${off} hours = ${ans}` : `${given} - ${off} hours = ${ans}`}. Times are 24-hour.`,
      };
    }
    const tas = h.int(9, 18) * 10;
    const w = h.int(1, 4) * 10;
    const head = h.rng() < 0.6;
    const gs = head ? tas - w : tas + w;
    const mins = h.pick([12, 18, 24, 30, 36, 42, 48, 60, 90, 120]);
    const dist = (gs * mins) / 60;
    if (kind === 'fuel') {
      const gph = h.int(3, 7) * 2;
      const hrs = h.pick([1.5, 2, 2.5, 3, 4]);
      const ans = gph * hrs;
      check(Number.isInteger(ans * 2), 'fuel');
      return {
        stem: h.pick([`An aircraft burns ${gph} gallons per hour. How much fuel does a ${hrs}-hour flight use?`, `At ${gph} gallons per hour, how many gallons does the aircraft burn in ${hrs} hours?`]),
        ...h.choices(`${ans} gallons`, [
          W(`${gph + hrs} gallons`, 'arithmetic-slip', 'added instead of multiplying'),
          W(`${gph * Math.floor(hrs)} gallons`, 'arithmetic-slip', 'dropped the half hour'),
          W(`${(gph * hrs) + gph} gallons`, 'arithmetic-slip', 'one hour too many'),
          W(`${gph * Math.ceil(hrs) + gph} gallons`, 'arithmetic-slip', 'rounded the time up and added an hour'),
          W(`${gph * hrs * 2} gallons`, 'arithmetic-slip', 'twice the burn'),
          W(`${ans + gph / 2} gallons`, 'similar-situation', 'that adds a 30-minute reserve; the question asks the burn for the flight'),
          W(`${ans + 2 * gph} gallons`, 'arithmetic-slip', 'two hours too many'),
        ].filter((x) => !/\./.test(x.value))),
        variant: 'fuel', tags: ['ai', 'navigation'],
        explanation: `Fuel = rate x time = ${gph} x ${hrs} = ${ans} gallons. (Plan the legal reserve on top: 30 minutes by day VFR, 45 at night.)`,
      };
    }
    const windTxt = `${w}-knot ${head ? 'headwind' : 'tailwind'}`;
    if (kind === 'time') {
      const wrongMins = [(dist / tas) * 60, (dist / (head ? tas + w : tas - w)) * 60, mins + 10, mins - 5].filter((m) => Number.isInteger(m) && m > 0 && m !== mins);
      const t = (m) => (m >= 60 ? `${Math.floor(m / 60)} hour${m >= 120 ? 's' : ''}${m % 60 ? ` ${m % 60} minutes` : ''}` : `${m} minutes`);
      return {
        stem: h.pick([`An aircraft with a true airspeed of ${tas} knots has a ${windTxt}. How long will it take to fly ${fmt(dist)} nautical miles?`, `True airspeed ${tas} knots, ${windTxt}, distance ${fmt(dist)} nautical miles. What is the time en route?`]),
        ...h.choices(t(mins), [...new Set(wrongMins)].map((m) => W(t(m), m === (dist / tas) * 60 ? 'assumed-no-effect' : 'arithmetic-slip', m === (dist / tas) * 60 ? 'used the airspeed and ignored the wind' : 'the wind was applied the wrong way, or the arithmetic slipped')).concat([W(t(mins * 2), 'arithmetic-slip', 'twice too long'), W(t(mins + 15), 'arithmetic-slip', 'arithmetic slip')])),
        variant: `time:${head ? 'head' : 'tail'}`, tags: ['ai', 'navigation'],
        explanation: `Groundspeed = ${tas} ${head ? '-' : '+'} ${w} = ${gs} knots. Time = distance / groundspeed = ${fmt(dist)} / ${gs} hours = ${mins} minutes.`,
      };
    }
    return {
      stem: h.pick([`An aircraft flies at ${tas} knots true airspeed with a ${windTxt}. How far does it travel over the ground in ${mins} minutes?`, `True airspeed ${tas} knots, ${windTxt}. What distance is covered in ${mins} minutes?`]),
      ...h.choices(`${fmt(dist)} nautical miles`, [
        W(`${fmt((tas * mins) / 60)} nautical miles`, 'assumed-no-effect', 'used the airspeed and ignored the wind'),
        W(`${fmt(((head ? tas + w : tas - w) * mins) / 60)} nautical miles`, 'applied-it-backwards', 'a headwind SUBTRACTS from groundspeed, a tailwind adds'),
        W(`${fmt(gs * mins)} nautical miles`, 'arithmetic-slip', 'used minutes as hours'),
        W(`${fmt(dist + gs / 4)} nautical miles`, 'arithmetic-slip', 'fifteen minutes too many'),
        W(`${fmt(dist * 2)} nautical miles`, 'arithmetic-slip', 'twice too far'),
        W(`${fmt(dist / 2)} nautical miles`, 'arithmetic-slip', 'half the distance'),
      ].filter((x) => !/\./.test(x.value))),
      variant: `dist:${head ? 'head' : 'tail'}`, tags: ['ai', 'navigation'],
      explanation: `Groundspeed = ${tas} ${head ? '-' : '+'} ${w} = ${gs} knots. Distance = ${gs} x ${mins}/60 = ${fmt(dist)} nautical miles.`,
    };
  },
});

const ILL = {
  HL: 'Feel too high, and fly a lower-than-normal approach',
  LH: 'Feel too low, and fly a higher-than-normal approach',
  PU: 'Feel the nose pitch up, and steepen the approach',
  NO: 'Notice nothing; the runway picture is unaffected',
  FAR: 'Feel too far away, and touch down long',
};
const ill = (v, ask, a, x) => ({ v, ask, a: ILL[a], x, w: Object.entries(ILL).filter(([k]) => k !== a).map(([k, t]) => [t, k === 'NO' ? 'assumed-no-effect' : (a === 'HL' && k === 'LH') || (a === 'LH' && k === 'HL') ? 'effect-reversed' : 'similar-situation', k === 'NO' ? 'this situation does create an illusion' : 'that is a different illusion']) });
scenarioFamily({
  id: 'ai-landing-illusions',
  band: 3,
  name: 'Landing illusions: which way each pushes the approach',
  concepts: ['aeromedical-factors'],
  items: [
    ill('upslope', ['On approach to a runway that slopes uphill, what does the pilot tend to do?', 'An upsloping runway creates what illusion, and what is the danger?'], 'HL', 'An upsloping runway looks like a steep approach, so the pilot feels high and flies LOW. Downsloping: the opposite.'),
    ill('downslope', ['On approach to a runway that slopes downhill, what does the pilot tend to do?', 'A downsloping runway creates what illusion?'], 'LH', 'A downsloping runway flattens the picture: the pilot feels low and flies HIGH, landing long.'),
    ill('narrow', ['Approaching a runway much narrower than usual, what does the pilot tend to do?', 'What illusion does an unusually narrow runway produce?'], 'HL', 'A narrow runway looks farther and higher, so the pilot flies a low approach and risks hitting obstacles short of it. A wide runway does the opposite.'),
    ill('wide', ['Approaching a runway much wider than usual, what does the pilot tend to do?', 'What illusion does an unusually wide runway produce?'], 'LH', 'A wide runway looks close and low, so the pilot flies high and risks a hard landing or overshoot.'),
    ill('featureless', ['On a night approach over dark water to a lit runway with no lights around it, what does the pilot tend to do?', 'Featureless terrain - water, snow, darkness - on approach creates what illusion?'], 'HL', 'Featureless terrain (the "black hole" approach) makes the pilot feel high, so the pilot flies dangerously low.'),
    ill('rain', ['Heavy rain streams across the windscreen on approach. What illusion does it create?', 'Rain on the windscreen during an approach tends to make the pilot do what?'], 'HL', 'PHAK: rain on the windscreen creates an illusion of greater height, and the pilot who does not recognize it flies a lower approach.'),
    ill('fog', ['Flying into fog on approach can create what illusion?', 'Penetrating fog during an approach, what false sensation may a pilot get?'], 'PU', 'PHAK: penetration of fog can create the illusion of pitching up; the pilot who does not recognize it steepens the approach, often quite abruptly.'),
  ],
});

const VEST = ['The leans', 'Coriolis illusion', 'Graveyard spiral', 'Somatogravic illusion', 'Inversion illusion', 'Elevator illusion', 'Autokinesis', 'False horizon'];
const vest = (v, ask, a, x) => ({ v, ask, a, x, w: VEST.filter((n) => n !== a).slice(0, 6).map((n) => [n, 'similar-situation', `${n} is a different illusion`]) });
scenarioFamily({
  id: 'ai-vestibular',
  band: 4,
  name: 'Spatial disorientation and visual illusions by name',
  concepts: ['aeromedical-factors'],
  items: [
    vest('leans', ['After a slow, unnoticed bank, the pilot abruptly levels the wings and now feels banked the other way. What is this?', 'An abrupt correction of an unnoticed bank leaves a pilot feeling tilted in the opposite direction. Name it.'], 'The leans', 'The leans: the inner ear missed the slow roll-in, so leveling the wings feels like a bank the other way. The pilot may lean, or roll back into the original bank.'),
    vest('coriolis', ['In a prolonged constant-rate turn, a pilot looks down abruptly to pick up a chart and feels a strong tumbling sensation. What is this?', 'An abrupt head movement during a steady turn produces an overwhelming sense of rotation. Name it.'], 'Coriolis illusion', 'Coriolis illusion: in a long turn the inner-ear fluid stops sensing rotation; moving the head abruptly sets fluid moving in another plane. It is the most overwhelming illusion; avoid sudden head movements in turns.'),
    vest('spiral', ['In a prolonged coordinated turn in cloud, the pilot feels level, notices the altitude dropping, and pulls back - tightening the turn. What is this?', 'A pilot who has lost the sensation of turning loses altitude and pulls back on the stick, tightening a descending turn. Name it.'], 'Graveyard spiral', 'Graveyard spiral: the turn feels like level flight, so the pilot pulls back to stop the descent, which only tightens the spiral. Trust the instruments.'),
    vest('somatogravic', ['During a rapid acceleration on a go-around, the pilot feels the nose pitching up and pushes forward. What is this?', 'A rapid acceleration makes the pilot feel nose-high, and the pilot may push the nose down toward the ground. Name it.'], 'Somatogravic illusion', 'Somatogravic illusion: acceleration feels like nose-up, deceleration like nose-down. Dangerous on takeoff and go-arounds in the dark or in cloud.'),
    vest('inversion', ['An abrupt change from a climb to straight-and-level flight makes the pilot feel as if tumbling backward. What is this?', 'Leveling off abruptly from a climb produces a sensation of tumbling backward. Name it.'], 'Inversion illusion', 'Inversion illusion: an abrupt climb-to-level change feels like tumbling backward, and the pilot may push the nose down, making it worse.'),
    vest('elevator', ['An updraft suddenly lifts the aircraft, and the pilot feels as if climbing and pushes the nose down. What is this?', 'An abrupt vertical acceleration from an updraft causes the pilot to feel climbing. Name it.'], 'Elevator illusion', 'Elevator illusion: an updraft feels like a climb (the pilot pushes over), a downdraft like a descent (the pilot pulls up).'),
    vest('autokinesis', ['At night, a pilot stares at a single stationary light and it seems to move. What is this?', 'A fixed point of light in the dark appears to drift when stared at. Name it.'], 'Autokinesis', 'Autokinesis: a static light stared at in darkness seems to move. Keep the eyes scanning.'),
    vest('false-horizon', ['A sloping cloud bank is mistaken for the horizon, and the pilot banks the aircraft to match it. What is this?', 'At night, a pilot lines the wings up with a line of ground lights that is not level. Name it.'], 'False horizon', 'False horizon: sloping cloud tops, a dark scene with ground lights, or stars can be taken for the horizon.'),
  ],
});

const HYP = ['Hypoxic hypoxia', 'Hypemic hypoxia', 'Stagnant hypoxia', 'Histotoxic hypoxia', 'Hyperventilation'];
const hyp = (v, ask, a, x) => ({ v, ask, a, x, w: HYP.filter((n) => n !== a).map((n) => [n, 'similar-situation', `${n} has a different cause`]) });
scenarioFamily({
  id: 'ai-hypoxia',
  band: 3,
  name: 'Hypoxia types, hyperventilation and the oxygen and alcohol rules',
  concepts: ['aeromedical-factors'],
  items: [
    hyp('hypoxic', ['A pilot flies at 14,000 feet without supplemental oxygen and becomes confused. Which kind of hypoxia is this?', 'Not enough oxygen pressure in the air at altitude causes which hypoxia?'], 'Hypoxic hypoxia', 'Hypoxic hypoxia: too little oxygen reaching the lungs, because the air at altitude has low pressure.'),
    hyp('hypemic-co', ['A cracked exhaust feeding the cabin heater fills the cockpit with carbon monoxide. Which hypoxia follows?', 'Carbon monoxide binds to the blood in place of oxygen. Which kind of hypoxia is that?'], 'Hypemic hypoxia', 'Hypemic hypoxia: the blood cannot carry enough oxygen - carbon monoxide, anemia, or donating blood.'),
    hyp('hypemic-blood', ['A pilot donated blood the day before and feels short of breath at a modest altitude. Which hypoxia is most likely?', 'After giving blood, a pilot is at greater risk of which hypoxia?'], 'Hypemic hypoxia', 'Hypemic: less blood (or blood that cannot hold oxygen) carries less oxygen. Wait several weeks after donating before flying at altitude.'),
    hyp('stagnant', ['Pulling high G in a turn, a pilot\'s blood pools away from the head and vision greys. Which hypoxia is this?', 'Blood not flowing properly - from G-forces, cold extremities or shock - causes which hypoxia?'], 'Stagnant hypoxia', 'Stagnant hypoxia: the blood holds enough oxygen but is not circulating to where it is needed.'),
    hyp('histotoxic', ['A pilot who drank alcohol the night before cannot use oxygen properly at the cellular level. Which hypoxia is this?', 'Alcohol, narcotics or poisons that stop the cells using oxygen cause which hypoxia?'], 'Histotoxic hypoxia', 'Histotoxic hypoxia: the oxygen arrives but the cells cannot use it - alcohol, some drugs, poisons.'),
    hyp('hyperventilation', ['Anxious in turbulence, a pilot breathes fast and deep and feels tingling in the fingers and lightheaded. What is happening?', 'Breathing too fast under stress blows off too much carbon dioxide. What is this, and what fixes it?'], 'Hyperventilation', 'Hyperventilation: too much CO2 is lost. Slow the breathing, talk aloud or breathe into a bag. Its symptoms resemble hypoxia, so if in doubt use oxygen.'),
    { v: 'alcohol', ask: ['Under the federal rules, how long must a pilot wait after drinking alcohol before flying?', 'What does the "bottle to throttle" rule require?'], a: 'At least 8 hours, and a blood alcohol below 0.04 percent', w: [['At least 4 hours, and below 0.08 percent', 'arithmetic-slip', '0.08 is the driving limit in most states; flying is stricter'], ['At least 24 hours, with no limit on blood alcohol', 'arithmetic-slip', 'the rule has both parts'], ['At least 12 hours, and below 0.02 percent', 'arithmetic-slip', 'close; many operators use 12 hours, the regulation is 8'], ['No wait, if the pilot feels sober', 'assumed-no-effect', 'there is a fixed rule']],
      x: '14 CFR 91.17: no flying within 8 hours of drinking alcohol, while under its influence, or with a blood alcohol of 0.04 percent or more.' },
    { v: 'oxygen', ask: ['When must the required flight crew use supplemental oxygen in an unpressurized aircraft?', 'Above what cabin altitude must the crew use oxygen at all times?'], a: 'Above 14,000 feet at all times, and above 12,500 feet for flights over 30 minutes', w: [['Above 10,000 feet at all times', 'arithmetic-slip', 'recommended, especially at night, but not the rule'], ['Above 18,000 feet only', 'arithmetic-slip', 'too high'], ['Above 15,000 feet, for the crew only', 'wrong-case', '15,000 feet is when PASSENGERS must be provided oxygen'], ['Only in Class A airspace', 'similar-situation', 'the rule is by cabin altitude']],
      x: '14 CFR 91.211: crew above 12,500 up to 14,000 feet for more than 30 minutes; crew above 14,000 at all times; above 15,000 every occupant must be provided oxygen.' },
    { v: 'scuba', ask: ['A pilot went scuba diving this morning. Why must the flight wait?', 'After diving with compressed air, what is the risk of flying too soon?'], a: 'Decompression sickness: nitrogen absorbed while diving can form bubbles at altitude', w: [['Hyperventilation from the dive', 'similar-situation', 'the danger is dissolved nitrogen'], ['Carbon monoxide poisoning', 'similar-situation', 'that comes from exhaust'], ['Ear block from water in the ear', 'similar-situation', 'possible, but not the main hazard'], ['There is no risk after diving', 'assumed-no-effect', 'nitrogen comes out of solution as pressure drops']],
      x: 'Wait at least 12 hours after a dive that did not need a controlled ascent (to fly up to 8,000 feet), and 24 hours after one that did.' },
  ],
});
