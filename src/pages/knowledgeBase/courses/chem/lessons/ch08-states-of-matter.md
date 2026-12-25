# States of Matter

Gases are the most mathematical part of this chapter — one equation does most of the work.
Liquids and solids are more about ranking and reasoning: which force is stronger, which phase
survives which conditions.

---

## Pressure: units and manometers

**Pressure is force divided by area** (1 pascal = 1 newton per square metre). The same force on a
smaller area means a larger pressure, which is why a heel presses harder than a flat shoe.

A **barometer** balances the atmosphere against a column of liquid. Mercury is used because it is
so dense that the column is only about 760 mm tall; the height depends on the pressure and the
liquid's density and *not* on how wide the tube is. The units you have to move between all equal
one standard atmosphere: **1 atm = 760 mm Hg = 760 torr = 101.325 kPa = 1.01325 bar = 14.7 psi**.
Build each conversion factor so the unit you do not want cancels.

A **manometer** measures a gas by comparing it with the air. The liquid is pushed *down* in the arm
that has the greater pressure on it, so look at which arm is higher.

- **Open-end manometer** (one arm open to the air): the gas pressure is the atmospheric pressure
  *plus* the height difference if the open arm is higher, and *minus* it if the gas-side arm is higher.
- **Closed-end manometer** (the closed arm is a vacuum): the gas pressure *is* the height difference.

Put the height and the atmospheric pressure in the same unit before you add or subtract (1 mm Hg =
1 torr), and convert to the unit the question asks for last.

---

## When a gas behaves "ideally"

The ideal gas model assumes two things that are never quite true: particles take up zero volume,
and particles never attract each other. Both assumptions get closer to true at **low pressure**
(particles are far apart, so their own volume barely matters) and **high temperature** (particles
move fast enough that weak attractions don't have time to act). So a real gas behaves *most*
ideally at low pressure and high temperature — and least ideally at high pressure and low
temperature, exactly the conditions where a gas is closest to condensing into a liquid.

## The single gas laws

Each law holds two of P, V, T and n constant and ties the other two together. **Temperature is
always in kelvin** in all of them.

| Law | Held constant | Relationship | Moves |
|---|---|---|---|
| Boyle | T and n | P₁V₁ = P₂V₂ | P and V in **opposite** directions |
| Charles | P and n | V₁/T₁ = V₂/T₂ | V and T **together** |
| Gay-Lussac | V and n | P₁/T₁ = P₂/T₂ | P and T **together** |
| Avogadro | T and P | V₁/n₁ = V₂/n₂ | V and n **together** |

Pressure units only have to match *between the two states* (and so do volume units); they cancel in
the ratio. A Celsius temperature is never used in a ratio: V does not double when °C doubles,
because 0 °C is not zero heat. Extend a straight-line graph of volume against temperature back until
the volume reaches zero and every gas lands at the same temperature, **absolute zero, −273.15 °C**.
That is the reason the kelvin scale exists. Before you calculate, say which way the answer should
move; a result that moves the wrong way means the ratio is upside down.

## The ideal gas law: PV = nRT

One equation, four variables (plus the constant R = 0.08206 L·atm/(mol·K)). Whatever you're
solving for, isolate it algebraically — there's no separate formula to memorize for "solve for
V" versus "solve for n." Choose the value of R whose units match the pressure and volume you were
given (0.08206 L·atm, 0.08314 L·bar or 8.314 L·kPa per mol·K); an atmosphere and a bar differ by
only 1.3%, so mixing them up gives an answer that *looks* fine and is still wrong. The molar
volume of an ideal gas is 22.4 L at STP (0 °C, 1 atm) and **only** there; at any other conditions
use PV = nRT. A gas that liquefies at the pressure in the problem is not behaving like an ideal gas.

> **The trap:** T must be in **Kelvin**, always, no exceptions. Plugging in Celsius directly is
> the single most common gas-law mistake there is. Convert first (K = °C + 273.15), then touch
> the rest of the equation.

**Gas density** is a useful variant: since n = mass/molar mass, substituting into PV = nRT and
rearranging gives **d = PM/(RT)** — density in terms of pressure, molar mass, and temperature
directly, without ever computing moles as an intermediate step.

### Density and molar mass of a gas

Read the same equation the other way and a measured density gives the **molar mass: ℳ = dRT/P**.
The same result comes from a weighed sample (ℳ = mRT/PV). Compare the molar mass you get with the
molar masses of the candidates to name the gas; for a formula, divide the molar mass by the
empirical formula mass to find how many empirical units are in one molecule. Gas density rises with
pressure and with molar mass and falls as the temperature rises, so the densest gas at the same T
and P is the one with the largest molar mass, and a gas lighter than air floats in it. Convert the
pressure to atm and the temperature to kelvin before you use R = 0.08206 L·atm/(mol·K).

## The combined gas law

For a *fixed amount* of gas changing conditions (not a chemical reaction — literally the same
gas, before and after): **P₁V₁/T₁ = P₂V₂/T₂**. Same Kelvin requirement as above. This is really
just the ideal gas law with n and R canceled out between two states of the same sample.

## Gas stoichiometry

When a reaction produces or consumes a gas, this is just ordinary stoichiometry (Chapter 4) with
one extra step: use PV = nRT to convert between a gas's volume and its moles, wherever the
problem needs that conversion. The order is always: **given → moles (via molar mass or PV=nRT) →
mole ratio → target moles → target quantity (mass or volume, whichever was asked for)**.

> **The trap:** using the given substance's moles directly as the gas's moles, skipping the mole
> ratio from the balanced equation. Unless the reaction happens to have a 1:1 ratio between the
> two species, this silently gives a wrong answer that still looks reasonable.

## Dalton's law of partial pressures

The total pressure of a gas mixture is the **sum** of each gas's partial pressure:
P_total = P₁ + P₂ + P₃ + ... And each gas's partial pressure equals its **mole fraction** times
the total pressure: Pᵢ = (moles of i / total moles) × P_total. Mole fraction, not mole count
directly — a gas that's a third of the moles present contributes a third of the total pressure,
not its raw mole number.

Each gas fills the whole container and acts as if the others were not there, so Pᵢ = nᵢRT/V. If you
are given **masses**, turn each into moles with its own molar mass before you find a mole fraction.
When gases from separate containers are mixed at one temperature, each gas follows Boyle's law on
its own (its partial pressure is its starting pressure times its starting volume over the final
volume) and the partial pressures add.

### Gas volumes and the balanced equation

At the **same temperature and pressure**, equal volumes of gas hold equal numbers of moles
(Avogadro), so the coefficients of a balanced equation are also volume ratios and you need no
PV = nRT at all. Use PV = nRT only where a gas volume has to become moles, or moles a volume, at the
stated T and P. With two reactant amounts given, divide each by its coefficient: the smaller quotient
is the limiting reactant. In a *rigid* vessel at constant temperature, the pressure is proportional
to the total moles of gas, so the pressure after a reaction follows the change in moles of gas.

## Kinetic molecular theory

The model behind all of this: gas particles move constantly and randomly, their own volume is
negligible, their collisions are perfectly elastic (no energy lost), and — the detail most often
missed — **average kinetic energy depends only on temperature, never on the identity of the
gas.** Two different gases at the same temperature have the *same* average kinetic energy, even
though (as the next section covers) they don't have the same average speed.

## Maxwell-Boltzmann distributions

If average kinetic energy (½mv²) is the same for two gases at the same T, and one gas is
lighter, that lighter gas *must* move faster on average to make up the difference. So **at a
given temperature, lighter molecules move faster than heavier ones.** Separately, **raising the
temperature of any single gas** shifts its whole speed distribution toward higher speeds and
makes it broader/flatter — more molecules populate a wider range of high speeds. The area under
the curve is the whole sample, so it does not change when the temperature does.

## Effusion, diffusion and Graham's law

**Diffusion** is gases mixing by spreading through space; **effusion** is gas escaping through a
tiny hole into a vacuum. Because the lighter gas is the faster one, **Graham's law** gives the ratio
of rates at the same temperature:

**rate₁ / rate₂ = √(ℳ₂ / ℳ₁)**

The *heavier* molar mass goes on top inside the root when you want the lighter gas's rate. For the
same amount of gas, time is the inverse of rate, so the faster gas takes **less** time. To find an
unknown molar mass from two rates (or times), square both sides to remove the root and then solve.

**Root-mean-square speed** puts a number on a typical molecule's speed: **u_rms = √(3RT/ℳ)**. Use
R = 8.314 J/(mol·K) and the molar mass in **kg/mol** (divide g/mol by 1000) so the units come out as
m²/s², and put T in kelvin. Speed goes as the square root of T/ℳ, so doubling the Kelvin temperature
raises the speed by only a factor of √2.

## Real gases and the van der Waals equation

A real gas needs two corrections to PV = nRT: **(P + an²/V²)(V − nb) = nRT**. The constant **a**
corrects for attractions between molecules, which pull a molecule back from the wall and *lower* the
pressure; the constant **b** corrects for the volume the molecules themselves take up, which shrinks
the free volume to V − nb. Larger, more strongly attracting molecules have larger a and b and depart
further from ideal behavior. At moderate pressure attractions dominate and PV/nRT falls below 1; at
very high pressure the molecules' own volume dominates and PV/nRT rises above 1. Small, weakly
attracting gases such as helium and hydrogen stay the closest to ideal.

## Hydrogen bonding

A hydrogen bond requires hydrogen bonded **directly** to nitrogen, oxygen, or fluorine — one of
the three smallest, most electronegative elements that can bond to hydrogen. H₂O, NH₃, and HF
qualify. H₂S, PH₃, and HCl look similar on paper but don't — sulfur, phosphorus, and chlorine
aren't small/electronegative enough, so those molecules only have ordinary dipole-dipole forces,
noticeably weaker than hydrogen bonding.

## Intermolecular forces and boiling point

Ranked weakest to strongest: **dispersion forces** (present in every molecule, growing stronger
with molar mass/polarizability) < **dipole-dipole forces** (permanent dipoles) <
**hydrogen bonding** (the strongest common type). Boiling point tracks directly with this
ranking — stronger intermolecular forces mean more energy is needed to separate molecules into
the gas phase, so a higher boiling point.

How to apply it: list the forces each substance has, compare the **type** of force first and the
molar mass second. Among molecules of similar size the stronger kind of force wins; among
molecules with the same kind of force the larger one wins. **Ionic compounds** boil far above
molecular ones. In the hydrides of groups 15 to 17 the first-row member (NH₃, H₂O, HF) boils far
above the trend because it can hydrogen-bond; in group 14 there is no hydrogen bonding and the
boiling points simply rise with molar mass.

**Dispersion forces** come from temporary dipoles: the more electrons and the bigger the electron
cloud, the more polarizable the molecule and the stronger the forces. For **isomers** (the same
molar mass) the long, thin molecule touches its neighbors over more surface than the compact one
does, so it boils higher.

**Intermolecular forces are not covalent bonds.** Covalent bonds hold atoms together *inside* a
molecule and are far stronger. Melting, boiling and sublimation separate whole molecules from each
other and break only intermolecular attractions; the molecules themselves stay intact. A phase is a
competition between the particles' kinetic energy (set by temperature) and these attractions.

## Vapor pressure

The mirror image of boiling point: **weaker** intermolecular forces let molecules escape into the
vapor phase more easily at a given temperature, producing a **higher** vapor pressure (and a more
volatile liquid). Vapor pressure also rises with temperature for any single substance — more
thermal energy means more molecules have enough energy to escape. In a closed container the liquid
and its vapor reach a dynamic equilibrium, and the equilibrium vapor pressure depends only on the
liquid and the temperature, not on how much liquid there is or how big the container is. A liquid
**boils when its vapor pressure equals the pressure above it**; the **normal boiling point** is the
temperature at which that pressure is 1 atm.

## Heating curves

Heat a sample steadily and plot temperature against heat added. The curve has **slopes**, where one
phase warms (the particles' average kinetic energy rises), and **plateaus**, where a change of state
takes place at constant temperature (the heat goes into pulling the particles apart, not into their
kinetic energy). Work out the heat step by step and add the steps:

- inside one phase, **q = m × c × ΔT**, with the specific heat of that phase (for water: ice 2.09,
  liquid 4.18, steam 1.86 J/(g·°C));
- at a change of state, **q = n × ΔH**, using *moles* and the enthalpy of fusion or vaporization
  (water: 6.01 and 40.67 kJ/mol).

Keep J and kJ straight. The temperature does not change during a change of state, so that step has
no ΔT, and the vaporization step is much larger than the fusion step. Cooling releases exactly the
heat that heating absorbed. To find where a sample ends up, subtract the heat each step needs, in
order; if the heat runs out partway through a step, the sample stops inside that step (for example,
part ice and part water at 0 °C). The changes of state are **melting / freezing**, **vaporization /
condensation** and **sublimation / deposition**; the first of each pair absorbs heat and the second
releases it.

## Unit cells and density

A crystal's density can be calculated from its unit cell: figure out how many atoms actually
belong to one unit cell (a body-centered cubic cell has 8 corner atoms, each shared among 8
cells, plus 1 full atom in the center — that's 8×⅛ + 1 = **2 atoms per cell**), find that cell's
mass (atoms × molar mass ÷ Avogadro's number), find its volume (edge length cubed — watch your
units, edge lengths are often given in picometers and need converting to centimeters for a
g/cm³ answer), and divide mass by volume.

## Phase diagrams

A phase diagram plots pressure vs. temperature and divides the plane into solid/liquid/gas
regions with three landmarks worth knowing by name:

- **The triple point** — the one pressure/temperature combination where solid, liquid, and gas
  all coexist simultaneously.
- **Below the triple point's pressure**, there is no liquid region at all — a substance there
  transitions directly between solid and gas (sublimation/deposition).
- **The critical point** — above this pressure AND temperature, the liquid/gas distinction
  disappears entirely into a single supercritical fluid phase.

The liquid-gas line is the vapor-pressure curve. To place a point, find the vapor pressure at its
temperature and compare it with the pressure: a pressure above the curve means the condensed phase,
below it means gas. The solid-liquid line slopes up and to the right for most substances (the solid
is denser than the liquid, so more pressure favors it) but **leans backward for water** (ice is less
dense than liquid water, so pressure melts it). Heating a sample at constant pressure across the
diagram, list every line it crosses in order; if the pressure is below the triple-point pressure, the
solid goes straight to gas.

---

**Before you move on:** you should be able to solve PV = nRT for any one variable without
hesitating over the Kelvin conversion, explain why lighter gas molecules move faster at the same
temperature, and read a phase diagram well enough to identify all three landmark regions.
