"""Tally mode's arithmetic, on real saved scans (no game, no window): items from several screenshots
become one row each, counts add up, highlights pick the right rows, sorting and filters behave, and the
Excel file opens back up with the same rows."""
import json
import pathlib
import tempfile

import modrank
import prices
import scanner
import tally

SCANS = pathlib.Path(__file__).parent / "cache" / "scans"
A = json.loads((SCANS / "20261127-215809.json").read_text(encoding="utf8"))["items"]
B = json.loads((SCANS / "20261127-182633.json").read_text(encoding="utf8"))["items"]
cfg = scanner.load_config()
cfg["manual"], cfg["bag_mode"] = {}, False          # the panel's own bag setting must not matter
cfg["hide_ammo"] = False                             # the ammo rows are tested here; hiding them is checked below
book = prices.load(cfg["mode"])

one = tally.combine([{"n": 1, "items": A}], book, cfg)
both = tally.combine([{"n": 1, "items": A}, {"n": 2, "items": B}], book, cfg)
twice = tally.combine([{"n": 1, "items": A}, {"n": 3, "items": A}], book, cfg)

# one row per distinct item, across screenshots
ids = [r["id"] for r in both]
assert len(ids) == len(set(ids)), "one row per item"
# bags and rigs carry the loot and are left out (hide_carry is on by default); turning it off brings them back
carried = {i["id"] for i in A + B if book["items"].get(i["id"], {}).get("carry") or modrank.is_carry(i["id"])}
assert carried, "the saved scans should include at least one bag or rig"
assert set(ids) == {i["id"] for i in A + B} - carried, "every non-bag, non-rig item is in the tally"
shown_all = tally.combine([{"n": 1, "items": A}, {"n": 2, "items": B}], book, dict(cfg, hide_carry=False))
assert {r["id"] for r in shown_all} == {i["id"] for i in A + B}, "hide_carry off shows every item"
# Trey 2026-12-16: "ammo prices dont need included at all" - Hide ammo (on by default) drops ammo and nothing else
no_ammo = tally.combine([{"n": 1, "items": A}, {"n": 2, "items": B}], book, dict(cfg, hide_ammo=True))
ammo_ids = {r["id"] for r in both if r["kind"] == "ammo" or book["items"].get(r["id"], {}).get("ammo")}
assert ammo_ids, "the saved scans should include some ammo"
assert {r["id"] for r in both} - {r["id"] for r in no_ammo} == ammo_ids, "only ammo is dropped"

# the trader flag: only on flea-valued rows where a trader's best price beats the flea unit price
for r in both:
    rec = book["items"].get(r["id"], {})
    expect = r["basis"] == "flea" and bool(rec.get("trader")) and rec["trader"] > r["unit"]
    assert bool(r["traderBeats"]) == expect, (r["name"], r["traderBeats"], rec.get("trader"), r["unit"])

# a thin flea sample (THIN_OFFERS or fewer offers) is priced at its cheapest listing and marked ~
probe = next(i for i in A if (r := next((x for x in both if x["id"] == i["id"]), None)) and r["basis"] == "flea")
rec = dict(book["items"][probe["id"]])
thin_book = dict(book, items=dict(book["items"]))
for n, want_thin in ((scanner.THIN_OFFERS, True), (scanner.THIN_OFFERS + 1, False)):
    thin_book["items"][probe["id"]] = dict(rec, n=n, low=1234, flea=99999, est=50000, ladder=[[1234, 1], [50000, 9]])
    row = next(r for r in scanner.value_items([probe], thin_book, dict(cfg, flea_basis="smart"))
               if r["id"] == probe["id"])
    if row.get("source"):
        break   # you read this item off the flea screen yourself: that price wins and is never thin
    assert row["thin"] is want_thin and (row["unit"] == 1234) is want_thin, (n, row["thin"], row["unit"])
    assert scanner.fmt_row(row, "unit").startswith("~") is want_thin
    assert row["label"].endswith("~") is want_thin, "the screenshot number carries the ~ too"

# secure containers are hidden like bags and rigs (only the container: its contents are separate items)
GAMMA = "5857a8bc2459772bad15db29"
assert modrank.is_carry(GAMMA), "Secure container Gamma is in the hidden set (run python modrank.py)"
gamma = dict(A[0], id=GAMMA, name="Secure container Gamma", short="Gamma")
assert GAMMA not in {r["id"] for r in scanner.value_items([gamma, A[1]], book, cfg)}
assert GAMMA in {r["id"] for r in scanner.value_items([gamma, A[1]], book, dict(cfg, hide_carry=False))}

# the rank against ALL guns shows only when its switch is on, after the normal rank: A/B (C)
MOD = "544a38634bdc2d58388b4568"
if modrank.load().get("mods", {}).get(MOD):
    brake = dict(A[0], id=MOD, name="muzzle brake", short="brake")
    off = next(r for r in scanner.value_items([brake], book, cfg) if r["id"] == MOD)
    on = next(r for r in scanner.value_items([brake], book, dict(cfg, show_rank_all=True)) if r["id"] == MOD)
    assert off["rank"] and not off["rankAll"] and "(" not in tally.rank_text(off)
    assert on["rankAll"] == modrank.load()["mods"][MOD]["all"]
    assert tally.rank_text(on) == f"{on['rank']}/{on['trueRank']} ({on['rankAll']})"

# the same page twice counts everything twice (and says which screenshots it came from)
by1 = {r["id"]: r for r in one}
for r in twice:
    if r["kind"] == "item" and not r["unread"]:
        assert r["qty"] == 2 * by1[r["id"]]["qty"], (r["name"], r["qty"], by1[r["id"]]["qty"])
        assert r["total"] == round(r["unit"] * r["qty"]), r["name"]
    assert r["shots"] == [1, 3]
assert tally.summary(twice)["total"] >= 2 * tally.summary(one)["total"] - 2

# bag mode is forced: value is the pile, not one
pile = next(r for r in one if r["kind"] == "item" and r["qty"] > 1 and r["unit"])
assert pile["value"] == round(pile["unit"] * pile["qty"])
for r in both:
    if r["id"] in {i["id"] for i in B} and r["id"] not in {i["id"] for i in A}:
        assert r["shots"] == [2]

# highlights: top N by the chosen number, never an unpriced row, ties kept
priced = [r for r in both if r["kind"] == "item" and r["total"]]
top3 = tally.top_ids(both, "total", 3)
best = sorted(priced, key=lambda r: -r["total"])
assert {r["id"] for r in best[:3]} <= top3 and all(next(r for r in both if r["id"] == i)["total"] >= best[2]["total"]
                                                 for i in top3)
most = tally.top_ids(both, "qty", 1)
assert max(r["qty"] for r in both) == next(r["qty"] for r in both if r["id"] in most)
assert not tally.top_ids(both, "", 5) and not tally.top_ids(both, "total", 0)
fake = [{"id": "a", "kind": "item", "total": 5}, {"id": "b", "kind": "item", "total": 5},
        {"id": "c", "kind": "item", "total": 1}, {"id": "d", "kind": "ammo", "total": 0},
        {"id": "e", "kind": "unsure", "unit": 999999, "total": 0}]
assert tally.top_ids(fake, "total", 1) == {"a", "b"}, "a tie at the cut-off keeps both"
assert "e" not in tally.top_ids(fake, "unit", 5), "an unsure row is never the 'highest value'"

# sorting: numbers highest first by default, flip works, unsure rows always last
s = tally.sort_rows(both, "total", True)
tots = [r["total"] for r in s if r["kind"] == "item"]
assert tots == sorted(tots, reverse=True)
up = [r["total"] for r in tally.sort_rows(both, "total", False) if r["kind"] == "item"]
assert up == sorted(up), "a second click flips it"
names = [tally.shown_name(r).lower() for r in tally.sort_rows(both, "item", False) if r["kind"] != "unsure"]
assert names == sorted(names)
for key in tally.SORTABLE:
    for desc in (True, False):
        out = tally.sort_rows(both, key, desc)
        kinds = [r["kind"] == "unsure" for r in out]
        assert kinds == sorted(kinds), f"unsure last when sorting by {key}"
        assert len(out) == len(both)

# filters
word = tally.shown_name(best[0]).split()[0]
hit = tally.filter_rows(both, word.upper())
assert best[0] in hit and all(word.lower() in (r["name"] + (r.get("nick") or "")).lower() for r in hit)
big = tally.filter_rows(both, min_total=best[0]["total"])
assert all(r["kind"] != "item" or r["total"] >= best[0]["total"] for r in big) and best[0] in big
assert all(r["kind"] != "ammo" for r in tally.filter_rows(both, show_ammo=False))
assert [r["id"] for r in tally.filter_rows(both, only=top3)] == [r["id"] for r in both if r["id"] in top3]

# nothing to tally
assert tally.combine([{"n": 1, "items": []}], book, cfg) == []

# Excel: the same rows come back, highlighted rows filled, numbers are numbers
import openpyxl
path = pathlib.Path(tempfile.mkdtemp()) / "t.xlsx"
out = tally.export(s, path, top3)
wb = openpyxl.load_workbook(out)
ws = wb["Tally"]
rows = list(ws.iter_rows(values_only=True))
assert rows[0][1] == "Item" and len(rows) == len(s) + 1
assert [r[2] for r in rows[1:]] == [r["name"] for r in s]
filled = {ws.cell(row=i + 2, column=3).value for i in range(len(s)) if ws.cell(row=i + 2, column=1).fill.fgColor.rgb
          not in (None, "00000000")}
assert filled == {r["name"] for r in s if r["id"] in top3}, filled
first_item = next(i for i, r in enumerate(s) if r["kind"] == "item")
assert isinstance(rows[first_item + 1][5], int), "totals are numbers Excel can sum"
assert ws.auto_filter.ref and ws.freeze_panes == "A2"
# Rank sort: the stat rank always wins and the true rank only breaks ties, on the +/- scale too (2026-12-16)
ranked = [{"kind": "item", "rank": r, "trueRank": t} for r, t in
          (("S", "F"), ("S-", "S-"), ("A+", "D"), ("A", "A"), ("B-", "B-"), ("B-", "C-"), ("F", "F"))]
assert [(r["rank"], r["trueRank"]) for r in sorted(ranked, key=lambda r: tally.metric(r, "rank"), reverse=True)] == \
    [(r["rank"], r["trueRank"]) for r in ranked], "rank sort mixes grades"

print(f"tally OK: {len(both)} rows from 2 screenshots, {tally.summary(both)['pieces']} pieces, "
      f"{tally.summary(both)['total']:,} RUB")
