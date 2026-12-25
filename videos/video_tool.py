#!/usr/bin/env python3
"""Cross-platform (Linux/macOS/Windows) project scaffolder & intermediate cleaner."""
from __future__ import annotations

import argparse
import shutil
from pathlib import Path

BASE = Path(__file__).resolve().parent


def scaffold(track: str, slug: str) -> None:
    proj = BASE / track / slug
    for sub in (
        "notes",
        "scripts",
        "scripts/_tmp/raw_capture",
        "scripts/_tmp/audio",
        "scripts/_tmp/frames",
        "scripts/_tmp/preview",
        "video",
    ):
        (proj / sub).mkdir(parents=True, exist_ok=True)
    dl = proj / "DRIVE-LINK.txt"
    if not dl.exists():
        dl.write_text(
            f"Project: {track}/{slug}\n"
            "Drive Folder: <pending gdrive upload>\n"
            "Account: thelinux.dev1804@gmail.com\n",
            encoding="utf-8",
        )
    print(f"Scaffolded {track}/{slug} at {proj}")


def clean(track: str, slug: str, dry_run: bool = False) -> None:
    proj = BASE / track / slug
    if not proj.is_dir():
        raise SystemExit(f"Video folder not found: {proj}")
    for rel in ("scripts/_tmp", "scripts/build", "build", "raw_capture", "video/build"):
        target = proj / rel
        if target.exists():
            if dry_run:
                print(f"[WhatIf] Would remove {target}")
            else:
                shutil.rmtree(target)
                print(f"Removed {target}")
    for f in list(proj.rglob("*.wav")) + list(proj.rglob("tts_*.mp3")):
        if dry_run:
            print(f"[WhatIf] Would remove {f}")
        else:
            f.unlink()
            print(f"Removed {f}")
    print(f"Cleanup complete for {track}/{slug}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["new", "clean"])
    ap.add_argument("slug")
    ap.add_argument("--track", choices=["education", "viral"], default="education")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    if args.action == "new":
        scaffold(args.track, args.slug)
    else:
        clean(args.track, args.slug, dry_run=args.dry_run)
