# Flight maneuvers, stalls, spins and load factor

This chapter is built around one sentence, and if you take nothing else from it, take this:

> ## A stall is an **angle**, not a speed.

A wing stalls when it exceeds its **critical angle of attack** — full stop. Not when it gets
slow. Not when the nose is high. An aircraft can stall at any airspeed, in any attitude, at any
power setting, pointed straight at the ground.

Every planted wrong answer in this chapter trades on people believing a stall means "flying too slowly."

---

## What actually happens

Past the critical angle, the smooth airflow over the upper surface **separates** — it breaks
away instead of following the curve — and the lift collapses.

The warnings, in order:

1. **Buffet** — separated air striking the tail shakes the airframe.
2. **The stall warning** — a vane or tab on the leading edge triggers a few knots before the stall.

The recovery is one thing and one thing only: **reduce the angle of attack**. Lower the nose.
Adding power helps you recover *afterwards*, but power alone does not un-stall a wing.

**Stall speed** is a real number but read the small print: it is the speed at which a wing reaches
its critical angle *in level flight at a specified weight*. Change either and the number changes.

**Stall strips** are small leading-edge wedges that force the wing **root** to stall before the
tip — same purpose as washout, so the ailerons still work while the root has let go.

---

## Spins

A spin is an **aggravated stall** with a corkscrew descent. It needs **two ingredients together**:

1. The wing must be **stalled**, and
2. There must be **yaw** — one wing more stalled than the other.

Uncoordinated flight near the stall is the classic setup, which is why the base-to-final skidding
turn is the accident that keeps happening.

**Recovery**, in order — and the order is the point:

> Power **idle** · Ailerons **neutral** · **Full opposite rudder** · Then elevator **forward**.

Rudder first. Break the stall while still yawing and you have simply started a new spin.

### Spin or spiral dive?

They look similar and the fix is opposite, so know the tell:

| | Airspeed | Wing |
|---|---|---|
| **Spin** | Low, roughly constant | **Stalled** |
| **Spiral dive** | **Rising rapidly** | Not stalled |

In a spiral dive, pulling back only tightens it and loads the airframe. Watch the airspeed.

### Slip and skid

- **Slip** — the aircraft moves toward the **inside** of the turn.
- **Skid** — it slides toward the **outside**. This is the dangerous one near the stall.

---

## Load factor, where the numbers are exact

**Load factor** is the load the wings carry divided by the actual weight of the aircraft. In level
flight it is 1.0 G.

Bank the aircraft and it rises, by `1 / cos(bank)`:

| Bank angle | Load factor | Stall speed increase |
|---|---|---|
| 30° | 1.15 G | +7% |
| 45° | 1.41 G | +19% |
| **60°** | **2.0 G** | **+41%** |

**Memorise the 60° row.** It is exact, it is clean, and it is the one that gets asked. cos 60° =
0.5, so the load factor is exactly 2.

The stall-speed column follows a different rule: stall speed rises with the **square root** of
load factor. At 2 G that is √2 ≈ 1.41 — hence 41% higher.

That is what an **accelerated stall** is: a stall that happens well above the published stall
speed, because you increased the load factor rather than reduced the speed.

---

## Maneuvering speed

**Va** is the highest speed at which a full, abrupt control input will **stall the wing before it
breaks anything**. Below Va the wing gives up first, which is the safe failure.

> ⚠ **Va goes DOWN as the aircraft gets lighter.** That is the counter-intuitive part and it is
> exactly why it gets asked. A lighter aircraft is accelerated to a damaging load factor more
> easily, so its protective speed is lower.

On entering severe turbulence, the correct action is to **slow to maneuvering speed**.

**Limit load factor** is a different thing: the greatest load the airframe is certified to carry
without permanent deformation.

---

## Flight maneuvers

Barron's: **all controlled flight is four fundamental maneuvers - straight-and-level, turns, climbs and descents.**
Everything else is built from them.

### Turns

| Class | Bank | What the aircraft does |
|---|---|---|
| **Shallow** | under about 20 degrees | Rolls back toward level on its own (lateral stability) |
| **Medium** | about 20 to 45 degrees | Holds the bank |
| **Steep** | 45 degrees or more | **Overbanking tendency**: the bank keeps increasing, so hold a little opposite aileron |

- To hold altitude in a turn, add **back pressure**: lift is tilted, so the wing must make more total lift for its
  vertical part to still equal the weight.
- **More bank at the same speed:** faster rate of turn, smaller radius.
- **More speed at the same bank:** slower rate of turn, larger radius (and the same load factor).
- **Slip and skid:** ball to the **inside** of the turn = slip; ball to the **outside** = skid. Step on the ball.

| Change in a level turn | Rate of turn | Radius | Load factor | Stall speed |
|---|---|---|---|---|
| More bank, same speed | Up | Down | Up | Up |
| Less bank, same speed | Down | Up | Down | Down |
| More speed, same bank | Down | Up | Same | Same |
| Less speed, same bank | Up | Down | Same | Same |

Rate and radius always move **opposite** ways. Load factor and stall speed move only with **bank**.

**The ball, worked both ways.** The ball sits on the side the aircraft is sliding toward.

| Turn | Ball | Name | Cause | Fix |
|---|---|---|---|---|
| Left | Left (inside) | Slip | Too little left rudder for the bank | Left rudder |
| Left | Right (outside) | Skid | Too much left rudder | Right rudder |
| Right | Right (inside) | Slip | Too little right rudder | Right rudder |
| Right | Left (outside) | Skid | Too much right rudder | Left rudder |

The same picture shows on the turn coordinator, the turn-and-slip indicator or a plain inclinometer.

### Rules of thumb with numbers

- **Standard-rate bank:** about **true airspeed / 10 + 7**. At 120 knots: 12 + 7 = **19 degrees**. (FAA Instrument
  Flying Handbook.)
- **Leading a level-off:** start about **10% of the vertical speed** before the altitude. Climbing at 1,000 feet per
  minute to 6,000 feet, begin at **5,900**; descending at 500 feet per minute to 4,000, begin at **4,050**.
- **Descent time:** altitude to **lose** divided by the rate. 9,500 to 5,500 at 500 feet per minute: 4,000 / 500 =
  **8 minutes**. Subtract first; dividing the starting altitude is the planted wrong answer.

### Climbs

| Climb | Gives you | Use it to |
|---|---|---|
| **Vx, best angle** | Most altitude per **distance** | Clear an obstacle after takeoff |
| **Vy, best rate** | Most altitude per **minute** | Reach altitude soonest |
| **Normal (cruise) climb** | A little faster than Vy | Engine cooling, easier control, a view over the nose |

A climb is limited by the **thrust (power) available**, not by lift.

As altitude increases, **Vx increases and Vy decreases** (indicated). They meet at the **absolute ceiling**, where the
aircraft can no longer climb at all.

### Descents

| Descent | What it is |
|---|---|
| **Partial power** | The normal en route descent, about 400-500 feet per minute |
| **Minimum safe airspeed** | Nose high, power on, steep, no faster than 1.3 times the landing-configuration stall speed, for obstacles before a short runway |
| **Glide** | Little or no power; gravity keeps the aircraft moving |

**Power and pitch:** at a given pitch attitude, the **power** decides whether the aircraft climbs, descends or stays level.

**Forward slip:** too high on final with no flaps? Aileron one way, opposite rudder, nose yawed off the runway heading.
The fuselage meets the air sideways and the aircraft comes down steeply **without gaining airspeed**. (A sideslip, by
contrast, keeps the nose on the runway heading to cancel crosswind drift.)

### Approaches and landings

- **Crab:** wings level, nose turned into the wind so the aircraft tracks the centerline; straightened just before
  touchdown.
- **Sideslip (wing-low):** upwind wing lowered, opposite rudder keeps the nose straight down the runway.
- **Go-around:** if the approach is unsafe (an aircraft on the runway), full power, stop the descent, climb, then bring
  the flaps up in stages.

---

## What moves the stall speed

The **critical angle of attack** does not move. The **speed** at which the wing reaches it does.

| Change | Stall speed |
|---|---|
| More weight | **Up** |
| Steeper bank, more load factor | **Up** (with the square root of load factor) |
| Forward center of gravity | **Up** (more tail-down force for the wing to carry) |
| Frost, ice or snow on the wing | **Up** |
| Flaps extended | **Down** |
| Less weight | **Down** |
| Aft center of gravity | **Down** (but less stable, harder to recover) |
| Higher altitude | **Indicated** stall speed **unchanged** |

## Load factor, worked

- Load factor in a level turn **depends only on the bank angle** - not the aircraft, its speed, the air or the altitude
  (Barron's Test 2).
- **60 degrees = 2 G**, so a 3,000-pound aircraft is carried as if it weighed 6,000 pounds and a 180-pound pilot feels
  like 360.
- At **about 75 degrees** the load factor is **about 4 G**, and the stall speed **doubles** (the square root of 4 is 2).
- Stall speed at 60 degrees: wings-level stall speed x 1.41. A 50-knot stall becomes about 71 knots.

## Spin recovery, in order: PARE

1. **P**ower to idle.
2. **A**ilerons neutral.
3. **R**udder: full, **opposite** the rotation.
4. **E**levator: briskly **forward** to break the stall.

Then neutralize the rudder and recover from the dive. A spin needs **a stalled wing and yaw**. If instead the airspeed is
**rising** in a tightening descending turn, it is a **spiral dive**: power off, level the wings, **then** ease the nose up.

---

## Before you move on

- [ ] "A stall is an angle, not a speed" is automatic, and you can say what recovery requires.
- [ ] A spin needs a **stall AND yaw**; recovery is opposite rudder *then* forward elevator.
- [ ] You can tell a spin from a spiral dive by the airspeed.
- [ ] **60° of bank = 2.0 G and +41% stall speed.** Exactly.
- [ ] Va is the abrupt-control limit, and it **decreases** with weight.
- [ ] The four fundamental maneuvers; shallow, medium and steep turns; Vx versus Vy; the three descents.
- [ ] What raises and lowers the stall speed, and that the critical angle of attack never moves.
- [ ] PARE, and how a spiral dive differs from a spin.
- [ ] What more bank or more speed does to rate, radius, load factor and stall speed; the ball and its rudder fix in
      either turn; standard-rate bank, level-off lead and descent time.
