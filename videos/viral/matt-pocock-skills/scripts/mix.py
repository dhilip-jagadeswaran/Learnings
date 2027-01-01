#!/usr/bin/env python3
"""V12 Calm Clear Beginner Mix: en-US-AndrewNeural + wav2vec2 alignment + gentle warm pop bed
+ crisp scene-synced CC0 SFX cues -> -14.0 LUFS / Peak <= -2.5 dBFS.
"""
import json, re, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
SFX = ROOT.parents[2] / ".agents/skills/sound-effects/sfx"
AUDIO = ROOT / "_tmp" / "audio"
RATE = 48000
EQ = (
    "highpass=f=85,equalizer=f=220:width_type=h:width=160:g=-1.5,"
    "equalizer=f=3200:width_type=h:width=1400:g=2.2,"
    "acompressor=threshold=-18dB:ratio=2.4:attack=5:release=60"
)
RAW = ["-f", "f32le", "-ar", str(RATE), "-ac", "2"]
ff = lambda *a, data=None: subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, a)], input=data, capture_output=True, check=True)
decode = lambda p, af="anull": np.frombuffer(ff("-i", p, "-af", af, *RAW, "-").stdout, np.float32).reshape(-1, 2).copy()

tl = json.loads((ROOT / "timeline.json").read_text())
L = {x["id"]: x for x in tl["lines"]}
w = lambda i, n: L[i]["words"][min(n, len(L[i]["words"]) - 1)]["t"]
END, N = tl["duration"], round(tl["duration"] * RATE)

voice = np.zeros((N, 2), np.float32)
v = decode(AUDIO / "voice.wav", EQ)[:N]
voice[:len(v)] = v
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)))
voice *= 10 ** ((-18.0 - rms(voice)) / 20.0)

rng, bed = np.random.default_rng(29), np.zeros((N, 2), np.float32)
def add(t, x, pan=0.0, to=bed):
    i = max(0, round(t * RATE)); n = min(len(x), N - i)
    if n > 0: to[i:i + n] += np.stack([x[:n] * (1 - pan), x[:n] * (1 + pan)], 1)
def tone(f, d, k, parts):
    x = np.arange(round(d * RATE)) / RATE
    return sum(a * np.sin(2 * np.pi * f * h * x) * np.exp(-k * (h ** 0.6) * x) for h, a in parts) * np.minimum(1, x / 0.003)
kick = lambda g: g * np.sin(2 * np.pi * (50 * (x := np.arange(RATE // 5) / RATE) + 6 * (1 - np.exp(-34 * x)))) * np.exp(-17 * x)
shaker = lambda g: g * np.diff(rng.normal(size=RATE // 14), prepend=0) * np.sin(np.pi * np.arange(RATE // 14) / (RATE // 14)) ** 2

def bounce(a, b, full=0.85):
    t, i, step = a, 0, 0.16
    chords = [(174.6, 220.0, 261.6), (146.8, 174.6, 220.0), (233.1, 293.7, 349.2), (196.0, 261.6, 329.6)]
    while t < b - 0.04:
        ch = chords[(i // 8) % 4]
        if i % 4 == 0: add(t, kick(0.75 * full))
        if i % 2 == 1: add(t, shaker(0.20 * full), 0.3 * (-1) ** i)
        if i % 8 in (0, 3, 6): add(t, tone(ch[0] / 2, 0.36, 6.5, [(1, 0.44), (2, 0.16)]))
        if i % 8 in (0, 2, 3, 5, 6): add(t, tone(ch[(i * 2) % 3] * 2, 0.36, 11, [(1, 0.24), (4, 0.06)]), 0.38 * (-1) ** i)
        t += step; i += 1

def ticks(a, b, step=0.25):
    t, i = a, 0
    while t < b - 0.02:
        add(t, tone(1950 if i % 2 else 1500, 0.045, 72, [(1, 0.28)]), 0.28 * (-1) ** i)
        if i % 4 == 0: add(t, tone(65.4, 0.65, 4.4, [(1, 0.38), (2, 0.18)]))
        t += step; i += 1

bounce(0.0, w("catch", 0) - 0.08, 0.90)
ticks(w("catch", 0), w("cta", 0) - 0.08, 0.26)
bounce(w("cta", 0), END - 0.2, 0.95)

bed *= 10 ** ((-27.0 - rms(bed)) / 20.0)
gain = np.ones(N, np.float32)
for s in tl["segments"]:
    gain[round(max(0, s["start"] - 0.05) * RATE):round(min(END, s["end"] + 0.06) * RATE)] *= 0.54
bed *= np.convolve(gain, np.ones(2400) / 2400, "same")[:, None]
mix = voice + bed

def run(t, fs, g=0.12, d=0.055):
    for i, f in enumerate(fs):
        add(t + i * d, tone(f, 0.46, 7.0, [(1, g), (2, g / 3)]), 0.0, mix)
run(0.02, (523.3, 659.3, 784.0), 0.11, 0.05)
run(w("grill", 16), (587.3, 739.9, 880.0), 0.10, 0.05)
run(w("reveal", 0), (523.3, 659.3, 784.0, 1046.5), 0.12, 0.05)
run(w("cta", 0), (523.3, 659.3, 784.0, 1046.5), 0.11, 0.052)

I, SOFT, D = "impact/kenney-impact-impactpunch-heavy-000", "impact/kenney-impact-impactsoft-heavy-000", "ding/kenney-interface-confirmation-001"
P, T, K = "pop/fs-824189-pop-in-sfx", "click/kenney-interface-tick-001", "click/kenney-interface-select-001"
W = "transition/kenney-interface-scroll-001"

cues = [
    (0.02, I, -7), (w("hook", 4), SOFT, -8),
    *[(L[k]["start"] - 0.08, W, -10) for k in ("twist", "grill", "docs", "arch", "tdd", "handoff", "reveal", "catch", "cta")],
    *[(w("twist", 10) + i * 0.09, P, -11) for i in range(5)],
    (w("grill", 6), P, -9), (w("grill", 11), P, -9), (w("grill", 18), D, -8),
    (w("docs", 10), P, -9), (w("docs", 20), D, -8),
    (w("arch", 15), P, -9), (w("arch", 21), D, -8),
    (w("tdd", 14), SOFT, -8), (w("tdd", 24), D, -8), (w("tdd", 30), D, -8),
    (w("handoff", 10), K, -8), (w("handoff", 24), D, -8),
    (w("reveal", 7), I, -6), (w("reveal", 12), D, -8),
    (w("catch", 0), SOFT, -7), (w("catch", 5), P, -8),
    (w("cta", 1), K, -7), *[(w("cta", 1) - 0.1 + i * 0.08, T, -12) for i in range(6)], (w("cta", 1) + 0.5, D, -9),
    (END - 0.25, SOFT, -10),
]

for t, name, db in cues:
    p = SFX / f"{name}.ogg"
    if not p.is_file(): continue
    s = decode(p); pk = float(np.abs(s).max())
    if pk < 1e-4: continue
    s = s[int(np.argmax(np.abs(s).max(1) > 0.15 * pk)):][:round(1.2 * RATE)]
    f = min(len(s), RATE // 8); s[-f:] *= np.linspace(1, 0, f)[:, None]
    i = max(0, round(t * RATE)); n = min(len(s), N - i)
    if n > 0: mix[i:i + n] += (s[:n] / pk) * (10 ** (db / 20.0))

out_wav = AUDIO / "mix.wav"
LIM = "alimiter=limit=0.64:level=false:attack=2:release=60"
measure = lambda: float(re.findall(r"I:\s+(\S+) LUFS", ff(*RAW, "-i", "-", "-af", LIM + ",ebur128", "-f", "null", "-", data=mix.astype(np.float32).tobytes()).stderr.decode())[-1])
for _ in range(4):
    mix *= 10 ** ((-14.0 - measure()) / 20.0)
ff(*RAW, "-i", "-", "-af", LIM, "-ar", RATE, "-c:a", "pcm_s16le", out_wav, data=mix.astype(np.float32).tobytes())
chk = ff("-i", out_wav, "-af", "ebur128=peak=true", "-f", "null", "-").stderr.decode()
print(f"MIX_V12_OK {out_wav} {END:.2f}s cues={len(cues)} I={re.findall(r'I:\s+(\S+)\s+LUFS', chk)[-1]} LUFS Peak={re.findall(r'Peak:\s+(\S+)\s+dBFS', chk)[-1]} dBFS")
