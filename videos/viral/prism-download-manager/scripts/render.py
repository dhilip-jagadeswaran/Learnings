#!/usr/bin/env python3
"""render.py --at 0 1.5 ... | --sheet STEP | --cover | --video out.mp4 --audio mix.wav   (4 samples per frame = motion blur)"""
import argparse, base64, json, os, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
NM = ROOT.parents[2] / "node_modules"  # shared: run npm install in videos/
PREVIEW = ROOT / "_tmp" / "preview"
GOP, SUB = 60, 4
TYPES = {".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png"}
ICD = "/usr/share/glvnd/egl_vendor.d/10_nvidia.json"
if os.path.exists(ICD):
    os.environ.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", ICD)


def serve(route):
    path = route.request.url.split("reel.local", 1)[1].split("?")[0]
    f = NM / path[4:] if path.startswith("/nm/") else ROOT / path.lstrip("/")
    route.fulfill(body=f.read_bytes(), content_type=TYPES.get(f.suffix, "application/octet-stream")) if f.is_file() else route.fulfill(status=404, body="")


class Stage:
    def __init__(self, p):
        self.page = p.chromium.launch(channel="chromium", args=["--use-angle=gl-egl", "--ignore-gpu-blocklist", "--enable-gpu"]).new_page(viewport={"width": 1080, "height": 1920})
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))
        self.page.route("http://reel.local/**", serve)
        self.page.goto("http://reel.local/index.html")
        try:
            self.page.wait_for_function("window.ready", timeout=60000)
        except Exception:
            sys.exit("scene did not start:\n" + "\n".join(self.errors))
        self.cdp = self.page.context.new_cdp_session(self.page)
        self.shot(0)

    def shot(self, t):
        self.page.evaluate("t => window.renderAt(t)", t)
        return base64.b64decode(self.cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 96, "optimizeForSpeed": True})["data"])


def chunk(i0, i1, out, fps):
    with sync_playwright() as p:
        s = Stage(p)
        vf = f"tmix=frames={SUB},select='eq(mod(n\\,{SUB})\\,{SUB - 1})',setpts=N/{fps}/TB,scale=1080:1920:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1"
        enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(fps * SUB), "-i", "-", "-vf", vf, "-r", str(fps), "-c:v", "h264_nvenc", "-preset", "p7", "-tune", "hq", "-rc", "vbr", "-cq", "17", "-b:v", "0",
                                "-g", str(GOP), "-maxrate", "12M", "-bufsize", "24M", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-f", "mp4", out], stdin=subprocess.PIPE)
        for i in range(i0, i1):
            for k in range(SUB):  # half-frame shutter
                enc.stdin.write(s.shot((i + k / SUB / 2) / fps))
        enc.stdin.close()
        if enc.wait() or s.errors:
            sys.exit("\n".join(s.errors) or "ffmpeg failed")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--at", type=float, nargs="+")
    ap.add_argument("--sheet", type=float)
    ap.add_argument("--cover", action="store_true")
    ap.add_argument("--video")
    ap.add_argument("--audio")
    ap.add_argument("--workers", type=int, default=8)
    ap.add_argument("--chunk", nargs=3)
    a = ap.parse_args()
    tl = json.loads((ROOT / "timeline.json").read_text())
    fps, frames = tl["fps"], round(tl["duration"] * tl["fps"])
    if a.chunk:
        return chunk(int(a.chunk[0]), int(a.chunk[1]), a.chunk[2], fps)
    if a.video:
        size = -(-frames // (a.workers * GOP)) * GOP
        with tempfile.TemporaryDirectory(dir=ROOT / "_tmp") as tmp:
            parts = [(i, min(i + size, frames), f"{tmp}/{i:05d}.mp4") for i in range(0, frames, size)]
            procs = [subprocess.Popen([sys.executable, __file__, "--chunk", *map(str, x)]) for x in parts]
            if any([p.wait() for p in procs]):
                sys.exit("a chunk failed")
            Path(tmp, "l.txt").write_text("".join(f"file '{x[2]}'\n" for x in parts))
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", f"{tmp}/l.txt", "-i", a.audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                            "-t", str(frames / fps), "-movflags", "+faststart", a.video], check=True)
        return print(a.video, frames, "frames")
    PREVIEW.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        s = Stage(p)
        if a.cover:
            s.page.evaluate("window.cover()")
            s.page.screenshot(path=str(ROOT.parent / "video/Prism-Download-Manager-Cover-V5.png"))
        times = a.at or ([i * a.sheet for i in range(int(tl["duration"] / a.sheet) + 1)] if a.sheet else [])
        for n in range(0, len(times), 12):
            img = Image.new("RGB", (6 * 330, 2 * 610), "#333")
            for i, t in enumerate(times[n:n + 12]):
                f = PREVIEW / "f.jpg"
                f.write_bytes(s.shot(t))
                x, y = i % 6 * 330, i // 6 * 610
                img.paste(Image.open(f).resize((324, 576), Image.LANCZOS), (x, y + 30))
                ImageDraw.Draw(img).text((x + 6, y + 4), f"{t:.2f}", fill="white", font_size=20)
            img.save(PREVIEW / f"sheet{n // 12}.jpg", quality=90)
            print(PREVIEW / f"sheet{n // 12}.jpg")
        if s.errors:
            sys.exit("PAGE ERRORS:\n" + "\n".join(dict.fromkeys(s.errors)))


if __name__ == "__main__":
    main()
