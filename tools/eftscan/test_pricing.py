"""Run: python test_pricing.py"""
import json

import prices
import scanner


def test_a_lone_lowball_and_a_scam_tail_do_not_move_the_price():
    # MRE ration pack, read off the live flea: one 21k lowball, the real stack at 38-40k, a scam tail to 90k.
    ladder = [(21111, 1), (36665, 1), (36666, 2), (37777, 1), (37995, 1), (38000, 8), (38777, 2), (39000, 2),
              (40000, 4), (41999, 3), (43800, 6), (44000, 2), (45000, 3), (89999, 1)]
    est = prices.smart_price(ladder, avg=46758, low=21111)
    assert 37000 <= est <= 40500, est           # was 21,111 by the minimum and 46,758 by the average


def test_tushonka_ignores_the_cheap_clump_and_the_tail():
    ladder = [(19999, 4), (22220, 1), (22222, 1), (23000, 9), (24000, 6), (24999, 1), (25000, 21), (420420, 1)]
    assert 22000 <= prices.smart_price(ladder, avg=37106, low=19999) <= 25000


def test_fp100_stays_near_the_real_stack_not_the_scam_average():
    ladder = [(390000, 1), (400000, 1), (411111, 1), (440000, 4), (440269, 1), (444444, 9), (449999, 4), (1500000, 5)]
    assert 435000 <= prices.smart_price(ladder, avg=472764, low=390000) <= 450000


def test_never_outside_the_lowest_listing_and_the_average():
    est = prices.smart_price([(100, 3), (200, 3), (300, 3)], avg=150, low=100)
    assert 100 <= est <= 150, est


def test_few_units_and_no_ladder_degrade_sensibly():
    assert prices.smart_price([(22000, 1), (24000, 1)], avg=23971, low=22000) == 23971 or \
        22000 <= prices.smart_price([(22000, 1), (24000, 1)], avg=23971, low=22000) <= 23971
    est = prices.smart_price([], avg=169000, low=35000)      # no ladder: 30% of the way up on a log scale
    assert 35000 < est < 169000 and est < 90000, est
    assert prices.smart_price([], avg=None, low=None) is None


def test_depth_moves_the_estimate_toward_the_lowest_listing():
    # D Size battery: three units at ~12k, then the real stack at 15.5k and a long tail up to 22k+
    ladder = [(12000, 1), (12111, 1), (12222, 1), (15500, 8), (15999, 1), (16000, 1), (18000, 6), (18997, 1),
              (18998, 2), (18999, 2), (19998, 5), (19999, 1), (20000, 2), (21000, 9), (22100, 1), (22222, 2)]
    rec = {"flea": 22579, "low": 12000, "ladder": ladder}
    d3, d8, d15 = (scanner.pick_flea(rec, "smart", d) for d in (3, 8, 15))
    assert d3 < d8 <= d15, (d3, d8, d15)
    assert d3 == 12222 and d8 == 15500, (d3, d8)


def test_a_garbled_price_cache_is_downloaded_again_not_a_crash():
    import pathlib
    import tempfile
    real_path, real_fetch = prices._path, prices._fetch
    p = pathlib.Path(tempfile.mkdtemp()) / "prices_pve.json"
    p.write_text('{"v": 12, "items": {}}}', encoding="utf8")      # the stray "}" two writers left, 2026-12-16
    prices._path = lambda mode: p
    prices._fetch = lambda mode: {"v": prices.SCHEMA, "fetchedAt": 1.0, "mode": mode, "items": {"x": {}}}
    try:
        assert prices.load("pve")["items"] == {"x": {}}
        assert json.loads(p.read_text(encoding="utf8"))["items"] == {"x": {}}, "the good copy replaced the bad one"
        assert not list(p.parent.glob("*.tmp")), "no temp file left behind"
    finally:
        prices._path, prices._fetch = real_path, real_fetch


def test_pick_flea_follows_the_setting():
    rec = {"flea": 169000, "low": 35000, "est": 52000}
    assert scanner.pick_flea(rec, "smart") == 52000
    assert scanner.pick_flea(rec, "low") == 35000
    assert scanner.pick_flea(rec, "avg") == 169000
    assert scanner.pick_flea(rec, "mid") == 102000
    assert scanner.pick_flea({"flea": 169000, "low": 35000}, "smart") == 169000   # old cache without an estimate


def test_an_empty_latest_sample_falls_back_to_the_last_one_with_offers():
    # 2026-12-16, herring at its 8,643 trader price instead of ~50k: the latest pass saw 0 offers.
    empty = {"robustAvgPrice": None, "minPrice": None, "listingCount": 0, "sampleTimeEpoch": 1000}
    seen = {"robustAvgPrice": 80079.8, "minPrice": 47777, "listingCount": 16, "sampleTimeEpoch": 900}
    assert prices._priced_sample({"latestPriceSample": empty, "lastValid30dPriceSample": seen}) is seen
    assert prices._priced_sample({"latestPriceSample": seen, "lastValid30dPriceSample": empty}) is seen
    assert prices._priced_sample({"latestPriceSample": empty}) is empty
    assert prices._priced_sample({}) == {}


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("ok ", name)
