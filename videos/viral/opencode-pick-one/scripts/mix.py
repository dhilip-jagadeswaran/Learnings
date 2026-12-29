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
NOTHING, BUILD, STOP, BUILDS2 = w("hook", 7) - .05, w("build", 6) - .04, w("awake", 7) - .04, w("eat", 2) - .05
ticks(0, NOTHING - .1, .11); ticks(w("said", 0), w("ask", 3) - .1, .3); ticks(w("ask", 5), w("build", 0) - .1, .3, False)
marimba(BUILD, w("again", 0) - .1); ticks(w("again", 3), w("buzz", 0) - .1, .3); marimba(w("buzz", 2) - .06, w("eat", 0) - .1, 0)
marimba(BUILDS2, STOP); marimba(w("cta", 4) - .08, END - .3)
bed *= 10 ** ((-26 - rms(bed)) / 20)
gain = np.ones(N, np.float32)
for x in tl["lines"]: gain[round(max(0, x["start"] - .05) * RATE):round(x["end"] * RATE)] *= .6
bed *= np.convolve(gain, np.ones(2400) / 2400, "same")[:, None]
mix = voice + bed

x = np.arange(round(.3 * RATE)) / RATE   # the phone buzzing on a table
buzz = np.sign(np.sin(2 * np.pi * 155 * x)) * .07 * np.minimum(1, np.minimum(x, x[-1] - x) / .02)
buzz = np.convolve(buzz, np.ones(40) / 40, "same") * 1.6
for i in range(2): add(w("buzz", 1) - .05 + i * .42, buzz, 0, mix)
for i, f in enumerate((392, 523, 659)): add(w("again", 7) - .04 + i * .07, tone(f, .45, 8, [(1, .16), (2, .04)]), 0, mix)   # linked
for i, f in enumerate((523, 392, 294, 196)): add(STOP + i * .09, tone(f, .4, 7, [(1, .2), (2, .05)]), 0, mix)               # falls asleep
for i in range(9): add(BUILDS2 + .1 + i * (w("back", 0) - BUILDS2 - .3) / 9, tone([523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][i], .3, 11, [(1, .12), (2, .03)]), .3 * (-1) ** i, mix)

I, SOFT, D = "impact/kenney-impact-impactpunch-heavy-000", "impact/kenney-impact-impactsoft-heavy-000", "ding/kenney-interface-confirmation-001"
P, DROP, T, K = "pop/fs-824189-pop-in-sfx", "pop/kenney-interface-drop-001", "click/kenney-interface-tick-001", "click/kenney-interface-select-001"
W, REW, Q = "transition/kenney-interface-scroll-001", "riser/fs-174363-rewind", "ding/fs-634690-lil-pip"
cues = [
    (w("hook", 1) + .25, SOFT, -11), (NOTHING, I, -6), (w("said", 0) - .1, W, -13), *[(w("said", 2) - .1 + i * .06, T, -15) for i in range(12)], (w("said", 5) - .06, W, -12), (w("said", 9) - .05, SOFT, -7),
    (w("ask", 0) - .1, W, -14), (w("ask", 3) - .05, Q, -9), (w("ask", 5) - .06, I, -10), (w("ask", 6) - .02, SOFT, -8), (L["ask"]["end"] + .02, DROP, -11),
    (w("build", 0) - .12, P, -11), (w("build", 5) - .02, I, -8), *[(BUILD + i * .105, DROP, -13) for i in range(8)], (w("build", 8) - .05, K, -8),
    (w("again", 0) - .1, REW, -9), (w("again", 5) - .05, P, -11), (w("buzz", 0) - .1, W, -13), (w("buzz", 2) - .06, P, -12), (w("buzz", 6), K, -5), (w("buzz", 7) + .1, W, -10),
    (w("eat", 0) - .08, SOFT, -11), (w("back", 0) - .1, W, -12), (w("back", 7) - .05, D, -6), (w("real", 0) - .12, W, -12), (w("real", 3) - .06, P, -11), (w("real", 5) - .08, W, -12), (w("real", 8) - .06, P, -11),
    (w("awake", 0) - .12, W, -13), (w("awake", 4) - .05, P, -11), (STOP + .1, I, -9), *[(w("cta", 0) - .12 + i * .04, T, -13) for i in range(8)], *[(w("cta", 3) - .05 + i * .03, T, -11) for i in range(8)],
    (w("cta", 4) - .08, W, -12), *[(w("cta", 5) - .06 + i * .065, K, -12) for i in range(6)], (w("cta", 5) + .4, P, -9), (w("cta", 7) - .06, D, -11), (w("send", 0) - .1, W, -12), (w("send", 1), W, -11),
    *[(w("send", 6) - .06 + i * .12, P, -12) for i in range(3)], (END - .3, SOFT, -10),
]
for t, name, db in cues:
    s = decode(SFX / f"{name}.ogg")
    s = s[np.argmax(np.abs(s).max(1) > .15 * np.abs(s).max()):][:round((1.0 if name == REW else 1.6) * RATE)]
    f = min(len(s), RATE // 8)
    s[-f:] *= np.linspace(1, 0, f)[:, None]
    i = max(0, round(t * RATE)); n = min(len(s), N - i)
    mix[i:i + n] += s[:n] / np.abs(s).max() * 10 ** (db / 20)

wav, LIM = AUDIO / "mix.wav", "alimiter=limit=0.7:level=false:attack=2:release=60"
measure = lambda: float(re.findall(r"I:\s+(\S+) LUFS", ff(*RAW, "-i", "-", "-af", LIM + ",ebur128", "-f", "null", "-", data=mix.astype(np.float32).tobytes()).stderr.decode())[-1])
for _ in range(4):
    mix *= 10 ** ((-14 - measure()) / 20)
ff(*RAW, "-i", "-", "-af", LIM, "-ar", RATE, "-c:a", "pcm_s16le", wav, data=mix.astype(np.float32).tobytes())
print(wav, round(END, 2), "s", len(cues), "effects", round(measure(), 2), "LUFS")
