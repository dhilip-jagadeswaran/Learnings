#!/usr/bin/env python3
"""reel_log.py - log Instagram Reels metrics and review them against your own median.

Commands:
    init    create an empty CSV log
    add     append one post (raw counts only; rates are derived)
    report  per-post rates, rolling median comparison, grouped summary, verdicts

Rates are always per 1K views:
    sends_per_1k, saves_per_1k, follows_per_1k

Usage:
    python reel_log.py init --csv reels.csv
    python reel_log.py add --csv reels.csv --date 2026-12-22 --url ... --views 1200 --sends 21
    python reel_log.py report --csv reels.csv --window 8
    python reel_log.py --selftest

Exit codes: 0 ok, 1 no data, 2 usage/file error.
"""

from __future__ import annotations

import argparse
import csv
import os
import statistics
import sys

FIELDS = [
    "date", "url", "series", "style", "hook_type", "length_s", "topic", "trial",
    "views", "nonfollowers_pct", "avg_watch_s", "sends", "saves", "likes",
    "comments", "profile_visits", "follows",
]
NUMERIC = ["length_s", "views", "nonfollowers_pct", "avg_watch_s", "sends", "saves",
           "likes", "comments", "profile_visits", "follows"]


def cmd_init(args) -> int:
    if os.path.exists(args.csv) and not args.force:
        print(f"error: {args.csv} exists (use --force)", file=sys.stderr)
        return 2
    with open(args.csv, "w", newline="", encoding="utf-8") as fh:
        csv.DictWriter(fh, fieldnames=FIELDS).writeheader()
    print("created", args.csv)
    return 0


def cmd_add(args) -> int:
    row = {k: getattr(args, k, "") for k in FIELDS}
    row = {k: ("" if v is None else str(v)) for k, v in row.items()}
    exists = os.path.exists(args.csv)
    with open(args.csv, "a", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS)
        if not exists:
            w.writeheader()
        w.writerow(row)
    print("added", args.url or row["date"])
    return 0


def _num(row: dict, key: str) -> float | None:
    try:
        v = row.get(key, "")
        return float(v) if v not in ("", None) else None
    except ValueError:
        return None


def derive(row: dict) -> dict:
    views = _num(row, "views") or 0
    out = dict(row)
    for key in ("sends", "saves", "follows"):
        val = _num(row, key) or 0
        out[f"{key}_per_1k"] = round(val / views * 1000, 2) if views else None
    return out


def load(path: str) -> list[dict]:
    with open(path, newline="", encoding="utf-8-sig") as fh:
        return [derive(r) for r in csv.DictReader(fh)]


def verdict(value: float | None, median: float | None, window: int) -> str:
    if value is None or median is None or median == 0:
        return "NEW "
    ratio = value / median
    if ratio >= 1.15:
        return "KEEP"
    if ratio >= 0.85:
        return "WATCH"
    return "CUT "


def cmd_report(args) -> int:
    rows = load(args.csv)
    rows = [r for r in rows if (_num(r, "views") or 0) > 0]
    if not rows:
        print("no rows with views yet")
        return 1
    rows.sort(key=lambda r: r.get("date", ""))
    sends = [r["sends_per_1k"] for r in rows if r["sends_per_1k"] is not None]
    saves = [r["saves_per_1k"] for r in rows if r["saves_per_1k"] is not None]
    median = statistics.median(sends[-args.window:]) if sends else None
    median_saves = statistics.median(saves[-args.window:]) if saves else None

    print(f"{'date':<11} {'series':<14} {'hook':<14} {'len':>4} {'views':>7} "
          f"{'send/1K':>8} {'save/1K':>8} {'fol/1K':>7} {'v':<5}")
    for r in rows:
        print(f"{r.get('date',''):<11} {r.get('series',''):<14} {r.get('hook_type',''):<14} "
              f"{r.get('length_s',''):>4} {int(_num(r,'views') or 0):>7} "
              f"{r['sends_per_1k']!s:>8} {r['saves_per_1k']!s:>8} {r['follows_per_1k']!s:>7} "
              f"{verdict(r['sends_per_1k'], median, args.window)}")
    print()
    print(f"rolling median sends/1K (last {args.window}): {median}")
    print(f"rolling median saves/1K (last {args.window}): {median_saves}")

    for group in ("series", "hook_type", "style"):
        agg: dict[str, list[float]] = {}
        for r in rows:
            g = (r.get(group) or "").strip()
            if g and r["sends_per_1k"] is not None:
                agg.setdefault(g, []).append(r["sends_per_1k"])
        if agg:
            print(f"\nby {group}:")
            for k, vals in sorted(agg.items(), key=lambda kv: -statistics.mean(kv[1])):
                print(f"  {k:<18} n={len(vals):<3} mean sends/1K={statistics.mean(vals):.2f}")
    return 0


def _selftest() -> int:
    import io
    import tempfile
    rows = [
        {"views": "1000", "sends": "20", "saves": "30", "follows": "2"},
        {"views": "500", "sends": "20", "saves": "40", "follows": "5"},
        {"views": "0", "sends": "3", "saves": "3", "follows": "0"},
    ]
    d = [derive(r) for r in rows]
    assert d[0]["sends_per_1k"] == 20.0
    assert d[1]["sends_per_1k"] == 40.0
    assert d[1]["follows_per_1k"] == 10.0
    assert d[2]["sends_per_1k"] is None
    assert verdict(25, 20, 8) == "KEEP"
    assert verdict(20, 20, 8) == "WATCH"
    assert verdict(5, 20, 8) == "CUT "
    assert verdict(5, None, 8) == "NEW "
    median = statistics.median([20.0, 40.0])
    assert median == 30.0
    print("selftest: 10/10 assertions passed")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="Log and review Instagram Reels metrics.")
    p.add_argument("--selftest", action="store_true")
    sub = p.add_subparsers(dest="cmd")

    i = sub.add_parser("init", help="create an empty CSV log")
    i.add_argument("--csv", required=True)
    i.add_argument("--force", action="store_true")

    a = sub.add_parser("add", help="append one post")
    a.add_argument("--csv", required=True)
    for f in FIELDS:
        a.add_argument(f"--{f.replace('_', '-')}", dest=f, default="")

    r = sub.add_parser("report", help="summarise the log")
    r.add_argument("--csv", required=True)
    r.add_argument("--window", type=int, default=8, help="rolling window for the median (default 8)")

    args = p.parse_args(argv)
    if args.selftest:
        return _selftest()
    if args.cmd == "init":
        return cmd_init(args)
    if args.cmd == "add":
        return cmd_add(args)
    if args.cmd == "report":
        return cmd_report(args)
    p.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
