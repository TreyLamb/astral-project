# Airspace, right of way and altitudes

The most rule-shaped chapter in the subtest, and therefore the most reliably scoreable. None of
it requires understanding. All of it is lookup, and the rules do not change.

---

## The classes, as shapes

| Class | What it is | Requirement to enter |
|---|---|---|
| **A** | 18,000 ft up to FL600 | **IFR only** — no VFR at all |
| **B** | The busiest airports, tiered like an upside-down wedding cake | An explicit **clearance** |
| **C** | Moderately busy airports with approach radar | Two-way radio contact established |
| **D** | An airport with an **operating control tower** — that is the whole criterion | Two-way radio contact |
| **E** | General controlled airspace filling the gaps | Nothing, for VFR |
| **G** | Uncontrolled — ATC provides no separation | Nothing |

Two related items:

- **Mode C veil** — the 30-nautical-mile ring around a Class B airport inside which an
  altitude-reporting **transponder** is required.
- **ATIS** is the looping recorded broadcast of airport weather. **CTAF** is the frequency for
  self-announcing at a field with no tower. **UNICOM** is a private advisory station.

---

## Special use airspace

| Type | Can you fly through it? |
|---|---|
| **Prohibited** | **Never** |
| **Restricted** | Only with permission — contains hazards like live artillery |
| **Warning** | Same hazards as restricted, but over **international water** (from 3 nm out) |
| **MOA** | **Yes** — military training area, but VFR traffic may legally transit |
| **Alert** | Yes — just a warning of high training volume; everyone is equally responsible |
| **TFR** | Short-notice closure around a fire, a stadium or a VIP movement |

The MOA is the one to remember, because it is the exception: it *sounds* the most restrictive and
is actually the most permissive of the military areas.

---

## VFR weather minimums

The standard case — controlled airspace below 10,000 feet:

> **3 statute miles visibility**
> **500 feet below, 1,000 feet above, 2,000 feet horizontally** from cloud.

A way to hold it: **1-3-5-2** — 1,000 above, 3 miles, 500 below, 2,000 horizontal.

Two exceptions worth knowing:

- **Class G, daytime, below 1,200 ft AGL** — drops to **1 statute mile and clear of clouds**.
- **Class B** — **3 statute miles and clear of clouds**, with *no* distance-from-cloud
  requirement, because ATC is separating every aircraft in there anyway.

**Special VFR** is a clearance permitting flight below the normal minimums in a control zone.

---

## Right of way — a fixed pecking order

The principle is **least manoeuvrable first**. Something that cannot get out of the way has the
right to stay where it is.

> **Distress → Balloon → Glider → Airship → Aeroplane / Rotorcraft**

A powered aeroplane gives way to essentially everything. Among powered aircraft, one that is
**towing or refuelling another** has right of way over the rest.

Three geometry rules:

| Situation | Rule |
|---|---|
| **Head on** | **Both** aircraft turn **right** |
| **Converging** (same category) | The aircraft on the **right** has right of way |
| **Overtaking** | The **overtaking** aircraft alters course to the **right** |
| **Both landing** | The **lower** aircraft has right of way — but you may not use that to cut in front of one already on final |

Notice that the answer is "right" in all three geometry cases. That is not a coincidence — it is
the same convention as the road in most of the world, and it makes the set easy to hold.

---

## ⭐ The hemispheric rule

Another rule that generates answers rather than a fact to recall. Above **3,000 feet AGL**, VFR
cruising altitude depends on your **magnetic course**:

| Magnetic course | Cruise at |
|---|---|
| **0° – 179°** (easterly) | **ODD** thousands **+ 500** — 3,500 · 5,500 · 7,500 |
| **180° – 359°** (westerly) | **EVEN** thousands **+ 500** — 4,500 · 6,500 · 8,500 |

**East is odd** is the hook. The whole point is to keep opposing traffic 1,000 feet apart.

Two details that get tested:

- It applies to your **course**, not your heading. A strong crosswind can have you pointing well
  off your course, and the rule follows the course.
- It only begins **above 3,000 feet above the surface**. Below that, the rule asks nothing of you.
- It uses the **magnetic** course. Given a true course, convert first: **east is least, west is best**
  (subtract east variation, add west). True course 175 with 8 degrees east variation is magnetic **167**: easterly,
  so odd + 500. Had you used 175 you would also get easterly, but true course **185** with 8 east is magnetic **177**,
  and there the true course points at the wrong half of the compass.

---

## Rules with numbers

**VFR weather minimums, the full set you need:**

| Where | Visibility | Cloud clearance |
|---|---|---|
| Class B | 3 miles | Clear of clouds |
| Class C, D, E below 10,000 MSL | 3 miles | 500 below, 1,000 above, 2,000 horizontal |
| Class E at or above 10,000 MSL | **5 miles** | **1,000 below, 1,000 above, 1 mile horizontal** |
| Class G, day, below 1,200 AGL | 1 mile | Clear of clouds |

**Entering Class C or D:** two-way radio contact means the controller answers **using your call sign**. "Aircraft
calling, stand by" does not count. Class B needs an explicit clearance. The **Mode C veil** is 30 nautical miles around
the primary Class B airport.

**Speed limits:** 250 knots indicated below 10,000 feet MSL; **200 knots** within 4 nautical miles of the primary airport
of Class C or D at or below 2,500 feet AGL, and beneath a Class B shelf.

**Minimum safe altitudes:** over a congested area, **1,000 feet above the highest obstacle within 2,000 feet**; elsewhere
500 feet above the surface; over open water or sparse areas, 500 feet from any person, vessel, vehicle or structure.

**Right of way, one more detail:** an aircraft towing or refueling another has the right of way over all other
engine-driven aircraft, airships included.

**VFR cruising altitudes, worked:** course 095 -> odd + 500 -> 5,500, 7,500, 9,500. Course 254 -> even + 500 -> 4,500,
6,500, 8,500. Course 180 exactly is westerly (even). Whole thousands (6,000) are IFR altitudes.

---

## Before you move on

- [ ] All six classes, and which ones need a clearance versus just radio contact.
- [ ] An **MOA may be transited VFR**; restricted and prohibited may not.
- [ ] 3 miles, 500 below, 1,000 above, 2,000 horizontal.
- [ ] The right-of-way order from distress down to aeroplane, and "turn right" in all three
      geometry cases.
- [ ] **East is odd + 500, west is even + 500**, above 3,000 AGL, by **course**.
- [ ] The VFR minimums table, the speed limits and the minimum safe altitudes.
- [ ] A course to its VFR cruising altitude and an altitude to the courses it fits.
- [ ] A TRUE course converted to magnetic before the rule; nothing required below 3,000 feet AGL.
