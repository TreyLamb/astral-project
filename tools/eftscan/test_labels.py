"""python test_labels.py - the name reader's handling of two labels the OCR read as one box."""
import pathlib

import cv2
import numpy as np

import labels


class StubIndex:
    def __init__(self, names):
        self.names = {labels.norm(n) for n in names}

    def lookup(self, text):
        return {"x": 1.0} if labels.norm(text) in self.names else {}


def test_two_side_by_side_labels_read_as_one_box_are_split_at_the_gap():
    # "Chainlet HMatches" (2026-11-27): the joined text is no name, so the Chainlet was dropped from the scan.
    img = np.zeros((40, 200, 3), np.uint8)
    img[10:25, 20:90] = 220      # "Chainlet"
    img[10:25, 101:170] = 220    # "HMatches", after a dark gap at 90..100
    out = labels.split_merged([(20, 10, 170, 25, "Chainlet HMatches", 0.96)], StubIndex(["Chainlet", "HMatches"]), img)
    assert [t[4] for t in out] == ["Chainlet", "HMatches"], out
    assert 88 <= out[0][2] <= 91 and 99 <= out[1][0] <= 102, out   # each label's right edge anchors its icon
    assert out[1][2] == 170


def test_a_real_two_word_name_and_a_heading_are_left_alone():
    img = np.zeros((40, 200, 3), np.uint8)
    idx = StubIndex(["CPU fan", "CPU", "fan", "ON", "SLING"])
    keep = [(0, 0, 60, 15, "CPU fan", 0.9), (0, 20, 60, 35, "ON SLING", 0.9), (0, 0, 60, 15, "Chainlet junk", 0.9)]
    assert labels.split_merged(keep, idx, img) == keep


def test_the_real_screenshot_finds_the_chainlet():
    p = pathlib.Path(__file__).parent / "cache" / "scans" / "20261127-182633.png"
    if p.exists():
        import matcher
        cat = matcher.Catalog()
        names = {i["name"] for i in labels.detect(cv2.imread(str(p)), cat)[0]}
        assert {"Chainlet", "Hunting matches"} <= names, names


def test_look_alike_letters_fold_together():
    # The game font makes the OCR read i as l: "Sait", "Nalls", "Pllers", "Dlary", "H202" were all lost.
    assert labels.fold(labels.norm("Sait")) == labels.fold(labels.norm("Salt"))
    assert labels.fold(labels.norm("Nalls")) == labels.fold(labels.norm("Nails"))
    assert labels.fold(labels.norm("H202")) == labels.fold(labels.norm("H2O2"))
    assert labels.fold(labels.norm("Bolts")) != labels.fold(labels.norm("Belts"))


def _scan(stamp, box):
    p = pathlib.Path(__file__).parent / "cache" / "scans" / f"{stamp}.png"
    if not p.exists():
        return None
    import matcher
    import prices
    import scanner
    x, y, w, h = box
    crop = cv2.imread(str(p))[y:y + h, x:x + w].copy()
    cfg = scanner.load_config()
    cfg["manual"] = {}
    return scanner.run_scan(crop, cfg, matcher.Catalog(), None)


def test_the_cat_and_salt_screenshot():
    # 2026-11-27, "reading a cat figurine as 27?": the pocket CAT tourniquet became a Cat figurine, the "Sait"
    # can of salt a TangoDown foregrip, both open windows' titles became items whose boxes swallowed the real
    # BlackRock rig, an injector got a 1x3 box that swallowed the MRE, and one clipped sugar made both unsure.
    res = _scan("20261127-235604", (372, 66, 1122, 646))
    if res is None:
        return
    rows = {r["name"]: r for r in res["rows"]}
    assert "Cat figurine" not in rows and rows["CAT hemostatic tourniquet"]["qty"] == 2, rows.keys()
    assert "Can of white salt" in rows and not any("TangoDown" in n for n in rows)
    assert "LBT-1476A 3Day Pack (MultiCam Alpine)" not in rows, "a window title is not an item"
    assert rows["BlackRock chest rig (Gray)"]["qty"] == 1
    assert "MRE ration pack" in rows
    adr = next(i for i in res["items"] if i["name"] == "Adrenaline injector")
    assert adr["hpx"] < 80, "the injector is one cell, not a 1x3 column"
    assert rows["Pack of sugar"]["kind"] == "item" and rows["Pack of sugar"]["qty"] == 2
    assert "Bottle of hydrogen peroxide" in rows and "Pack of nails" in rows


def test_slots_still_read_a_squeezed_item_and_pick_the_right_variant():
    # The guards above must not cost real slot items: a 2x1 CMS kit squeezed into a square special slot, a
    # tall bleach bottle in a square slot, the APS pistol (not its magazine), the 5-round M700 magazine.
    for stamp, name in (("20261004-204254", "CMS surgical kit"), ("20261004-224440", "Ox bleach"),
                        ("20261127-120455", "Stechkin APS 9x18PM machine pistol"),
                        ("20261127-141254", "M700 7.62x51 Wyatt's Outdoor 5-round magazine"),
                        # look-alike twins resolve to the traded one; a full-name match is not lost to a short one
                        ("20261127-230250", "Secure Flash drive"), ("20261004-200545", "Diary")):
        p = pathlib.Path(__file__).parent / "cache" / "scans" / f"{stamp}.png"
        m = pathlib.Path(__file__).parent / "cache" / "scans" / f"{stamp}-marked.png"
        if not (p.exists() and m.exists()):
            continue
        raw, mk = cv2.imread(str(p)), cv2.imread(str(m))
        h, w = mk.shape[:2]
        r = cv2.matchTemplate(raw, mk[h // 2:h // 2 + min(120, h // 2), w // 2:w // 2 + min(300, w // 2)],
                              cv2.TM_CCOEFF_NORMED)
        _, _, _, loc = cv2.minMaxLoc(r)
        res = _scan(stamp, (loc[0] - w // 2, loc[1] - h // 2, w, h))
        names = {r["name"] for r in res["rows"]}
        assert name in names, (stamp, name, names)


def test_window_titles_are_told_apart_from_item_labels():
    p = pathlib.Path(__file__).parent / "cache" / "scans" / "20261127-235348.png"
    if not p.exists():
        return
    img = cv2.imread(str(p))
    texts = labels.read_text(img)
    titles = {t[4] for t in texts if labels.is_window_title(img, t, texts)}
    assert titles == {"BlackRock"}, titles   # not Salewa / M1911A1 / Alu splint beside red-tinted tiles


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("ok ", name)
