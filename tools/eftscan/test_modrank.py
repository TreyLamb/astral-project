"""Mod ranks: the formula agrees with Trey's own hand ranks (rank_training.json: round 1 on one scale, round 3 gun by
gun), his rules hold (adapters apart, unlocks, the best recoil part never below A-, a weak group's best is not an S),
S+ stays rare, the pins hold, and the true rank follows his price rule (an S+ at 1,000,000 among A's at 100,000 is
an S)."""
import collections
import json
import pathlib

import modrank

HERE = pathlib.Path(__file__).parent
snap = modrank.load()
training = json.loads((HERE / "rank_training.json").read_text(encoding="utf8"))
# His letters judge the stats his sheets showed, which were the pre-rework numbers; judge the formula on those.
seen = modrank.assign(json.loads((HERE / "rank_training_pool.json").read_text(encoding="utf8"))["mods"])
NUM = {"S+": 7, "S": 6, "A": 5, "B": 4, "C": 3, "D": 2, "F": 1}   # HIS letters
V = modrank.value                                                  # the formula's, with thirds


def his(x):
    """His letters carry + and - (A+, S-): a third of a letter."""
    x = str(x).strip()
    if x in NUM:
        return NUM[x]
    return NUM[x[:-1]] + (0.33 if x.endswith("+") else -0.33)


def test_agrees_with_his_round_1():
    rows = [(NUM[modrank.letter(r["trey"])], seen[r["id"]]) for r in training["ranks"]
            if r["id"] not in modrank.PINS and r["id"] in seen]
    within = sum(abs(V(m["rank"]) - y) <= 1 for y, m in rows)
    assert len(rows) >= 36 and within >= 28, f"round 1 within one letter: {within}/{len(rows)}"
    print(f"ok  test_agrees_with_his_round_1  ({within}/{len(rows)} within one letter; he ranked these on one scale)")


def test_agrees_with_his_round_3_gun_by_gun():
    rows = [(his(r["trey"]), seen[r["id"]], r["name"]) for r in training["round3"]
            if r["trey"] not in (None, "=") and r["id"] in seen]
    off = [(n, m["rank"], y) for y, m, n in rows if abs(V(m["rank"]) - y) > 1]
    assert len(rows) == 25 and len(off) <= 1, off
    print(f"ok  test_agrees_with_his_round_3_gun_by_gun  ({len(rows) - len(off)}/{len(rows)} within one letter)")


def test_his_round_3_orderings():
    r = {x["name"]: seen[x["id"]] for x in training["round3"] if x["id"] in seen}
    usp = ["HK USP Elite .45 ACP pistol slide", "HK USP Expert .45 ACP pistol slide", "HK USP .45 ACP pistol slide"]
    assert r[usp[0]]["v"] > r[usp[1]]["v"] > r[usp[2]]["v"], "the recoil slide beats one point of ergonomics"
    assert V(r["HK USP Elite .45 ACP pistol slide"]["rank"]) >= V("A-")
    assert r["Saiga-9 9x19 muzzle brake-compensator"]["rank"] not in ("S", "S+"), "a weak group's best is not an S"
    assert r["SIG Sauer Collapsing/Telescoping Stock"]["v"] > r["MPX/MCX Maxim Defense CQB stock"]["v"], \
        "-2 ergo is not worth +3 recoil"
    for adapter in ("SIG Sauer Folding Knuckle Stock Adapter", "SIG Sauer Locking Stock Hinge Assembly",
                    "UZI StormWerkz stock adapter"):
        assert r[adapter]["adapter"], f"{adapter} is an adapter, ranked apart from stocks"
    assert not r["SIG Sauer Collapsing/Telescoping Stock"]["adapter"]
    print("ok  test_his_round_3_orderings")


def _fake(**parts):
    mods = {i: dict({"c": "Stock", "fit": [1], "adapter": False, "unlock": []}, **p) for i, p in parts.items()}
    return modrank.assign(mods)


def test_stats_are_the_live_games():
    """Trey's 2026-12-14 screenshot: the AK TangoDown and AR-15 HK Beavertail battle grips are both +3 / -1 in the
    game, and so are the Magpul RVG and RTM Pillau foregrips at +4 / -1, but the old data ranked them A vs D."""
    if not snap:
        return
    m = snap["mods"]
    ak, ar = m["628c9ab845c59e5b80768a81"], m["5bb20e0ed4351e3bac1212dc"]
    rvg, pillau = m["5fce0cf655375d18a253eff0"], m["648067db042be0705c0b3009"]
    assert (ak["e"], ak["r"]) == (ar["e"], ar["r"]) == (3, -1), "stale game data: rebuild from the live branch"
    assert (rvg["e"], rvg["r"]) == (pillau["e"], pillau["r"]) == (4, -1)
    assert rvg["rank"] == pillau["rank"], "same stats, same guns: same rank"
    assert abs(V(ak["rank"]) - V(ar["rank"])) <= 1, "same stats on different guns: one letter at most"
    print("ok  test_stats_are_the_live_games")


def test_identical_parts_for_the_same_guns_rank_the_same():
    if not snap:
        return
    m = snap["mods"]
    seen_as = {}
    for i, x in m.items():
        key = (x["c"], x["adapter"], x["e"], x["r"], tuple(sorted(x["fit"])), bool(x["unlock"]), json.dumps(x.get("x")))
        seen_as.setdefault(key, set()).add(x["rank"])
    clash = {k: v for k, v in seen_as.items() if len(v) > 1}
    assert not clash, list(clash.items())[:5]
    print("ok  test_identical_parts_for_the_same_guns_rank_the_same")


def test_a_rail_mounted_part_and_a_direct_one_with_the_same_stats_rank_the_same():
    """Trey, 2026-12-16: the Magpul AFG (Picatinny) and AFG M-LOK are both +8 ergonomics and go on the same
    handguards, but were ranked B and S because M-LOK foregrips were only compared with each other."""
    if not snap:
        return
    m = snap["mods"]
    afg = {"588226d124597767ad33f787": "AFG", "57cffb66245977632f391a99": "AFG M-LOK black",
           "57cffcd624597763133760c5": "AFG M-LOK FDE"}
    assert len({(m[i]["e"], m[i]["r"]) for i in afg}) == 1, {afg[i]: (m[i]["e"], m[i]["r"]) for i in afg}
    assert len({m[i]["rank"] for i in afg}) == 1, {afg[i]: m[i]["rank"] for i in afg}
    print(f"ok  test_a_rail_mounted_part_and_a_direct_one_with_the_same_stats_rank_the_same  (all {m[next(iter(afg))]['rank']})")


def test_his_ar_stock_calls_and_a_real_spread():
    """Trey, 2026-12-16, on scan 20261216-200140: "anything like #16, 8,- move to C / anything like 6, anything that is
    a B basically, 11 ergo, change to B-" and "If nothing belongs in F, then what's the point of 100 B's". All six
    were B (30 of 42 AR-15 stocks were). Each must land within a third of his call, none of them below C-, and grades
    across all mods must use the + and - steps instead of piling into whole letters."""
    if not snap:
        return
    m = snap["mods"]
    his_calls = {"602e620f9b513876d4338d9a": ("GL-CORE", "B-"), "5bb20e70d4351e0035629f8f": ("Slim Line", "B-"),
                 "5fbbaa86f9986c4cff3fe5f6": ("DS150", "B-"), "5d135e83d7ad1a21b83f42d8": ("CTR", "B-"),
                 "58d2947686f774485c6a1ee5": ("MOE OD", "C"), "55d4ae6c4bdc2d8b2f8b456e": ("M4SS", "C")}
    got = {name: m[i]["rank"] for i, (name, _) in his_calls.items()}
    off = {name: (got[name], want) for i, (name, want) in his_calls.items() if abs(V(got[name]) - V(want)) > 0.34}
    assert not off, off
    scan_stocks = ["5a9eb32da2750c00171b3f9c", "606587d11246154cad35d635", "6529370c405a5f51dd023db8",
                   "6a15bfa58d059ca69c0a78c0"] + list(his_calls)
    assert min(V(m[i]["rank"]) for i in scan_stocks) >= V("C-"), "none of these stocks is bad"
    by = collections.Counter(x["rank"] for x in m.values() if x["c"] != "Barrel")
    steps = sum(1 for r in by if r.endswith(("+", "-")) and r != "S+")
    assert steps == 9, by   # S-, A+, A-, B+, B-, C+, C-, D+ and D- all in use
    biggest = max(by.values()) / sum(by.values())
    assert biggest < 0.15, f"one grade holds {biggest:.0%} of all mods: {by.most_common(3)}"
    print(f"ok  test_his_ar_stock_calls_and_a_real_spread  ({got}; largest grade {biggest:.0%})")


def test_glock_threaded_barrels_unlock_a_suppressor():
    if not snap:
        return
    ids = {"5a6b5ed88dc32e000c52ec86": "SAI", "5a6b5b8a8dc32e001207faf3": "Lone Wolf AlphaWolf",
           "5a6b5e468dc32e001207faf5": "Double Diamond"}
    plain = "5a6b5f868dc32e000a311389"   # Glock 17 9x19 114mm barrel: cannot take a suppressor
    found = [i for i in ids if i in snap["mods"]]
    assert found and all("suppressor" in snap["mods"][i]["unlock"] for i in found), \
        {i: snap["mods"].get(i, {}).get("unlock") for i in ids}
    if plain in snap["mods"]:
        assert not snap["mods"][plain]["unlock"]
    print(f"ok  test_glock_threaded_barrels_unlock_a_suppressor  ({len(found)} threaded barrels)")


def test_barrels_are_amazing_good_or_sucks():
    if not snap:
        return
    letters = {m["rank"] for m in snap["mods"].values() if m["c"] == "Barrel" and not m["unlock"]}
    assert letters <= {"S", "B", "D"}, letters
    print("ok  test_barrels_are_amazing_good_or_sucks")


def test_his_rules_on_made_up_parts():
    # the best recoil reducer for a gun is never below A- unless its ergonomics make it niche
    got = _fake(**{f"e{i}": {"e": 10 + i, "r": -2} for i in range(6)}, recoil={"e": 11, "r": -12},
                niche={"e": -40, "r": -30})
    assert V(got["recoil"]["rank"]) >= V("A-"), got["recoil"]
    assert V(got["niche"]["rank"]) <= V("D+"), "dreadful ergonomics and great recoil is niche: never high"
    # an unlock is worth UNLOCK_BONUS letters; an adapter is ranked among adapters only
    base = _fake(a={"e": 5, "r": -3}, b={"e": 8, "r": -3}, c={"e": 2, "r": -3})
    plus = _fake(a={"e": 5, "r": -3, "unlock": ["mod_muzzle"]}, b={"e": 8, "r": -3}, c={"e": 2, "r": -3})
    assert abs(V(plus["a"]["rank"]) - min(6, V(base["a"]["rank"]) + modrank.UNLOCK_BONUS)) < 1e-9, (base["a"], plus["a"])
    alone = _fake(s1={"e": 15, "r": -20}, s2={"e": 5, "r": -10}, ad={"e": -2, "r": 0, "adapter": True})
    assert alone["ad"]["n"] == 1 and V(alone["ad"]["rank"]) >= V("A-"), "the only adapter for a gun is at least A-"
    # a muzzle device is a recoil device
    muz = _fake(**{f"m{i}": {"c": "FlashHider", "e": -(i % 4), "r": -(2 + i % 11)} for i in range(30)},
                brake={"c": "FlashHider", "e": -4, "r": -11}, cap={"c": "FlashHider", "e": 0, "r": -2})
    assert muz["brake"]["v"] > muz["cap"]["v"]
    print("ok  test_his_rules_on_made_up_parts")


def test_s_plus_is_rare():
    if not snap:
        return
    per_class = collections.Counter(m["c"] for m in snap["mods"].values() if m["rank"] == "S+")
    total = len(snap["mods"])
    assert sum(per_class.values()) <= max(10, total // 100), per_class
    print(f"ok  test_s_plus_is_rare  ({sum(per_class.values())} of {total}: {dict(per_class)})")


def test_pins_win():
    got = modrank.ranks(list(modrank.PINS), lambda _i: 1_000_000, snap)
    assert got == {i: (p, p) for i, p in modrank.PINS.items()}
    print("ok  test_pins_win")


def test_true_rank_price_rule():
    assert modrank.true_rank("S+", 1_000_000, 100_000) == "S"      # his example: 10x = one letter
    assert modrank.true_rank("A", 300_000, 100_000) == "A"         # under 4x: no change
    assert modrank.true_rank("A", 1_600_000, 100_000) == "C"       # 16x: two letters
    assert modrank.true_rank("B-", 500_000, 100_000) == "C-"       # a third-letter grade keeps its third
    assert modrank.true_rank("A", 99_000_000, 1) == "C"            # never more than two
    assert modrank.true_rank("F", 1_000_000, 1_000) == "F"         # nothing below F
    assert modrank.true_rank("B", None, 100) == "B" and modrank.true_rank("B", 500, None) == "B"
    print("ok  test_true_rank_price_rule")


def test_alternatives_must_fit_the_same_slot():
    fake = {"mods": {
        "x": {"c": "Stock", "s": 9.0, "rank": "A", "fit": [1]},
        "same_slot": {"c": "Stock", "s": 8.0, "rank": "B", "fit": [1, 2]},
        "other_gun": {"c": "Stock", "s": 9.5, "rank": "S", "fit": [7]},
        "much_worse": {"c": "Stock", "s": 6.0, "rank": "D", "fit": [1]},
        "other_type": {"c": "Handguard", "s": 9.5, "rank": "S", "fit": [1]},
    }}
    price = {"x": 800_000, "same_slot": 100_000, "other_gun": 1_000, "much_worse": 10, "other_type": 10}
    assert modrank.ranks(["x"], price.get, fake) == {"x": ("A", "B")}   # 8x the same-slot part: one letter
    del price["same_slot"]
    assert modrank.ranks(["x"], price.get, fake) == {"x": ("A", "A")}   # other gun, other type, 3 letters worse: no
    print("ok  test_alternatives_must_fit_the_same_slot")


def test_true_rank_against_alternatives():
    def run(me, alts):
        mods = {"x": {"c": "Stock", "s": 0, "rank": me[0], "fit": [1]}}
        price = {"x": me[1]}
        for n, (rank, p) in enumerate(alts):
            mods[f"a{n}"] = {"c": "Stock", "s": 0, "rank": rank, "fit": [1]}
            price[f"a{n}"] = p
        return modrank.ranks(["x"], price.get, {"mods": mods})["x"][1]
    assert run(("S+", 1_000_000), [("A", 100_000)] * 3) == "S"         # his example
    assert run(("A", 1_600_000), [("A", 100_000)]) == "C"              # an equal part at 1/16: two letters
    assert run(("A", 1_600_000), [("B", 100_000)]) == "B"              # never below a WORSE alternative's letter
    assert run(("B", 16_969), [("C", 13_333), ("B", 18_990)]) == "B"  # the PWS CQB 74 among real AK brakes
    assert run(("S+", 1_000_000), [("F", 10)]) == "S+"                 # a junk part is not an alternative
    assert run(("A", 50_000), [("S", 400_000)]) == "A"                 # dearer parts never lower it
    print("ok  test_true_rank_against_alternatives")


def test_a_catch_all_slot_does_not_make_everything_fit():
    items = {
        "mod": {"_id": "mod", "_name": "Mod", "_type": "Node", "_parent": "root"},
        "fh": {"_id": "fh", "_name": "FlashHider", "_type": "Node", "_parent": "mod"},
        "any": {"_id": "any", "_name": "CompoundItem", "_type": "Node", "_parent": "root"},
        "ak": {"_id": "ak", "_type": "Item", "_parent": "fh", "_props": {"Ergonomics": -1, "Recoil": -12}},
        "nine": {"_id": "nine", "_type": "Item", "_parent": "fh", "_props": {"Ergonomics": -2, "Recoil": -6}},
        "gun": {"_id": "gun", "_type": "Item", "_parent": "root", "_props": {"Slots": [
            {"_name": "mod_muzzle", "_props": {"filters": [{"Filter": ["ak"]}]}}]}},
        "build": {"_id": "build", "_type": "Item", "_parent": "root", "_props": {"Slots": [
            {"_name": "BuildSlot", "_props": {"filters": [{"Filter": ["any"]}]}}]}},
    }
    mods = modrank.build(items, {"ak", "nine"})["mods"]
    assert mods["ak"]["fit"] and not set(mods["ak"]["fit"]) & set(mods["nine"]["fit"]), mods
    print("ok  test_a_catch_all_slot_does_not_make_everything_fit")


def test_letters_only_from_the_scale():
    if not snap:
        return
    assert {m["rank"] for m in snap["mods"].values()} <= set(modrank.ORDER)
    print("ok  test_letters_only_from_the_scale")


if __name__ == "__main__":
    test_agrees_with_his_round_1()
    test_agrees_with_his_round_3_gun_by_gun()
    test_his_round_3_orderings()
    test_stats_are_the_live_games()
    test_identical_parts_for_the_same_guns_rank_the_same()
    test_his_rules_on_made_up_parts()
    test_his_ar_stock_calls_and_a_real_spread()
    test_glock_threaded_barrels_unlock_a_suppressor()
    test_barrels_are_amazing_good_or_sucks()
    test_a_rail_mounted_part_and_a_direct_one_with_the_same_stats_rank_the_same()
    test_s_plus_is_rare()
    test_pins_win()
    test_true_rank_price_rule()
    test_alternatives_must_fit_the_same_slot()
    test_true_rank_against_alternatives()
    test_a_catch_all_slot_does_not_make_everything_fit()
    test_letters_only_from_the_scale()
