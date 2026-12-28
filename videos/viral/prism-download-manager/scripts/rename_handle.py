#!/usr/bin/env python3
"""Turn @thelinux.dev into @thelinuxdev in the finished reel and cover, without the render sources.

The dot is dropped and the letters next to it slide together, using the video's own pixels. Audio is copied.
  python rename_handle.py ORIGINAL.mp4 OUT.mp4 [COVER_IN.png COVER_OUT.png]
shortcut: positions are measured for this one 1080x1920, 1543-frame reel; delete this once the render sources are found.
"""
import subprocess
import sys

import numpy as np

W, H, FRAMES = 1080, 1920, 1543
CTA, BRIGHT, CAP, PILL = 1121, 1394, 1451, 1500  # first frame: button, button lit, last caption, caption highlighted


def split(a, y0, y1, x0, x1):
    """Region as (background, text on top of it); background comes from the clean rows above and below the text."""
    c = a[y0:y1, x0:x1].astype(np.float32)
    k = np.linspace(0, 1, y1 - y0, dtype=np.float32).reshape(-1, *[1] * (c.ndim - 1))
    bg = c[:2].mean(0) * (1 - k) + c[-2:].mean(0) * k
    return bg, c - bg


def slide(planes, box, shift, dot):
    """Move the text in box by shift px towards the dot (x range), which disappears. box ends next to the dot."""
    y0, y1, x0, x1 = box
    for a, d in planes:  # d: 1 for luma, 2 for half-size chroma
        ax0, ax1 = x0 // d, -(-x1 // d)
        bg, t = split(a, y0 // d, y1 // d, ax0, ax1)
        x = np.arange(ax0, ax1, dtype=np.float32)
        src = x - shift / d
        inside = (src >= ax0) & (src <= ax1 - 1)
        # never read the dot itself
        src = np.maximum(src, (dot[1] + 2) / d) if shift < 0 else np.minimum(src, (dot[0] - 2) / d)
        p = np.clip(src - ax0, 0, ax1 - ax0 - 1)
        i = np.minimum(p.astype(int), ax1 - ax0 - 2)
        f = (p - i).reshape(1, -1, *[1] * (t.ndim - 2))
        moved = t[:, i] * (1 - f) + t[:, i + 1] * f
        moved[:, ~inside] = 0
        a[y0 // d:y1 // d, ax0:ax1] = np.clip(np.rint(bg + moved), 0, 255)


def runs(p, thr, x0):
    on = np.r_[False, p > thr, False]
    e = np.flatnonzero(on[1:] != on[:-1])
    return [(int(a + x0), int(b - 1 + x0)) for a, b in zip(e[::2], e[1::2])]


def button_dot(y, near):
    """(x of the dot, right end of the text) in the moving Follow button: the dot is the ~6 px run before "dev", within 4 px of the last frame's."""
    _, t = split(y, 958, 1020, 700, 990)
    p = t[14:46].max(0)
    p = p - np.lib.stride_tricks.sliding_window_view(np.pad(p, 10, mode="edge"), 21).min(1)  # drop the light sweep
    for thr in (.4, .5, .6, .3):
        r = runs(p, p.max() * thr, 700)
        for i, (a, b) in enumerate(r):
            end = b
            for x in r[i + 1:]:  # "dev" is one chain of close letters
                if x[0] - end <= 7:
                    end = x[1]
            if 3 <= b - a <= 7 and i and 57 <= end - a <= 67 and 1 <= a - r[i - 1][1] <= 5 and r[i - 1][1] - r[i - 1][0] > 10 and abs(a - near) <= 4:
                return (a, b), end


def edit(n, y, u, v, state):
    P = [(y, 1), (u, 2), (v, 2)]
    # badge, centred in its box: both halves move
    y_ = y.copy(), u.copy(), v.copy()
    slide(P, (74, 100, 892, 982), 5, (980, 983))
    tmp = [(a.copy(), d) for a, d in zip(y_, (1, 2, 2))]
    slide(tmp, (74, 100, 978, 1022), -4, (980, 983))
    y[74:100, 982:1022] = tmp[0][0][74:100, 982:1022]
    u[37:50, 491:511] = tmp[1][0][37:50, 491:511]
    v[37:50, 491:511] = tmp[2][0][37:50, 491:511]
    # footer: bullet and name move towards "dev", so the spacing to "Links" stays
    slide(P, (1486, 1532, 304, 456), 12, (449, 452))
    if n >= CTA:
        if n in (CTA, BRIGHT):
            state["dot"] = ((881, 886), 941) if n == CTA else ((910, 916), 975)  # measured; the button jumps when it lights up
        found = button_dot(y, state["dot"][0][0])
        state["dot"] = found or state["dot"]
        state.setdefault("missed", []).extend([n] * (found is None))
        state.setdefault("track", []).append(state["dot"][0][0])
        dot, end = state["dot"]
        slide(P, (958, 1020, dot[0] - 1, end + 14), -8 if n >= BRIGHT else -7, dot)
    if CAP <= n < PILL:
        dot, s = {1451: ((838, 845), 28), 1452: ((848, 856), 29), 1453: ((852, 859), 29), 1454: ((851, 858), 29)}.get(n, ((849, 857), 29))
        slide(P, (1286, 1364, dot[0] - 10, 1004), -s, dot)
    if n >= PILL:
        old = [a.copy() for a in (y, u, v)]
        slide(P, (1296, 1360, 542, 856), 16, (850, 859))
        tmp = [(a, d) for a, d in zip(old, (1, 2, 2))]
        slide(tmp, (1296, 1360, 850, 1010), -16, (850, 859))
        for a, (b, d) in zip((y, u, v), tmp):
            a[1296 // d:1360 // d, 854 // d:1010 // d] = b[1296 // d:1360 // d, 854 // d:1010 // d]


def video(src, out):
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-map", "0:v", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-r", "30", "-color_range", "tv", "-colorspace", "bt709", "-i", "-",
                            "-i", src, "-map", "0:v", "-map", "1:a", "-c:a", "copy", "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-g", "60", "-pix_fmt", "yuv420p",
                            "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    size, n, state = W * H * 3 // 2, 0, {}
    while len(buf := dec.stdout.read(size)) == size:
        f = np.frombuffer(bytearray(buf), np.uint8)
        q = W * H // 4
        edit(n, f[:W * H].reshape(H, W), f[W * H:W * H + q].reshape(H // 2, W // 2), f[W * H + q:].reshape(H // 2, W // 2), state)
        enc.stdin.write(f.tobytes())
        n += 1
    enc.stdin.close()
    assert enc.wait() == 0 and dec.wait() == 0, "ffmpeg failed"
    assert n == FRAMES, f"{n} frames, expected {FRAMES}: this is not the reel the positions were measured on"
    print(out, n, "frames, button dot not found in frames", state.get("missed"), "dot jumps over 3 px", [(CTA + 1 + int(i), int(j)) for i, j in enumerate(np.diff(state["track"])) if abs(j) > 3])


def cover(src, out):
    from PIL import Image
    im = Image.open(src)
    a = np.array(im.convert("RGB"))
    t = split(a[..., 1], 1364, 1412, 30, 300)[1]
    r = runs(t.max(0), t.max() * .4, 30)
    print("cover runs", r)
    dot = next(x for x in reversed(r) if 4 <= x[1] - x[0] <= 9)
    d0, v0 = [x for x in r if x[0] > dot[1]][0][0], r[-1][0]
    pitch = round((v0 - d0) / 2)
    slide([(a, 1)], (1364, 1412, dot[0] - 4, r[-1][1] + 14), -pitch, dot)
    Image.fromarray(a).save(out)
    print(out, "shift", pitch)


if __name__ == "__main__":
    if len(sys.argv) > 4:
        cover(*sys.argv[3:5])
    video(*sys.argv[1:3])
