// Chapter 7 (applied) - the VFR cruising-altitude rule applied both ways, right of way between any two aircraft, and
// airspace situations with their numbers (entry requirements, VFR cloud clearances, speed limits, minimum altitudes).
// Sources: 14 CFR 91.113 (right of way), 91.117 (speed), 91.119 (minimum safe altitudes), 91.155 (VFR weather minimums),
// 91.159 (VFR cruising altitudes); PHAK ch. 15.

import { registerTemplate } from '../../engine/generator.js';
import { W, check, hdg, fmt, scenarioFamily } from './applied.js';

// One generator body, registered twice by kind of question, so a drill on cruising altitudes is not two-thirds the
// fact engine's recall rows: course to altitude and back, and the two rule traps (true course, below 3,000 AGL).
const cruising = (modes) => (rng, h) => {
    const course = h.pick([h.int(0, 359), h.int(0, 359), h.pick([0, 179, 180, 359, 90, 270])]);
    const east = course < 180;
    const mode = h.pick(modes);
    if (mode === 'true-course') {
      // The rule is by MAGNETIC course. Most of these straddle 180 or 360, so the true course points at the wrong half.
      const v = h.int(4, 15);
      const isEast = h.rng() < 0.5;
      const wantCross = h.rng() < 0.75;
      let mc; let tc; let tries = 0;
      do {
        mc = h.int(0, 359);
        tc = ((isEast ? mc + v : mc - v) + 360) % 360; // east is least: magnetic = true - east variation
        tries++;
      } while (tries < 80 && ((tc < 180) !== (mc < 180)) !== wantCross);
      const mEast = mc < 180;
      const crosses = (tc < 180) !== mEast;
      const ans = (h.int(mEast ? 1 : 2, 4) * 2 + (mEast ? 1 : 0)) * 1000 + 500;
      const flip = ans + (h.rng() < 0.5 ? 1000 : -1000);
      check((Math.floor(ans / 1000) % 2 === 1) === mEast, 'true-course parity');
      const other = (alt) => W(`${fmt(alt)} feet`, crosses ? 'used-true-course' : 'wrong-hemisphere', crosses ? `the TRUE course ${hdg(tc)} is in that half, but the rule uses the MAGNETIC course, ${hdg(mc)}` : 'that altitude belongs to the other half of the compass');
      return {
        stem: h.pick([`A VFR pilot plots a TRUE course of ${hdg(tc)} degrees where the magnetic variation is ${v} degrees ${isEast ? 'east' : 'west'}. The flight will be well above 3,000 feet AGL. Which cruising altitude is correct?`,
          `True course ${hdg(tc)}, variation ${v} degrees ${isEast ? 'east' : 'west'}, more than 3,000 feet above the ground. Which altitude fits the VFR cruising rule?`]),
        ...h.choices(`${fmt(ans)} feet`, [
          other(flip),
          W(`${fmt(ans - 500)} feet`, 'forgot-the-500', 'whole thousands are for IFR; VFR adds 500'),
          W(`${fmt(flip - 500)} feet`, 'forgot-the-500', 'a whole thousand, and the wrong half of the compass too'),
          other(flip + 2000),
        ]),
        variant: `true-course:${crosses ? 'crosses' : 'same-half'}`, tags: ['ai', 'airspace'],
        explanation: `The rule uses MAGNETIC course. "East is least, west is best": magnetic = true ${isEast ? '-' : '+'} ${v} = ${hdg(mc)}, which is ${mEast ? 'easterly (000-179): odd thousands + 500' : 'westerly (180-359): even thousands + 500'}. So ${fmt(ans)} feet.${crosses ? ` The true course ${hdg(tc)} would have pointed at the other half of the compass: that is the trap.` : ''}`,
      };
    }
    if (mode === 'below') {
      const agl = h.pick([1500, 2000, 2500]);
      return {
        stem: h.pick([`A VFR pilot is cruising on a magnetic course of ${hdg(course)} degrees at ${fmt(agl)} feet above the ground. What does the VFR cruising-altitude rule require?`,
          `Flying VFR ${fmt(agl)} feet above the terrain on a magnetic course of ${hdg(course)} degrees, which cruising-altitude rule applies?`]),
        ...h.choices('Nothing; the rule applies only above 3,000 feet AGL', [
          W(`An ${east ? 'odd' : 'even'} thousand plus 500 feet`, 'similar-situation', 'right half of the compass, but the rule starts above 3,000 feet AGL'),
          W(`An ${east ? 'even' : 'odd'} thousand plus 500 feet`, 'wrong-hemisphere', 'wrong half of the compass, and the rule does not apply this low anyway'),
          W('A whole thousand, such as 2,000 feet', 'forgot-the-500', 'whole thousands are IFR altitudes'),
          W('It must climb to at least 3,500 feet', 'similar-situation', 'nothing requires a VFR flight to climb into the rule'),
        ]),
        variant: 'below-3000', tags: ['ai', 'airspace'],
        explanation: 'The VFR cruising-altitude rule (14 CFR 91.159) begins above 3,000 feet above the surface. Below that, any altitude that meets the other rules is fine.',
      };
    }
    if (mode === 'course-to-alt') {
      const base = h.int(2, 8) * 2 + (east ? 1 : 0); // odd thousands east, even west
      const ans = base * 1000 + 500;
      check((Math.floor(ans / 1000) % 2 === 1) === east && ans % 1000 === 500, 'altitude');
      return {
        stem: h.pick([`A VFR pilot is flying a magnetic course of ${hdg(course)} degrees, more than 3,000 feet above the ground. Which cruising altitude is appropriate?`, `On a magnetic course of ${hdg(course)}, well above 3,000 feet AGL, which altitude should a VFR flight cruise at?`]),
        ...h.choices(`${fmt(ans)} feet`, [
          W(`${fmt(ans + 1000)} feet`, 'wrong-hemisphere', east ? 'even thousands plus 500 are for WESTERLY courses' : 'odd thousands plus 500 are for EASTERLY courses'),
          W(`${fmt(ans - 500)} feet`, 'forgot-the-500', 'whole thousands are IFR altitudes; VFR adds 500'),
          W(`${fmt(ans - 1000)} feet`, 'wrong-hemisphere', 'that is the other half of the compass'),
          W(`${fmt(ans + 500)} feet`, 'forgot-the-500', 'a whole thousand, and the wrong parity'),
        ]),
        variant: `course-to-alt:${east ? 'east' : 'west'}`, tags: ['ai', 'airspace'],
        explanation: `Magnetic course ${hdg(course)} is ${east ? 'between 000 and 179, easterly: ODD thousands plus 500' : 'between 180 and 359, westerly: EVEN thousands plus 500'}. ${fmt(ans)} fits. "East is odd."`,
      };
    }
    const base = h.int(2, 8) * 2 + (east ? 1 : 0);
    const alt = base * 1000 + 500;
    const same = (lo, hi) => { let c; do { c = h.int(lo, hi); } while (c === course); return c; };
    const wrong = [0, 1, 2, 3].map(() => (east ? same(181, 359) : same(1, 178)));
    const uniq = [...new Set(wrong)];
    while (uniq.length < 4) { const c = east ? same(181, 359) : same(1, 178); if (!uniq.includes(c)) uniq.push(c); }
    return {
      stem: h.pick([`A VFR pilot plans to cruise at ${fmt(alt)} feet, more than 3,000 feet above the ground. Which magnetic course fits that altitude?`, `${fmt(alt)} feet is a correct VFR cruising altitude for which of these magnetic courses?`]),
      ...h.choices(`${hdg(course)} degrees`, uniq.map((c) => W(`${hdg(c)} degrees`, 'wrong-hemisphere', `${hdg(c)} is ${c < 180 ? 'easterly (odd + 500)' : 'westerly (even + 500)'}`))),
      variant: `alt-to-course:${east ? 'east' : 'west'}`, tags: ['ai', 'airspace'],
      explanation: `${fmt(alt)} = ${east ? 'odd' : 'even'} thousands + 500, which is for magnetic courses ${east ? '000 to 179' : '180 to 359'}. ${hdg(course)} is the only course offered in that range.`,
    };
};
registerTemplate({
  id: 'ai-cruising-altitude',
  subtest: 'AI',
  band: 3,
  name: 'VFR cruising altitudes: course to altitude and back',
  concepts: ['cruising-altitudes'],
  generate: cruising(['course-to-alt', 'alt-to-course']),
});
registerTemplate({
  id: 'ai-cruising-rules',
  subtest: 'AI',
  band: 3,
  name: 'VFR cruising altitudes: from a true course, and below 3,000 feet AGL',
  concepts: ['cruising-altitudes', 'magnetic-vs-true'],
  generate: cruising(['true-course', 'true-course', 'below']),
});

// 14 CFR 91.113: an aircraft in distress has right of way over all; then balloon, glider, airship, then powered
// airplanes and rotorcraft. Aircraft towing or refueling others have it over other engine-driven aircraft.
const RANK = [
  { n: 'aircraft in distress', r: 0 }, { n: 'balloon', r: 1 }, { n: 'glider', r: 2 }, { n: 'airship', r: 3 },
  { n: 'airplane towing a glider', r: 2.5 }, { n: 'airplane refueling another aircraft in flight', r: 2.5 }, { n: 'airplane', r: 4 }, { n: 'helicopter', r: 4 },
];
const GEOM = {
  'on-right': ['Whichever aircraft is on the right', 'similar-situation', 'that rule is only for two aircraft of the SAME category converging'],
  'head-on': ['Neither; both alter course to the right', 'similar-situation', 'that rule is for two aircraft meeting head on'],
  faster: ['Whichever aircraft is faster', 'similar-situation', 'speed never decides right of way'],
  lower: ['Whichever aircraft is lower', 'similar-situation', 'that rule is for two aircraft both landing'],
  higher: ['Whichever aircraft is higher', 'effect-reversed', 'no rule gives the higher aircraft right of way'],
};
// Registered twice like the cruising rule: by category (who outranks whom) and by geometry (converging, head on,
// overtaking, landing).
const rightOfWay = (kinds) => (rng, h) => {
    const kind = h.pick(kinds);
    const G = (k) => W(...GEOM[k]);
    if (kind === 'category') {
      let a; let b;
      do { a = h.pick(RANK); b = h.pick(RANK); } while (a.r === b.r);
      const [win, lose] = a.r < b.r ? [a, b] : [b, a];
      const art = (x) => `${/^[aeiou]/.test(x) ? 'an' : 'a'} ${x}`;
      return {
        stem: h.pick([`${art(a.n)[0].toUpperCase()}${art(a.n).slice(1)} and ${art(b.n)} are converging at about the same altitude. Which has the right of way?`,
          `${art(a.n)[0].toUpperCase()}${art(a.n).slice(1)} is converging with ${art(b.n)} at the same altitude. Which has the right of way?`,
          `A pilot sees ${art(a.n)} and ${art(b.n)} closing on each other, neither head on nor overtaking. Under 14 CFR 91.113, which one must the other give way to?`]),
        ...h.choices(`The ${win.n}`, [W(`The ${lose.n}`, 'effect-reversed', 'the less maneuverable aircraft has the right of way'), G('on-right'), G('faster'), G('head-on'), G('lower')]),
        variant: `category:${win.n}`, tags: ['ai', 'right-of-way'],
        explanation: 'Least maneuverable first: aircraft in distress, then balloon, glider, airship, then airplanes and helicopters. An aircraft towing or refueling another has right of way over other engine-driven aircraft.',
      };
    }
    if (kind === 'same') {
      const t = h.pick(['airplanes', 'helicopters', 'gliders', 'balloons']);
      return {
        stem: h.pick([`Two ${t} are converging at about the same altitude. Which has the right of way?`, `Two ${t} approach each other from different directions, not head on, at the same altitude. Who has the right of way?`]),
        ...h.choices(GEOM['on-right'][0], [G('faster'), G('head-on'), G('lower'), G('higher'), W('Whichever aircraft is on the left', 'effect-reversed', 'it is the one on the RIGHT')]),
        variant: 'same-category', tags: ['ai', 'right-of-way'],
        explanation: 'Two aircraft of the same category converging: the one on the RIGHT has the right of way.',
      };
    }
    if (kind === 'head-on') {
      return {
        stem: h.pick(['Two airplanes are approaching each other head on. What must each pilot do?', 'Two aircraft meet head on at the same altitude. What does the rule require?', 'A pilot sees another airplane closing nose to nose at the same altitude. What do both pilots do under 14 CFR 91.113?']),
        ...h.choices('Both alter course to the right', [W('Both alter course to the left', 'effect-reversed', 'it is to the RIGHT'), W('The faster one climbs and the slower one descends', 'similar-situation', 'no such rule'), W('The one on the right holds course and the other turns', 'similar-situation', 'that is the converging rule'), W('The lower one holds course and the higher one turns', 'similar-situation', 'that is closer to the landing rule')]),
        variant: 'head-on', tags: ['ai', 'right-of-way'],
        explanation: 'Head on: both turn right.',
      };
    }
    if (kind === 'overtake') {
      return {
        stem: h.pick(['A faster airplane is overtaking a slower one. Which has the right of way, and how does the faster one pass?', 'When one aircraft overtakes another, what does the rule say?', 'A pilot is catching up from behind on a slower aircraft at the same altitude. Who has the right of way, and on which side does the faster one pass?']),
        ...h.choices('The aircraft being overtaken; the other passes on its right', [W('The overtaking aircraft; the other moves aside', 'effect-reversed', 'the aircraft AHEAD has the right of way'), W('The aircraft being overtaken; the other passes on its left', 'effect-reversed', 'pass on the RIGHT'), W('The faster aircraft; it passes below', 'similar-situation', 'speed never gives the right of way'), W('Neither; both turn right', 'similar-situation', 'that is the head-on rule')]),
        variant: 'overtaking', tags: ['ai', 'right-of-way'],
        explanation: 'The aircraft being overtaken has the right of way. The overtaking aircraft alters course to the right to pass well clear.',
      };
    }
    return {
      stem: h.pick(['Two airplanes are both approaching to land on the same runway. Which has the right of way?', 'Two aircraft on final approach to the same airport: who has the right of way?', 'Two airplanes are descending toward the same runway at the same time. Which one may land first?']),
      ...h.choices('The lower aircraft, though it may not cut in front of the other', [G('higher'), G('on-right'), G('faster'), W('The one that called the tower first', 'similar-situation', 'the rule is height, unless the tower sequences them')]),
      variant: 'landing', tags: ['ai', 'right-of-way'],
      explanation: 'Landing: the aircraft at the lower altitude has the right of way, but it must not use that to cut in front of or overtake one already on final.',
    };
};
registerTemplate({
  id: 'ai-right-of-way',
  subtest: 'AI',
  band: 2,
  name: 'Right of way between two kinds of aircraft',
  concepts: ['right-of-way'],
  generate: rightOfWay(['category']),
});
registerTemplate({
  id: 'ai-right-of-way-geometry',
  subtest: 'AI',
  band: 2,
  name: 'Right of way by geometry: converging, head on, overtaking, landing',
  concepts: ['right-of-way'],
  stemSpace: 17, // 4 same-category pairs x 2 wordings, plus 3 wordings each for head on, overtaking and landing
  generate: rightOfWay(['same', 'head-on', 'overtake', 'landing']),
});

scenarioFamily({
  id: 'ai-airspace-scenarios',
  band: 3,
  name: 'Airspace situations: entry, cloud clearance, speed and minimum altitudes',
  concepts: ['airspace-classes', 'vfr-minimums', 'special-use-airspace'],
  items: [
    { v: 'class-a', ask: ['A VFR pilot wants to cruise at 19,500 feet MSL. What is the problem?', 'Can an aircraft fly VFR at 20,000 feet MSL in the United States?'],
      a: 'That is Class A airspace, which is IFR only', w: [['Nothing; VFR is allowed up to 60,000 feet', 'assumed-no-effect', 'Class A (18,000 MSL to FL600) has no VFR'], ['It is Class B, which needs a clearance', 'similar-situation', 'Class B surrounds major airports, lower down'], ['It is Class G, so no one controls it', 'similar-situation', 'at that altitude it is Class A'], ['It is a Military Operations Area', 'similar-situation', 'not by altitude alone']],
      x: 'Class A runs from 18,000 feet MSL up to FL600 and is IFR only.' },
    { v: 'class-b-entry', ask: ['What must a pilot have before entering Class B airspace?', 'Entering Class B airspace requires what?'],
      a: 'An explicit ATC clearance', w: [['Only two-way radio contact', 'similar-situation', 'that is enough for Class C and D'], ['Nothing, if flying VFR', 'similar-situation', 'that is Class E or G'], ['An instrument rating', 'similar-situation', 'VFR flight is allowed with a clearance'], ['A flight plan filed with the airport', 'similar-situation', 'a clearance, not a flight plan']],
      x: 'Class B needs a clearance ("cleared into the Class Bravo"). Class C and D need only two-way radio communication established.' },
    { v: 'class-c-entry', ask: ['A pilot calls approach control before entering Class C airspace. The controller replies, "Aircraft calling, stand by." May the pilot enter?', 'What does it take to enter Class C airspace?'],
      a: 'Two-way radio contact in which the controller uses the aircraft\'s call sign', w: [['An explicit clearance to enter', 'similar-situation', 'that is Class B'], ['Nothing; Class C is uncontrolled', 'similar-situation', 'Class C is controlled'], ['Only a transponder', 'similar-situation', 'a transponder is required too, but radio contact is the entry condition'], ['Permission from the military', 'similar-situation', 'that is restricted airspace']],
      x: 'Class C and D: two-way radio communication must be established, meaning ATC answers using your call sign. "Aircraft calling, stand by" without your call sign does not count.' },
    { v: 'mode-c', ask: ['Within how far of the primary Class B airport is an altitude-reporting transponder required, even outside Class B itself?', 'What is the Mode C veil?'],
      a: '30 nautical miles (the Mode C veil)', w: [['5 nautical miles', 'arithmetic-slip', 'that is the usual radius of Class C\'s inner core'], ['10 nautical miles', 'arithmetic-slip', 'too small'], ['100 nautical miles', 'arithmetic-slip', 'too large'], ['Only inside Class B itself', 'similar-situation', 'the veil extends beyond it']],
      x: 'The Mode C veil is a 30-nautical-mile ring around the primary Class B airport, surface to 10,000 feet MSL, inside which an altitude-reporting transponder is required.' },
    { v: 'vfr-mins:standard', ask: ['In Class C, D or E airspace below 10,000 feet MSL, what are the basic VFR visibility and cloud clearances?', 'A VFR pilot in Class E airspace at 6,500 feet must stay how far from clouds?'],
      a: '3 miles visibility; 500 feet below, 1,000 feet above, 2,000 feet horizontal', w: [['3 miles visibility and clear of clouds', 'wrong-case', 'that is Class B'], ['1 mile visibility and clear of clouds', 'wrong-case', 'that is Class G by day below 1,200 feet AGL'], ['5 miles visibility; 1,000 feet below, 1,000 feet above, 1 mile horizontal', 'wrong-case', 'that is at or above 10,000 feet MSL'], ['3 miles visibility; 1,000 feet below, 500 feet above, 2,000 feet horizontal', 'effect-reversed', 'the 500 and the 1,000 are swapped']],
      x: '"1-3-5-2" below 10,000 MSL in controlled airspace: 1,000 above, 3 miles, 500 below, 2,000 horizontal.' },
    { v: 'vfr-mins:high', ask: ['A VFR pilot cruises at 12,500 feet MSL in Class E airspace. What visibility and cloud clearances apply?', 'Above 10,000 feet MSL in Class E, what are the VFR weather minimums?'],
      a: '5 miles visibility; 1,000 feet below, 1,000 feet above, 1 mile horizontal', w: [['3 miles visibility; 500 feet below, 1,000 feet above, 2,000 feet horizontal', 'wrong-case', 'that is below 10,000 MSL'], ['3 miles visibility and clear of clouds', 'wrong-case', 'that is Class B'], ['1 mile visibility and clear of clouds', 'wrong-case', 'that is low Class G by day'], ['No VFR is allowed above 10,000 feet', 'similar-situation', 'VFR is allowed up to 17,500']],
      x: 'At or above 10,000 MSL (higher than 1,200 AGL): 5 miles visibility, 1,000 below, 1,000 above, 1 statute mile horizontal. Faster aircraft need more room.' },
    { v: 'vfr-mins:class-b', ask: ['What cloud clearance does a VFR pilot need inside Class B airspace?', 'Inside Class B, how far must a VFR flight stay from clouds?'],
      a: 'Clear of clouds, with 3 miles visibility', w: [['500 feet below, 1,000 above, 2,000 horizontal', 'wrong-case', 'that is Class C, D and E below 10,000'], ['1,000 feet in every direction', 'wrong-case', 'no such rule'], ['1 mile visibility and clear of clouds', 'wrong-case', 'that is low Class G by day'], ['VFR is not permitted in Class B', 'similar-situation', 'it is permitted with a clearance']],
      x: 'Class B: 3 statute miles and clear of clouds, because ATC separates every aircraft there.' },
    { v: 'speed:250', ask: ['What is the maximum indicated airspeed below 10,000 feet MSL, unless authorized otherwise?', 'Below 10,000 feet MSL, how fast may an aircraft fly?'],
      a: '250 knots', w: [['200 knots', 'wrong-case', '200 is the limit near Class C and D airports and under Class B'], ['300 knots', 'arithmetic-slip', 'too fast'], ['180 knots', 'arithmetic-slip', 'no such general limit'], ['There is no speed limit', 'assumed-no-effect', 'there is: 250 knots']],
      x: '14 CFR 91.117: 250 knots indicated below 10,000 MSL; 200 knots at or below 2,500 AGL within 4 nautical miles of the primary airport of Class C or D, and under a Class B shelf.' },
    { v: 'speed:200', ask: ['Within 4 nautical miles of the primary airport of Class D airspace, at or below 2,500 feet AGL, what is the speed limit?', 'Flying beneath a Class B shelf, what is the maximum indicated airspeed?'],
      a: '200 knots', w: [['250 knots', 'wrong-case', '250 is the general limit below 10,000 MSL'], ['156 knots', 'arithmetic-slip', 'no such limit'], ['300 knots', 'arithmetic-slip', 'too fast'], ['No limit applies there', 'assumed-no-effect', 'there is one']],
      x: '200 knots: near the primary airport of Class C or D (within 4 NM, at or below 2,500 AGL) and beneath Class B shelves.' },
    { v: 'min-alt:congested', ask: ['Over a city, what is the minimum altitude for an airplane, except for takeoff and landing?', 'Flying over a congested area, how high must an airplane stay?'],
      a: '1,000 feet above the highest obstacle within 2,000 feet horizontally', w: [['500 feet above the surface', 'wrong-case', 'that is over OTHER-than-congested areas'], ['500 feet from any person, vessel or structure', 'wrong-case', 'that is over open water or sparsely populated areas'], ['2,000 feet above the highest obstacle within 1,000 feet', 'effect-reversed', 'the two numbers are swapped'], ['3,000 feet above the ground', 'similar-situation', '3,000 AGL is where the cruising-altitude rule begins']],
      x: '14 CFR 91.119: congested areas 1,000 feet above the highest obstacle within 2,000 feet; elsewhere 500 feet AGL; over open water or sparse areas 500 feet from any person, vessel, vehicle or structure. Everywhere: high enough to land safely if the engine fails.' },
    { v: 'moa', ask: ['A VFR pilot\'s route crosses an active Military Operations Area. What is required?', 'May a VFR aircraft fly through an active MOA?'],
      a: 'Nothing; it may transit, but should use extreme caution', w: [['It may never enter', 'similar-situation', 'that is prohibited airspace'], ['It needs permission from the controlling agency', 'similar-situation', 'that is restricted airspace'], ['It must be on an IFR flight plan', 'similar-situation', 'IFR traffic is the one ATC may route around it'], ['It must stay below 500 feet', 'similar-situation', 'no such rule']],
      x: 'A MOA separates military training from IFR traffic. VFR pilots may legally fly through but should be very careful; contacting the controlling agency is wise.' },
    { v: 'prohibited', ask: ['A pilot sees "P-56" on a chart along the route. What may the pilot do?', 'What may a civilian pilot do with prohibited airspace?'],
      a: 'Never fly through it', w: [['Fly through with permission from the using agency', 'similar-situation', 'that is restricted airspace'], ['Fly through VFR at any time', 'similar-situation', 'that is closer to a MOA'], ['Fly through only above 10,000 feet', 'similar-situation', 'no altitude makes it legal'], ['Fly through only at night', 'similar-situation', 'no time makes it legal']],
      x: 'Prohibited areas (P-) are closed to all flight, usually for national security, such as the White House (P-56).' },
  ],
});
