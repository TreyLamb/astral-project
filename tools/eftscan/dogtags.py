"""Dog tags: priced from the dead PMC's level, which the game prints in the tile's bottom-left corner.

A dog tag cannot be sold on the flea market (every dog tag in the game data says so, and the price feed carries none),
so its cash value is what Therapist pays, which is linear in the owner's level: so many roubles per level, a bit more
on a Prestige tag. The game server's own rule is the same shape (`worth *= upd.Dogtag.Level` in RagfairTaxService).
Rates per level from the EFT wiki's Dogtag page, read 2026-12-16 (Trey: "they scale linearly, i think, with level").

The label on a dog tag is the dead player's name, so a tag is found by its picture. BEAR or USEC does not matter
(Trey, 2026-12-16), and neither does the style; the Prestige tier is used only where the picture says which it is."""
import re

import cv2
import numpy as np

RATE = {0: 459, 1: 535.5, 2: 561, 3: 586.5, 4: 612, 5: 612, 6: 612}   # roubles per level of the tag's owner
MAX_LEVEL = 79
# The Prestige tags, BEAR and USEC, PvP and PvE (SPT 5.0x item names item_barter_dogtags_<side>_prestige_0N[_pve]).
PRESTIGE_IDS = {
    1: ("675dc9d37ae1a8792107ca96", "6aa2d537cfc9b36b300da067", "6764207f2fa5e32733055c4a", "6ab2d6031c7d617b290dd2b0"),
    2: ("675dcb0545b1a2d108011b2b", "6aa2d55e0b4e81daf20cd212", "6764202ae307804338014c1a", "6ab2d68819b981e6870f35d3"),
    3: ("684180bc51bf8645f7067bc8", "6aa2d585cfc9b36b300da06a", "68418091b5b0c9e4c60f0e7a", "6ab60a252bc101093f05029f"),
    4: ("684181208d035f60230f63f9", "6aa2d5af0b4e81daf20cd215", "684180ee9b6d80d840042e8a", "6ab60a4d5c0779ba1e0aabad"),
    5: ("68f0f60a121d878a2303eedb", "6aa2d5d3667ebebca605d8f6", "68f0f64f183146ea530330aa", "6ab60a57615ae75bdd0e39ce"),
    6: ("68f0f63c645c14a02104142a", "6aa2d5ee11d6c6361804dd57", "68f0f662859ebec8d501b76a", "6ab60a62d60e0dec3e04ff2c"),
}
_PRESTIGE_OF = {iid: p for p, ids in PRESTIGE_IDS.items() for iid in ids}


def is_dogtag(name):
    n = (name or "").lower()
    return "dogtag" in n and "case" not in n and "moreman" not in n


def is_own(item):
    """Your OWN tag in the gear panel's dog tag slot prints your faction ("BEAR") and no level; a looted tag prints
    the dead player's name. Yours is not loot (seen in the 2026-11-27 gear scan)."""
    return is_dogtag(item.get("name")) and (item.get("viaLabel") or "").strip().upper() in ("BEAR", "USEC")


def prestige(iid, name=""):
    m = re.search(r"prestige (\d)", name or "", re.I)
    return int(m.group(1)) if m else _PRESTIGE_OF.get(iid, 0)


def prestige_of(item):
    """The Prestige tier the picture shows. Two tiers' pictures can be near twins, so when a close runner-up
    (within 0.02) is another tier, take the lower: never price a tag above what it plainly is."""
    tiers = [prestige(item["id"], item.get("name", ""))]
    for alt in item.get("alts") or ():
        if is_dogtag(alt.get("name")) and alt.get("score", 0) >= item.get("score", 0) - 0.02:
            tiers.append(prestige(alt["id"], alt.get("name", "")))
    return min(tiers)


def value(level, tier=0):
    """Rounded DOWN, as Therapist pays: level 21 at Prestige 1 is 11,245 (21 x 535.5 = 11,245.5) in his sell window."""
    return int(RATE.get(tier, RATE[0]) * level)


def read_levels(screen, items, ocr):
    """Read the level in the bottom-left of every dog tag in one OCR pass. -> sets it["level"] where read."""
    todo = [it for it in items if is_dogtag(it.get("name")) and "level" not in it]
    if not todo:
        return
    S, PAD, WIDTH = 3, 30, 40 * 3
    rows, spans, y = [], [], 0
    for it in todo:
        x0, y0 = it["px"]
        H = it["hpx"]
        strip = screen[max(0, y0 + H - 24):y0 + H - 1, x0 + 1:x0 + 40]
        canvas = np.zeros((24 * S + PAD, WIDTH, 3), np.uint8)
        if strip.size:
            strip = cv2.resize(strip, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
            canvas[:strip.shape[0], :strip.shape[1]] = strip
        rows.append(canvas)
        spans.append((y, y + canvas.shape[0]))
        y += canvas.shape[0]
    result, _ = ocr(np.vstack(rows))
    for box, text, conf in result or []:
        cy = float(np.mean([pt[1] for pt in box]))
        digits = text.replace(" ", "")
        if not digits.isdigit() or not 1 <= int(digits) <= MAX_LEVEL or float(conf) < 0.5:
            continue
        for it, (a, b) in zip(todo, spans):
            if a <= cy < b:
                it["level"] = int(digits)
                break
