#!/usr/bin/env python3
"""Render Matt Pocock Skills preview sheet, Cover PNG, and final BT.709 H.264 MP4."""
import argparse, base64, json, os, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
NM = ROOT.parents[2] / "node_modules"
PREVIEW = ROOT / "_tmp" / "preview"
GOP = 60
TYPES = {".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png"}
ICD = "/usr/share/glvnd/egl_vendor.d/10_nvidia.json"
USE_GPU = os.path.exists(ICD)
if USE_GPU:
    os.environ.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", ICD)


def serve(route):
    path = route.request.url.split("reel.local", 1)[1].split("?")[0]
    f = NM / path[4:] if path.startswith("/nm/") else ROOT / path.lstrip("/")
    if f.is_file():
        route.fulfill(body=f.read_bytes(), content_type=TYPES.get(f.suffix, "application/octet-stream"))
    else:
        route.fulfill(status=404, body="")


class Stage:
    def __init__(self, p):
        args = ["--use-angle=gl-egl", "--ignore-gpu-blocklist", "--enable-gpu"] if USE_GPU else ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
        self.page = p.chromium.launch(channel="chromium", args=args).new_page(viewport={"width": 1080, "height": 1920})
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))
        self.page.route("http://reel.local/**", serve)
        self.page.goto("http://reel.local/index.html")
        self.page.wait_for_function("window.ready", timeout=60000)
        self.cdp = self.page.context.new_cdp_session(self.page)
        self.shot(0)

    def shot(self, t: float) -> bytes:
        self.page.evaluate("t => window.renderAt(t)", t)
        return base64.b64decode(self.cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 95, "optimizeForSpeed": True})["data"])


def chunk(i0, i1, out, fps):
    with sync_playwright() as p:
        s = Stage(p)
        vf = "scale=1080:1920:in_range=full:out_color_matrix=bt709:out_range=tv,noise=alls=1.5:allf=t,format=yuv420p,setsar=1"
        enc = subprocess.Popen([
            "ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(fps), "-i", "-",
            "-vf", vf, "-r", str(fps), "-c:v", "libx264", "-preset", "medium", "-crf", "18",
            "-maxrate", "10M", "-bufsize", "20M", "-g", str(GOP), "-keyint_min", "30",
            "-sc_threshold", "0", "-aq-mode", "3", "-pix_fmt", "yuv420p", "-color_range", "tv",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-f", "mp4", out
        ], stdin=subprocess.PIPE)
        for i in range(i0, i1):
            enc.stdin.write(s.shot(i / fps))
        enc.stdin.close()
        if enc.wait() or s.errors:
            sys.exit("\n".join(s.errors) or "ffmpeg failed")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--at", type=float, nargs="+")
    ap.add_argument("--cover", action="store_true")
    ap.add_argument("--video")
    ap.add_argument("--audio")
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--chunk", nargs=3)
    a = ap.parse_args()
    tl = json.loads((ROOT / "timeline.json").read_text())
    fps, frames = tl["fps"], round(tl["duration"] * tl["fps"])
    if a.chunk:
        return chunk(int(a.chunk[0]), int(a.chunk[1]), a.chunk[2], fps)
    if a.video:
        Path(a.video).parent.mkdir(parents=True, exist_ok=True)
        size = -(-frames // (a.workers * GOP)) * GOP
        with tempfile.TemporaryDirectory(dir=ROOT / "_tmp") as tmp:
            parts = [(i, min(i + size, frames), f"{tmp}/{i:05d}.mp4") for i in range(0, frames, size)]
            procs = [subprocess.Popen([sys.executable, __file__, "--chunk", *map(str, x)]) for x in parts]
            if any(p.wait() for p in procs):
                sys.exit("a render chunk failed")
            Path(tmp, "list.txt").write_text("".join(f"file '{x[2]}'\n" for x in parts))
            tmp_out = a.video + ".part.mp4"
            subprocess.run([
                "ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-i", a.audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-ar", "48000", "-ac", "2", "-t", str(frames / fps), "-movflags", "+faststart", tmp_out
            ], check=True)
            os.replace(tmp_out, a.video)
        print(f"RENDER_OK {a.video} ({frames} frames, {frames/fps:.2f}s)")
        return
    PREVIEW.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        s = Stage(p)
        if a.at:
            for n in range(0, len(a.at), 12):
                img = Image.new("RGB", (6 * 330, 2 * 610), "#181a20")
                for i, t in enumerate(a.at[n:n + 12]):
                    f = PREVIEW / "f.jpg"; f.write_bytes(s.shot(t))
                    x, y = (i % 6) * 330, (i // 6) * 610
                    img.paste(Image.open(f).resize((324, 576), Image.LANCZOS), (x + 3, y + 30))
                    ImageDraw.Draw(img).text((x + 8, y + 5), f"{t:.2f}s", fill="white")
                out = PREVIEW / f"sheet{n // 12}.jpg"; img.save(out, quality=90); print(f"SHEET_OK {out}")
        if a.cover:
            cp = ROOT.parent / "video" / "Matt-Pocock-Skills-Cover-V5.png"
            cp.parent.mkdir(parents=True, exist_ok=True)
            s.page.evaluate("window.cover()")
            s.page.screenshot(path=str(cp))
            print(f"COVER_OK {cp}")
        if s.errors:
            sys.exit("PAGE ERRORS:\n" + "\n".join(dict.fromkeys(s.errors)))


if __name__ == "__main__":
    main()
