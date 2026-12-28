#!/usr/bin/env python3
"""Voice + Mixkit #702 bed (Pop 09, Grigoriy Nuzhny) (ducked) + CC0 effects -> _tmp/audio/mix.wav at -14 LUFS."""
import json, re, subprocess
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent
SFX, AUDIO, RATE = ROOT.parents[2] / ".agents/skills/sound-effects/sfx", ROOT / "_tmp/audio", 48000
# same voice chain as education/linux-boot
EQ = ("highpass=f=115,equalizer=f=200:width_type=h:width=160:g=-2.5,equalizer=f=3200:width_type=h:width=1400:g=2.4,"
      "lowpass=f=10500,acompressor=threshold=-18dB:ratio=2.3:attack=5:release=60")
RAW = ["-f", "f32le", "-ar", str(RATE), "-ac", "2"]
ff = lambda *a, data=None: subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, a)], input=data, capture_output=True, check=True)
decode = lambda p, f="anull": np.frombuffer(ff("-i", p, "-af", f, *RAW, "-").stdout, np.float32).reshape(-1, 2).copy()
tl = json.loads((ROOT / "timeline.json").read_text())
L = {x["id"]: x for x in tl["lines"]}
w = lambda i, n: L[i]["words"][n]["t"]
N = round(tl["duration"] * RATE)
voice = np.zeros((N, 2), np.float32); v = decode(AUDIO / "voice.wav", EQ)[:N]; voice[:len(v)] = v
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)))
voice *= 10 ** ((-18 - rms(voice)) / 20)
bed = decode(AUDIO / "music.mp3")[round(8 * RATE):]; bed = np.tile(bed, (N // len(bed) + 1, 1))[:N]; bed *= 10 ** ((-32 - rms(bed)) / 20)
talk = np.zeros(N, np.float32)
for x in tl["lines"]: talk[round(max(0, x["start"] - .08) * RATE):round(x["end"] * RATE)] = 1
k = RATE // 5; talk = np.convolve(talk, np.ones(k) / k, "same")
bed *= (1.6 - .6 * talk)[:, None]; bed[-RATE:] *= np.linspace(1, 0, RATE)[:, None]
HIT = w("hook", 3) + .04  # the download dies
bed[round(HIT * RATE):round(w('idm', 0) * RATE)] *= .15; bed[round((w('pay', 7) - .1) * RATE):round((w('turn', 3) - .1) * RATE)] *= .15  # music drops out at the bad moments, and returns with the reveal
mix = voice + bed
I, D = "impact/kenney-impact-impactpunch-heavy-000", "ding/kenney-interface-confirmation-001"
soft = "impact/kenney-impact-impactsoft-heavy-000"
P, T, K, W = "pop/fs-824189-pop-in-sfx", "click/kenney-interface-tick-001", "click/kenney-interface-select-001", "transition/kenney-interface-scroll-001"
cues = [(.22, T, -14), (.5, T, -13), (HIT, "impact/kenney-sci-lowfrequency-explosion-000", -9), (HIT, I, -13), (w("zero", 0), I, -11), (w("zero", 5), soft, -10),
        (w("idm", 4), P, -13), (w("idm", 5) - .1, W, -14), (w("idm", 9) - .15, W, -15), (w("idm", 13) + .1, D, -17), *[(w("pay", 1) + i * .07, T, -18) for i in range(10)], (w("pay", 3) + .15, soft, -12), (w("pay", 7) + .06, I, -10),
        (w("turn", 0) - .1, W, -13), (w("turn", 3), D, -13), (w("turn", 7), P, -16), (w("turn", 10), D, -15), (w("lanes", 2), "impact/fs-177242-cinematic-impact", -15), *[(w("lanes", 2) + i * .06, T, -17) for i in range(8)], (w("lanes", 6) + .75, D, -17),
        (w("real", 0) - .1, W, -13), (w("real", 3), D, -16), (w("real", 7) - .3, W, -17), (w("take", 1) + .1, K, -9), (w("take", 6) - .1, W, -14), (w("price", 5) - .1, W, -14), (w("drop", 3), D, -16), (w("drop", 8) + .15, soft, -9), (w("drop", 13), W, -15), (w("drop", 15) + .35, D, -15),
        (w("video", 2), P, -15), (w("video", 5), P, -16), *[(w("price", i) + .12, soft, -12) for i in (0, 1, 3)], (w("price", 6), D, -17), *[(w("name", 0) + i * .1, T, -18) for i in range(12)], (w("name", 3) + .65, soft, -13),
        *[(w("cta", 1) - .1 + i * .11, T, -13) for i in range(3)], (w("cta", 1) + .5, K, -11), (w("cta", 7), P, -14), (w("cta", 12), P, -14), (w("cta", 20) + .2, K, -10), (L["cta"]["end"] + .12, D, -15)]
for t, name, db in cues:
    s = decode(SFX / f"{name}.ogg"); s = s[np.argmax(np.abs(s).max(1) > .15 * np.abs(s).max()):][:round(1.6 * RATE)]; f = min(len(s), RATE // 8); s[-f:] *= np.linspace(1, 0, f)[:, None]
    i = max(0, round(t * RATE)); n = min(len(s), N - i); mix[i:i + n] += s[:n] / np.abs(s).max() * 10 ** (db / 20)
wav, LIM = AUDIO / "mix.wav", "alimiter=limit=0.8:level=false:attack=2:release=60"
measure = lambda: float(re.findall(r"I:\s+(\S+) LUFS", ff(*RAW, "-i", "-", "-af", LIM + ",ebur128", "-f", "null", "-", data=mix.astype(np.float32).tobytes()).stderr.decode())[-1])
for _ in range(4): mix *= 10 ** ((-14 - measure()) / 20)
ff(*RAW, "-i", "-", "-af", LIM, "-ar", RATE, "-c:a", "pcm_s16le", wav, data=mix.astype(np.float32).tobytes())
print(wav, round(tl["duration"], 2), "s", len(cues), "effects", round(measure(), 2), "LUFS")
