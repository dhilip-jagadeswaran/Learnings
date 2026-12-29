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
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)))
voice *= 10 ** ((-18 - rms(voice)) / 20)

# original bed: train wheels, bass and a marimba line, all made here. No borrowed track
rng, BEAT = np.random.default_rng(7), .6
bed = np.zeros((N, 2), np.float32)
def add(t, x, pan=0):
    i = round(t * RATE); n = min(len(x), N - i)
    if n > 0: bed[i:i + n] += np.stack([x[:n] * (1 - pan), x[:n] * (1 + pan)], 1)
def tone(f, d, k, parts):
    x = np.arange(round(d * RATE)) / RATE
    return sum(a * np.sin(2 * np.pi * f * h * x) * np.exp(-k * h ** .7 * x) for h, a in parts) * np.minimum(1, x / .004)
def clack(g):
    x = np.arange(RATE // 12) / RATE
    return g * (rng.normal(size=len(x)) * np.exp(-90 * x) * .5 + np.sin(2 * np.pi * 190 * x) * np.exp(-55 * x))
ROOTS, TUNE = [82.4, 82.4, 98.0, 110.0], [4, 7, 12, 7, 9, 12, 16, 12]
for b in range(int(tl["duration"] / BEAT) + 1):
    t, f = b * BEAT, ROOTS[b // 4 % 4]
    add(t, clack(.5)); add(t + .11, clack(.36)); add(t + .3, clack(.2), .4)
    add(t, tone(f, .5, 5, [(1, .55), (2, .22), (3, .08)]))
    for j in range(2):
        add(t + j * .3, tone(f * 4 * 2 ** (TUNE[(b * 2 + j) % 8] / 12), .4, 9, [(1, .16), (4, .04)]), .5 * (-1) ** j)
gain = np.ones(N, np.float32)
def level(a, b, g): gain[round(a * RATE):round(b * RATE)] = g
level(w("hook", 3), w("hook", 4), .08)      # stops dead when the AI gets stuck
level(w("tap", 4), w("tap", 6), .3)          # holds its breath for the tap
level(w("tap", 7), w("type", 0), 1.7)        # home restarts
level(w("catch", 4), w("cta", 0) - .1, .06)  # computer off, music off
for x in tl["lines"]: gain[round(max(0, x["start"] - .05) * RATE):round(x["end"] * RATE)] *= .75
gain = np.convolve(gain, np.ones(2400) / 2400, "same")
bed *= 10 ** ((-29 - rms(bed)) / 20) * gain[:, None]
mix = voice + bed

I, D = "impact/kenney-impact-impactpunch-heavy-000", "ding/kenney-interface-confirmation-001"
soft = "impact/kenney-impact-impactsoft-heavy-000"
P, T, K, W = "pop/fs-824189-pop-in-sfx", "click/kenney-interface-tick-001", "click/kenney-interface-select-001", "transition/kenney-interface-scroll-001"
cues = [
    (w("hook", 3), I, -9), (w("hook", 5), P, -15), (w("left", 0) - .06, W, -15), (w("left", 3), K, -14), (w("left", 6) - .06, W, -10), (w("left", 10), soft, -13),
    (w("alert", 2), P, -12), (w("alert", 3), W, -14), (w("alert", 9), D, -10),
    (w("tap", 3), W, -15), (w("tap", 5) + .06, K, -8), (w("tap", 7) - .06, I, -12), *[(w("tap", 7) + i * .1, T, -16) for i in range(7)], (w("tap", 9), D, -10),
    (w("type", 0) - .1, W, -13), *[(w("type", 2) + i * .09, T, -17) for i in range(14)], (w("type", 7) + .2, P, -11),
    (w("call", 0) - .05, soft, -13), (w("call", 2) - .05, W, -13), (w("call", 4) - .1, P, -14),
    (w("how", 0) - .1, W, -13), *[(w("how", 0) + .15 + i * .09, T, -17) for i in range(11)], (w("how", 4) + .12, P, -13), (w("how", 6) - .1, W, -14), (w("how", 8) + .12, D, -11),
    (w("catch", 4), I, -8), (w("catch", 9), soft, -10),
    (w("cta", 0) - .1, W, -13), *[(w("cta", 1) - .06 + i * .06, T, -12) for i in range(6)], (w("cta", 4), P, -13), (w("cta", 8) - .08, W, -13), (w("cta", 12), P, -13), (tl["duration"] - .85, W, -14),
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
