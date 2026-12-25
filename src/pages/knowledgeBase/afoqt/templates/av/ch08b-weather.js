// Chapter 8 (applied) - weather as numbers (standard lapse rate, freezing level, cloud base from the temperature and dew
// point spread) and as cause and effect (what density altitude does, stable versus unstable air, which front or fog a
// situation describes, icing, the microburst sequence). Weather is one of the four OATTS Knowledge Check sections, and
// "smoothest flight - cool and dry" is an official item. Sources: PHAK ch. 4 (density altitude), ch. 12 (weather theory),
// FAA Aviation Weather Handbook (FAA-H-8083-28).

import { registerTemplate } from '../../engine/generator.js';
import { W, check, fmt, scenarioFamily } from './applied.js';

registerTemplate({
  id: 'ai-weather-numbers',
  subtest: 'AI',
  band: 3,
  name: 'Lapse rate, freezing level and cloud base',
  concepts: ['atmosphere-and-pressure', 'clouds-and-fog'],
  generate: (rng, h) => {
    const kind = h.pick(['lapse', 'freezing', 'base', 'base']);
    if (kind === 'lapse') {
      const t = h.int(8, 30);
      const k = h.int(3, 9);
      const ans = t - 2 * k;
      check(ans === t - (k * 1000 * 2) / 1000, 'lapse');
      const deg = (x) => `${x} degrees C`;
      return {
        stem: h.pick([`The temperature at a sea-level airport is ${deg(t)}. Using the standard lapse rate, what temperature should a pilot expect at ${fmt(k * 1000)} feet?`, `Surface temperature is ${deg(t)} at sea level. At the standard lapse rate, about what is it at ${fmt(k * 1000)} feet?`]),
        ...h.choices(deg(ans), [
          W(deg(t + 2 * k), 'effect-reversed', 'temperature normally FALLS with height'),
          W(deg(t - k), 'arithmetic-slip', 'the standard lapse rate is 2 degrees C per 1,000 feet, not 1'),
          W(deg(t - 3 * k), 'wrong-case', '3 degrees C per 1,000 feet is the dry adiabatic rate, not the standard lapse rate'),
          W(deg(t), 'assumed-no-effect', 'temperature changes with altitude'),
        ]),
        variant: 'lapse', tags: ['ai', 'weather'],
        explanation: `Standard lapse rate: about 2 degrees C (3.5 degrees F) per 1,000 feet. ${t} - (2 x ${k}) = ${ans} degrees C.`,
      };
    }
    if (kind === 'freezing') {
      const t = h.int(2, 9) * 2;
      const ans = (t / 2) * 1000;
      return {
        stem: h.pick([`The surface temperature is ${t} degrees C. At the standard lapse rate, about how far above the surface is the freezing level?`, `With ${t} degrees C at the surface and a standard lapse rate, how high above the ground would a pilot expect to meet 0 degrees C?`]),
        ...h.choices(`${fmt(ans)} feet`, [
          W(`${fmt(t * 1000)} feet`, 'arithmetic-slip', 'used 1 degree per 1,000 feet'),
          W(`${fmt(Math.round((t / 3) * 1000 / 100) * 100)} feet`, 'wrong-case', 'used the dry adiabatic rate of 3 degrees per 1,000 feet'),
          W(`${fmt(t * 2000)} feet`, 'applied-it-backwards', 'multiplied by 2 instead of dividing'),
          W(`${fmt(ans + 2000)} feet`, 'arithmetic-slip', 'about 2,000 feet too high'),
          W(`${fmt(ans * 3)} feet`, 'arithmetic-slip', 'three times too high'),
          W(`${fmt(ans + 1000)} feet`, 'arithmetic-slip', 'about 1,000 feet too high'),
        ]),
        variant: 'freezing', tags: ['ai', 'weather'],
        explanation: `At 2 degrees C per 1,000 feet, ${t} degrees C falls to zero after ${t} / 2 = ${t / 2} thousand feet: about ${fmt(ans)} feet above the surface.`,
      };
    }
    const spread = h.pick([5, 10, 15, 20, 25]);
    const td = h.int(2, 14);
    const t = td + spread;
    const ans = (spread / 2.5) * 1000;
    check(Number.isInteger(ans), 'base');
    const v = (x) => `${fmt(x)} feet AGL`;
    return {
      stem: h.pick([`The surface temperature is ${t} degrees C and the dew point is ${td} degrees C. About where are the bases of cumulus clouds?`, `Temperature ${t} C, dew point ${td} C. Estimate the height of the cloud base.`]),
      ...h.choices(v(ans), [
        W(v(spread * 1000), 'arithmetic-slip', 'the spread converges at about 2.5 degrees C per 1,000 feet, not 1'),
        W(v(Math.round(spread / 4.4 * 1000 / 100) * 100), 'wrong-case', '4.4 is the FAHRENHEIT rule; these are Celsius degrees'),
        W(v(ans * 2), 'arithmetic-slip', 'twice too high'),
        W(v((t / 2.5) * 1000), 'similar-situation', 'divide the SPREAD, not the temperature'),
        W(v(Math.round(ans / 2 / 100) * 100), 'arithmetic-slip', 'half the right figure'),
      ].filter((w) => Number.isFinite(Number(w.value.replace(/[^0-9]/g, ''))))),
      variant: 'cloud-base', tags: ['ai', 'weather'],
      explanation: `Temperature and dew point close together at about 2.5 degrees C (4.4 degrees F) per 1,000 feet. Spread ${t} - ${td} = ${spread} degrees C; ${spread} / 2.5 = ${spread / 2.5}, so the base is about ${fmt(ans)} feet above the ground.`,
    };
  },
});

const DA5 = ['Density altitude rises and performance gets worse', 'Density altitude falls and performance gets worse', 'Density altitude rises and performance improves', 'Density altitude falls and performance improves', 'Density altitude does not change'];
const da = (v, ask, aIdx, x) => ({
  v, ask, a: DA5[aIdx], x,
  w: DA5.filter((_, i) => i !== aIdx).map((o) => [o, o.endsWith('change') ? 'assumed-no-effect' : 'effect-reversed', 'high, hot and humid all RAISE density altitude, and a higher density altitude always means worse performance']),
});
scenarioFamily({
  id: 'ai-density-altitude',
  band: 3,
  name: 'What raises density altitude, and what it costs',
  concepts: ['density-altitude'],
  items: [
    da('temp-up', ['The temperature at an airport rises sharply through the afternoon. What happens?', 'How does a hotter day affect density altitude and takeoff performance?'], 0, 'Warm air is less dense, so density altitude rises: longer takeoff roll, lower climb rate, less engine power and propeller efficiency.'),
    da('elevation', ['An aircraft departs from a mountain airport at 7,000 feet instead of one at sea level. What changes?', 'How does a high field elevation affect density altitude and performance?'], 0, 'Higher elevation means thinner air: density altitude is higher and the aircraft performs worse.'),
    da('humidity', ['The humidity rises at an airport while the temperature stays the same. What happens?', 'How does very humid air affect density altitude?'], 0, 'Water vapor is lighter than dry air, so humid air is less dense: density altitude rises a little and performance falls.'),
    da('pressure-down', ['The barometric pressure falls as a low-pressure system moves in. What happens?', 'How does falling air pressure affect density altitude?'], 0, 'Lower pressure means less dense air: density altitude rises.'),
    da('cold', ['On a cold, dry winter morning at a sea-level airport, how do density altitude and performance compare with a hot summer afternoon?', 'Cold, dense air: what happens to density altitude and aircraft performance?'], 3, 'Cold, dry, high-pressure air is dense: density altitude is low and the aircraft takes off shorter and climbs better.'),
    { v: 'definition', ask: ['What is density altitude?', 'Density altitude is'], a: 'Pressure altitude corrected for nonstandard temperature', w: [['Altitude above the ground', 'similar-situation', 'that is absolute (AGL) altitude'], ['Altitude read with 29.92 set in the altimeter', 'similar-situation', 'that is pressure altitude, before the temperature correction'], ['Altitude above mean sea level', 'similar-situation', 'that is true altitude'], ['The altitude shown on the altimeter', 'similar-situation', 'that is indicated altitude']],
      x: 'Density altitude is pressure altitude corrected for nonstandard temperature: the altitude the aircraft "feels" and performs at.' },
    { v: 'effects', ask: ['Which is a result of high density altitude?', 'A pilot departs on a hot day from a high airport. What should the pilot expect?'], a: 'A longer takeoff roll and a lower rate of climb', w: [['A shorter takeoff roll', 'effect-reversed', 'high density altitude lengthens it'], ['A higher rate of climb', 'effect-reversed', 'it lowers the climb rate'], ['A lower true airspeed at takeoff', 'effect-reversed', 'the TRUE airspeed (and groundspeed) at liftoff is higher'], ['More engine power', 'effect-reversed', 'thinner air means less power']],
      x: 'High density altitude: less power, less propeller and wing efficiency. Takeoff distance up, climb rate down, true airspeed and groundspeed at liftoff higher. The indicated airspeeds for takeoff and landing stay the same.' },
  ],
});

scenarioFamily({
  id: 'ai-weather-scenarios',
  band: 3,
  name: 'Weather situations: stability, fronts, fog, icing, thunderstorms',
  concepts: ['fronts-and-systems', 'clouds-and-fog', 'icing-and-turbulence', 'atmosphere-and-pressure'],
  items: [
    { v: 'stable', ask: ['Which weather goes with a stable air mass?', 'A forecast calls for moist, stable air. What should a pilot expect?'],
      a: 'Stratiform clouds, steady precipitation, smooth air and poor visibility', w: [['Cumuliform clouds, showers, turbulence and good visibility', 'effect-reversed', 'that is UNSTABLE air'], ['Clear skies with severe turbulence', 'similar-situation', 'clear air turbulence comes with jet streams, not stability'], ['Thunderstorms with hail', 'effect-reversed', 'thunderstorms need unstable air'], ['Strong gusty winds and good visibility', 'effect-reversed', 'that fits unstable air']],
      x: 'Stable air resists vertical motion: layered (stratus) clouds, steady rain or drizzle, smooth air, haze and poor visibility. Unstable air: cumulus, showers, turbulence, good visibility outside the showers.' },
    { v: 'unstable', ask: ['Which weather goes with an unstable air mass?', 'Moist, unstable air usually produces what?'],
      a: 'Cumuliform clouds, showery precipitation, turbulence and good visibility', w: [['Stratiform clouds, steady rain and smooth air', 'effect-reversed', 'that is STABLE air'], ['Fog and haze with calm winds', 'effect-reversed', 'fog and haze go with stable air'], ['No clouds at all', 'assumed-no-effect', 'moist unstable air builds cumulus'], ['Drizzle and low stratus', 'effect-reversed', 'stable air']],
      x: 'Unstable air rises on its own: cumulus and cumulonimbus, showers, bumpy air, good visibility between showers.' },
    { v: 'cold-front', ask: ['A fast-moving cold front passes an airport. What weather is typical as it passes?', 'Which weather is typical of a cold front?'],
      a: 'A narrow band of cumulonimbus and showers, gusty winds, then cooler, clearer air', w: [['A wide band of stratus, steady rain and fog for days', 'similar-situation', 'that is a warm front'], ['Days of stationary drizzle with no wind shift', 'similar-situation', 'that is a stationary front'], ['Rising temperature and falling pressure after passage', 'effect-reversed', 'after a cold front the temperature FALLS and the pressure RISES'], ['Calm air and clearing before it arrives', 'similar-situation', 'the line arrives with the weather']],
      x: 'Cold front: steep and fast, a narrow line of cumulonimbus, heavy showers, gusts and turbulence. After it passes: temperature drops, pressure rises, the wind shifts clockwise (Northern Hemisphere), visibility improves.' },
    { v: 'warm-front', ask: ['A warm front is approaching. What weather is typical ahead of it?', 'Which weather goes with a warm front?'],
      a: 'A wide area of stratiform clouds, steady rain, low ceilings and fog', w: [['A narrow line of thunderstorms and gusty winds', 'similar-situation', 'that is a cold front'], ['Clear skies and strong turbulence', 'similar-situation', 'not frontal weather'], ['Rising pressure and falling temperature', 'effect-reversed', 'that follows a cold front'], ['Only high cirrus with no rain', 'similar-situation', 'cirrus come first, but rain and low cloud follow']],
      x: 'Warm front: shallow slope, slow moving. Cirrus first, then stratus and nimbostratus over hundreds of miles: steady precipitation, low ceilings, poor visibility and fog. Freezing rain is possible in the cold air beneath.' },
    { v: 'occluded', ask: ['What is an occluded front?', 'When a cold front overtakes a warm front, what forms?'],
      a: 'A front formed when a faster cold front catches a warm front', w: [['A front that does not move', 'similar-situation', 'that is a stationary front'], ['A boundary between moist and dry air', 'similar-situation', 'that is a dry line'], ['A warm front moving backward', 'similar-situation', 'no such front'], ['A cold front moving over water', 'similar-situation', 'no such term']],
      x: 'An occlusion forms when the faster cold front overtakes the warm front, lifting the warm air off the ground. It carries a mix of both fronts\' weather.' },
    { v: 'fog:radiation', ask: ['On a clear, calm night, moist air over flat land cools until fog forms by morning. What kind of fog is it?', 'Which fog forms on clear, calm nights as the ground cools the air above it?'],
      a: 'Radiation fog', w: [['Advection fog', 'similar-situation', 'advection fog needs wind moving moist air over a cold surface'], ['Upslope fog', 'similar-situation', 'upslope fog needs wind pushing air up rising ground'], ['Steam fog', 'similar-situation', 'steam fog is cold air over warm water'], ['Precipitation-induced fog', 'similar-situation', 'that needs rain falling through cooler air']],
      x: 'Radiation (ground) fog: clear sky, calm or light wind, small temperature-dew point spread. The ground radiates heat away overnight and cools the air above it. It burns off after sunrise.' },
    { v: 'fog:advection', ask: ['Warm, moist air from the ocean blows inland over cold ground and fog forms, even with a steady wind. What kind of fog is it?', 'Which fog forms when wind carries warm, moist air over a colder surface?'],
      a: 'Advection fog', w: [['Radiation fog', 'similar-situation', 'radiation fog needs CALM air'], ['Upslope fog', 'similar-situation', 'that is air pushed up a slope'], ['Steam fog', 'similar-situation', 'steam fog is cold air over warm water'], ['Ice fog', 'similar-situation', 'ice fog needs very cold air']],
      x: 'Advection fog needs wind: moist air moving over a colder surface. It is common along coasts, can cover wide areas and can persist all day.' },
    { v: 'fog:upslope', ask: ['Moist, stable air is pushed by wind up the slope of rising terrain and cools until fog forms. What kind of fog is it?', 'Which fog forms as wind pushes moist air up sloping ground?'],
      a: 'Upslope fog', w: [['Radiation fog', 'similar-situation', 'that forms in calm air'], ['Advection fog', 'similar-situation', 'close, but this one cools by rising, not by a cold surface'], ['Steam fog', 'similar-situation', 'steam fog is over water'], ['Precipitation-induced fog', 'similar-situation', 'that needs rain']],
      x: 'Upslope fog: air cools as it is lifted up rising ground (adiabatic cooling). Common on the eastern side of the Rockies.' },
    { v: 'icing:clear', ask: ['Which kind of structural ice forms from large supercooled water droplets, freezing slowly into a hard, glossy sheet?', 'Large supercooled drops, as in freezing rain, produce which ice?'],
      a: 'Clear ice', w: [['Rime ice', 'similar-situation', 'rime forms from SMALL droplets that freeze instantly'], ['Frost', 'similar-situation', 'frost forms on a parked aircraft from water vapor'], ['Mixed ice', 'similar-situation', 'mixed is a combination of the two'], ['Carburetor ice', 'similar-situation', 'that forms inside the engine induction']],
      x: 'Clear ice: large drops flow back before freezing into heavy, smooth, hard-to-remove ice. Rime ice: small drops freeze instantly into rough, milky ice. Freezing rain means warmer air (above freezing) lies above.' },
    { v: 'freezing-rain', ask: ['A pilot encounters freezing rain. What does it say about the air above?', 'Freezing rain at the aircraft\'s altitude means that'],
      a: 'There is warmer air, above freezing, at a higher altitude', w: [['The air above is even colder', 'effect-reversed', 'the rain started as rain in warm air aloft'], ['The aircraft is in a thunderstorm', 'similar-situation', 'freezing rain usually comes from a warm-front inversion'], ['There is no more moisture above', 'similar-situation', 'the rain is falling from above'], ['The aircraft must descend to warmer air', 'effect-reversed', 'warmer air is ABOVE; climbing may help']],
      x: 'Rain forms in an above-freezing layer aloft, falls into colder air and becomes supercooled. So there is a temperature inversion, with warmer air higher up.' },
    { v: 'thunderstorm-needs', ask: ['Which three conditions are needed for a thunderstorm to form?', 'A thunderstorm needs which three ingredients?'],
      a: 'Sufficient moisture, unstable air and a lifting action', w: [['Stable air, moisture and calm wind', 'effect-reversed', 'thunderstorms need UNSTABLE air'], ['Cold air, dry air and high pressure', 'effect-reversed', 'all three suppress storms'], ['A temperature inversion and fog', 'similar-situation', 'that is stable, foggy weather'], ['A jet stream and clear skies', 'similar-situation', 'that suggests clear air turbulence']],
      x: 'Moisture, instability and a lifting force (a front, terrain or heating). The storm then runs through cumulus (updrafts), mature (rain at the surface, up and down drafts, the most violent) and dissipating (downdrafts) stages.' },
    { v: 'ts:mature', ask: ['Which stage of a thunderstorm begins when rain starts falling at the surface?', 'In which stage of a thunderstorm are updrafts and downdrafts both present and the storm at its most intense?'],
      a: 'The mature stage', w: [['The cumulus stage', 'similar-situation', 'the cumulus stage is updrafts only'], ['The dissipating stage', 'similar-situation', 'that is mostly downdrafts as the storm dies'], ['The squall stage', 'similar-situation', 'not a stage of the storm\'s life cycle'], ['The anvil stage', 'similar-situation', 'the anvil is a feature, not a stage']],
      x: 'Cumulus (building, updrafts), mature (rain reaches the ground, updrafts and downdrafts, most violent), dissipating (downdrafts, the storm rains itself out).' },
    { v: 'microburst', ask: ['On final approach, an aircraft flies into a microburst. What does the pilot experience, in order?', 'Flying through a microburst on approach, what happens first, and then?'],
      a: 'A headwind that raises airspeed, then a strong downdraft, then a tailwind that drops airspeed', w: [['A tailwind first, then a headwind', 'effect-reversed', 'the outflow is met as a headwind first'], ['A steady crosswind the whole way', 'similar-situation', 'a microburst spreads out in all directions'], ['Only smooth sinking air', 'similar-situation', 'the danger is the sudden loss of airspeed at the end'], ['An updraft, then a headwind', 'effect-reversed', 'the core is a DOWNdraft']],
      x: 'A microburst is a strong downdraft spreading out at the ground. Entering it: performance-increasing headwind (airspeed up, above the glide path), then the downdraft, then a performance-decreasing tailwind just when the aircraft is low and slow.' },
    { v: 'smooth', ask: ['Which kind of air usually gives the smoothest flight?', 'A pilot wants the smoothest ride. In which kind of air is it most likely?'],
      a: 'Cool, dry air', w: [['Hot, humid air', 'effect-reversed', 'warm moist air tends to be unstable and bumpy'], ['Air near a cold front', 'similar-situation', 'fronts bring turbulence'], ['Air over hot, sunny ground at midday', 'effect-reversed', 'thermals make it bumpy'], ['Air close to thunderstorms', 'effect-reversed', 'the most turbulent air there is']],
      x: 'OATTS item: the smoothest flight is in cool, dry, stable air. Heat and moisture drive convection and turbulence.' },
    { v: 'pressure-flow', ask: ['In the Northern Hemisphere, how does wind circulate around a high-pressure system?', 'Which way does air flow around a high in the Northern Hemisphere?'],
      a: 'Clockwise and outward', w: [['Counterclockwise and inward', 'effect-reversed', 'that is a LOW'], ['Counterclockwise and outward', 'effect-reversed', 'clockwise around a high'], ['Clockwise and inward', 'effect-reversed', 'air spreads OUT of a high'], ['Straight toward the center', 'similar-situation', 'the Coriolis force turns the flow']],
      x: 'Northern Hemisphere: clockwise and outward around a high (sinking air, usually good weather); counterclockwise and inward around a low (rising air, clouds and precipitation).' },
  ],
});

// Density altitude as a number. Standard (ISA) temperature is 15 C at sea level and falls about 2 C per 1,000 feet; the
// FAA rule of thumb adds about 120 feet of density altitude for every degree C above standard (PHAK ch. 11).
registerTemplate({
  id: 'ai-density-altitude-calc',
  subtest: 'AI',
  band: 3,
  name: 'Standard temperature and density altitude, worked',
  concepts: ['density-altitude'],
  generate: (rng, h) => {
    if (h.rng() < 0.35) {
      const p = h.int(2, 10);
      const ans = 15 - 2 * p;
      return {
        stem: h.pick([`What is the standard (ISA) temperature at a pressure altitude of ${fmt(p * 1000)} feet?`, `On a standard day, what is the temperature at ${fmt(p * 1000)} feet pressure altitude?`, `Using the standard lapse rate, about what temperature is standard at ${fmt(p * 1000)} feet?`]),
        ...h.choices(`${ans} degrees C`, [
          W('15 degrees C', 'assumed-no-effect', '15 C is standard only at SEA LEVEL'),
          W(`${15 + 2 * p} degrees C`, 'applied-it-backwards', 'temperature FALLS with height'),
          W(`${15 - p} degrees C`, 'wrong-rule-of-thumb', 'the lapse rate is 2 C per 1,000 feet, not 1'),
          W(`${15 - 3 * p} degrees C`, 'wrong-rule-of-thumb', 'the lapse rate is 2 C per 1,000 feet, not 3'),
        ]),
        variant: 'isa-temperature', tags: ['ai', 'density-altitude'],
        explanation: `Standard temperature = 15 C - 2 C per 1,000 feet. At ${fmt(p * 1000)} feet: 15 - ${2 * p} = ${ans} C.`,
      };
    }
    let p; let d;
    do { p = h.int(2, 8); d = h.pick([-10, -5, 5, 10, 15, 20, 25]); } while (p * 1000 - 120 * Math.abs(d) <= 0 || p * 1000 + 120 * d <= 0);
    const isa = 15 - 2 * p;
    const oat = isa + d;
    const ans = p * 1000 + 120 * d;
    check(ans === p * 1000 + 120 * (oat - isa), 'density altitude');
    const cands = [
      W(`${fmt(p * 1000)} feet`, 'assumed-no-effect', 'that is the pressure altitude, before the temperature correction'),
      W(`${fmt(p * 1000 - 120 * d)} feet`, 'applied-it-backwards', d > 0 ? 'hotter than standard RAISES density altitude' : 'colder than standard LOWERS density altitude'),
      W(`${fmt(p * 1000 + 120 * (oat - 15))} feet`, 'wrong-starting-point', `standard temperature at ${fmt(p * 1000)} feet is ${isa} C, not the sea-level 15 C`),
      W(`${fmt(p * 1000 + 1000 * d)} feet`, 'wrong-rule-of-thumb', 'about 120 feet per degree, not 1,000'),
      W(`${fmt(p * 1000 + 120 * oat)} feet`, 'wrong-starting-point', 'multiply the difference from STANDARD, not the whole temperature'),
    ].filter((w) => w.value !== `${fmt(ans)} feet` && !w.value.startsWith('-'));
    return {
      stem: h.pick([`The pressure altitude is ${fmt(p * 1000)} feet and the outside air temperature is ${oat} degrees C. Using about 120 feet per degree, what is the density altitude?`,
        `An airport's pressure altitude is ${fmt(p * 1000)} feet on a ${oat} C day. Roughly what is the density altitude (about 120 feet per degree from standard)?`]),
      ...h.choices(`${fmt(ans)} feet`, cands),
      variant: `density-altitude:${d > 0 ? 'hot' : 'cold'}`, tags: ['ai', 'density-altitude'],
      explanation: `Standard at ${fmt(p * 1000)} feet = 15 - ${2 * p} = ${isa} C. The day is ${oat} C, ${Math.abs(d)} degrees ${d > 0 ? 'above' : 'below'} standard. ${d > 0 ? '+' : '-'}${Math.abs(d)} x 120 = ${d > 0 ? '+' : '-'}${fmt(Math.abs(120 * d))} feet, so density altitude is about ${fmt(ans)} feet.`,
    };
  },
});
