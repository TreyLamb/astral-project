"""Weapon-mod ranks for the scan: a STAT rank (S+, then S to D in thirds - S, S-, A+, A, A-, ... D- - then F) for the
guns a part fits, and a TRUE rank that drops when a much cheaper part of the same type, for the same gun, does nearly
as well.

Built from Trey's own ranks (rank_training.json): round 1, 38 stocks and handguards ranked on one scale, and round 3
(2026-12-14), 25 parts ranked gun by gun with his notes, plus his 2026-12-16 calls on AR-15 stocks (GL-CORE and Slim
Line B-, MOE and M4SS C). It puts 24 of round 3's 25 within one letter, 31 of round 1's 38, and all six of the AR
stocks within a third of a letter of his call.

How a part is judged (his notes, 2026-12-14):
  points  = ergonomics + K * recoil reduction. Ergonomics comes first. His notes pin K_ERGO between two limits:
            "-2 ergo is not worth +3 recoil" (K < 0.67) and, on the USP slides, "the 1 ergo does NOT out weigh the
            recoil decrease" of 2 (K > 0.5); 0.58 is the middle. Muzzle devices and suppressors are recoil devices:
            K_MUZZLE = 1.5. Being linear, it also makes a part with dreadful ergonomics and great recoil "niche": it
            never ranks high however good the recoil is.
  peers   = parts of the same type that fit the same gun (share a slot). A pistol grip is ranked for its pistols; a
            foregrip that fits thirty guns is ranked against everything those guns take. A rail counts as part of what
            it is bolted to, so M-LOK, KeyMod and Picatinny foregrips for the same handguard are peers.
  behind  = how far its points sit behind the best of its peers, measured in the PEERS' own spread (best minus worst
            of them), never narrower than PEER_SPAN_FLOOR of its type's normal spread (5th to 98th percentile of the
            type's points). Until 2026-12-16 it was the type's spread alone, and the 42 AR-15 stocks, 30 of them within
            6 points, all came out B: one letter was ~7 points wide because every stock in the game set the scale.
            Trey: "If nothing belongs in F, then what's the point of 100 B's". The floor keeps a tight group of near
            twins from being stretched across the whole scale.
  score   = PEER_WEIGHT * (1 - behind) + (1 - PEER_WEIGHT) * (where it sits in its whole type). The second half keeps
            the best part of a weak group from being an S (the Saiga-9 brake). A part that is the only option for
            its gun has no peers and is judged on its type alone.
  grade   = 6 - GRADE_K * (1 - score) on S=6 ... D=2, rounded to the nearest third of a letter (+ / -); below 1.5 is F.
            S+ = the single best of a whole type, well past its top. A group with no bad parts gets no F: the type
            half of the score still says how good the group is.
Then three of his rules:
  - the best recoil reducer for a gun is never below A- (an A), unless its ergonomics make it niche (points below the
    middle of its peers);
  - an ADAPTER (a part that only passes a slot through: stock adapters, buffer tubes, thread adapters) is ranked
    against adapters, never against the stocks or muzzles it carries; the only adapter for a gun is at least A-;
  - a part that UNLOCKS a suppressor or a stock on a gun is UNLOCK_BONUS (two) letters higher (Trey, 2026-12-14:
    a Glock thread adapter "would be worth +2 letter grades. so let's start with that as an assumption on other parts
    that are similar"). Found from the game's own slot tree, gun by gun: for each slot on a gun, the parts that open
    a way to a suppressor or a stock, when only a few of that slot's parts do (at most UNLOCK_MAX_ROUTES, and not all
    of them, UNLOCK_MAX_SHARE at most), and only where that slot cannot take the suppressor or stock directly (an AK's
    muzzle slot takes suppressors, so a brake that also takes one unlocks nothing). On the Glock 17 that is the three
    threaded barrels; the two stock barrels cannot take a suppressor.
Barrels are judged on more than ergonomics and recoil, and only coarsely (Trey, 2026-12-14: "mostly we want to see if
a barrel sucks, is good, or is amazing"): against the other barrels for the same gun, a blend of BARREL_STATS
(ergonomics, bullet speed, accuracy, recoil, wear and heat) gives S (amazing), B (good) or D (sucks).
`all` is the rank against the whole type for every gun (his "rank vs all guns"), kept for the panel's switch.

True rank: see ranks(). No price, no alternative, or a pinned rank: the true rank is the stat rank.

`python modrank.py` downloads the game's item templates (free, no key) and writes cache/modstats.json. Run it
once per new PC and again after a wipe. The same snapshot lists every backpack, rig and secure container by the
game's own class, because the price feed only knows the ones that have a price."""
import json
import pathlib
import re
import statistics
import sys

import requests

HERE = pathlib.Path(__file__).parent
OUT = HERE / "cache" / "modstats.json"
# 5.0x-dev carries the live game's mod stats; 4.1x-dev still had the old ones (an AK battle grip at +12 ergonomics
# where the game shows +3), which ranked identical parts A and D (Trey, 2026-12-14).
RAW = ("https://raw.githubusercontent.com/SP-Tushonka/server-csharp/5.0x-dev/Libraries/"
       "SPTushonka.Server.Assets/SPT_Data/database")
LFS = "https://lfs.sp-tushonka.com/sp-tushonka/server-csharp/objects"
UA = {"User-Agent": "astral-project-eftscan (personal item scanner)"}

K_ERGO, K_MUZZLE = 0.58, 1.5
MUZZLE_CLASSES = {"FlashHider", "MuzzleCombo", "Silencer"}
PEER_WEIGHT = 0.6
PEER_SPAN_FLOOR = 0.5   # a peer group's spread counts as at least this share of its type's spread
GRADE_K = 5.0           # grade = 6 - GRADE_K * (1 - score): one letter per 0.2 of score
SCORE_CAP = 1.06        # past the top of its type a part is an S, never more (S+ is its own rule)
S_PLUS_SCORE = 1.08
LOW_PCT, HIGH_PCT = 0.05, 0.98
# Slots that matter: a part passing one of these through is an adapter. Unlocks count only for a suppressor or a
# stock, the two Trey named; a spare rail for a foregrip is not worth a letter.
KEY_SLOTS = {"mod_muzzle", "mod_stock", "mod_pistol_grip", "mod_handguard", "mod_barrel", "mod_foregrip"}
UNLOCK_TARGETS = {"Silencer": "suppressor", "Stock": "stock"}
UNLOCK_MAX_ROUTES = 3
UNLOCK_MAX_SHARE = 0.6   # Glock 17: 3 of 5 barrels are threaded (an unlock); Mosin: 3 of 4 are (just normal there)
UNLOCK_BONUS = 2
RAIL_CLASS = "Mount"      # rails, rail segments and scope mounts: see build()
HOST_KEY = 1_000_000      # fit numbers at or above this are "can go on host N" (through rails), below are slots
# Barrels: (stat, +1 when higher is better / -1 when lower is, weight). CenterOfImpact is the barrel's accuracy in MOA.
BARREL_STATS = [("e", 1, 0.3), ("vel", 1, 0.25), ("coi", -1, 0.25), ("rr", 1, 0.1), ("dur", -1, 0.05),
                ("heat", -1, 0.05)]
BARREL_CUTS = [(0.65, "S"), (0.35, "B")]   # amazing, good; below is D (sucks)
ADAPTER_MAX = (2, 3)   # an adapter does little itself: at most this much ergonomics and recoil either way
ALT_LETTERS = 2   # an alternative may be at most this many letters worse (his example: an S+ against A's)
LETTERS = [(9.5, "S"), (8.5, "A"), (7.5, "B"), (6.5, "C"), (5.5, "D")]   # his 1-10 hand ranks -> letters
# Thirds of a letter (Trey, 2026-12-16: "a spread between c to S using + or - ratings for small gaps"). S+ stays the
# one-of-a-kind top; there is no S+ from rounding and no F+ or F-.
ORDER = ["S+", "S", "S-", "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"]
THIRDS = 3   # ORDER steps per whole letter
CARRY_CLASSES = {"Backpack", "Vest", "MobContainer"}   # backpacks, chest rigs (armoured or not), secure containers
PRICE_STEP = 4
MAX_DROP = 2
# Mod classes whose worth is NOT ergonomics or recoil: a magazine is its capacity, a sight its optic, a light its
# modes. Ranking them on ergonomics alone would call every big magazine an F.
SKIP_CLASSES = {"Magazine", "CylinderMagazine", "SpringDrivenCylinder", "Collimator", "CompactCollimator",
                "AssaultScope", "OpticScope", "SpecialScope", "IronSight", "NightVision", "ThermalVision",
                "Flashlight", "TacticalCombo", "Bipod", "Launcher"}
# Parts whose worth is what they ENABLE, not their stats (Trey's sheet, 2026-12-10): rank = true rank = this.
PINS = {
    "6719023b612cc94b9008e78c": "S+",   # AA-12 stock assembly (TerraGroup): his top of the whole sheet
    "66ffc20ba73a7bce3d0b45ab": "A",    # FN SCAR Vltor RE-SCAR Stock Adapter (Patriot Brown): enables AR stocks
}


def letter(rank10):
    for cut, name in LETTERS:
        if rank10 >= cut:
            return name
    return "F"


def drop(name, letters):
    if name == "S+" and letters:
        return drop("S", letters - 1)   # S+ is a whole letter over S, not a third
    return ORDER[min(len(ORDER) - 1, ORDER.index(name) + letters * THIRDS)]


def value(name):
    """S = 6, A = 5 ... D = 2, each + or - a third; S+ a third over S, F 1."""
    return {"S+": 6 + 1 / THIRDS, "F": 1}.get(name, 6 - (ORDER.index(name) - 1) / THIRDS)


def grade_name(g):
    """A grade on S=6 ... D=2 to the nearest third of a letter; below 1.5 is an F. Never S+ (that is its own rule)."""
    if g < 1.5:
        return "F"
    return ORDER[1 + max(0, min(len(ORDER) - 3, round((6 - g) * THIRDS)))]


def true_rank(name, price, alt_price):
    """`name` lowered one letter for every PRICE_STEP times the alternative's price (MAX_DROP at most)."""
    if not price or not alt_price or price <= alt_price:
        return name
    steps, ratio = 0, price / alt_price
    while ratio >= PRICE_STEP and steps < MAX_DROP:
        steps, ratio = steps + 1, ratio / PRICE_STEP
    return drop(name, steps)


def _pct(vals, q):
    v = sorted(vals)
    k = (len(v) - 1) * q
    lo = int(k)
    hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (k - lo)


def _get(url):
    text = requests.get(url, headers=UA, timeout=120).text
    if text.startswith("version https://git-lfs"):
        oid = text.split("oid sha256:")[1].split()[0]
        r = requests.get(f"{LFS}/{oid}", headers=UA, timeout=300)
        r.raise_for_status()
        return r.json()
    return json.loads(text)


def _is_under(items, iid, root):
    while iid:
        iid = items.get(iid, {}).get("_parent")
        if iid == root:
            return True
    return False


def _kind(slot_name):
    """mod_stock_000 and mod_stock are the same kind of slot; the game also spells a few two ways."""
    k = re.sub(r"(_\d+)+$", "", slot_name or "")
    return {"mod_pistolgrip": "mod_pistol_grip", "mod_reciever": "mod_receiver"}.get(k, k)


def _barrel_stat(m, k):
    return {"e": m["e"], "rr": -m["r"]}.get(k, (m.get("x") or {}).get(k, 0))


def _barrel_score(m, pool):
    """0..1: where a barrel's stats sit among `pool`, blended by BARREL_STATS. A stat they all share counts as middle."""
    total = 0.0
    for k, sign, w in BARREL_STATS:
        vals = [_barrel_stat(o, k) * sign for o in pool]
        lo, hi = min(vals), max(vals)
        total += w * (0.5 if hi - lo < 1e-9 else (_barrel_stat(m, k) * sign - lo) / (hi - lo))
    return total


def _barrel_letter(score):
    return next((name for cut, name in BARREL_CUTS if score >= cut), "D")


def assign(mods):
    """Give every part its rank (see the top of this file). `mods` needs c, e, r, fit, adapter, unlock per part."""
    v = {i: m["e"] + (K_MUZZLE if m["c"] in MUZZLE_CLASSES else K_ERGO) * -m["r"] for i, m in mods.items()}
    groups, by_slot = {}, {}
    for i, m in mods.items():
        groups.setdefault((m["c"], m["adapter"]), []).append(i)
        for k in m["fit"]:
            by_slot.setdefault(k, []).append(i)
    yard = {g: (_pct([v[i] for i in ids], LOW_PCT), _pct([v[i] for i in ids], HIGH_PCT)) for g, ids in groups.items()}
    top = {g: max(v[i] for i in ids) for g, ids in groups.items()}
    for i, m in mods.items():
        g = (m["c"], m["adapter"])
        peers = {j for k in m["fit"] for j in by_slot[k] if (mods[j]["c"], mods[j]["adapter"]) == g} | {i}
        if m["c"] == "Barrel":
            score = _barrel_score(m, [mods[j] for j in peers]) if len(peers) > 1 else 0.5
            idx = ORDER.index(_barrel_letter(score))
            if m["unlock"]:
                idx = max(1, idx - UNLOCK_BONUS * THIRDS)
            m.update(v=round(score, 3), s=round(score, 3), n=len(peers), rank=ORDER[idx],
                     all=_barrel_letter(_barrel_score(m, [mods[j] for j in groups[g]])))
            continue
        lo, hi = yard[g]
        span = max(hi - lo, 1.0)
        whole = min(1.15, max(0.0, (v[i] - lo) / span))
        pv = [v[j] for j in peers]
        if len(peers) > 1:
            peer_span = max(max(pv) - min(pv), PEER_SPAN_FLOOR * span)
            score = PEER_WEIGHT * (1 - (max(pv) - v[i]) / peer_span) + (1 - PEER_WEIGHT) * whole
        else:
            score = whole
        g6 = 6 - GRADE_K * (1 - min(SCORE_CAP, score))
        if len(peers) > 1 and -m["r"] > 0 and -m["r"] >= max(-mods[j]["r"] for j in peers) \
                and v[i] >= statistics.median(pv):
            g6 = max(g6, value("A-"))
        if m["adapter"] and len(peers) == 1:
            g6 = max(g6, value("A-"))
        if m["unlock"]:
            g6 = min(6, g6 + UNLOCK_BONUS)
        rank = grade_name(g6)
        if not m["adapter"] and score > S_PLUS_SCORE and v[i] >= top[g]:
            rank = "S+"
        m.update(v=round(v[i], 2), s=round(score, 3), n=len(peers), rank=rank,
                 all=grade_name(6 - GRADE_K * (1 - min(SCORE_CAP, whole))))
    return mods


def _unlocks(items, host_slots):
    """{part: {"suppressor", "stock"}}: for every slot on every gun that cannot take a suppressor or a stock itself,
    the parts that open a way to one (through their own slots, a few levels deep) when only a few of its parts do."""
    weapon_root = next((i for i, t in items.items() if t.get("_name") == "Weapon" and t.get("_type") == "Node"), None)
    cls_of = lambda i: items.get(items.get(i, {}).get("_parent"), {}).get("_name")
    memo = {}

    def reach(part, depth=3):
        if (part, depth) not in memo:
            out = set()
            if depth:
                for allowed in host_slots.get(part, ()):
                    for a in allowed:
                        out.add(cls_of(a))
                        out |= reach(a, depth - 1)
            memo[(part, depth)] = out
        return memo[(part, depth)]
    found = {}
    for w, t in items.items():
        if t.get("_type") != "Item" or not weapon_root or not _is_under(items, w, weapon_root):
            continue
        for allowed in host_slots.get(w, ()):
            for target, what in UNLOCK_TARGETS.items():
                if any(cls_of(c) == target for c in allowed):
                    continue      # the slot takes the suppressor or stock itself: nothing here unlocks it
                routes = [c for c in allowed if target in reach(c)]
                if routes and len(routes) <= min(UNLOCK_MAX_ROUTES, UNLOCK_MAX_SHARE * len(allowed)):
                    for c in routes:
                        found.setdefault(c, set()).add(what)
    return found


def build(items, handbook_ids):
    """The snapshot from the game's templates. Pure, so the tests can feed it."""
    children = {}
    for iid, t in items.items():
        if t.get("_parent"):
            children.setdefault(t["_parent"], []).append(iid)
    mod_root = next(i for i, t in items.items() if t.get("_name") == "Mod" and t.get("_type") == "Node")

    def under(node):
        out, stack = [], [node]
        while stack:
            for c in children.get(stack.pop(), ()):
                (out.append(c) if items[c].get("_type") == "Item" else stack.append(c))
        return out

    mods = {}
    for iid in under(mod_root):
        t = items[iid]
        cls = items.get(t["_parent"], {}).get("_name", "")
        if iid not in handbook_ids or cls in SKIP_CLASSES:
            continue
        p = t.get("_props") or {}
        mods[iid] = {"c": cls, "e": p.get("Ergonomics") or 0, "r": p.get("Recoil") or 0,
                     "gives": sorted({_kind(s.get("_name")) for s in p.get("Slots") or []}), "fit": set(), "fills": set()}
        if cls == "Barrel":
            mods[iid]["x"] = {"vel": p.get("Velocity") or 0, "coi": p.get("CenterOfImpact") or 0,
                              "dur": p.get("DurabilityBurnModificator") or 1, "heat": p.get("HeatFactor") or 1}

    # Which slots each part fits: a slot's filter names items OR whole mod classes (every item under that node).
    # A filter naming a node outside the mods (one build-slot entry accepts "CompoundItem", i.e. everything) would
    # make every part fit every gun, so only mod-class nodes count.
    mod_nodes = {mod_root} | {i for i, t in items.items() if t.get("_type") == "Node" and _is_under(items, i, mod_root)}
    slots, host_slots = [], {}
    for host, t in items.items():
        for slot in (t.get("_props") or {}).get("Slots") or []:
            allowed = set()
            for f in ((slot.get("_props") or {}).get("filters") or [{}])[0].get("Filter") or []:
                if items.get(f, {}).get("_type") == "Node":
                    if f in mod_nodes:
                        allowed.update(under(f))
                else:
                    allowed.add(f)
            host_slots.setdefault(host, []).append(allowed)
            takers = sorted(a for a in allowed if a in mods)
            for a in takers:
                mods[a]["fit"].add(len(slots))
                mods[a]["fills"].add(_kind(slot.get("_name")))
            slots.append(takers)
    # A rail is part of whatever it is bolted to: a part on a rail also counts as fitting the rail's own host, so an
    # M-LOK foregrip and a Picatinny one that both go on the same handguard are peers. Without it the M-LOK AFG (8
    # M-LOK peers) was an S and the plain AFG, same +8 ergonomics, a B (Trey, 2026-12-16: "identical stats why are
    # they ranked different"). Rails themselves keep their own peers.
    hosts_of = {}
    for host, slot_list in host_slots.items():
        for allowed in slot_list:
            for a in allowed:
                hosts_of.setdefault(a, set()).add(host)
    host_no = {h: HOST_KEY + n for n, h in enumerate(sorted(host_slots))}

    def ends(part, depth=3):
        out = set()
        for h in hosts_of.get(part, ()):
            if depth and items.get(items.get(h, {}).get("_parent"), {}).get("_name") == RAIL_CLASS:
                out |= ends(h, depth - 1)
            else:
                out.add(h)
        return out
    for i, m in mods.items():
        if m["c"] != RAIL_CLASS:
            m["fit"] |= {host_no[h] for h in ends(i)}
    for m in mods.values():
        m["adapter"] = (bool(set(m["gives"]) & m["fills"] & KEY_SLOTS)
                        and abs(m["e"]) <= ADAPTER_MAX[0] and abs(m["r"]) <= ADAPTER_MAX[1])
    unlocks = _unlocks(items, host_slots)
    for i, m in mods.items():
        m["unlock"] = sorted(unlocks.get(i, ()))
    mods = {i: m for i, m in mods.items() if m["e"] or m["r"] or m["adapter"] or m["unlock"]}
    assign(mods)
    for m in mods.values():
        m["fit"] = sorted(m["fit"])
        del m["fills"], m["gives"]
    carry = sorted(i for i, t in items.items()
                   if t.get("_type") == "Item" and items.get(t.get("_parent"), {}).get("_name") in CARRY_CLASSES)
    return {"v": 5, "params": {"kErgo": K_ERGO, "kMuzzle": K_MUZZLE, "peerWeight": PEER_WEIGHT,
                               "peerSpanFloor": PEER_SPAN_FLOOR, "gradeK": GRADE_K, "unlockBonus": UNLOCK_BONUS, "barrelStats": BARREL_STATS,
                               "pct": [LOW_PCT, HIGH_PCT], "priceStep": PRICE_STEP, "maxDrop": MAX_DROP},
            "mods": mods, "carry": carry}


_cache = {}


def load():
    """The snapshot, or {} when `python modrank.py` has not been run on this PC (then no ranks show)."""
    if "snap" not in _cache:
        _cache["snap"] = json.loads(OUT.read_text(encoding="utf8")) if OUT.exists() else {}
    return _cache["snap"]


def is_carry(iid):
    if "carry" not in _cache:
        _cache["carry"] = set(load().get("carry", ()))
    return iid in _cache["carry"]


def ranks(ids, price_of, snap=None):
    """{id: (rank, true rank)} for the scanned ids that are ranked mods. `price_of(id)` is the market price the
    scan uses (None when there is none).

    Alternatives (Trey, 2026-12-14): the same type of part that fits the same gun (shares a slot), is cheaper, and
    is at most ALT_LETTERS letters worse; an adapter only against adapters. A muzzle for an AR-15 is never compared
    with a shotgun's. Every PRICE_STEP times an alternative's price costs a letter (two at most), and against a
    WORSE alternative the true rank never falls below that alternative's own letter: an S+ at 1,000,000 among A's at
    100,000 is an S."""
    mods = (snap if snap is not None else load()).get("mods", {})
    out = {}
    for iid in ids:
        if iid in PINS:
            out[iid] = (PINS[iid], PINS[iid])
            continue
        m = mods.get(iid)
        if not m:
            continue
        slots, mine, me = set(m["fit"]), price_of(iid), ORDER.index(m["rank"])
        worst = m["rank"]
        if slots and mine:
            for oid, o in mods.items():
                gap = ORDER.index(o["rank"]) - me
                if (oid == iid or o["c"] != m["c"] or o.get("adapter") != m.get("adapter")
                        or gap > ALT_LETTERS * THIRDS or not slots.intersection(o["fit"])):
                    continue
                p = price_of(oid)
                if not p or p >= mine:
                    continue
                t = true_rank(m["rank"], mine, p)
                if gap > 0 and ORDER.index(t) > ORDER.index(o["rank"]):
                    t = o["rank"]
                if ORDER.index(t) > ORDER.index(worst):
                    worst = t
        out[iid] = (m["rank"], worst)
    return out


def rank_all(iid):
    """The rank against the whole type for every gun (the panel's 'rank vs all guns' switch)."""
    return load().get("mods", {}).get(iid, {}).get("all")


def label(rank, true):
    return f"{rank}/{true}"


if __name__ == "__main__":
    print("downloading the game's item templates (about 20 MB) ...")
    items = _get(f"{RAW}/templates/items.json")
    handbook = _get(f"{RAW}/templates/handbook.json")
    snap = build(items, {h["Id"] for h in handbook["Items"]})
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(snap), encoding="utf8")
    counts = {}
    for m in snap["mods"].values():
        counts[m["rank"]] = counts.get(m["rank"], 0) + 1
    print(f"wrote {OUT} - {len(snap['mods'])} ranked mods:", {k: counts.get(k, 0) for k in ORDER})
    sys.exit(0)
