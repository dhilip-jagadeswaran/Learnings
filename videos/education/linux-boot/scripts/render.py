#!/usr/bin/env python3
"""Boot Relay renderer.

  npm install --prefix _tmp three@0.188.0 @fontsource/libre-franklin @fontsource/cascadia-mono
  python render.py --preview                 # style frames + contact sheet in _tmp/preview/
  python render.py --options                 # colour strengths A/B/C side by side
  python render.py --at 7.5 20               # single frames
  python render.py --check                   # determinism + page-error check
  python render.py --video out.mp4 [--audio mix.wav] [--from 0 --to 58] [--workers 8] [--draft]
"""
import argparse
import base64
import io
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
WIDE = "--wide" in sys.argv  # 1920x1080 YouTube cut instead of the 1080x1920 reel
W, H = (1920, 1080) if WIDE else (1080, 1920)
NM = ROOT.parents[2] / "node_modules"  # shared: run npm install in videos/
PREVIEW = ROOT / "_tmp" / "preview"
GOP = 60
TYPES = {".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff"}
# NVIDIA if present, else whatever EGL finds; BOOT_SOFTWARE_GL=1 forces swiftshader.
NVIDIA_ICD = "/usr/share/glvnd/egl_vendor.d/10_nvidia.json"
if os.path.exists(NVIDIA_ICD):
    os.environ.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", NVIDIA_ICD)
ARGS = (["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] if os.environ.get("BOOT_SOFTWARE_GL")
        else ["--use-angle=gl-egl", "--ignore-gpu-blocklist", "--enable-gpu"])
# records what text is drawn in which font, so --check can prove nothing fell back to a system font
GLYPHS = """
window.__glyphs = {};
window.__add = (font, s) => { const k = font.replace(/[\\d.]+px(\\/\\S+)?/, '40px'); const set = (window.__glyphs[k] ||= new Set()); for (const c of String(s)) if (c.trim()) set.add(c); };
const fillText = CanvasRenderingContext2D.prototype.fillText;
CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { window.__add(this.font, s); return fillText.call(this, s, ...a); };
window.__dom = () => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const el = n.parentElement; if (el.tagName === 'SCRIPT') continue; const c = getComputedStyle(el); window.__add(`${c.fontWeight} 40px ${c.fontFamily}`, c.textTransform === 'uppercase' ? n.data.toUpperCase() : n.data); } };
"""


def font_check(s):
    """Every character, in the font it was drawn with, must come from a bundled web font."""
    used = s.page.evaluate("""() => Object.entries(window.__glyphs).filter(([, v]) => v.size).map(([font, v], i) => {
        const d = document.createElement('div'); d.id = 'fc' + i; d.style.cssText = 'position:absolute;top:0;left:0;opacity:.01';
        d.style.font = font; d.textContent = [...v].join(''); document.body.append(d); return font; })""")
    s.cdp.send("DOM.enable"), s.cdp.send("CSS.enable")
    root = s.cdp.send("DOM.getDocument")["root"]["nodeId"]
    seen = set()
    for i, font in enumerate(used):
        node = s.cdp.send("DOM.querySelector", {"nodeId": root, "selector": f"#fc{i}"})["nodeId"]
        for f in s.cdp.send("CSS.getPlatformFontsForNode", {"nodeId": node})["fonts"]:
            assert f["isCustomFont"] and f["familyName"].startswith(("Libre Franklin", "Cascadia")), f"fallback font {f['familyName']} in {font}"
            seen.add(f["familyName"])
    print(f"fonts: {len(used)} styles, only {sorted(seen)}")


# style frames: name -> (station, fraction of the station) or (station, beat name, seconds after that beat)
STILLS = {
    "00-frame0": ("open", 0.0), "01-login-first": ("open", 0.75), "02-rewind": ("rewind", 0.65), "03-power": ("power", 0.62),
    "04-hw-check": ("uefi", "1. check", 1.9), "05-hw-all": ("uefi", "2. boot list", -0.6), "06-boot-list": ("uefi", "2. boot list", 1.8),
    "07-boot-file": ("esp", "boot partition", 0.8), "08-bootloader": ("grub", "bootloader", 3.4), "09-grub": ("grub", "GRUB", 0.8),
    "11-loading": ("grub", "into memory", 0.9), "12-two-loads": ("grub", "kernel", 2.0),
    "13-remember-box": ("grub", "initramfs", 1.2), "14-kernel-setup": ("kernel", "drivers", 0.8), "15-driver-problem": ("kernel", "main disk", 1.1),
    "16-car-keys": ("initramfs", "car keys", 1.2), "17-box-driver": ("initramfs", "driver", 1.0), "18-mounted": ("switchroot", "mounted", 0.6),
    "19-takes-over": ("switchroot", "takes over", 1.2), "20-systemd": ("systemd", "systemd", 0.7), "20b-services": ("systemd", "sound", 0.4), "21-services": ("systemd", "side by side", 1.2), "21b-login-service": ("systemd", "one of them", 0.8),
    "22-login-screen": ("login", "login screen", 0.7), "23-password": ("login", "password", 0.9), "24-check": ("login", "check", 0.3),
    "25-desktop": ("login", "desktop", 1.0), "26-recap": ("recap", "kernel", 0.6), "27-recap-full": ("recap", "login", 1.6), "28-send": ("recap", 0.98),
}


def still_time(tl, spec):
    st = next(s for s in tl["stations"] if s["id"] == spec[0])
    if len(spec) == 2:
        t = st["start"] + spec[1] * (st["end"] - st["start"])
    else:  # a beat the script no longer has falls back to mid-station
        beat = next((b["t"] for b in st["beats"] if b["num"] == spec[1]), None)
        t = beat + spec[2] if beat is not None else (st["start"] + st["end"]) / 2
    return min(t, tl["duration"] - 0.02)


def serve(route):
    path = route.request.url.split("boot.local", 1)[1].split("?")[0]
    if path == "/timeline.json":
        f = ROOT / "timeline.json"
    elif path.startswith("/nm/"):
        f = NM / path[4:]
    else:
        f = ROOT / path.lstrip("/")
    if f.is_file():
        route.fulfill(body=f.read_bytes(), content_type=TYPES.get(f.suffix, "application/octet-stream"))
    else:
        route.fulfill(status=404, body="")


class Stage:
    def __init__(self, p, palette=None):
        self.browser = p.chromium.launch(channel="chromium", args=ARGS)
        self.page = self.browser.new_page(viewport={"width": W, "height": H})
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.on("console", lambda m: m.type in ("error", "warning") and self.errors.append(m.text))
        self.page.add_init_script(GLYPHS)
        self.page.route("http://boot.local/**", serve)
        self.page.goto("http://boot.local/engine/index.html?" + "&".join(["wide=1"] * WIDE + [f"palette={palette}"] * bool(palette)))
        try:
            self.page.wait_for_function("window.ready", timeout=60000)
        except Exception:
            sys.exit("engine did not start:\n" + "\n".join(self.errors))
        self.cdp = self.page.context.new_cdp_session(self.page)
        self.shot(0)  # warm-up: the first capture after load can miss the canvas

    def shot(self, t, fmt="jpeg"):
        self.page.evaluate("t => window.renderAt(t)", t)
        args = {"format": fmt, "optimizeForSpeed": True}
        if fmt == "jpeg":
            args["quality"] = 95
        return base64.b64decode(self.cdp.send("Page.captureScreenshot", args)["data"])


def sheet(files, out, cols=4, w=360):
    h = w * 16 // 9
    rows = (len(files) + cols - 1) // cols
    img = Image.new("RGB", (cols * (w + 8), rows * (h + 34)), "#2a2a2a")
    d = ImageDraw.Draw(img)
    for i, f in enumerate(files):
        x, y = i % cols * (w + 8), i // cols * (h + 34)
        d.text((x + 6, y + 8), f.stem, fill="white", font_size=18)
        img.paste(Image.open(f).resize((w, h), Image.LANCZOS), (x, y + 34))
    img.save(out, quality=90)


def colour_options(p, tl):
    """The same four steps in the three colour strengths, one row each."""
    frames, w, h = ("05-hw-all", "12-two-loads", "17-box-driver", "21-services"), 405, 720
    img = Image.new("RGB", (70 + len(frames) * (w + 8), 3 * (h + 8)), "#2a2a2a")
    d = ImageDraw.Draw(img)
    for row, (key, name) in enumerate((("A", "soft"), ("B", "balanced"), ("C", "vivid"))):
        s = Stage(p, key)
        for col, f in enumerate(frames):
            shot = Image.open(io.BytesIO(s.shot(still_time(tl, STILLS[f]), "png"))).convert("RGB")
            img.paste(shot.resize((w, h), Image.LANCZOS), (70 + col * (w + 8), row * (h + 8)))
        assert not s.errors, s.errors
        s.browser.close()
        d.text((18, row * (h + 8) + h // 2 - 40), key, fill="white", font_size=56)
        d.text((6, row * (h + 8) + h // 2 + 30), name, fill="white", font_size=15)
    img.save(PREVIEW / "colour-options.jpg", quality=92)
    print(PREVIEW / "colour-options.jpg")


def encoder(draft):
    """House delivery encode (libx264), or the GPU encoder for quick looks."""
    codec = (["-c:v", "h264_nvenc", "-preset", "p4", "-tune", "hq", "-rc", "vbr", "-cq", "21", "-b:v", "0"] if draft else
             ["-c:v", "libx264", "-preset", "slow", "-crf", "18", "-keyint_min", "30", "-sc_threshold", "0", "-aq-mode", "3"])
    return ["-vf", f"scale={W}:{H}:in_range=full:out_color_matrix=bt709:out_range=tv,noise=alls=1.5:allf=t,format=yuv420p,setsar=1",
            *codec, "-maxrate", "10M", "-bufsize", "20M", "-g", str(GOP), "-color_range", "tv", "-colorspace", "bt709",
            "-color_primaries", "bt709", "-color_trc", "bt709"]


def render_chunk(a, fps):
    """Worker: frames [i0, i1) of the whole video into one silent mp4."""
    i0, i1, out = int(a.chunk[0]), int(a.chunk[1]), a.chunk[2]
    with sync_playwright() as p:
        s = Stage(p, a.palette)
        enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-i", "-",
                                *encoder(a.draft), "-f", "mp4", out], stdin=subprocess.PIPE)
        for i in range(i0, i1):
            enc.stdin.write(s.shot(i / fps))
        enc.stdin.close()
        if enc.wait():
            sys.exit("ffmpeg failed")
        if s.errors:
            sys.exit("PAGE ERRORS:\n" + "\n".join(dict.fromkeys(s.errors)))


def render_video(a, tl):
    """Chunks in parallel browsers, joined without re-encoding, audio muxed once."""
    fps = tl.get("fps", 30)
    first, last = round(a.t0 * fps), round((a.t1 or tl["duration"]) * fps)
    # chunks start on GOP multiples, so keyframes land where a single encode would put them
    size = max(1, -(-(last - first) // (a.workers * GOP))) * GOP
    out = Path(a.video).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    start = time.time()
    with tempfile.TemporaryDirectory(dir=ROOT / "_tmp") as tmp:
        parts, procs = [], []
        for i0 in range(first, last, size):
            part = Path(tmp) / f"{i0:06d}.mp4"
            cmd = [sys.executable, __file__, "--chunk", str(i0), str(min(i0 + size, last)), str(part)]
            cmd += ["--wide"] * WIDE + ["--draft"] * a.draft + (["--palette", a.palette] if a.palette else [])
            parts.append(part)
            procs.append(subprocess.Popen(cmd))
        failed = [i for i, proc in enumerate(procs) if proc.wait()]
        if failed:
            sys.exit(f"chunk(s) {failed} of {len(procs)} failed")
        listing = Path(tmp) / "parts.txt"
        listing.write_text("".join(f"file '{part}'\n" for part in parts))
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listing)]
        if a.audio:
            cmd += ["-ss", str(a.t0), "-i", a.audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-t", str((last - first) / fps)]  # not -shortest: it drops the last B-frames
        tmp_out = out.parent / "video_rendering.mp4"
        subprocess.run(cmd + ["-c:v", "copy", "-movflags", "+faststart", "-f", "mp4", str(tmp_out)], check=True)
        os.replace(tmp_out, out)
    print(f"{out}  {last - first} frames, {len(parts)} workers, {'nvenc draft' if a.draft else 'libx264'}, {time.time() - start:.0f} s")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--smooth", action="store_true", help="render every frame and report jumps between neighbours")
    ap.add_argument("--at", type=float, nargs="+")
    ap.add_argument("--video")
    ap.add_argument("--palette", choices="ABC", help="colour strength; default is the one set in engine/kit.js")
    ap.add_argument("--cover", action="store_true", help="video/Linux-Boot-Cover.png")
    ap.add_argument("--chart", action="store_true", help="deliverables/BOOT/linux-boot-flowchart.png (1080x1350)")
    ap.add_argument("--options", action="store_true", help="preview/colour-options.jpg: strengths A, B, C side by side")
    ap.add_argument("--audio")
    ap.add_argument("--wide", action="store_true", help="1920x1080 YouTube layout")
    ap.add_argument("--workers", type=int, default=8, help="parallel browsers for --video")
    ap.add_argument("--draft", action="store_true", help="--video with the GPU encoder (h264_nvenc), not for delivery")
    ap.add_argument("--chunk", nargs=3, help=argparse.SUPPRESS)
    ap.add_argument("--from", dest="t0", type=float, default=0)
    ap.add_argument("--to", dest="t1", type=float)
    a = ap.parse_args()
    if not (NM / "three").is_dir():
        sys.exit("missing node modules, run the npm install line in this file's docstring")
    PREVIEW.mkdir(parents=True, exist_ok=True)
    tl = json.loads((ROOT / "timeline.json").read_text())
    if a.chunk:
        return render_chunk(a, tl.get("fps", 30))
    if a.video:
        render_video(a, tl)
    if not (a.preview or a.at or a.check or a.smooth or a.options or a.cover or a.chart):
        return
    with sync_playwright() as p:
        if a.options:
            colour_options(p, tl)
        s = Stage(p, a.palette)
        if a.chart:
            out = ROOT.parent / "deliverables" / "BOOT" / "linux-boot-flowchart.png"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(base64.b64decode(s.page.evaluate("window.chartStill()").split(",")[1]))
            print(out)
        if a.cover:
            s.page.evaluate("window.renderCover()")
            out = ROOT.parent / "video" / ("Linux-Boot-YouTube-Thumbnail.png" if WIDE else "Linux-Boot-Cover.png")
            out.parent.mkdir(parents=True, exist_ok=True)
            s.page.screenshot(path=str(out))
            print(out)
            s.page.evaluate("document.body.classList.remove('cover')")
        if a.preview or a.at:
            if a.preview:  # drop stills of older cuts so the folder matches the sheet
                for old in PREVIEW.glob("*.png"):
                    old.unlink()
            todo = {f"t{t:06.2f}": t for t in a.at} if a.at else {n: still_time(tl, v) for n, v in STILLS.items()}
            files, start = [], time.time()
            for name, t in todo.items():
                f = PREVIEW / f"{name}.png"
                f.write_bytes(s.shot(t, "png"))
                files.append(f)
            print(f"{len(files)} frames, {(time.time() - start) / len(files):.3f} s/frame (png)")
            if a.preview:
                sheet(files, PREVIEW / "contact-sheet.jpg", cols=6)
                print(PREVIEW / "contact-sheet.jpg")
        if a.check:
            from PIL import ImageChops
            dur = tl["duration"]
            ts = [dur * f for f in (0, 0.07, 0.21, 0.34, 0.47, 0.58, 0.72, 0.9, 0.99)]
            rgb = lambda b: Image.open(io.BytesIO(b)).convert("RGB")
            first = [rgb(s.shot(t, "png")) for t in ts]
            again = [rgb(s.shot(t, "png")) for t in reversed(ts)][::-1]
            diff = max(hi for x, y in zip(first, again) for _, hi in ImageChops.difference(x, y).getextrema())
            assert diff <= 4, f"renderAt is not deterministic: max channel diff {diff}"
            n = int(dur * 4)
            start = time.time()
            for i in range(n):  # every quarter second renders, so page errors in any station surface
                s.shot(i / 4)
                s.page.evaluate("window.__dom()")
            font_check(s)
            pal = s.page.evaluate("window.palette")
            def lum(c):
                v = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
                return sum(w * (x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for w, x in zip((0.2126, 0.7152, 0.0722), v))
            ratio = lambda a, b: (max(lum(a), lum(b)) + 0.05) / (min(lum(a), lum(b)) + 0.05)
            worst = min(ratio(pal[k], pal[on]) for k in pal if k not in ("bg", "ink") for on in ("bg", "ink"))
            assert worst >= 4.5, f"palette contrast {worst:.2f} is below 4.5:1"
            print(f"palette: worst text contrast {worst:.1f}:1")
            titles = s.page.evaluate("window.titles")
            print("headlines:", titles)
            span = {x["id"]: (x["start"], x["end"]) for x in tl["stations"]}
            span["initramfs"] = (span["initramfs"][0], span.get("switchroot", span["initramfs"])[1])
            span["uefi"] = (span["uefi"][0], span.get("esp", span["uefi"])[1])
            for step in ("uefi", "grub", "kernel", "initramfs", "systemd", "login"):
                assert any(span[step][0] <= t < span[step][1] for t, _ in titles), f"step {step} has no headline of its own"
            send = [t for t, x in titles if x.startswith("Comment")]
            assert send == [titles[-1][0]] and send[0] > span["login"][0], "the send line must be the last headline only"
            assert all(b[0] - a[0] >= 2.49 for a, b in zip(titles, titles[1:])), "a headline is shown for under 2.5 s"
            for t in (0.0, dur - 0.05):  # reached from another headline, so a stale style would show
                s.shot(dur / 2)
                s.shot(t)
                shown = s.page.evaluate("[...document.querySelectorAll('#title > *')].map((d) => +getComputedStyle(d).opacity)")
                assert min(shown) > 0.99, f"headline not visible at {t:.2f}s: {shown}"
            recap = s.page.evaluate("window.chartTimes")
            if recap:
                print("chart nodes at", [round(t, 2) for t in recap["nodes"]], f"complete chart held {recap['hold']:.2f} s")
                assert recap["hold"] >= 2, "the complete chart is on screen for under 2 s"
            print(f"deterministic (max diff {diff}); {n} frames swept, video path {(time.time() - start) / n:.3f} s/frame")
            print(s.page.evaluate("() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) }"))
        if a.smooth:
            from PIL import ImageChops, ImageStat
            fps = tl.get("fps", 30)
            prev, diffs = None, []
            for i in range(round(tl["duration"] * fps)):
                # 3D world and headline area only: captions change words on purpose
                im = Image.open(io.BytesIO(s.shot(i / fps))).convert("L").crop((0, 180, W, 900 if WIDE else 1320)).resize((270, 285))
                if prev is not None:
                    diffs.append(ImageStat.Stat(ImageChops.difference(prev, im)).mean[0])
                prev = im
            med = lambda v: sorted(v)[len(v) // 2]
            # a jump = one frame pair far above its neighbourhood (a smooth move is uniformly high)
            jumps = [((i + 1) / fps, d) for i, d in enumerate(diffs) if d > 6 and d > 2.5 * med(diffs[max(0, i - 6):i + 7])]
            worst = sorted(((d, (i + 1) / fps) for i, d in enumerate(diffs)), reverse=True)[:5]
            print(f"smooth: median {med(diffs):.2f}, p99 {sorted(diffs)[int(len(diffs) * .99)]:.2f}, jumps {len(jumps)}")
            print("  worst (diff, t):", [(round(d, 1), round(t, 2)) for d, t in worst])
            for t, d in jumps[:20]:
                print(f"  JUMP at {t:.2f}s diff {d:.1f}")
        if s.errors:
            print("PAGE ERRORS:\n" + "\n".join(dict.fromkeys(s.errors)))
            sys.exit(1)


if __name__ == "__main__":
    main()
