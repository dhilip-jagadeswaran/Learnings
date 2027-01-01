#!/usr/bin/env python3
"""Voice + original synthesised bed + CC0 word-timed SFX -> _tmp/audio/mix.wav at -14 LUFS."""
import json, re, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
SFX, AUDIO, RATE = ROOT.parents[2] / ".agents/skills/sound-effects/sfx", ROOT / "_tmp/audio", 48000
EQ = ("highpass=f=85,equalizer=f=220:width_type=h:width=160:g=-1.5,equalizer=f=3200:width_type=h:width=1400:g=2,"
      "acompressor=threshold=-18dB:ratio=2.3:attack=5:release=60")
RAW = ["-f", "f32le", "-ar", str(RATE), "-ac", "2"]
ff = lambda *a, data=None: subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, a)], input=data, capture_output=True, check=True)
decode = lambda p, f="anull": np.frombuffer(ff("-i", p, "-af", f, *RAW, "-").stdout, np.float32).reshape(-1, 2).copy()

tl = json.loads((ROOT / "timeline.json").read_text())
L = {x["id"]: x for x in tl["lines"]}
w = lambda i, n: L[i]["words"][n]["t"]
END, N = tl["duration"], round(tl["duration"] * RATE)
voice = np.zeros((N, 2), np.float32)
v = decode(AUDIO / "voice.wav", EQ)[:N]
voice[:len(v)] = v
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)))
voice *= 10 ** ((-18 - rms(voice)) / 20)

# original bed: a clock for the lost lunch, then a bouncy marimba once the AI starts to build. All made here
rng, bed = np.random.default_rng(5), np.zeros((N, 2), np.float32)
def add(t, x, pan=0, to=bed):
    i = max(0, round(t * RATE)); n = min(len(x), N - i)
    if n > 0: to[i:i + n] += np.stack([x[:n] * (1 - pan), x[:n] * (1 + pan)], 1)
def tone(f, d, k, parts):
    x = np.arange(round(d * RATE)) / RATE
    return sum(a * np.sin(2 * np.pi * f * h * x) * np.exp(-k * h ** .6 * x) for h, a in parts) * np.minimum(1, x / .003)
kick = lambda g: g * np.sin(2 * np.pi * (50 * (x := np.arange(RATE // 5) / RATE) + 6 * (1 - np.exp(-34 * x)))) * np.exp(-17 * x)
shaker = lambda g: g * np.diff(rng.normal(size=RATE // 14), prepend=0) * np.sin(np.pi * np.arange(RATE // 14) / (RATE // 14)) ** 2
def ticks(a, b, step, low=True):
    t, i = a, 0
    while t < b:
        add(t, tone(2100 if i % 2 else 1600, .05, 70, [(1, .35)]), .35 * (-1) ** i)
        if low and i % 4 == 0: add(t, tone(65.4 if i % 8 < 4 else 61.7, .8, 4, [(1, .5), (2, .25), (3, .1)]))
        t += step; i += 1
def marimba(a, b, full=1):
    t, i, s = a, 0, .15
    chords = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]
    while t < b - .04:
        ch = chords[i // 8 % 4]
        if full and i % 4 == 0: add(t, kick(.9))
        if full and i % 2: add(t, shaker(.3), .3)
        if i % 8 in (0, 3, 6): add(t, tone(ch[0] / 2, .32, 7, [(1, .5), (2, .2)]))
        if i % 8 in (0, 2, 3, 5, 6): add(t, tone(ch[(i * 2) % 3] * (2 if i % 3 else 1), .4, 12, [(1, .3), (4, .09)]), .45 * (-1) ** i)
        t += s; i += 1
marimba(0, w("end", 0) - .1); ticks(w("end", 0), w("fix", 5) - .1, .3); marimba(w("fix", 5), END - .3)
bed *= 10 ** ((-26 - rms(bed)) / 20)
gain = np.ones(N, np.float32)
for x in tl["lines"]: gain[round(max(0, x["start"] - .05) * RATE):round(x["end"] * RATE)] *= .6
bed *= np.convolve(gain, np.ones(2400) / 2400, "same")[:, None]
mix = voice + bed

def run(t, fs, g=.15, d=.065): [add(t + i * d, tone(f, .5, 7, [(1, g), (2, g / 3)]), 0, mix) for i, f in enumerate(fs)]
run(.02, (523, 494, 440)); run(w("go", 11), (523, 659, 784, 1047)); run(w("ask", 13), (784, 1047, 1319)); run(w("leech", 13), (659, 784, 1047)); run(w("fix", 5), (523, 659, 784, 1047, 1319, 1568))

I, SOFT, D = "impact/kenney-impact-impactpunch-heavy-000", "impact/kenney-impact-impactsoft-heavy-000", "ding/kenney-interface-confirmation-001"
P, DROP, T, K = "pop/fs-824189-pop-in-sfx", "pop/kenney-interface-drop-001", "click/kenney-interface-tick-001", "click/kenney-interface-select-001"
W, REW, Q = "transition/kenney-interface-scroll-001", "riser/fs-174363-rewind", "ding/fs-634690-lil-pip"
cues = [
    (.02, I, -6), (w("hook", 4), SOFT, -5), (w("hook", 6), I, -7), *[(w(k, 0) - .12, W, -10) for k in ("what", "dl", "open", "go", "srv", "cut", "list", "ask", "grab", "twist", "leech", "run", "fake", "end", "cta")],
    (w("what", 2), I, -5), *[(w("what", 3) + i * .06, P, -9) for i in range(6)], *[(w("what", 6) + .4 + i * .15, P, -13) for i in range(10)], (w("dl", 6) + .12, K, -2), (w("open", 1) + .45, D, -9), (w("open", 6) + .02, K, -3), (w("open", 6) + .14, K, -3), (w("open", 8), P, -6), (w("open", 16) + .02, K, -1), (w("go", 0) + .05, D, -7),
    (w("go", 3), I, -7), (w("go", 7), SOFT, -5), *[(w("go", 11) + i * .06, P, -9 - i) for i in range(6)],
    *[(w("srv", 6) + i * .11, P, -13) for i in range(12)], (w("srv", 12), SOFT, -4), (w("cut", 2), I, -5), *[(w("cut", 6) + i * .06, T, -13) for i in range(16)],
    (w("list", 5), I, -8), *[(w("list", 11) + i * .1, K, -11) for i in range(6)], (w("ask", 4), P, -8), *[(w("ask", 8) + i * .09, P, -12) for i in range(12)], (w("ask", 13), I, -7),
    (w("grab", 2), P, -7), (w("grab", 6), P, -7), *[(w("grab", 9) + i * .1, P, -11) for i in range(14)], (w("twist", 3), REW, -10), (w("twist", 4) + .05, I, -6), *[(w("twist", 6) + i * .12, P, -11) for i in range(9)],
    (w("leech", 4), SOFT, -5), (w("leech", 13), D, -6), *[(w("run", 3) + i * .13, T, -8) for i in range(10)], (w("run", 7), SOFT, -5),
    (w("fake", 5), SOFT, -7), (w("fake", 10), K, -6), (w("fake", 13), I, -5), (w("end", 3), SOFT, -5), (w("fix", 2), D, -8), (w("fix", 6), I, -3), (w("fix", 7), D, -5),
    (w("cta", 3), P, -7), *[(w("cta", 5) - .05 + i * .06, K, -12) for i in range(7)], (w("cta", 5) + .5, P, -9), (END - .3, SOFT, -10),
]
for t, name, db in cues:
    s = decode(SFX / f"{name}.ogg")
    s = s[np.argmax(np.abs(s).max(1) > .15 * np.abs(s).max()):][:round((1.0 if name == REW else 1.6) * RATE)]
    f = min(len(s), RATE // 8)
    s[-f:] *= np.linspace(1, 0, f)[:, None]
    i = max(0, round(t * RATE)); n = min(len(s), N - i)
    mix[i:i + n] += s[:n] / np.abs(s).max() * 10 ** (db / 20)

wav, LIM = AUDIO / "mix.wav", "alimiter=limit=0.64:level=false:attack=2:release=60"
measure = lambda: float(re.findall(r"I:\s+(\S+) LUFS", ff(*RAW, "-i", "-", "-af", LIM + ",ebur128", "-f", "null", "-", data=mix.astype(np.float32).tobytes()).stderr.decode())[-1])
for _ in range(4):
    mix *= 10 ** ((-14 - measure()) / 20)
ff(*RAW, "-i", "-", "-af", LIM, "-ar", RATE, "-c:a", "pcm_s16le", wav, data=mix.astype(np.float32).tobytes())
print(wav, round(END, 2), "s", len(cues), "effects", round(measure(), 2), "LUFS")
