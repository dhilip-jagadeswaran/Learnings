#!/usr/bin/env python3
"""The Machine Wakes Up: renderer (deterministic window.renderAt(t)).

  npm install --prefix ../_tmp three@0.188.0 @fontsource/sora @fontsource/inter @fontsource/jetbrains-mono
  python render.py --preview                 # style frames + contact sheet in ../_tmp/wakes/preview/
  python render.py --at 7.5 20               # single frames
  python render.py --check                   # determinism + page errors
  python render.py --video out.mp4 [--audio mix.wav] [--from 0 --to 58]

Uses timeline.json next to this file (or --timeline). Station starts/ends drive everything.
"""
import argparse
import base64
import io
import json
import os
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
NM = ROOT.parents[3] / "node_modules"  # shared: run npm install in videos/
PREVIEW = ROOT.parent / "_tmp" / "wakes" / "preview"
TYPES = {".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css",
         ".woff2": "font/woff2", ".woff": "font/woff"}
NVIDIA_ICD = "/usr/share/glvnd/egl_vendor.d/10_nvidia.json"
if os.path.exists(NVIDIA_ICD):
    os.environ.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", NVIDIA_ICD)
ARGS = (["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] if os.environ.get("BOOT_SOFTWARE_GL")
        else ["--use-angle=gl-egl", "--ignore-gpu-blocklist", "--enable-gpu"])
# style frame per station: name -> (station id, fraction of the station)
STILLS = {
    "00-frame0": ("open", 0.0), "01-rewind": ("rewind", 0.42), "02-power": ("power", 0.62), "03-uefi-scan": ("uefi", 0.45),
    "04-uefi-menu": ("uefi", 0.85), "05-boot-partition": ("esp", 0.8), "06-grub-menu": ("grub", 0.4),
    "07-grub-load": ("grub", 0.86), "08-kernel-tower": ("kernel", 0.6), "09-kernel-log": ("kernel", 0.8),
    "10-disk": ("initramfs", 0.17), "11-inside": ("initramfs", 0.44), "12-toolbox": ("initramfs", 0.69),
    "13-bridge": ("initramfs", 0.9), "14-systemd": ("systemd", 0.52), "15-services": ("systemd", 0.8),
    "16-gate": ("login", 0.34), "17-desktop": ("login", 0.66), "18-pullup": ("login", 0.79), "19-city-login": ("login", 0.86),
    "20-loop": ("login", 1.0),
}


def open_page(p, timeline):
    browser = p.chromium.launch(args=ARGS)
    page = browser.new_page(viewport={"width": 1080, "height": 1920})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))

    def serve(route):
        path = route.request.url.split("boot.local", 1)[1].split("?")[0]
        f = timeline if path == "/timeline.json" else NM / path[4:] if path.startswith("/nm/") else ROOT / path.lstrip("/")
        if f.is_file():
            route.fulfill(body=f.read_bytes(), content_type=TYPES.get(f.suffix, "application/octet-stream"))
        else:
            route.fulfill(status=404, body="")

    page.route("http://boot.local/**", serve)
    page.goto("http://boot.local/index.html")
    try:
        page.wait_for_function("window.ready === true", timeout=60000)
    except Exception:
        sys.exit("page failed:\n" + "\n".join(errors[:10]))
    return browser, page, errors


def grab(cdp, page, t, fmt="jpeg"):
    page.evaluate("t => window.renderAt(t)", t)
    args = {"format": fmt, "optimizeForSpeed": True}
    if fmt == "jpeg":
        args["quality"] = 95
    return base64.b64decode(cdp.send("Page.captureScreenshot", args)["data"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--at", type=float, nargs="+")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--video")
    ap.add_argument("--audio")
    ap.add_argument("--from", dest="start", type=float, default=0.0)
    ap.add_argument("--to", type=float)
    ap.add_argument("--timeline", type=Path, default=ROOT / "timeline.json")
    a = ap.parse_args()
    tl = json.loads(a.timeline.read_text())
    PREVIEW.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser, page, errors = open_page(p, a.timeline.resolve())
        cdp = page.context.new_cdp_session(page)
        print("GPU:", page.evaluate("window.glInfo()"))

        if a.preview:
            st = {s["id"]: s for s in tl["stations"]}
            shots = []
            for name, (sid, frac) in STILLS.items():
                s = st[sid]
                t = min(tl["duration"] - 0.01, s["start"] + frac * (s["end"] - s["start"]))
                png = grab(cdp, page, t, "png")
                (PREVIEW / f"{name}.png").write_bytes(png)
                shots.append((f"{name}  {t:.1f}s", Image.open(io.BytesIO(png)).convert("RGB")))
            cols, tw, th = 7, 360, 640
            rows = (len(shots) + cols - 1) // cols
            sheet = Image.new("RGB", (cols * (tw + 8), rows * (th + 30)), "#3a3a3a")
            d = ImageDraw.Draw(sheet)
            for i, (name, im) in enumerate(shots):
                x, y = (i % cols) * (tw + 8), (i // cols) * (th + 30)
                sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y + 28))
                d.text((x + 6, y + 6), name, fill="white")
            sheet.save(PREVIEW / "contact-sheet.jpg", quality=90)
            print("wrote", PREVIEW)

        if a.at:
            for t in a.at:
                out = PREVIEW / f"at-{t:06.2f}.png"
                out.write_bytes(grab(cdp, page, t, "png"))
                print(out)

        if a.check:
            ts = [0.0, 3.0, 9.0, 24.0, 37.0, 45.0, 56.0]
            first = [grab(cdp, page, t, "png") for t in ts]
            again = [grab(cdp, page, t, "png") for t in reversed(ts)][::-1]
            bad = [t for t, x, y in zip(ts, first, again) if x != y]
            f0, fN = grab(cdp, page, 0.0, "png"), grab(cdp, page, tl["duration"], "png")
            print("determinism:", "ok" if not bad else f"DIFFERS at {bad}", "| loop frame0==last:", f0 == fN)
            # full pass: every 0.25 s must render without page errors
            t0 = time.time()
            n = int(tl["duration"] * 4)
            for i in range(n):
                grab(cdp, page, i / 4)
            print(f"sweep: {n} frames, {(time.time() - t0) / n:.3f} s/frame")

        if a.video:
            fps = tl.get("fps", 30)
            end = a.to or tl["duration"]
            n = round((end - a.start) * fps)
            cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-i", "-"]
            if a.audio:
                cmd += ["-ss", str(a.start), "-i", a.audio]
            cmd += ["-vf", "scale=1080:1920:in_range=full:out_color_matrix=bt709:out_range=tv,noise=alls=1.5:allf=t,format=yuv420p,setsar=1",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-maxrate", "10M", "-bufsize", "20M",
                    "-g", "60", "-keyint_min", "30", "-sc_threshold", "0", "-aq-mode", "3", "-color_range", "tv",
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
            if a.audio:
                cmd += ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-shortest"]
            tmp = Path(a.video).with_name("video_rendering.mp4")
            ff = subprocess.Popen(cmd + ["-movflags", "+faststart", str(tmp)], stdin=subprocess.PIPE)
            t0 = time.time()
            for i in range(n):
                ff.stdin.write(grab(cdp, page, a.start + i / fps))
                if i % 150 == 149:
                    print(f"{i + 1}/{n}  {(time.time() - t0) / (i + 1):.3f} s/frame", flush=True)
            ff.stdin.close()
            if ff.wait() == 0:
                tmp.rename(a.video)
            print(f"{a.video}: {n} frames in {time.time() - t0:.0f}s ({(time.time() - t0) / n:.3f} s/frame)")

        browser.close()
        if errors:
            sys.exit("page errors:\n" + "\n".join(errors[:10]))


if __name__ == "__main__":
    main()
