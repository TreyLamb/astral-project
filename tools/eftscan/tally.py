"""Tally mode: many screenshots in, one inventory out.

Each screenshot is scanned exactly as a normal scan is; the items from all of them are then valued
together in bag mode, so twelve Salewas spread over three stash pages are ONE row with Qty 12. The
panel owns the screenshots and the window; everything here is plain data, so it can be tested
without a game or a window.

Two screenshots that show the same items count them twice. There is no way to tell "the same
Salewa seen twice" from "two Salewas", so the help text says so instead of guessing.
"""
import csv
import time

import modrank
import scanner

# What a highlight can rank by. "qty" is the number of pieces (rounds and roubles count one per stack
# the price feed cannot see inside, see `pieces`).
HIGHLIGHTS = {
    "": "No highlight",
    "qty": "Most items (quantity)",
    "total": "Highest total value",
    "unit": "Highest value each",
    "perSlot": "Highest value per slot",
}
# (title, width, anchor, stretches) - the tally list's columns, in the order they are shown
COLUMNS = {"no": ("#", 46, "center", False), "item": ("Item", 260, "w", True), "rank": ("Rank", 84, "center", False),
           "qty": ("Qty", 70, "e", False),
           "unit": ("Each", 92, "e", False), "perSlot": ("Per slot", 90, "e", False),
           "total": ("Total", 104, "e", False), "slots": ("Slots", 60, "e", False),
           "shots": ("Screens", 80, "center", False), "price": ("Price from", 170, "w", False)}
SORTABLE = ("item", "rank", "qty", "unit", "total", "perSlot", "slots", "shots", "price")
KIND_ORDER = {"item": 0, "ammo": 1, "unsure": 2}


def combine(results, book, cfg):
    """results: [{"n": screenshot number, "items": [...]}, ...] -> one row per distinct item.

    Valued in bag mode whatever the panel's own setting is: a tally is a count. Each row also says which
    screenshots it was seen in ("shots"), so a row that looks doubled can be traced to the pages."""
    items, seen = [], {}
    for res in results:
        items.extend((it, res["n"]) for it in res.get("items") or [])
    if not items:
        return []
    rows = scanner.value_items([it for it, _ in items], book, dict(cfg, bag_mode=True))
    for it, n in items:   # after valuing: a dog tag's row is its level, set there
        seen.setdefault(it.get("row", it["id"]), set()).add(n)
    for r in rows:
        r["shots"] = sorted(seen.get(r["id"], ()))
    return rows


def price_note(row):
    """Where a row's number comes from, in a few words."""
    if row["kind"] == "unsure":
        return "UNSURE match - not counted"
    if row["kind"] == "ammo":
        return f"ammo tier {row['ammoTier']} - not priced"
    note = {"manual": "your price", "trader": "trader", "money": "money", "flea": "flea", None: "no price"}.get(
        row["basis"], row["basis"] or "")
    if row["basis"] == "flea" and row.get("source"):
        note = "flea (read from your flea screen)"
    if row.get("twins"):
        note += " - could also be " + " / ".join(row["twins"])
    if row.get("weak"):
        note += f" - {row['weak']} unsure"
    if row.get("unread"):
        note += f" - {row['unread']} stack count(s) unread"
    return note


def metric(row, key):
    """A row's number for sorting and highlighting. Rows with no price sort as 0, never as missing."""
    if key == "qty":
        return row.get("qty") or 0
    if key == "slots":
        return row.get("slots") or 0
    if key == "shots":
        return len(row.get("shots") or ())
    if key == "rank":       # stat rank first, true rank breaks ties; unranked rows sort as 0
        n = len(modrank.ORDER)
        return (n - modrank.ORDER.index(row["rank"])) * (n + 1) + n - modrank.ORDER.index(row["trueRank"]) \
            if row.get("rank") else 0
    if row["kind"] != "item":
        return 0
    return row.get(key) or 0


def shown_name(row):
    return row.get("nick") or row["name"]


def rank_text(row):
    if not row.get("rank"):
        return ""
    return f"{row['rank']}/{row['trueRank']}" + (f" ({row['rankAll']})" if row.get("rankAll") else "")


def top_ids(rows, key, n):
    """The ids of the n rows that rank highest by `key`, ignoring rows that score 0 on it (an unpriced
    row is never the 'highest value'). Ties at the cut-off are all kept, so a highlight never picks one
    of two equal rows at random."""
    if not key or n <= 0:
        return set()
    scored = sorted((r for r in rows if metric(r, key) > 0), key=lambda r: -metric(r, key))
    if len(scored) <= n:
        return {r["id"] for r in scored}
    cut = metric(scored[n - 1], key)
    return {r["id"] for r in scored if metric(r, key) >= cut}


def sort_rows(rows, key, descending=True):
    """Sort for display. Text columns sort A-Z by default; number columns highest first. Unsure rows
    stay at the bottom of every sort: they have no trustworthy number to sort by."""
    if key == "item":
        out = sorted(rows, key=lambda r: shown_name(r).lower(), reverse=descending)
    elif key == "price":
        out = sorted(rows, key=lambda r: (KIND_ORDER[r["kind"]], price_note(r)), reverse=descending)
    else:
        out = sorted(rows, key=lambda r: shown_name(r).lower())
        out.sort(key=lambda r: metric(r, key), reverse=descending)
    return sorted(out, key=lambda r: r["kind"] == "unsure")      # stable: keeps the order above


def filter_rows(rows, text="", min_total=0, show_ammo=True, show_unsure=True, only=None):
    """text: every word must appear in the name (or nickname). min_total: priced rows below it are hidden
    (ammo and unsure rows have no total, so this filter leaves them to their own switches). only: a set of
    ids to keep (the highlighted rows)."""
    words = text.lower().split()
    out = []
    for r in rows:
        hay = (r["name"] + " " + (r.get("nick") or "") + " " + (r.get("short") or "")).lower()
        if any(w not in hay for w in words):
            continue
        if r["kind"] == "ammo" and not show_ammo:
            continue
        if r["kind"] == "unsure" and not show_unsure:
            continue
        if min_total and r["kind"] == "item" and (r.get("total") or 0) < min_total:
            continue
        if only is not None and r["id"] not in only:
            continue
        out.append(r)
    return out


def summary(rows):
    priced = [r for r in rows if r["kind"] == "item"]
    return {"distinct": len(rows), "priced": len(priced), "pieces": sum(r.get("qty") or 0 for r in rows),
            "total": sum(r.get("total") or 0 for r in priced),
            "slots": sum(r.get("slots") or 0 for r in priced),
            "unsure": sum(1 for r in rows if r["kind"] == "unsure"),
            "ammo": sum(1 for r in rows if r["kind"] == "ammo")}


def table(rows):
    """The rows as plain cells, header first - the same columns the window shows."""
    head = ["#", "Item", "Official name", "Rank / true rank", "Qty", "Each (RUB)", "Total (RUB)", "Per slot (RUB)",
            "Slots", "Screenshots", "Price from"]
    body = []
    for n, r in enumerate(rows, 1):
        priced = r["kind"] == "item"
        body.append([n, shown_name(r), r["name"], rank_text(r), r.get("qty") or 0,
                     r.get("unit") if priced else None, r.get("total") if priced else None,
                     r.get("perSlot") if priced else None, r.get("slots") or 0,
                     ", ".join(str(s) for s in r.get("shots") or ()), price_note(r)])
    return head, body


def export(rows, path, highlighted=(), title="EFT tally"):
    """Write the rows to .xlsx (openpyxl) with a filter on every column, the header frozen and the
    highlighted rows filled. Falls back to .csv when openpyxl is missing. -> the path written."""
    head, body = table(rows)
    try:
        import openpyxl
        from openpyxl.styles import Font, PatternFill
        from openpyxl.utils import get_column_letter
    except ImportError:
        path = str(path).rsplit(".", 1)[0] + ".csv"
        with open(path, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(head)
            w.writerows(body)
        return path

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Tally"
    ws.append(head)
    for cell in ws[1]:
        cell.font = Font(bold=True)
    fill = PatternFill("solid", fgColor="9BE8F2")
    for r, cells in zip(rows, body):
        ws.append(cells)
        if r["id"] in highlighted:
            for cell in ws[ws.max_row]:
                cell.fill = fill
    for col in (5, 6, 7):
        for (cell,) in ws.iter_rows(min_row=2, min_col=col, max_col=col):
            cell.number_format = "#,##0"
    widths = [5, 34, 34, 7, 12, 13, 13, 7, 12, 30]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions
    s = summary(rows)
    info = wb.create_sheet("About")
    for line in ([title], ["Made", time.strftime("%Y-%m-%d %H:%M")], ["Distinct items", s["distinct"]],
                 ["Pieces", s["pieces"]], ["Total value of priced items (RUB)", s["total"]],
                 ["Unsure rows (not counted)", s["unsure"]], ["Ammo rows (tiered, not priced)", s["ammo"]]):
        info.append(line)
    info.column_dimensions["A"].width = 36
    wb.save(path)
    return str(path)
