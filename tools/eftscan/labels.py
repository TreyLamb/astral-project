"""Find items by the NAME the game prints on them.

Every item in the inventory has its short name printed in its top-right corner ("Salewa", "Zarya",
"TP-200"). An icon's picture can look different from the catalogue picture - a different tile colour,
a see-through gear-panel slot, a coloured pouch on a dark background - but the printed name does not.
So the order is:

  1. OCR the scanned area once (RapidOCR, the same engine that reads stack counts).
  2. Every piece of text that is a plausible item name is looked up: exact short name, a truncated
     one ("Flash driv"), or a near miss from an OCR slip ("Zary a").
  3. For each candidate item, its icon is matched in a small window anchored to where that label
     sits (the label is right-aligned to the item's top-right corner). That finds the item's real
     rectangle and says which of several items sharing a short name ("Fuel", "Pass") it is - and
     rejects UI text that merely looks like a name.

An empty slot has no label, so it cannot become an item. That was the source of the phantom matches
on empty rig slots. The picture-only scan stays as a back-up for anything the OCR misses, but it now
has to be very sure of itself on its own.
"""
import difflib
import re
import unicodedata

import cv2
import numpy as np

import matcher

CELL_SCALES = (63.0, 64.5)
_OCR = None


def ocr_engine():
    """RapidOCR, loaded once and shared (stack counts use the same instance)."""
    global _OCR
    if _OCR is None:
        from rapidocr_onnxruntime import RapidOCR
        _OCR = RapidOCR()
    return _OCR


# Cyrillic letters the game's own data uses inside Latin names ("С-1" keycard, "ТТ" ammo packs), as the Latin they look like
CYRILLIC_LOOKALIKE = str.maketrans("асеорхукмтнвАСЕОРХУКМТНВ", "aceopxykmthbACEOPXYKMTHB")


def norm(s):
    """Lower-case letters and digits only. Accents are dropped first, never the letter: "Pâté" was "pt" (a pistol
    ammo) and could never match the "Pate" the OCR reads (2026-12-16)."""
    s = unicodedata.normalize("NFKD", (s or "").translate(CYRILLIC_LOOKALIKE))
    return re.sub(r"[^a-z0-9]", "", s.lower())


def fold(k):
    """A normed name with the letters the OCR confuses made the same: i/l/1 -> l, 0 -> o, rn -> m, e -> c (the
    screwdriver's "Scdr." read "Sedr." at every scale, 2026-12-16; it merges no two names but MRC/MRE, and an exact
    read still wins)."""
    return k.replace("rn", "m").translate(str.maketrans("i10e", "lloc"))


def is_window_title(img, box, texts=()):
    """True if this text is an open window's title ("LBT-1476A", "BlackRock"): the game draws a small dark-red
    close button with a white X at the right end of that same line, with nothing else written between them.
    A title names the container you opened, not an item lying in view, and its box swallowed the real items
    under it (2026-11-27). The button stands alone: a red-tinted item tile is red all round, and a label
    with other labels between it and some window's button further along the line is not that window's title."""
    x0, y0, x1, y1 = (int(v) for v in box[:4])
    H, W = img.shape[:2]
    cy = (y0 + y1) / 2
    ya, yb = max(0, int(cy) - 22), min(H, int(cy) + 22)
    xa, xb = min(W, x1), min(W, x1 + 520)
    if xb - xa < 20 or yb - ya < 20:
        return False
    reg = img[ya:yb, xa:xb].astype(np.int32)
    b, g, r = reg[..., 0], reg[..., 1], reg[..., 2]
    red = ((r >= 45) & (r > g * 1.8) & (r > b * 1.8)).astype(np.uint8)
    n, _lab, stats, _c = cv2.connectedComponentsWithStats(red, connectivity=8)
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        if not (18 <= w <= 38 and 12 <= h <= 26 and 1.25 <= w / h <= 2.4) or area < 0.45 * w * h:
            continue
        if not 45 <= float(np.median(r[y:y + h, x:x + w][red[y:y + h, x:x + w] > 0])) <= 105:
            continue                                       # the button is a DARK red; red item art is brighter
        if y == 0 or y + h >= reg.shape[0]:        # cut by the band: part of something bigger (a red tile)
            continue
        if abs((ya + y + h / 2) - cy) > 8:
            continue
        box_px = reg[y:y + h, x:x + w]
        if int((box_px.min(axis=2) > 140).sum()) < 6:    # the white X
            continue
        ring = red[max(0, y - 4):y + h + 4, max(0, x - 4):x + w + 4].astype(int).sum() - int(
            red[y:y + h, x:x + w].sum())
        ring_px = (min(red.shape[0], y + h + 4) - max(0, y - 4)) * (min(red.shape[1], x + w + 4) - max(0, x - 4)) - w * h
        if ring_px and ring / ring_px > 0.15:              # red all round: a tinted tile, not a button
            continue
        bx = xa + x
        if any(t is not box and t[0] > x1 + 4 and t[2] < bx and abs((t[1] + t[3]) / 2 - cy) < 10
               and len(norm(t[4])) >= 2 for t in texts):
            continue                                       # other labels between: not this text's window
        return True
    return False


# Section headings and page chrome the game prints in ALL CAPS. An item's own label is mixed case ("Items",
# "Salewa") or a short code ("AFAK"), so only an ALL-CAPS match against this list is treated as a heading -
# "BODY ARMOR" above an empty slot must not become a body armour, nor "DOGTAG" a dog tag.
HEADINGS = {norm(h) for h in (
    "TACTICAL RIG POCKETS SPECIAL SLOTS BACKPACK BODY ARMOR EARPIECE HEADWEAR FACE COVER EYEWEAR ARMBAND DOGTAG "
    "ON SLING HOLSTER ON BACK SHEATH QUICK USE SEARCH SORT TABLE OVERALL GEAR HEALTH CUSTOMIZATION SKILLS MAP TASKS "
    "ACHIEVEMENTS BACK MAIN MENU HIDEOUT CHARACTER TRADERS FLEA MARKET BUILDS HANDBOOK MESSENGER SURVEY EXPANSIONS "
    "NEW PRESET").split() + ["SPECIAL SLOTS", "TACTICAL RIG", "BODY ARMOR", "FACE COVER", "ON SLING", "ON BACK",
                           "QUICK USE", "SORT TABLE", "MAIN MENU", "FLEA MARKET"]}
# The "SPEC" watermark of the special-slot area. A locked, built-in slot (the Camera) carries it; it is not
# an item you own.
SPEC_MARKS = {"spec", "5pec", "5pe0", "spe0", "sp3c", "5pec"}


def is_heading(text):
    letters = re.sub(r"[^A-Za-z]", "", text or "")
    return bool(letters) and letters.isupper() and norm(text) in HEADINGS


NOT_A_NAME = re.compile(r"^[\d\s/.,:x%+-]*$")   # 148/163, 400/400, 976461, 20/20 ...
TRADER_PRICE = re.compile(r"^\s*[P₽Р$€]\s*[\d\s.,]*[kK]?\s*$")   # "P", "P 16065", "₽8557", "$ 120" (Р is Cyrillic)


class NameIndex:
    """Short name -> item ids, for exact / truncated / fuzzy lookup."""

    def __init__(self, catalog):
        self.exact = {}
        for iid, m in catalog.meta.items():
            if iid not in catalog.icon_ids:
                continue
            for nm in {m["short"], m["name"]}:
                k = norm(nm)
                if k:
                    self.exact.setdefault(k, set()).add(iid)
        self.keys = list(self.exact)
        self.folded = {}
        for k, ids in self.exact.items():
            self.folded.setdefault(fold(k), set()).update(ids)

    def is_exact(self, text):
        t = norm(text)
        return t in self.exact or fold(t) in self.folded

    def is_piece(self, text):
        """A name, or a name the game cut short to fit the tile ("Toothpast"), that can only be ONE item and keeps at
        least 80% of it. The game drops a letter or two (Toothpast, Humpbac, Mk47Amb: 86-90%). Any shorter start was a
        heading or a gun's own label: "WEAPONBOX" became a Stolen weapon case and "USP .45 Tactical" a magazine
        ("Tactical" = 62% of "Tactical Sport") when lookup()'s looser 60% was used (checked on 60 scans, 2026-12-16)."""
        if self.is_exact(text):
            return True
        if not hasattr(self, "_cut"):
            self._cut = {}
            for k in self.keys:
                for n in range(5, len(k)):
                    if n >= 0.8 * len(k):
                        self._cut.setdefault(k[:n], set()).update(self.exact[k])
        return len(self._cut.get(norm(text), ())) == 1

    def lookup(self, text):
        """-> {item id: strength}. 1.0 exact, 0.95 exact once look-alike letters are folded, 0.9 truncated
        label, 0.85 fuzzy."""
        t = norm(text)
        if len(t) < 2 or NOT_A_NAME.match(text or ""):
            return {}
        out = {}
        for i in self.exact.get(t, ()):
            out[i] = 1.0
        if out:
            return out
        # The OCR mixes up letters that look alike: "Salt" read "Sait", "Nails" "Nalls", "H2O2" "H202". One
        # wrong letter in a short name is below the fuzzy bar, so the label was lost and the picture-only
        # back-up guessed (a can of salt became a foregrip, 2026-11-27).
        for i in self.folded.get(fold(t), ()):
            out[i] = 0.95
        if out:
            return out
        if len(t) >= 5:
            for k in self.keys:   # the game cuts long names short to fit the icon ("Flash driv")
                if k.startswith(t) and len(k) > len(t) and len(t) >= 0.6 * len(k):
                    for i in self.exact[k]:
                        out.setdefault(i, 0.9)
        if len(t) >= 4:           # a slot's number tag covers the start of the name: "CALOK-B" reads "ALOK-B"
            for k in self.keys:
                if k.endswith(t) and len(k) - len(t) <= 3:
                    for i in self.exact[k]:
                        out.setdefault(i, 0.88)
        if out:
            return out
        if len(t) >= 4:           # an OCR slip: a letter wrong, dropped or doubled
            for k in self.keys:
                if abs(len(k) - len(t)) <= 2 and k[0] == t[0] and \
                        difflib.SequenceMatcher(None, t, k).ratio() >= 0.84:
                    for i in self.exact[k]:
                        out.setdefault(i, 0.85)
        return out


def read_text(img_bgr, scale=None):
    """-> [(x0, y0, x1, y1, text, conf)] in img_bgr's own pixels. Small areas are read at 2x for the
    tiny label font; a whole screen at 1.5x, which keeps it to a few seconds."""
    if scale is None:
        scale = 2 if img_bgr.shape[0] * img_bgr.shape[1] < 1100 * 800 else 1.5
    big = cv2.resize(img_bgr, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
    result, _ = ocr_engine()(big)
    out = []
    for box, text, conf in result or []:
        xs, ys = [p[0] for p in box], [p[1] for p in box]
        out.append((min(xs) / scale, min(ys) / scale, max(xs) / scale, max(ys) / scale, text, float(conf)))
    return out


def _partition(words, index):
    """Words -> the fewest runs of consecutive words that each look up as a name, or None."""
    if not words:
        return []
    for k in range(len(words), 0, -1):
        if index.lookup(" ".join(words[:k])):
            rest = _partition(words[k:], index)
            if rest is not None:
                return [words[:k]] + rest
    return None


def _partition_chars(text, index, most=10, memo=None):
    """A joined box with the spaces dropped ("AFGBLKM-LOK4.1", Trey 2026-12-14) -> the fewest runs of characters
    that are each a name or a name cut short to fit its tile, or None. A whole row of the same item reads that way
    ("ToothpastToothpastToothpastToothpast", Trey 2026-12-16: "why would it have issues recognizin the same item
    again and again"), so up to `most` pieces, one per tile across a row. Only asked when the whole box is no name."""
    memo = {} if memo is None else memo
    if not text:
        return []
    if most == 0:
        return None
    if (text, most) not in memo:
        memo[(text, most)] = None
        for k in range(len(text), 2, -1):
            if len(norm(text[:k])) >= 3 and index.is_piece(text[:k]):
                rest = _partition_chars(text[k:].strip(), index, most - 1, memo)
                if rest is not None:
                    memo[(text, most)] = [text[:k].strip()] + rest
                    break
    return memo[(text, most)]


def split_merged(texts, index, img_bgr):
    """The OCR joins the labels of two items side by side into one box ("Chainlet HMatches"), and the joined text
    is no name at all, so the left item was lost. Split such a box into one box per name. The cut goes in the dark
    gap between the words (each label's RIGHT edge is what anchors its icon), falling back to a letter-count estimate."""
    grey = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    out = []
    for t in texts:
        x0, y0, x1, y1, text, conf = t
        words = (text or "").split()
        if not words or is_heading(text) or index.lookup(text):
            out.append(t)
            continue
        parts, sep = None, 1
        if len(words) >= 2 and not text.isupper():
            parts = [" ".join(p) for p in _partition(words, index) or []]
        if not parts or len(parts) < 2:
            parts, sep = _partition_chars(text, index), 0
        if not parts or len(parts) < 2:
            out.append(t)
            continue
        band = grey[max(0, int(y0)):int(y1) + 1]
        total = len(text)
        left, pos = x0, 0
        for i, s in enumerate(parts):
            pos += len(s)
            if i == len(parts) - 1:
                out.append((left, y0, x1, y1, s, conf))
                break
            est = int(round(x0 + (x1 - x0) * (pos + 0.5) / total))
            cut = None
            if band.size:
                lo, hi = max(int(left) + 1, est - 12), min(int(x1) - 1, est + 12)
                dark = [c for c in range(lo, hi + 1) if c < band.shape[1] and band[:, c].max() < 110]
                if dark:   # the WIDEST dark run (letters have 1 px gaps too): its first column ends the word, its last starts the next
                    runs, run = [], [dark[0]]
                    for c in dark[1:]:
                        if c == run[-1] + 1:
                            run.append(c)
                        else:
                            runs.append(run)
                            run = [c]
                    runs.append(run)
                    run = min(runs, key=lambda r: (-len(r), abs((r[0] + r[-1]) / 2 - est)))
                    cut = (run[0] - 1, run[-1] + 1)
            cut = cut or (est - 2, est + 2)
            out.append((left, y0, cut[0], y1, s, conf))
            left, pos = cut[1], pos + sep
    return out


def _match_in_window(img, tmpl, right, top):
    """Best normalised colour match of `tmpl` with its top-right corner near (right, top).
    -> (score, x, y) in img pixels, or None if the window falls off the image."""
    th, tw = tmpl.shape[:2]
    H, W = img.shape[:2]
    x0, y0 = int(right - tw - 5), int(top - 5)
    x1, y1 = int(right + 6), int(top + th + 6)
    x0c, y0c, x1c, y1c = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    if x1c - x0c < tw or y1c - y0c < th:
        return None
    win = img[y0c:y1c, x0c:x1c]
    res = cv2.matchTemplate(win, tmpl, cv2.TM_CCOEFF_NORMED)
    _, mx, _, loc = cv2.minMaxLoc(res)
    return float(mx), x0c + loc[0], y0c + loc[1]


def _fit(tmpl, w, h, scale):
    return cv2.resize(tmpl, (max(8, int(round(w * scale))), max(8, int(round(h * scale)))),
                      interpolation=cv2.INTER_AREA)


SLOT_DIMS = (65, 130, 195, 260, 313)
SHORT_NAME_OUTLINE = 20.0   # the cord's own tile measured 45-50


def _label_corner(lines, x0, y0, x1):
    """-> (right, top): the top-right corner of the cell a label names. The stash, rigs and bags print the name at
    the cell's top-RIGHT; the weapon-modding parts list prints it at the top-LEFT, and anchoring those on the right
    slid every box a cell to the left and two squares long (Trey's screenshot, 2026-12-14). The list is told apart by
    a square drawn from just left of the name that is clearly outlined and reaches well past the name's end."""
    lv, lh = lines
    right, top = x1 + 2, y0 - 2

    def strongest(x_of):
        return max(((matcher._outline(lv, lh, x_of(s, d), y, s, s), x_of(s, d), s) for s in range(60, 74)
                    for d in range(-2, 3) for y in range(int(top) - 2, int(top) + 3)), default=(0.0, 0, 0))

    st_r = strongest(lambda s, d: int(right) - s + d)[0]
    st_l, lx, s = strongest(lambda s, d: int(x0) - 4 + d)
    # Measured: list names score 70-88 on the left square and 2-13 on the right; stash names that merely sit near
    # a line on their left reach 41-69 with the right still at 10-25 (cigarettes and wires slid 7-14 px at 2x).
    if st_l >= 60.0 and st_l >= 5.0 * st_r and lx + s >= right + 8:
        return lx + s, top
    return right, top


def _slot_rect(lines, right, top):
    """The outlined rectangle whose top-right corner is at the label: pocket slots are 65 square, a rig or
    backpack slot 130 square, weapon slots wider. Chosen by which candidate is actually drawn (all four
    sides have a line), preferring the smaller one on a near tie. -> (x, y, w, h, outline strength)."""
    lv, lh = lines
    best = None
    for sw in SLOT_DIMS:
        for sh in SLOT_DIMS:
            for dx in (-2, -1, 0, 1, 2):
                for dy in (-2, -1, 0, 1, 2):
                    x, y = int(right - sw + dx), int(top + dy)
                    st = matcher._outline(lv, lh, x, y, sw, sh)
                    rank = st - 0.0002 * sw * sh   # near tie -> the smaller slot
                    if best is None or rank > best[0]:
                        best = (rank, x, y, sw, sh, st)
    return best[1:] if best else None


def _slot_fit(img, tmpl, rect):
    """Equipped slots draw an icon SCALED TO FIT the slot, not at its inventory size, so a 2x1 Surv12 sits
    squeezed into a 1x1 pocket. Try a few scales inside the slot rectangle. -> score."""
    x, y, sw, sh = rect[:4]
    H, W = img.shape[:2]
    win = img[max(0, y - 2):min(H, y + sh + 3), max(0, x - 2):min(W, x + sw + 3)]
    th, tw = tmpl.shape[:2]
    best = -1.0
    if win.shape[0] < 12 or win.shape[1] < 12:
        return None
    fit = min(sw / tw, sh / th)
    for k in (0.95, 0.85, 0.75, 0.65, 0.55):
        t = cv2.resize(tmpl, (max(8, int(tw * fit * k)), max(8, int(th * fit * k))), interpolation=cv2.INTER_AREA)
        if t.shape[0] > win.shape[0] or t.shape[1] > win.shape[1]:
            continue
        _, mx, _, _ = cv2.minMaxLoc(cv2.matchTemplate(win, t, cv2.TM_CCOEFF_NORMED))
        best = max(best, float(mx))
    return best if best > -1 else None


def _continues(img, texts, cand):
    """Does the tile run on past this 1x1 guess? The cell below (or to the left) is full of picture AND no
    label of its own is printed there - a separate item would carry its own name. -> (down, left) or None."""
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    x, y, W, H = cand["x"], cand["y"], cand["wpx"], cand["hpx"]
    out = [False, False]
    for k, (cx, cy) in enumerate(((x, y + H), (x - W, y))):          # below, then left
        if cx < 0 or cy < 0 or cx + W >= img.shape[1] or cy + H >= img.shape[0]:
            continue
        region = gray[cy + 4:cy + H - 4, cx + 6:cx + W - 6]
        if region.size == 0 or float(region.std()) < 10.0:
            continue
        if not has_label_near({"x": cx, "y": cy, "wpx": W, "hpx": H}, texts):
            out[k] = True
    return (out[0], out[1]) if any(out) else None


def _extent(img, texts, rect, limit=8):
    """How far does a tile run past its first cell? Walk down and to the left one cell at a time while the cell is
    full of picture, has no label of its own, and is not the bright blurred background beyond the panel.
    -> (cells_down, cells_left, clipped) where clipped means the walk stopped at the edge of what is visible,
    so the true size is AT LEAST this."""
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    x, y, W, H = rect
    res = []
    for dx, dy in ((0, 1), (-1, 0)):
        n, clipped = 0, False
        for k in range(1, limit + 1):
            cx, cy = x + dx * W * k, y + dy * H * k if dy else y
            if dy:
                cx = x
            if cx < 0 or cy < 0 or cx + W >= img.shape[1] or cy + H >= img.shape[0]:
                clipped = True
                break
            region = gray[cy + 4:cy + H - 4, cx + 6:cx + W - 6]
            if region.size == 0:
                break
            if float(region.mean()) > 85.0:      # the bright blurred floor: the panel has ended
                clipped = True
                break
            if float(region.std()) < 10.0 or has_label_near({"x": cx, "y": cy, "wpx": W, "hpx": H}, texts):
                break
            n += 1
        res.append((n, clipped))
    (down, cd), (left, cl) = res
    return down, left, (cd and down > 0) or (cl and left > 0)


def _sides(lines, x, y, W, H, m=5):
    """Line strength on each side of a rectangle - top, bottom, left, right - or None if it falls off the image."""
    lv, lh = lines
    Hh, Ww = lv.shape
    if x < 0 or y < 0 or x + W >= Ww or y + H >= Hh or W < 2 * m + 2 or H < 2 * m + 2:
        return None
    return {"top": float(lh[y, x + m:x + W - m].mean()), "bottom": float(lh[y + H, x + m:x + W - m].mean()),
            "left": float(lv[y + m:y + H - m, x].mean()), "right": float(lv[y + m:y + H - m, x + W].mean())}


def _measure_tile(lines, right, top, scales=CELL_SCALES, floor=6.0, max_w=10, max_h=8):
    """How big is the tile the game drew at this label? The SMALLEST whole-cell rectangle, anchored at the
    label's top-right corner, that is outlined on all four sides. A 1x1 guess inside a 3x1 tile fails
    (nothing is drawn where its left edge would be), so the first size that passes is the real one.
    -> (w_cells, h_cells, scale, x, y, strength) or None."""
    lv, lh = lines
    sizes = sorted(((w, h) for w in range(1, max_w + 1) for h in range(1, max_h + 1)),
                   key=lambda wh: (wh[0] * wh[1], wh[0] + wh[1]))
    for (w, h) in sizes:
        for scale in scales:
            W, H = int(round(w * scale)), int(round(h * scale))
            best = None
            for dx in (-3, -2, -1, 0, 1, 2):
                for dy in (-2, -1, 0, 1, 2):
                    x, y = int(right - W + dx), int(top + dy)
                    st = matcher._outline(lv, lh, x, y, W, H)
                    if best is None or st > best[0]:
                        best = (st, x, y)
            if best[0] >= floor:
                return w, h, scale, best[1], best[2], best[0]
    return None


def _confidence(strength, visual, equipped=False):
    """Name evidence is the strong part; the picture only has to agree a little. 0.85+ is 'sure'. An
    equipped slot shrinks the icon, so its picture score is naturally lower and is judged on a lower scale."""
    # A name read exactly (or with only look-alike letters swapped) and owned by one item is not in doubt,
    # so the picture only has to agree a little: a slot tag over the icon or a box cut at the edge of the
    # drag left a clearly labelled Adrenaline injector or Pack of sugar UNSURE and unpriced (2026-11-27).
    lo, span = (0.05, 0.30) if equipped else (0.15, 0.35) if strength >= 0.95 else (0.25, 0.45)
    return round(min(0.98, strength * (0.80 + 0.2 * min(1.0, max(0.0, (visual - lo) / span)))), 3)


def detect(img_bgr, catalog, index=None, texts=None):
    """-> (items, texts). Items carry x, y, wpx, hpx like the other scanners, plus `viaLabel`."""
    index = index or NameIndex(catalog)
    texts = split_merged(texts if texts is not None else read_text(img_bgr), index, img_bgr)
    lines = matcher._line_maps(cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY))
    items = []
    # The Special Slots block has a built-in, locked "Camera" slot that is not an item you own. A real
    # WI-FI Camera in the stash prints the same label, so it is the PLACE that tells them apart.
    special = [t for t in texts if norm(t[4]) == "specialslots"]
    for (x0, y0, x1, y1, text, conf) in texts:
        if norm(text) == "camera" and any(sx0 - 12 <= x0 <= sx0 + 190 and sy1 <= y0 <= sy1 + 200
                                         for (sx0, sy0, sx1, sy1, _, _) in special):
            continue
        cands = index.lookup(text)
        if not cands or conf < 0.5 or is_heading(text):
            continue
        if is_window_title(img_bgr, (x0, y0, x1, y1), texts):
            continue
        if len(cands) > 1:
            # Two items can share a name except for capitals: the CAT tourniquet and the Cat figurine. The
            # game prints the short name with its own capitals and the OCR keeps them, so the exact spelling
            # wins; the picture alone picked the figurine when a slot tag covered the tourniquet.
            letters = re.sub(r"[^A-Za-z0-9]", "", text)
            same = {i for i in cands if letters in (re.sub(r"[^A-Za-z0-9]", "", catalog.meta[i]["short"]),
                                                      re.sub(r"[^A-Za-z0-9]", "", catalog.meta[i]["name"]))}
            if same and len(same) < len(cands):
                cands = {i: (s if i in same else s * 0.85) for i, s in cands.items()}
        right, top = _label_corner(lines, x0, y0, x1)
        slot = _slot_rect(lines, right, top)
        if slot and slot[2] >= 250 and slot[4] >= 8.0 and any(is_weapon(catalog, i) for i in cands):
            # A weapon slot (ON SLING / ON BACK / HOLSTER). Several things share the short name ("RFB" is the rifle
            # and its handguard, flash hider, rail mount...) and the mods on the gun spoil the picture match, so
            # the gun is the biggest of them.
            iid = max(cands, key=lambda i: gun_first(catalog, i, cands[i]))
            w0, h0 = catalog_native(catalog, iid)
            m = catalog.meta[iid]
            items.append({"id": iid, "rot": 0, "w": max(1, round(slot[2] / 63)), "h": max(1, round(slot[3] / 63)),
                          "x": slot[0], "y": slot[1], "wpx": slot[2],
                          "hpx": slot[3], "visual": 0.5, "strength": cands[iid], "equipped": True, "slotWeapon": True, "name": m["name"],
                          "short": m["short"], "viaLabel": text, "alts": [], "byName": True,
                          "score": round(min(0.9, cands[iid] * 0.88), 3)})
            continue
        best = None
        evaluated = []
        for iid, strength in cands.items():
            for rot, tmpl in catalog.orientations(iid):
                h_px, w_px = tmpl.shape[:2]
                w, h = round((w_px - 1) / matcher.CELL), round((h_px - 1) / matcher.CELL)
                for scale in CELL_SCALES:
                    t = _fit(tmpl, w, h, scale)
                    hit = _match_in_window(img_bgr, t, right, top)
                    if not hit:
                        continue
                    score, x, y = hit
                    # The picture alone cannot tell a 1x1 grip from the 3x1 chassis with the same printed name
                    # when the tile is tinted (a red tile threw it). The outline can: a real item is boxed on
                    # all four sides at ITS size, and a too-small guess has no edge where its left side would be.
                    outline = matcher._outline(lines[0], lines[1], x, y, t.shape[1], t.shape[0])
                    rank = strength * (score + min(outline, 30.0) / 60.0)
                    cand = {"_rank": rank, "_outline": outline, "id": iid, "rot": rot, "w": w, "h": h, "x": x, "y": y,
                            "wpx": t.shape[1], "hpx": t.shape[0], "visual": score, "strength": strength}
                    evaluated.append(cand)
                    if best is None or rank > best["_rank"]:
                        best = cand
        # A gun with mods on it is drawn as a bigger tile than ANY catalogue picture of that name (the rifle, its
        # stock and its optics make it 4x2, but the catalogue knows it as 2x1), and its picture never matches.
        # So when the tile that was actually drawn is bigger than every candidate, the item is the biggest thing
        # that still fits inside the tile - the gun, not the grip that shares its short name.
        if best and best["h"] == 1 and best["visual"] < 0.65:
            sides = _sides(lines, best["x"], best["y"], best["wpx"], best["hpx"])
            if sides and sides["bottom"] < 3.5 and min(sides["left"], sides["right"], sides["top"]) >= 6.0:
                # Left, right and top are drawn but there is no bottom edge: the tile carries on below (or off
                # the bottom of the view). Prefer a candidate, in whatever orientation, that is taller.
                taller = [e for e in evaluated if e["w"] == best["w"] and e["h"] > 1]
                if taller:
                    best = max(taller, key=lambda e: e["_rank"])
        if best and best["w"] == 1 and best["h"] == 1 and not best.get("equipped") and best["visual"] < 0.70 \
                and any(is_weapon(catalog, i) for i in cands):
            ext = _continues(img_bgr, texts, best)
            if ext:
                down, left = ext
                pool = [e for e in evaluated if is_weapon(catalog, e["id"])
                        and (e["h"] > 1 if down else True) and (e["w"] > 1 if left else True)]
                if pool:   # the gun's picture never matches (mods), so it is accepted on its name and the tile
                    best = dict(max(pool, key=lambda e: (e["visual"] + min(e["w"] * e["h"], 8) * 0.01)), byName=True)

        # Guns only: a modded gun is drawn bigger than its catalogue picture. Anything else is exactly its
        # catalogue size, and stretching it to a measured "tile" gave an adrenaline injector a 1x3 box that
        # swallowed the MRE beneath it (2026-11-27).
        tile = _measure_tile(lines, right, top) if evaluated and any(is_weapon(catalog, i) for i in cands) else None
        if tile and tile[5] >= 15.0 and not any((e["w"], e["h"]) == (tile[0], tile[1]) for e in evaluated):
            mw, mh, mscale, mx, my, _st = tile
            fits = [(iid, strength) for iid, strength in cands.items()
                    if catalog_native(catalog, iid)[0] * catalog_native(catalog, iid)[1] <= mw * mh]
            if fits and max(catalog_native(catalog, i)[0] * catalog_native(catalog, i)[1] for i, _ in fits) < mw * mh:
                iid, strength = max(fits, key=lambda f: (is_weapon(catalog, f[0]),) + (
                    catalog_native(catalog, f[0])[0] * catalog_native(catalog, f[0])[1], f[1]))
                best = {"id": iid, "rot": 0, "w": mw, "h": mh, "x": mx, "y": my,
                        "wpx": int(round(mw * mscale)), "hpx": int(round(mh * mscale)), "visual": 0.5,
                        "strength": strength * 0.9, "byTile": True}
        if not best or best["visual"] < 0.40:   # grid placement is weak: maybe an equipped slot, scaled to fit
            slot = _slot_rect(lines, right, top)
            if slot and slot[4] >= 4.0:          # a rectangle really is drawn there
                grid = best
                fits = []
                for iid, strength in cands.items():
                    for rot, tmpl in catalog.orientations(iid)[:1]:
                        h_px, w_px = tmpl.shape[:2]
                        score = _slot_fit(img_bgr, tmpl, slot)
                        if score is None:
                            continue
                        # Shape breaks a tie between items that share a label: "APS" in a wide tile is the
                        # pistol, not its tall magazine; a square "Wyatt" is the 5-round magazine. It never
                        # vetoes a lone candidate - a slot squeezes a 2x1 CMS kit or a tall bleach bottle square.
                        shape = (slot[2] / slot[3]) / (w_px / h_px)
                        fits.append((0.6 <= shape <= 1.67, score * strength, 0.34 <= shape <= 2.95, {
                            "id": iid, "rot": rot, "w": round((w_px - 1) / matcher.CELL),
                            "h": round((h_px - 1) / matcher.CELL), "x": slot[0], "y": slot[1],
                            "wpx": slot[2], "hpx": slot[3], "visual": score, "strength": strength,
                            "equipped": True}))
                # It is a slot only if the best slot reading beats the normal grid placement CLEARLY. A real
                # slot has no grid match at all or a far weaker one (CMS kit in a special slot: 0.65 against
                # 0.22, the APS pistol 0.45 against 0.29); a stash column that merely looks like a slot barely
                # beats it (an injector: 0.44 against 0.40), and that 1x3 box swallowed the MRE below it.
                # A slot squeezes a picture to half or double its shape (a 2x1 CMS kit in a square special slot),
                # never past 3:1: that is a stash column (an RFB rail mount "in" a 1x4 box swallowed a DVD
                # drive, a round and a half-mask). Such a reading may still vouch for the item, not resize it.
                slotlike = [f for f in fits if f[2]]
                if slotlike and (grid is None or max(f[3]["visual"] for f in slotlike) >= grid["visual"] + 0.10):
                    best = max(slotlike, key=lambda f: (f[0], f[1]))[3]
                elif fits and grid is not None:
                    # Not a slot, but the picture IS there: the item keeps its own cell and the slot reading
                    # still counts as evidence. A CAT whose icon is half-covered by a slot tag fell under the
                    # floor otherwise and vanished from the list.
                    best = dict(grid, visual=max(grid["visual"], max(f[3]["visual"] for f in fits)))
                elif fits:
                    # Only a squeezed-past-3:1 reading and no grid match (a junk box cut off by the edge of the
                    # drag "in" a 1x4 column): keep the item, but claim only the cell its label sits in, so it
                    # cannot swallow the items stacked below it.
                    best = dict(max(fits, key=lambda f: (f[0], f[1]))[3], x=int(right) - 65, y=int(top),
                                wpx=65, hpx=65, clipped=True)
        if best:
            rect = (best["x"], best["y"], best["wpx"], best["hpx"])
            if any(norm(t[4]) in SPEC_MARKS and rect[0] - 4 <= (t[0] + t[2]) / 2 <= rect[0] + rect[2] + 4
                   and rect[1] <= (t[1] + t[3]) / 2 <= rect[1] + rect[3] + 8 for t in texts):
                continue    # a locked, built-in special slot (the Camera) - not an item you own
        if best and best.get("equipped"):
            if best["wpx"] >= 190 and len(cands) > 1:
                # A weapon slot: several things share the short name ("APB" is a pistol AND a stock) and the
                # mods on the gun spoil the picture match, so take the biggest - the gun, not the part.
                def native_area(i):
                    t = catalog.orientations(i)[0][1]
                    return t.shape[0] * t.shape[1]
                big = max(cands, key=lambda i: (cands[i], native_area(i)))
                t0 = catalog.orientations(big)[0][1]
                best.update(id=big, rot=0, w=round((t0.shape[1] - 1) / matcher.CELL),
                            h=round((t0.shape[0] - 1) / matcher.CELL))
        if best and is_weapon(catalog, best["id"]) and not best.get("slotWeapon"):
            # A gun's tile is however big its mods make it, so its size cannot come from the catalogue. Walk out
            # from the label's own cell - along the top row to the left, down the right-hand column - for as long
            # as the cells are full of picture and carry no label of their own.
            base = (int(right - 63), int(top), 63, 63)
            down, left, clipped = _extent(img_bgr, texts, base)
            if down or left:
                best.update(w=1 + left, h=1 + down, x=base[0] - left * 63, y=base[1], wpx=(1 + left) * 63,
                            hpx=(1 + down) * 63, clipped=clipped, byName=True)
        # A real name with weak picture evidence is still probably an item (a tag or highlight covers
        # part of the icon); a heading or button that merely LOOKS like a name has no picture at all.
        if best and len(cands) > 1:
            # Twins: same label AND the same picture - the Secure, Encrypted and Decrypted flash drives are pixel
            # for pixel one icon. Nothing on screen tells them apart, so a hair's difference in score must not
            # decide. Take the one the market trades most (the one you are likeliest to be holding) and say on
            # the row what else it could be.
            twins = [i for i in cands if i != best["id"] and _twins(catalog, best["id"], i)]
            if twins:
                market = getattr(catalog, "market", {})
                group = [best["id"]] + twins
                pick = max(group, key=lambda i: (market.get(i, (-1, -1, -1)), cands[i], i == best["id"]))
                best = dict(best, id=pick, twins=sorted(catalog.meta[i]["name"] for i in group if i != pick))
        # A short name could be stray text, so it needs more picture - unless it was read exactly, only one item has
        # it, and a tile of exactly that item's size is drawn where the picture sits. The loot panel is see-through,
        # so a thin dark Power cord over the blurred world scored 0.18 and vanished (Trey's screenshot, 2026-12-15).
        boxed = best and best["strength"] >= 0.95 and len(cands) == 1 and best.get("_outline", 0.0) >= SHORT_NAME_OUTLINE
        floor = 0.12 if best and best["strength"] >= 0.88 and (len(norm(text)) >= 5 or boxed) else 0.25
        if not best or (best["visual"] < floor and not best.get("byName")):
            continue
        m = catalog.meta[best["id"]]
        best.pop("_rank", None)
        best.pop("_outline", None)
        strength = min(1.0, best["strength"] + 0.08) if len(cands) == 1 else best["strength"]  # nothing else it could be
        best.update(name=m["name"], short=m["short"], viaLabel=text, alts=[],
                    score=(round(min(0.9, strength * 0.88), 3) if best.get("byName")
                           else _confidence(strength, best["visual"], best.get("equipped", False))))
        items.append(best)
    return _dedupe(items), texts


_TWINS = {}


def _twins(catalog, a, b):
    """Do two items have the same catalogue picture? (0.99: the flash drives score 1.000; the CAT tourniquet
    and the Cat figurine are nowhere near.)"""
    key = (a, b) if a < b else (b, a)
    if key not in _TWINS:
        ta, tb = catalog.orientations(a)[0][1], catalog.orientations(b)[0][1]
        _TWINS[key] = ta.shape == tb.shape and float(cv2.matchTemplate(ta, tb, cv2.TM_CCOEFF_NORMED)[0][0]) >= 0.99
    return _TWINS[key]


def is_weapon(catalog, iid):
    return iid in getattr(catalog, "weapon_ids", ())


def gun_first(catalog, iid, strength):
    """Sort key for ambiguous names: a gun beats a part, then the stronger name, then the bigger picture."""
    w, h = catalog_native(catalog, iid)
    return (is_weapon(catalog, iid), strength, w * h)


def catalog_native(catalog, iid):
    """(w, h) in cells of an item's catalogue picture, upright."""
    t = catalog.orientations(iid)[0][1]
    return round((t.shape[1] - 1) / matcher.CELL), round((t.shape[0] - 1) / matcher.CELL)


def _dedupe(items):
    """Two labels can land on the same rectangle (a case's own name and its tooltip); keep the better."""
    items.sort(key=lambda i: -i["score"])
    kept = []
    for it in items:
        rect = (it["x"], it["y"], it["wpx"], it["hpx"])
        # A duplicate is the SAME rectangle read twice, so the two boxes are also about the same size. A small
        # item over a big one is two items: an open window's contents lying over the junk box it partly hides
        # were all thrown away as "duplicates" of it (2026-11-27).
        area = rect[2] * rect[3]
        if any(matcher._overlap(rect, (k["x"], k["y"], k["wpx"], k["hpx"])) > 0.5
               and max(area, k["wpx"] * k["hpx"]) <= 2.2 * min(area, k["wpx"] * k["hpx"]) for k in kept):
            continue
        kept.append(it)
    return kept


def assign_counts(items, texts):
    """Attach a printed stack count (money) to the item it sits in: a number in the bottom third of an
    item's rectangle. Durability like 148/163 is not a count and is ignored."""
    for it in items:
        best = None
        for (x0, y0, x1, y1, text, conf) in texts:
            digits = text.replace(" ", "").replace(",", "")
            if not digits.isdigit() or conf < 0.6:
                continue
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            if it["x"] <= cx <= it["x"] + it["wpx"] and it["y"] + it["hpx"] * 0.6 <= cy <= it["y"] + it["hpx"] + 4:
                best = int(digits)
        if best is not None:
            it["count"] = best


def _label_ink(strip_bgr):
    """Columns holding the label's pale grey text: bright and colourless, so a cyan selection border or a
    colourful icon poking into the strip does not count. A PALE icon right beside the label (a toilet roll, a Salewa
    kit) still joins it; reread_label's index trims that off."""
    s = strip_bgr.astype(np.int16)
    pale = (s.min(axis=2) > 120) & (s.max(axis=2) - s.min(axis=2) < 50)
    return pale.any(axis=0)


def names_item(text, item, index):
    """Does this re-read label name THIS item (the one its picture matched)? As read, or with a first character or
    two dropped: a piece of pale icon beside the label reads as a letter ("OTP" for TP, "6Salewa", "/ F-1"). Never
    trimmed blind: "P226 FDE" cut to "FDE" and trimmed to "DE" named a Desert Eagle magazine (2026-12-16), so the
    trimmed text must name the very item the picture saw, and a label that names some OTHER item exactly is a no."""
    named = index.lookup(text)
    if item["id"] not in named and any(v >= 0.95 for v in named.values()):
        return False
    for k in (0, 1, 2):
        rest = text[k:].lstrip(" /|")
        if len(norm(rest)) < 2:
            break
        if norm(rest) == norm(item.get("short")) or index.lookup(rest).get(item["id"], 0) >= 0.9:
            return True
    return False


def reread_label(img_bgr, item, scale=3):
    """Read just the name strip at the top-right of one tile, larger. A whole area at 2x can skip a tiny label ("TP"
    on toilet paper, the second of two F-1 grenades, 2026-12-16) that this strip alone reads fine. The name is
    right-aligned, so the strip is cut to the pale text running left from the tile's edge (gaps of a word space at
    most: "P226 FDE" has 6 px)
    and read with recognition only: about 0.02 s, where finding the text first took 0.3-0.7 s a tile and the bits
    of icon to its left came back as "/ F-1", "m 42" and "OTP". Texts come back in img_bgr's pixels."""
    H, W = img_bgr.shape[:2]
    x0, y0 = max(0, item["x"] + item["wpx"] // 5), max(0, item["y"] - 1)
    x1, y1 = min(W, item["x"] + item["wpx"] - 2), min(H, item["y"] + 18)
    if x1 - x0 < 8 or y1 - y0 < 8:
        return []
    cols = _label_ink(img_bgr[y0:y1, x0:x1])
    ink = np.flatnonzero(cols)
    if not len(ink):
        return []
    right = left = ink[-1]
    for c in ink[::-1]:
        if left - c > 8:
            break
        left = c
    a, b = max(0, x0 + left - 3), min(W, x0 + right + 3)
    big = cv2.resize(img_bgr[y0:y1, a:b], None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
    result, _ = ocr_engine()(big, use_det=False, use_cls=False)
    return [(float(a), float(y0), float(b), float(y1), text, float(conf))
            for text, conf in (result or []) if text and text.strip()]


class _OneSquare:
    @staticmethod
    def sizes():
        return [(1, 1)]


def unclaimed_labels(img_bgr, claimed, most=40):
    """Texts read one tile at a time from the name strips of one-square tiles nothing claimed. The read of a whole area
    can skip a perfectly clear label: the second of two F-1 grenades side by side (2026-12-16), whose picture no longer
    matches the game's art either. A strip with no light text in it is an empty slot and is not read."""
    grey = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    taken = [(c["x"], c["y"], c["wpx"], c["hpx"]) for c in claimed]
    out, n = [], 0
    for _, x, y, _w, _h, wp, hp, _cell in matcher.propose_rects(img_bgr, _OneSquare):
        rect = (x, y, wp, hp)
        if any(matcher._overlap(rect, t) > 0.30 for t in taken):
            continue
        taken.append(rect)
        strip = grey[y + 2:y + 16, x + wp // 3:x + wp - 3]
        if strip.size == 0 or int((strip > 130).sum()) < 8:
            continue
        out += reread_label(img_bgr, {"x": x, "y": y, "wpx": wp, "hpx": hp})
        n += 1
        if n >= most:
            break
    return out


def label_near(item, texts):
    """The name-like text printed at this rectangle's top-right, or None."""
    for (x0, y0, x1, y1, text, conf) in texts:
        if conf < 0.5 or not _name_like(text, item) or len(norm(text)) < 2:
            continue
        right = item["x"] + item["wpx"]
        if right - 14 <= x1 <= right + 6 and item["y"] - 6 <= y0 <= item["y"] + 22:
            return text
    return None


def _name_like(text, item):
    """Digits alone are a stack count or durability, unless they are exactly the short name of the item the picture
    matched: "42" is a tea (2026-12-16), and 18 more names ("553", "1911", "0013") are digits only."""
    return not NOT_A_NAME.match(text) or (norm(text) and norm(text) == norm(item.get("short")))


def label_agrees(text, item):
    """Could this printed label be this item's name, allowing for OCR slips and a cut-off name? A dog tag's
    label is the dead player's name, so it can never agree and is not asked to."""
    if item["name"].lower().startswith("dogtag"):
        return True
    t = fold(norm(text))
    for nm in (item.get("short") or "", item["name"]):
        k = fold(norm(nm))
        if k and (k in t or (len(t) >= 3 and t in k) or difflib.SequenceMatcher(None, t, k).ratio() >= 0.6):
            return True
    return False


def has_label_near(item, texts):
    """True if the game printed some NAME-like text at this rectangle's top-right - i.e. something is
    really there. (Digits-only text is a stack count or durability, not a label.)"""
    for (x0, y0, x1, y1, text, conf) in texts:
        if conf < 0.5:
            continue
        # A trader window prints the PRICE at the tile's top-left instead of a name ("P 16065"), so its dog tags
        # were all dropped (Trey, 2026-12-16). The rouble/dollar/euro sign there is as good as a label.
        if (TRADER_PRICE.match(text) and item["x"] - 6 <= x0 <= item["x"] + 12
                and item["y"] - 6 <= y0 <= item["y"] + 14):
            return True
        if not _name_like(text, item) or len(norm(text)) < 2:
            continue
        right = item["x"] + item["wpx"]
        if right - 14 <= x1 <= right + 6 and item["y"] - 6 <= y0 <= item["y"] + 22:
            return True
    return False
