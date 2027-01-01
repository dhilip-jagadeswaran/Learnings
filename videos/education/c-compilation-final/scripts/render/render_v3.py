#!/usr/bin/env python3
"""Stills: render_v3.py --at 1 2.5   Cover: render_v3.py --cover OUT.png   Video: render_v3.py OUT.mp4 build/master.wav"""
import json, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
TL = (HERE / "timeline.js").read_text(encoding="utf-8")
FPS, GOP, WORKERS = 30, 60, 6
FRAMES = round(json.loads(TL[TL.index("{"):TL.rindex("}") + 1])["duration"] * FPS)
ENC = ("-c:v libx264 -preset slow -crf 17 -maxrate 12M -bufsize 24M -profile:v high -g 60 -keyint_min 30 -sc_threshold 0 -aq-mode 3 "
       "-pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709").split()


def shoot(times, sink, cover=None):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--force-color-profile=srgb", "--hide-scrollbars", "--disable-lcd-text"])
        page = b.new_page(viewport={"width": 1080, "height": 1920})
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto((HERE / "index.html").as_uri())
        page.evaluate("Promise.all(['400 20px DINish','700 20px DINish','700 20px CascMono'].map(f => document.fonts.load(f)))")
        if errs or not page.evaluate("window.__ready === true"):
            raise SystemExit(f"page did not start: {errs}")
        if cover:
            page.evaluate("window.renderCover()")
            page.screenshot(path=cover)
        for t in times:
            page.evaluate("t => window.renderAt(t)", t)
            sink(t, page.screenshot(type="jpeg", quality=95))
            if errs:
                raise SystemExit(f"page error at {t}: {errs[0]}")
        b.close()


def chunk(a):
    lo, hi, out = a
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-",
                           "-vf", "scale=in_range=full:out_color_matrix=bt709:out_range=tv,noise=alls=1.5:allf=t,format=yuv420p,setsar=1", *ENC, out], stdin=subprocess.PIPE)
    shoot([i / FPS for i in range(lo, hi)], lambda t, jpg: ff.stdin.write(jpg))
    ff.stdin.close()
    assert ff.wait() == 0
    return out


if __name__ == "__main__":
    if sys.argv[1] == "--at":
        d = Path("/tmp/vo/final"); d.mkdir(parents=True, exist_ok=True)
        shoot([float(x) for x in sys.argv[2:]], lambda t, jpg: (d / f"{t:06.2f}.jpg").write_bytes(jpg))
    elif sys.argv[1] == "--cover":
        shoot([], None, sys.argv[2])
    else:
        dst, wav = sys.argv[1:]
        with tempfile.TemporaryDirectory() as d, ProcessPoolExecutor(WORKERS) as ex:
            parts = list(ex.map(chunk, [(i, min(i + GOP * 3, FRAMES), f"{d}/{i:05d}.mp4") for i in range(0, FRAMES, GOP * 3)]))
            Path(d, "l.txt").write_text("".join(f"file '{p}'\n" for p in parts))
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", f"{d}/l.txt", "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                            "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", str(FRAMES / FPS), "-movflags", "+faststart", dst], check=True)
