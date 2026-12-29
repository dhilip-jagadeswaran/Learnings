#!/usr/bin/env python3
"""Real screenshot of the public GitHub page -> media/github.png (2x)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT = Path(__file__).resolve().parent / "media"
OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    pg = p.chromium.launch(channel="chromium").new_page(viewport={"width": 480, "height": 900}, device_scale_factor=2)
    pg.goto("https://github.com/anomalyco/opencode", wait_until="domcontentloaded", timeout=60000)
    pg.wait_for_timeout(3000)
    pg.screenshot(path=str(OUT / "github.png"))
    print(pg.title())
