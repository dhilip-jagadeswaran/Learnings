"""One-off: @thelinux.dev -> @thelinuxdev on the finished reel, by removing the dot and closing the gap.

Usage: rename_handle.py IN.mp4 AUDIO.wav OUT.mp4 COVER_IN.png COVER_OUT.png
Letter positions were measured on the original 1080x1920 render.
"""
import subprocess, sys
import numpy as np
from PIL import Image

W, H, FPS = 1080, 1920, 30
END, L11 = 58.243, 64.24                      # scene start, last line start (timeline.js)
CAP_ON, CAP_ACTIVE, CAP_OFF = 64.14, 65.788, 67.436


def back(x):                                  # same ease as app.js
    x = np.clip(x, 0, 1)
    return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2


def button_pose(t):
    k = np.clip(back((t - L11 + .04) / .55), 0, 1)
    return (.84 + .16 * k) * (1 + .012 * np.sin((t - END) * 4.6)), 1095 + (1 - k) * 32


def warp(a, xs, src):
    """Resample columns: output column x takes input column interp(x, xs, src)."""
    s = np.clip(np.interp(np.arange(a.shape[1]), xs, src), 0, a.shape[1] - 1)
    i = np.minimum(s.astype(int), a.shape[1] - 2)
    f = (s - i)[None, :, None]
    return a[:, i] * (1 - f) + a[:, i + 1] * f


def row_bg(a, l, r):
    """Dark background: straight line between clean columns left (<l) and right (>=r) of the text, per row."""
    k = np.linspace(0, 1, a.shape[1])[None, :, None]
    return a[:, :l].mean(1, keepdims=True) * (1 - k) + a[:, r:].mean(1, keepdims=True) * k


def col_bg(a, clear):
    """Coloured button: blend rows above and below the text, plus each row's scanline offset from clear columns."""
    k = np.linspace(0, 1, a.shape[0])[:, None, None]
    bg = a[:4].mean(0)[None] * (1 - k) + a[-4:].mean(0)[None] * k
    return bg + (a - bg)[:, clear].mean(1, keepdims=True)


def move_ink(d, dot0, dot1, left, right):
    """d = picture minus background. Drop columns dot0..dot1, slide both halves together."""
    n, c = d.shape[1], (dot0 + dot1) / 2
    L, R = d.copy(), d.copy()
    L[:, int(round(dot0)):] = 0
    R[:, :int(round(dot1)) + 1] = 0
    x = np.array([0, n])
    return np.where(np.arange(n)[None, :, None] < c + (left - right) / 2, warp(L, x, x - left), warp(R, x, x + right))


def hud(a):                                   # roi x 800
    bg = row_bg(a, 24, 208)
    return bg + move_ink(a - bg, 153, 163, 13, 0)


def button(a, s):                             # roi x 320, centre 540
    X = lambda x: 540 + (x - 540) * s - 320
    clear = np.r_[0:int(X(343)), int(X(740)):a.shape[1]]
    bg = col_bg(a, clear)
    d = a - bg
    d[np.abs(d).max(-1) < 7] = 0
    ch = np.abs(d).max(-1, keepdims=True) > 0
    na = move_ink(d, X(631.6), X(638.8), 3.5 * s, 3.5 * s)
    ch |= np.abs(na).max(-1, keepdims=True) > 0
    return np.where(ch, bg + na, a)


def caption(a, active):                       # roi x 60, y 1300
    n = a.shape[1]
    cut = 917 - 60                            # output column between the moved x and d
    if not active:
        return warp(a, [0, cut, cut + .001, n], [-11, cut - 11, cut + 10, n + 10])
    # highlighted: clean the pill, squeeze it so its gradient has no seam, then put the letters back
    x0, x1, y0, y1 = 705 - 60, 1001 - 60, 1345 - 1300, 1390 - 1300
    p = a[y0:y1, x0:x1]
    k = np.linspace(0, 1, y1 - y0)[:, None, None]
    bg = p[:2].mean(0)[None] * (1 - k) + p[-2:].mean(0)[None] * k
    res = p - bg                              # letters are dark, so the upper part of each row is clean pill
    dark = res.mean(-1) < np.quantile(res.mean(-1), .6, axis=1, keepdims=True)
    bg = bg + np.ma.median(np.ma.array(res, mask=dark[..., None].repeat(3, -1)), axis=1).filled(0)[:, None]
    d = np.zeros_like(a)
    d[y0:y1, x0:x1] = p - bg
    clean = a - d
    d[np.abs(d).max(-1) < 9] = 0
    l, r = 701 - 60, 1006 - 60
    return warp(clean, [0, l + 11, r - 10, n], [-11, l, r, n + 10]) + move_ink(d, 911 - 60, 923 - 60, 11, 10)


def main(src, wav, dst, cov_in, cov_out):
    N = W * H * 3 // 2
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
        "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-maxrate", "12M", "-bufsize", "24M", "-g", "60", "-keyint_min", "30",
        "-sc_threshold", "0", "-aq-mode", "3", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
    i = 0
    while len(b := np.frombuffer(dec.stdout.read(N), np.uint8)) == N:
        b, t = b.copy(), i / FPS
        Y = b[:W * H].reshape(H, W)
        U, V = b[W * H:].reshape(2, H // 2, W // 2)

        def edit(x0, x1, y0, y1, fn):         # even bounds
            up = lambda c: c[y0 // 2:y1 // 2, x0 // 2:x1 // 2].repeat(2, 0).repeat(2, 1)
            r = np.clip(fn(np.stack([Y[y0:y1, x0:x1], up(U), up(V)], -1).astype(float)) + .5, 0, 255)
            Y[y0:y1, x0:x1] = r[..., 0]
            for c, k in ((U, 1), (V, 2)):
                c[y0 // 2:y1 // 2, x0 // 2:x1 // 2] = r[..., k].reshape((y1 - y0) // 2, 2, (x1 - x0) // 2, 2).mean((1, 3))

        edit(800, 1030, 84, 112, hud)
        if t >= L11 - .04:
            s, cy = button_pose(t)
            edit(320, 790, int(cy - 27 * s) // 2 * 2, int(cy + 29 * s) // 2 * 2, lambda a: button(a, s))
        if CAP_ON <= t < CAP_OFF:
            edit(60, 1040, 1300, 1430, lambda a: caption(a, t >= CAP_ACTIVE))
        enc.stdin.write(b.tobytes())
        i += 1
    enc.stdin.close()
    assert enc.wait() == 0
    print(i, "frames")

    c = np.asarray(Image.open(cov_in).convert("RGB")).astype(float)
    r = c[1400:1440, 60:330]
    bg = row_bg(r, 12, 244)
    c[1400:1440, 60:330] = bg + move_ink(r - bg, 173, 185, 0, 17)
    Image.fromarray(np.clip(c + .5, 0, 255).astype(np.uint8)).save(cov_out)


if __name__ == "__main__":
    main(*sys.argv[1:])
