#!/usr/bin/env python3
"""Voice + Mixkit #1168 bed (ducked) + CC0 effects -> _tmp/audio/mix.wav at -14 LUFS."""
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
HIT = w("hook", 0) + .1  # on "Stop"
bed[:round(HIT * RATE)] = 0  # silence before the hit gives it weight
mix = voice + bed
I, D = "impact/kenney-impact-impactpunch-heavy-000", "ding/kenney-interface-confirmation-001"
soft = "impact/kenney-impact-impactsoft-heavy-000"
cues = [(HIT, "impact/fs-177242-cinematic-impact", -10), (HIT, "impact/kenney-sci-lowfrequency-explosion-000", -11), (HIT, I, -10),
        (w("app", 6), "pop/fs-824189-pop-in-sfx", -17), *[(w("pick", 0) + (w("pick", 4) - w("pick", 0)) * i / 3 - .03, "click/kenney-interface-tick-001", -14) for i in (1, 2, 3)], (w("drag", 0) + .1, "transition/kenney-interface-scroll-001", -17),
        (w("click", 6) + .05, "click/kenney-interface-select-001", -9), (w("boot", 6), D, -18), (w("boot", 9), "click/kenney-interface-select-001", -9),
        (w("why", 0) + .1, "pop/fs-824189-pop-in-sfx", -17), *[(w("why", 8) + i * .12, "click/kenney-interface-tick-001", -14) for i in range(3)],
        (w("trick", 3), "pop/fs-824189-pop-in-sfx", -17), (w("trick", 19), soft, -13), (w("undo", 4), "transition/kenney-interface-scroll-001", -17), (w("both", 3), soft, -12), (w("cta", 16), "click/kenney-interface-select-001", -10),
        *[(w("cta", 1) - .1 + i * .1, "click/kenney-interface-tick-001", -14) for i in range(5)], (L["cta"]["end"] + .12, D, -15), (w("cta", 6) - .05, "pop/fs-824189-pop-in-sfx", -14), (w("cta", 10) - .05, "pop/fs-824189-pop-in-sfx", -14)]
n = round(.18 * RATE); clap = np.random.default_rng(1).normal(size=n) * np.exp(-np.arange(n) / RATE / .022); clap = np.convolve(clap, np.ones(9) / 9, "same")  # high five
i = round(w("both", 6) * RATE); mix[i:i + n] += (clap / np.abs(clap).max() * 10 ** (-9 / 20))[:, None]
for t, name, db in cues:
    s = decode(SFX / f"{name}.ogg"); s = s[np.argmax(np.abs(s).max(1) > .15 * np.abs(s).max()):][:round(1.6 * RATE)]; f = min(len(s), RATE // 8); s[-f:] *= np.linspace(1, 0, f)[:, None]
    i = max(0, round(t * RATE)); n = min(len(s), N - i); mix[i:i + n] += s[:n] / np.abs(s).max() * 10 ** (db / 20)
wav, LIM = AUDIO / "mix.wav", "alimiter=limit=0.8:level=false:attack=2:release=60"
measure = lambda: float(re.findall(r"I:\s+(\S+) LUFS", ff(*RAW, "-i", "-", "-af", LIM + ",ebur128", "-f", "null", "-", data=mix.astype(np.float32).tobytes()).stderr.decode())[-1])
for _ in range(4): mix *= 10 ** ((-14 - measure()) / 20)
ff(*RAW, "-i", "-", "-af", LIM, "-ar", RATE, "-c:a", "pcm_s16le", wav, data=mix.astype(np.float32).tobytes())
print(wav, round(tl["duration"], 2), "s", len(cues), "effects", round(measure(), 2), "LUFS")
