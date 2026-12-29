#!/usr/bin/env python3
"""Voice + optional music bed + CC0 word-timed SFX -> _tmp/audio/mix.wav at -14 LUFS."""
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

music_path = AUDIO / "music.mp3"
if not music_path.is_file():
    music_path = ROOT.parents[1] / "prism-download-manager/scripts/_tmp/audio/music.mp3"

if music_path.is_file():
    bed = decode(music_path)[round(8 * RATE):]
    bed = np.tile(bed, (N // len(bed) + 1, 1))[:N]
    bed *= 10 ** ((-32 - rms(bed)) / 20)
    talk = np.zeros(N, np.float32)
    for x in tl["lines"]:
        talk[round(max(0, x["start"] - .08) * RATE):round(x["end"] * RATE)] = 1
    k = RATE // 5
    talk = np.convolve(talk, np.ones(k) / k, "same")
    bed *= (1.6 - .6 * talk)[:, None]
    bed[-RATE:] *= np.linspace(1, 0, RATE)[:, None]
    # Drop music at the two bad moments: hook failure & risk doubt
    bed[round(w("hook", 3) * RATE):round(w("turn", 0) * RATE)] *= .15
    bed[round(w("risk", 0) * RATE):round(w("lock", 3) * RATE)] *= .15
    mix = voice + bed
else:
    mix = voice.copy()

I, D = "impact/kenney-impact-impactpunch-heavy-000", "ding/kenney-interface-confirmation-001"
soft = "impact/kenney-impact-impactsoft-heavy-000"
P, T, K, W = "pop/fs-824189-pop-in-sfx", "click/kenney-interface-tick-001", "click/kenney-interface-select-001", "transition/kenney-interface-scroll-001"

cues = [
    (w("hook", 3), "impact/kenney-sci-lowfrequency-explosion-000", -10),
    (w("hook", 6), I, -12),
    (w("ask", 3), P, -14), (w("ask", 9), soft, -12),
    (w("turn", 0) - .08, W, -13), (w("turn", 7), D, -13),
    (w("cmd", 3), K, -14), *[(w("cmd", 3) + i * .09, T, -17) for i in range(6)],
    (w("cmd", 7), P, -14), (w("cmd", 9), W, -14),
    (w("live", 0) - .08, W, -13), (w("live", 6), D, -13),
    (w("risk", 0), soft, -11), (w("risk", 4), I, -11),
    (w("lock", 0) - .08, W, -13), (w("lock", 3), D, -14), (w("lock", 11), P, -15),
    (w("call", 0) - .08, W, -13), (w("call", 6), D, -13), (w("call", 11), P, -14),
    (w("limit", 0), soft, -12), (w("limit", 6), K, -12),
    (w("name", 0) - .08, W, -14), *[(w("name", 5) + i * .08, T, -17) for i in range(6)],
    *[(w("cta", 1) - .08 + i * .07, T, -13) for i in range(6)],
    (w("cta", 1) + .55, K, -11), (w("cta", 7), P, -14), (w("cta", 12), P, -14),
    (w("cta", 20) + .2, K, -10), (L["cta"]["end"] + .1, D, -15),
]

for t, name, db in cues:
    p = SFX / f"{name}.ogg"
    if not p.is_file():
        continue
    s = decode(p)
    s = s[np.argmax(np.abs(s).max(1) > .15 * np.abs(s).max()):][:round(1.6 * RATE)]
    f = min(len(s), RATE // 8)
    s[-f:] *= np.linspace(1, 0, f)[:, None]
    i = max(0, round(t * RATE))
    n = min(len(s), N - i)
    mix[i:i + n] += s[:n] / np.abs(s).max() * 10 ** (db / 20)

wav, LIM = AUDIO / "mix.wav", "alimiter=limit=0.8:level=false:attack=2:release=60"
measure = lambda: float(re.findall(r"I:\s+(\S+) LUFS", ff(*RAW, "-i", "-", "-af", LIM + ",ebur128", "-f", "null", "-", data=mix.astype(np.float32).tobytes()).stderr.decode())[-1])
for _ in range(4):
    mix *= 10 ** ((-14 - measure()) / 20)
ff(*RAW, "-i", "-", "-af", LIM, "-ar", RATE, "-c:a", "pcm_s16le", wav, data=mix.astype(np.float32).tobytes())
print(wav, round(tl["duration"], 2), "s", len(cues), "effects", round(measure(), 2), "LUFS", "music:", music_path.is_file())
