"""python test_dogtags.py - dog tags are priced from the level printed on them (Trey, 2026-12-16)."""
import pathlib

import cv2

import dogtags

HERE = pathlib.Path(__file__).parent


def test_the_price_is_linear_in_level():
    assert dogtags.value(1) == 459 and dogtags.value(20) == 9180 and dogtags.value(40) == 2 * dogtags.value(20)
    assert dogtags.value(10, 1) == 5355 and dogtags.value(10, 4) == dogtags.value(10, 6) == 6120


def test_the_prestige_tier_comes_from_the_picture_and_a_near_twin_takes_the_lower():
    p1 = {"id": "675dc9d37ae1a8792107ca96", "name": "Dogtag BEAR", "score": 0.99, "alts": [
        {"id": "6764207f2fa5e32733055c4a", "name": "Dogtag USEC", "score": 0.989}]}       # BEAR or USEC: same tier
    assert dogtags.prestige_of(p1) == 1
    plain_close = dict(p1, alts=[{"id": "59f32bb586f774757e1e8442", "name": "Dogtag BEAR", "score": 0.985}])
    assert dogtags.prestige_of(plain_close) == 0, "a plain tag within 0.02 of the match: price it as plain"
    plain_far = dict(p1, alts=[{"id": "59f32bb586f774757e1e8442", "name": "Dogtag BEAR", "score": 0.90}])
    assert dogtags.prestige_of(plain_far) == 1
    assert dogtags.prestige("x", "Dogtag (Prestige 3)") == 3


def test_matches_what_therapist_paid_in_his_pve_sell_window():
    # 2026-12-16, Therapist's sell window, PvE: level (tier) -> roubles, read off the screen
    paid = {(35, 0): 16065, (6, 0): 2754, (37, 0): 16983, (55, 1): 29452, (21, 1): 11245, (32, 1): 17136, (37, 2): 20757}
    for (lvl, tier), rub in paid.items():
        assert dogtags.value(lvl, tier) == rub, (lvl, tier, dogtags.value(lvl, tier), rub)


def test_the_trader_window_finds_its_tags():
    # Same screenshot: the tiles print the PRICE at the top-left, not a name, and all seven tags were dropped.
    p = HERE / "cache" / "scans" / "20261216-005112-unrecognised.png"
    if not p.exists():
        return
    import matcher
    import scanner
    res = scanner.run_scan(cv2.imread(str(p)), dict(scanner.load_config(), manual={}), matcher.Catalog(),
                           [(705, 308, 450, 68)])
    got = sorted(r["unit"] for r in res.get("rows", []))
    assert got == sorted([16065, 2754, 16983, 29452, 11245, 17136, 20757]), (res.get("error"), got)


def test_what_counts_as_a_dog_tag():
    assert dogtags.is_dogtag("Dogtag USEC") and dogtags.is_dogtag("Marked dogtag BEAR")
    assert not dogtags.is_dogtag("Dogtag case") and not dogtags.is_dogtag("Moreman's dogtag")
    assert dogtags.is_own({"name": "Dogtag BEAR", "viaLabel": "BEAR"}), "your own tag prints your faction"
    assert not dogtags.is_own({"name": "Dogtag BEAR", "viaLabel": "UKBryan1"}), "a looted tag prints a player's name"


def _scan(stamp, box, **cfg_over):
    p = HERE / "cache" / "scans" / f"{stamp}.png"
    if not p.exists():
        return None
    import matcher
    import scanner
    cfg = dict(scanner.load_config(), manual={}, **cfg_over)
    return scanner.run_scan(cv2.imread(str(p)), cfg, matcher.Catalog(), [box])


def test_his_sorting_table_reads_every_level():
    # 2026-12-16: four tags, levels 37 (plain) and 55, 32, 21 (Prestige 1), and an M855 round that is not shown.
    res = _scan("20261216-003730", (162, 217, 522, 548))
    if res is None:
        return
    tags = sorted((r["name"], r["unit"]) for r in res["rows"] if r["name"].startswith("Dog tag"))
    assert tags == [("Dog tag, level 21, Prestige 1", dogtags.value(21, 1)),
                    ("Dog tag, level 32, Prestige 1", dogtags.value(32, 1)),
                    ("Dog tag, level 37", dogtags.value(37)),
                    ("Dog tag, level 55, Prestige 1", dogtags.value(55, 1))], tags
    assert all(r["basis"] == "dogtag" for r in res["rows"] if r["name"].startswith("Dog tag"))
    assert not any("M855" in r["name"] for r in res["rows"]), "ammo is hidden by default"
    shown = _scan("20261216-003730", (162, 217, 522, 548), hide_ammo=False)
    assert any("M855" in r["name"] for r in shown["rows"]), "and comes back with Hide ammo off"


def test_your_own_tag_in_the_gear_slot_is_left_out():
    res = _scan("20261127-111015", (0, 0, 1920, 1080))
    if res is None:
        return
    assert not any(r["name"].startswith("Dog tag") for r in res["rows"]), [r["name"] for r in res["rows"]]


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("ok ", name)
