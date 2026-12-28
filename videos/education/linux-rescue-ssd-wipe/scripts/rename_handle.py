"""One-off: @thelinux.dev -> @thelinuxdev on the finished reel, by removing the dot and closing the gap.

Usage: rename_handle.py IN.mp4 AUDIO.wav OUT.mp4 COVER_IN.png COVER_OUT.png
"""
import subprocess, sys
import numpy as np
from PIL import Image

W, H, FPS, CTA = 1080, 1920, 30, 22.7378


def scale(t):
    T = t - CTA
    p = np.clip((T - (26.6964 - CTA) + .15) / .45, 0, 1)
    return (1 + .025 * np.sin(T * 4.2)) * (1 + .04 * np.sin(p * np.pi))


def remap(a, cut, left, right):
    """Columns left of `cut` move right by `left` px, the rest move left by `right` px (sub-pixel)."""
    x = np.arange(a.shape[1], dtype=float)
    src = np.clip(np.where(x < cut, x - left, x + right), 0, a.shape[1] - 1)
    i = np.minimum(src.astype(int), a.shape[1] - 2)
    f = (src - i)[None, :, None]
    return a[:, i] * (1 - f) + a[:, i + 1] * f


def flat_bg(a):
    """Background behind text: blend of the rows just above and below."""
    top, bot = a[:3].mean(0), a[-3:].mean(0)
    k = np.linspace(0, 1, a.shape[0])[:, None, None]
    return top[None] * (1 - k) + bot[None] * k


def hud(a):  # roi x 800..1016: right-aligned, so only "@thelinux" moves
    bg = flat_bg(a)
    d = a - bg
    d[:, 155:165] = 0
    out = d.copy()
    out[:, 13:168] = d[:, :155]
    out[:, :13] = 0
    return bg + out


def button(a, dot, s):
    """roi rows cover the text line plus clear button above/below; `dot` = dot centre in roi px."""
    h, w = a.shape[:2]
    x, tan = np.arange(w, dtype=float), .404  # the light sweep leans 22 degrees
    bg = np.empty_like(a)
    for y in range(h):
        k = y / (h - 1)
        for c in range(3):
            bg[y, :, c] = (1 - k) * np.interp(x + y * tan, x, a[:3, :, c].mean(0)) + k * np.interp(x - (h - 1 - y) * tan, x, a[-3:, :, c].mean(0))
    ink = np.array([24., 128., 128.])
    al = np.clip((bg[..., :1] - a[..., :1]) / np.maximum(bg[..., :1] - ink[0], 1), 0, 1)
    al[al < .06] = 0
    old = al > 0  # includes the dot, so it is painted over
    al[:, int(round(dot - 5 * s)):int(round(dot + 5 * s)) + 1] = 0
    g = 5.15 * s
    na = remap(al, dot, g, g)
    ch = old | (na > 0)
    return np.where(ch, bg + na * (ink - bg), a)


def main(src, wav, dst, cov_in, cov_out):
    dec = lambda: subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], stdout=subprocess.PIPE)
    N = W * H * 3 // 2
    read = lambda p: np.frombuffer(p.stdout.read(N), np.uint8)

    # pass 1: find the button's dot in every frame of the last scene, then fit the known motion to it
    p, obs, i = dec(), [], 0
    while len(b := read(p)) == N:
        t = i / FPS
        if t > CTA + .25:
            Y = b[:W * H].reshape(H, W).astype(float)
            lime = np.flatnonzero(Y[720:900, 200:300].mean(1) > 150) + 720
            y0, y1 = lime.min(), lime.max()
            cy = (y0 + y1) / 2
            r = Y[int(y0) + 14:int(y1) - 13, 600:680]
            dark = r < .55 * np.median(r[:4])
            rows = np.flatnonzero(dark.any(1))
            base = rows.max()
            only_low = dark[-(len(dark) - base) - 9:].any(0) & ~dark[:base - 10].any(0)
            c = np.flatnonzero(only_low)
            runs = [q for q in np.split(c, np.flatnonzero(np.diff(c) > 1) + 1) if 5 <= len(q) <= 10] if len(c) else []
            if len(runs) == 1:
                obs.append((t, 600 + runs[0].mean(), cy))
        i += 1
    o = np.array(obs)
    basis = lambda t: np.stack([np.ones_like(t), np.sin(t * .85), np.cos(t * .65), np.sin(t * .55), np.cos(t * .45), scale(t)], -1)
    keep = np.ones(len(o), bool)
    for _ in range(5):
        cx = np.linalg.lstsq(basis(o[keep, 0]), o[keep, 1], rcond=None)[0]
        e = np.abs(basis(o[:, 0]) @ cx - o[:, 1])
        keep = e < max(.8, 2.5 * np.median(e))
    cyf = np.linalg.lstsq(basis(o[:, 0]), o[:, 2], rcond=None)[0]
    print(f"button dot seen in {len(o)} frames, used {keep.sum()}, worst fit {e[keep].max():.2f} px")

    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
        "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-maxrate", "12M", "-bufsize", "24M", "-g", "60", "-keyint_min", "30",
        "-sc_threshold", "0", "-aq-mode", "3", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
    p, i = dec(), 0
    while len(b := read(p)) == N:
        b, t = b.copy(), i / FPS
        Y = b[:W * H].reshape(H, W)
        U = b[W * H:W * H * 5 // 4].reshape(H // 2, W // 2)
        V = b[W * H * 5 // 4:].reshape(H // 2, W // 2)

        def edit(x0, x1, y0, y1, fn):  # even bounds
            up = lambda c: c[y0 // 2:y1 // 2, x0 // 2:x1 // 2].repeat(2, 0).repeat(2, 1)
            r = np.clip(fn(np.stack([Y[y0:y1, x0:x1], up(U), up(V)], -1).astype(float)) + .5, 0, 255)
            Y[y0:y1, x0:x1] = r[..., 0]
            for c, k in ((U, 1), (V, 2)):
                c[y0 // 2:y1 // 2, x0 // 2:x1 // 2] = r[..., k].reshape((y1 - y0) // 2, 2, (x1 - x0) // 2, 2).mean((1, 3))

        edit(800, 1016, 90, 124, hud)
        if 25.332 <= t < 28.469:  # the caption phrase holding the handle, centred
            edit(320, 760, 1356, 1424, lambda a: remap(a, 618 - 320, 13, 13))
        if t >= CTA:
            v = basis(np.array([t]))
            s, dx, cy = float(scale(t)), float((v @ cx)[0]), float((v @ cyf)[0])
            y0, y1 = int(cy - 27 * s) // 2 * 2, int(cy + 27 * s) // 2 * 2
            edit(280, 800, y0, y1, lambda a: button(a, dx - 280, s))
        enc.stdin.write(b.tobytes())
        i += 1
    enc.stdin.close()
    assert enc.wait() == 0
    print(i, "frames")

    c = np.asarray(Image.open(cov_in).convert("RGB")).astype(float)
    r = c[1350:1406, 60:320]
    bg = flat_bg(r)
    d = r - bg
    cols = np.flatnonzero(np.abs(d).max((0, 2)) > 60)
    runs = np.split(cols, np.flatnonzero(np.diff(cols) > 1) + 1)
    k = next(j for j, q in enumerate(runs) if j > 5 and 4 <= len(q) <= 8 and np.abs(d[:22, q]).max() < 40)
    a, z = runs[k - 1][-1] + 2, runs[k + 1][0] - 1
    print("cover dot at", runs[k][0] + 60)
    out = np.zeros_like(d)
    out[:, :a] = d[:, :a]
    g = 16
    out[:, z - g:-g] = d[:, z:]
    c[1350:1406, 60:320] = bg + out
    Image.fromarray(np.clip(c + .5, 0, 255).astype(np.uint8)).save(cov_out)


if __name__ == "__main__":
    main(*sys.argv[1:])
