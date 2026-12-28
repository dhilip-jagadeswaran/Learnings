#!/usr/bin/env python3
"""Draw the three look stills with the Prism V5 render stage: look-1.jpg .. look-3.jpg, and look.jpg side by side."""
import io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / "viral/prism-download-manager/scripts"))
import render
render.ROOT = HERE
with sync_playwright() as p:
    s = render.Stage(p)
    ims = [Image.open(io.BytesIO(s.shot(i))).convert("RGB") for i in range(3)]
    if s.errors: sys.exit("\n".join(s.errors))
sheet = Image.new("RGB", (3 * 720 + 40, 1280), "#111")
for i, im in enumerate(ims):
    im.save(HERE / f"look-{i + 1}.jpg", quality=92); sheet.paste(im.resize((720, 1280), Image.LANCZOS), (i * 740, 0))
sheet.save(HERE / "look.jpg", quality=90); print(HERE / "look.jpg")
