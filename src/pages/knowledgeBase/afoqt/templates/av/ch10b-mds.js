// Chapter 10 (applied) - decode real Mission-Design-Series designations letter by letter, decode the whole designation,
// and build one from a description. Two of the ten OATTS items are MDS ("Q - remotely piloted", "UH-60 - utility
// helicopter"). Designations are DATA (real aircraft), and each letter's meaning comes from the position rule in the
// lesson: the letter touching the dash is what the aircraft IS; a letter in front of it is what it was MODIFIED to do;
// a letter after the number is the series (version). Source: DoD 4120.15-L, Model Designation of Military Aerospace Vehicles.

import { registerTemplate } from '../../engine/generator.js';
import { W, check, scenarioFamily } from './applied.js';

const M = {
  A: 'attack', B: 'bomber', C: 'cargo or transport', E: 'special electronic installation', F: 'fighter', H: 'search and rescue',
  K: 'tanker (air refueling)', M: 'multi-mission', R: 'reconnaissance', T: 'trainer', U: 'utility', V: 'staff or VIP transport', W: 'weather reconnaissance',
};
const TYPE = { H: 'helicopter', V: 'vertical or short takeoff and landing (VTOL/STOL)', Q: 'remotely piloted (unmanned)' };
const STATUS = { X: 'experimental', Y: 'prototype' };
// [designation, status, modifier, basic, vehicle type, design number, series, plain description]
const MDS = [
  ['KC-135R', '', 'K', 'C', '', '135', 'R', 'A cargo airframe modified as a tanker'],
  ['RC-135V', '', 'R', 'C', '', '135', 'V', 'A cargo airframe modified for reconnaissance'],
  ['EC-130H', '', 'E', 'C', '', '130', 'H', 'A cargo airframe modified with special electronics'],
  ['AC-130J', '', 'A', 'C', '', '130', 'J', 'A cargo airframe modified for attack (a gunship)'],
  ['MC-130J', '', 'M', 'C', '', '130', 'J', 'A cargo airframe modified for multiple missions'],
  ['HC-130J', '', 'H', 'C', '', '130', 'J', 'A cargo airframe modified for search and rescue'],
  ['WC-130J', '', 'W', 'C', '', '130', 'J', 'A cargo airframe modified for weather reconnaissance'],
  ['KC-46A', '', 'K', 'C', '', '46', 'A', 'A cargo airframe modified as a tanker'],
  ['VC-25A', '', 'V', 'C', '', '25', 'A', 'A cargo airframe modified as a staff or VIP transport'],
  ['EA-18G', '', 'E', 'A', '', '18', 'G', 'An attack airframe modified with special electronics'],
  ['UH-1N', '', '', 'U', 'H', '1', 'N', 'A utility helicopter'],
  ['HH-60W', '', 'H', '', 'H', '60', 'W', 'A search-and-rescue helicopter'],
  ['CV-22B', '', 'C', '', 'V', '22', 'B', 'A tiltrotor VTOL aircraft used as a transport'],
  ['MQ-9A', '', 'M', '', 'Q', '9', 'A', 'A multi-mission remotely piloted aircraft'],
  ['RQ-4B', '', 'R', '', 'Q', '4', 'B', 'A remotely piloted reconnaissance aircraft'],
  ['F-15E', '', '', 'F', '', '15', 'E', 'A fighter'],
  ['B-52H', '', '', 'B', '', '52', 'H', 'A bomber'],
  ['T-38C', '', '', 'T', '', '38', 'C', 'A trainer'],
  ['C-17A', '', '', 'C', '', '17', 'A', 'A cargo aircraft'],
  ['E-3G', '', '', 'E', '', '3', 'G', 'A special electronic installation aircraft (airborne warning and control)'],
  ['A-10C', '', '', 'A', '', '10', 'C', 'An attack aircraft'],
  ['YF-22A', 'Y', '', 'F', '', '22', 'A', 'A prototype fighter'],
  ['XB-70A', 'X', '', 'B', '', '70', 'A', 'An experimental bomber'],
];
const parts = (r) => ({ d: r[0], status: r[1], mod: r[2], basic: r[3], type: r[4], num: r[5], series: r[6], plain: r[7] });
const meaning = (p, pos) => (pos === 'type' ? TYPE[p.type] : pos === 'status' ? STATUS[p.status] : M[p[pos]]);
const POSNAME = { mod: 'modified mission', basic: 'basic mission', type: 'vehicle type', status: 'status prefix' };

registerTemplate({
  id: 'ai-mds-decode',
  subtest: 'AI',
  band: 3,
  name: 'MDS: decode a letter, the number, or the whole designation',
  concepts: ['mds-decoding', 'mds-mission-letters'],
  generate: (rng, h) => {
    const p = parts(h.pick(MDS));
    const kind = h.pick(['letter', 'letter', 'number', 'series', 'whole', 'whole']);
    if (kind === 'letter') {
      const positions = ['status', 'mod', 'basic', 'type'].filter((k) => p[k]);
      const pos = h.pick(positions);
      const letter = p[pos];
      const ans = meaning(p, pos);
      check(ans, `${p.d} ${pos}`);
      const wrong = [];
      for (const k of positions) if (k !== pos && meaning(p, k) !== ans) wrong.push(W(meaning(p, k), 'wrong-letter-position', `that is what the ${p[k]} (${POSNAME[k]}) means`));
      // The same letter read in another position: H as helicopter vs search and rescue, V as VTOL vs VIP, C as cargo.
      if (pos !== 'type' && TYPE[letter]) wrong.push(W(TYPE[letter], 'wrong-letter-position', `${letter} means ${TYPE[letter]} only when it is the vehicle type, touching the number`));
      if (pos === 'type' && M[letter]) wrong.push(W(M[letter], 'wrong-letter-position', `${letter} means ${M[letter]} only as a mission letter`));
      const decoy = { K: ['cargo or transport', 'reconnaissance'], R: ['remotely piloted (unmanned)', 'search and rescue'], Q: ['reconnaissance', 'multi-mission'], E: ['experimental', 'attack'], M: ['remotely piloted (unmanned)', 'utility'], H: ['helicopter', 'utility'], W: ['special electronic installation', 'reconnaissance'], V: ['utility', 'vertical or short takeoff and landing (VTOL/STOL)'], A: ['special electronic installation', 'fighter'], X: ['prototype', 'reconnaissance'], Y: ['experimental', 'utility'], U: ['utility', 'staff or VIP transport'], C: ['utility', 'tanker (air refueling)'], F: ['attack', 'trainer'], B: ['attack', 'cargo or transport'], T: ['utility', 'tanker (air refueling)'] }[letter] ?? [];
      for (const dm of decoy) wrong.push(W(dm, 'confused-terms', `that is a different letter's meaning`));
      for (const extra of ['utility', 'trainer', 'reconnaissance', 'attack', 'experimental']) wrong.push(W(extra, 'confused-terms', 'that is a different letter'));
      const cap = (s) => s[0].toUpperCase() + s.slice(1);
      return {
        stem: (() => {
          const same = positions.filter((k) => p[k] === letter);
          const which = same.length > 1 ? `${same.indexOf(pos) === 0 ? 'first' : 'second'} ` : '';
          return h.pick([`In the designation ${p.d}, what does the ${which}${letter} stand for?`, `What does the ${which}${letter} in "${p.d}" mean?`]);
        })(),
        ...h.choices(cap(ans), wrong.filter((w) => w.value !== ans).map((w) => ({ ...w, value: cap(w.value) }))),
        variant: `letter:${pos}`, tags: ['ai', 'mds'],
        explanation: `${p.d}: ${[p.status && `${p.status} = ${STATUS[p.status]} (status prefix)`, p.mod && `${p.mod} = ${M[p.mod]} (modified mission)`, p.basic && `${p.basic} = ${M[p.basic]} (basic mission)`, p.type && `${p.type} = ${TYPE[p.type]} (vehicle type)`, `${p.num} = design number`, `${p.series} = series`].filter(Boolean).join('; ')}. Read from the dash outward: the letter touching it is what the aircraft IS, the one in front is what it was modified to do.`,
      };
    }
    if (kind === 'number' || kind === 'series') {
      const isNum = kind === 'number';
      const ans = isNum ? 'The design number' : 'The series: which version of that design';
      return {
        stem: h.pick([`In the designation ${p.d}, what does the "${isNum ? p.num : p.series}" tell you?`, `What is the "${isNum ? p.num : p.series}" in ${p.d}?`]),
        ...h.choices(ans, [
          W(isNum ? 'The series: which version of that design' : 'The design number', 'wrong-letter-position', isNum ? 'the series is the letter after the number' : 'the design number is the number'),
          W(isNum ? 'How many of the aircraft were built' : `${M[p.series] ? `Its mission: ${M[p.series]}` : 'Its mission'}`, 'wrong-letter-position', isNum ? 'not a production count' : 'mission letters come BEFORE the dash'),
          W(isNum ? 'Its top speed in knots' : 'The status: experimental or prototype', 'wrong-letter-position', isNum ? 'no' : 'status letters come first'),
          W(isNum ? 'The year it entered service' : 'The manufacturer', 'similar-situation', 'not part of the designation'),
          W(isNum ? 'The number of crew' : 'The number of engines', 'similar-situation', 'not part of the designation'),
        ]),
        variant: kind, tags: ['ai', 'mds'],
        explanation: `${p.d}: ${p.num} is the design number and ${p.series} the series (A is the first version, B the next, and so on). Letters before the dash are the mission and type.`,
      };
    }
    const others = MDS.map(parts).filter((o) => o.plain !== p.plain);
    const wrong = [
      ...(p.mod && p.basic ? [W(`A${/^[aeiou]/.test(M[p.mod]) ? 'n' : ''} ${M[p.mod].split(' or ')[0].replace(' (air refueling)', '')} aircraft modified for ${M[p.basic].split(' or ')[0]}`, 'wrong-letter-position', 'the letters are read in the wrong order: the one touching the dash is the basic type')] : []),
      ...(p.mod === 'H' ? [W('A helicopter modified for cargo', 'wrong-letter-position', 'the first H is the mission, search and rescue')] : []),
      ...others.filter((o) => o.basic === p.basic || o.type === p.type).slice(0, 3).map((o) => W(o.plain, 'confused-terms', `that is ${o.d}`)),
      ...others.slice(0, 6).map((o) => W(o.plain, 'confused-terms', `that is ${o.d}`)),
    ];
    return {
      stem: h.pick([`What kind of aircraft does the designation ${p.d} describe?`, `Decode the designation ${p.d}.`]),
      ...h.choices(p.plain, wrong), variant: `whole:${p.mod ? 'modified' : p.status ? 'status' : 'basic'}${p.type ? ':type' : ''}`, tags: ['ai', 'mds'],
      explanation: `${p.d}: ${[p.status && `${p.status} = ${STATUS[p.status]}`, p.mod && `${p.mod} = ${M[p.mod]}`, p.basic && `${p.basic} = ${M[p.basic]}`, p.type && `${p.type} = ${TYPE[p.type]}`].filter(Boolean).join(', ')}. The letter touching the dash is what it IS; letters in front modify it.`,
    };
  },
});

scenarioFamily({
  id: 'ai-mds-build',
  band: 3,
  name: 'MDS: build the designation from a description',
  concepts: ['mds-decoding'],
  items: [
    { v: 'build:tanker', ask: ['A cargo airframe is modified to refuel other aircraft in flight. Which letters come before its design number?', 'What would a transport modified as an aerial tanker be designated?'], a: 'KC-', w: [['CK-', 'wrong-letter-position', 'the modifier goes IN FRONT of the basic letter'], ['K-', 'wrong-letter-position', 'it keeps its basic C'], ['TC-', 'confused-terms', 'T is trainer'], ['RC-', 'confused-terms', 'R is reconnaissance']], x: 'Modified mission (K, tanker) + basic mission (C, cargo): KC-, as in KC-135 and KC-46.' },
    { v: 'build:rescue-helo', ask: ['A helicopter is modified for search and rescue. Which designation fits?', 'Which designation is a search-and-rescue helicopter?'], a: 'HH-60', w: [['UH-60', 'confused-terms', 'U is utility'], ['MH-60', 'confused-terms', 'M is multi-mission'], ['AH-64', 'confused-terms', 'A is attack'], ['CH-47', 'confused-terms', 'C is cargo']], x: 'HH-60: the first H is the mission (search and rescue), the second H is the vehicle type (helicopter).' },
    { v: 'build:rpa', ask: ['Which designation belongs to a remotely piloted reconnaissance aircraft?', 'A reconnaissance aircraft with no pilot on board would carry which designation?'], a: 'RQ-4', w: [['RC-135', 'confused-terms', 'RC is a manned reconnaissance cargo airframe'], ['QR-4', 'wrong-letter-position', 'the vehicle type touches the dash'], ['U-2', 'confused-terms', 'the U-2 is manned'], ['E-3', 'confused-terms', 'E is special electronics']], x: 'R (reconnaissance) + Q (remotely piloted vehicle type): RQ-4 Global Hawk. MQ-9 Reaper is the multi-mission one.' },
    { v: 'build:gunship', ask: ['Which designation is a cargo airframe modified for attack?', 'The Air Force gunship built on a transport airframe is designated'], a: 'AC-130', w: [['CA-130', 'wrong-letter-position', 'the modifier goes in front'], ['A-10', 'confused-terms', 'the A-10 was built as an attack aircraft'], ['MC-130', 'confused-terms', 'M is multi-mission'], ['EC-130', 'confused-terms', 'E is special electronics']], x: 'A (attack) modifies C (cargo): AC-130 gunship.' },
    { v: 'build:prototype', ask: ['A fighter is still a prototype under test. Which designation fits?', 'Which designation marks a prototype fighter?'], a: 'YF-22', w: [['XF-22', 'confused-terms', 'X is experimental'], ['FY-22', 'wrong-letter-position', 'the status prefix comes first'], ['F-22Y', 'wrong-letter-position', 'a letter after the number is the series'], ['TF-22', 'confused-terms', 'T is trainer']], x: 'Status prefixes come first: X experimental, Y prototype. YF-22 was the prototype of the F-22.' },
    { v: 'build:vip', ask: ['The aircraft that carries the President is a modified transport. What does the V in its designation, VC-25, mean?', 'In VC-25, what does the V stand for?'], a: 'Staff or VIP transport', w: [['VTOL or STOL', 'wrong-letter-position', 'V means VTOL only as the vehicle type, touching the number (CV-22)'], ['Utility', 'confused-terms', 'U is utility'], ['Very long range', 'confused-terms', 'no such letter'], ['Experimental', 'confused-terms', 'X is experimental']], x: 'Like H, V does double duty: as a modifier it is staff/VIP transport (VC-25), as the vehicle type it is VTOL/STOL (CV-22).' },
  ],
});
