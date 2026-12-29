#!/usr/bin/env python3
"""Voice + original synthesised bed + CC0 word-timed SFX -> _tmp/audio/mix.wav at -14 LUFS."""
import json, re, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
SFX, AUDIO, RATE = ROOT.parents[2] / ".agents/skills/sound-effects/sfx", ROOT / "_tmp/audio", 48000
EQ = ("highpass=f=115,equalizer=f=200:width_type=h:width=160:g=-2.5,equalizer=f=3200:width_type=h:width=1400:g=2.4,"
      "lowpass=f=10500,acompressor=threshold=-18dB:ratio=2.3:attack=5:release=60")
RAW = ["-f", "f32le", "-ar", str(RATE), "-ac", "2"]
ff = lambda *a, data=None: subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, a)], input=data, capture_output=True, check=True)
decode = lambda p, f="anull": np.frombuffer(ff("-i", p, "-af", f, *RAW, "-").stdout, np.float32).reshape(-1, 2).copy()

tl = json.loads((ROOT / "timeline.json").read_text())
L = {x["id"]: x for x in tl["lines"]}
w = lambda i, n: L[i]["words"][n]["t"]
N = round(tl["duration"] * RATE)

voice = np.zeros((N, 2), np.float32)
v = decode(AUDIO / "voice.wav", EQ)[:N]
voice[:len(v)] = v
# the laptop speaks through a phone line
line = decode(AUDIO / "voice.wav", "highpass=f=330,lowpass=f=3900,equalizer=f=1700:width_type=h:width=1500:g=4,acompressor=threshold=-20dB:ratio=3")[:N]
for i in ("hi", "found", "fixed"):
    a, b = round((L[i]["start"] - .08) * RATE), round((L[i]["end"] + .25) * RATE)
    seg = lambda x: np.sqrt(np.mean(x[a:b] ** 2))
    voice[a:b] = line[a:b] * seg(voice) / seg(line)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)))
voice *= 10 ** ((-18 - rms(voice)) / 20)

# original bed: a ticking clock that speeds up, a low pulse, then a bright groove after the fix. All made here
rng, bed = np.random.default_rng(3), np.zeros((N, 2), np.float32)
def add(t, x, pan=0, to=bed):
    i = max(0, round(t * RATE)); n = min(len(x), N - i)
    if n > 0: to[i:i + n] += np.stack([x[:n] * (1 - pan), x[:n] * (1 + pan)], 1)
def tone(f, d, k, parts):
    x = np.arange(round(d * RATE)) / RATE
    return sum(a * np.sin(2 * np.pi * f * h * x) * np.exp(-k * h ** .6 * x) for h, a in parts) * np.minimum(1, x / .004)
kick = lambda g: g * np.sin(2 * np.pi * (48 * (x := np.arange(RATE // 5) / RATE) + 6 * (1 - np.exp(-34 * x)))) * np.exp(-17 * x)
hat = lambda g: g * np.diff(rng.normal(size=RATE // 18), prepend=0) * np.exp(-np.arange(RATE // 18) / RATE * 95)
def tense(a, b, step0, step1):
    t, i = a, 0
    while t < b:
        step = step0 + (step1 - step0) * (t - a) / (b - a)
        add(t, tone(1900 if i % 2 else 1450, .06, 60, [(1, .3)]), .3 * (-1) ** i)
        if i % 2 == 0: add(t, kick(.7)); add(t, tone(55 if i % 8 < 4 else 58.3, .4, 5, [(1, .5), (2, .3), (3, .12)]))
        t += step; i += 1
def groove(a, b, up=1):
    t, i = a, 0
    while t < b - .05:
        root = [110, 87.3, 130.8, 98][i // 8 % 4] * up
        if i % 4 == 0: add(t, kick(.9))
        if i % 4 == 2: add(t, hat(.8))
        add(t, hat(.25), .3)
        if i % 8 in (0, 3, 6): add(t, tone(root, .35, 6, [(1, .5), (2, .25), (3, .1)]))
        add(t, tone(root * 4 * [1, 1.5, 2, 1.5, 1.25, 2, 1.5, 2.5][i % 8], .3, 11, [(1, .13), (3, .04)]), .5 * (-1) ** i)
        t += .13; i += 1
PICK, WAIT = w("hi", 0) - .42, L["yes"]["end"] + .12
tense(w("setup", 0) - .06, L["dial"]["end"], .3, .26)
tense(w("you", 0) - .1, w("ask", 0) - .12, .26, .17)
tense(WAIT, w("fixed", 0) - .08, .12, .07)
groove(w("fixed", 0) - .06, w("off", 0) - .12); groove(w("cta", 0) - .12, tl["duration"] - .3)
bed *= 10 ** ((-27 - rms(bed)) / 20)
gain = np.ones(N, np.float32)
for x in tl["lines"]: gain[round(max(0, x["start"] - .05) * RATE):round(x["end"] * RATE)] *= .62
bed *= np.convolve(gain, np.ones(2400) / 2400, "same")[:, None]
mix = voice + bed
x = np.arange(round(.55 * RATE)) / RATE   # the ring heard on the line
burr = (np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x)) * .09 * np.minimum(1, np.minimum(x, x[-1] - x) / .02)
R0, k = L["dial"]["end"] + .22, 0
while R0 + k * .95 < PICK - .1: add(R0 + k * .95, burr[:round((PICK - R0 - k * .95) * RATE)], 0, mix); k += 1
for i, f in enumerate((330, 440, 660)): add(PICK + i * .07, tone(f, .5, 7, [(1, .2), (2, .05)]), 0, mix)   # wakes up
for i, f in enumerate((440, 330, 220, 110)): add(w("off", 5) + i * .09, tone(f, .4, 7, [(1, .22), (2, .06)]), 0, mix)   # shuts down
for i in range(3): add(w("off", 6) + i * .28, burr[:round(.16 * RATE)] * .7, 0, mix)

I, D = "impact/kenney-impact-impactpunch-heavy-000", "ding/kenney-interface-confirmation-001"
P, T, K, W = "pop/fs-824189-pop-in-sfx", "click/kenney-interface-tick-001", "click/kenney-interface-select-001", "transition/kenney-interface-scroll-001"
cues = [
    (w("hook", 2), I, -7), (w("hook", 3) - .1, P, -10), (w("setup", 4) - .04, I, -11), (w("setup", 6) - .06, W, -11), (w("dial", 0) - .08, W, -12), (w("dial", 2), K, -7),
    (PICK, K, -8), (w("you", 0) - .1, W, -13), (w("found", 0) - .2, W, -14), (w("found", 6) - .08, P, -11), (w("found", 8) - .08, W, -12),
    (w("ask", 0) - .1, I, -8), *[(L["ask"]["end"] + .12 + i * .26, T, -9) for i in range(3)], (w("yes", 0) - .06, I, -9), (w("yes", 1) - .05, K, -10), (WAIT, W, -13),
    (w("fixed", 0) - .06, D, -7), *[(w("fixed", 0) + i / 15, T, -17) for i in range(15)], (w("real", 0) - .12, W, -13), (w("real", 5) - .08, P, -9),
    *[(w("cmd", 0) + i * .06, T, -16) for i in range(10)], (w("cmd", 2), P, -12), (w("cmd", 4) + .1, D, -11), (w("off", 5), I, -9), (w("off", 6) - .05, P, -12),
    (w("cta", 0) - .12, W, -12), *[(w("cta", 1) - .05 + i * .075, K, -11) for i in range(6)], (w("cta", 2), P, -13), (w("cta", 5) - .08, P, -10), (tl["duration"] - .32, I, -9),
]

for t, name, db in cues:
    s = decode(SFX / f"{name}.ogg")
    s = s[np.argmax(np.abs(s).max(1) > .15 * np.abs(s).max()):][:round(1.6 * RATE)]
    f = min(len(s), RATE // 8)
    s[-f:] *= np.linspace(1, 0, f)[:, None]
    i = max(0, round(t * RATE)); n = min(len(s), N - i)
    mix[i:i + n] += s[:n] / np.abs(s).max() * 10 ** (db / 20)

wav, LIM = AUDIO / "mix.wav", "alimiter=limit=0.7:level=false:attack=2:release=60"
measure = lambda: float(re.findall(r"I:\s+(\S+) LUFS", ff(*RAW, "-i", "-", "-af", LIM + ",ebur128", "-f", "null", "-", data=mix.astype(np.float32).tobytes()).stderr.decode())[-1])
for _ in range(4):
    mix *= 10 ** ((-14 - measure()) / 20)
ff(*RAW, "-i", "-", "-af", LIM, "-ar", RATE, "-c:a", "pcm_s16le", wav, data=mix.astype(np.float32).tobytes())
print(wav, round(tl["duration"], 2), "s", len(cues), "effects", round(measure(), 2), "LUFS")
