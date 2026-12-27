#!/usr/bin/env python3
"""Voice (Liam clarity EQ) + soft CC0 effects on the timeline's cues -> _tmp/audio/mix.wav at -14 LUFS.

No music: this project has no licensed track yet. Run: python mix.py
"""
import json
import re
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
SFX = ROOT.parents[3] / ".agents" / "skills" / "sound-effects" / "sfx"
AUDIO = ROOT / "_tmp" / "audio"
RATE = 48000
EQ = ("highpass=f=115,equalizer=f=200:width_type=h:width=160:g=-2.5,equalizer=f=3200:width_type=h:width=1400:g=2.4,"
      "lowpass=f=10500,acompressor=threshold=-18dB:ratio=2.3:attack=5:release=60")
LOUD = "loudnorm=I=-14:TP=-1.5:LRA=4"
RAW = ["-f", "f32le", "-ar", str(RATE), "-ac", "2"]


def ffmpeg(*args, data=None):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *args], input=data, capture_output=True, check=True)


def decode(path, filters="anull"):
    return np.frombuffer(ffmpeg("-i", str(path), "-af", filters, *RAW, "-").stdout, np.float32).reshape(-1, 2).copy()


def cue_list(tl):
    """(second, file, peak dB, max seconds). Each sits a little ahead of its word."""
    st = {s["id"]: s for s in tl["stations"]}

    def beat(station, num):
        return next(b["t"] for b in st[station]["beats"] if b["num"] == num)

    cues = [(0.02, "impact/kenney-impact-impactpunch-heavy-000", -9, 1),  # on "Stop"
            (st["open"]["login_at"] - 0.22, "whoosh/fs-683101-quick-woosh", -15, 0.8),
            (st["rewind"]["start"], "glitch/fs-339521-vhs-rewind-forward-and-eject", -21, 0.9),
            (st["power"]["start"] + 0.55, "impact/kenney-impact-impactsoft-heavy-000", -13, 1)]
    moves = ["whoosh/fs830856", "whoosh/fs810485", "transition/fs-816262-broomstick-whoosh-3-quiet-okm1"]
    for i, station in enumerate(("uefi", "grub", "kernel", "initramfs", "systemd", "login")):
        cues.append((st[station]["start"] - 0.5, moves[i % 3], -20, 1))
    for station, num, name, db in (
            ("uefi", "1. check", "tick/fs528561", -18), ("uefi", "2. boot list", "pop/fs527522", -18),
            ("esp", "3. open", "ding/kenney-interface-glass-001", -19), ("grub", "GRUB", "pop/fs202230", -18),
            ("grub", "into memory", "transition/fs-786514-swoosh-v2", -20), ("grub", "initramfs", "pop/kenney-interface-pluck-002", -18),
            ("kernel", "drivers", "pop/kenney-interface-drop-002", -18), ("kernel", "main disk", "glitch/kenney-interface-glitch-002", -20),
            ("initramfs", "car keys", "click/fs788933", -16), ("initramfs", "driver", "ding/kenney-interface-confirmation-003", -19),
            ("switchroot", "mounted", "ding/kenney-interface-confirmation-001", -19), ("systemd", "systemd", "pop/fs323738", -18),
            ("systemd", "network", "pop/kenney-interface-pluck-002", -18), ("systemd", "sound", "pop/kenney-interface-pluck-002", -18),
            ("systemd", "one of them", "ding/kenney-interface-confirmation-003", -18), ("login", "login screen", "pop/kenney-interface-maximize-001", -20),
            ("login", "desktop", "ding/fs-571513-soft-notifications-bell-ding-d", -18)):
        cues.append((beat(station, num) - 0.07, name, db, 1.2))
    for i in range(3):  # three services side by side
        cues.append((beat("systemd", "side by side") + 0.1 + 0.2 * i, "pop/kenney-interface-pluck-002", -19, 1))
    password, check = beat("login", "password"), beat("login", "check")
    cues.append((password - 0.4, "typing/fs-447909-keyboard-typing", -21, check - password + 0.3))
    # recap: one soft pluck per box of the flow chart
    for t in [st["recap"]["start"] + 0.3] + [b["t"] for b in st["recap"]["beats"]]:
        cues.append((t - 0.06, "pop/kenney-interface-pluck-001", -18, 1))
    send = next(b["t"] for s in tl["stations"] for b in s["beats"] if b["num"] == "SEND")
    cues.append((send - 0.07, "ding/kenney-interface-glass-002", -17, 1))
    return cues


def main():
    tl = json.loads((ROOT / "timeline.json").read_text())
    mix = np.zeros((round(tl["duration"] * RATE), 2), np.float32)
    voice = decode(AUDIO / "voice.wav", EQ)[:len(mix)]
    mix[:len(voice)] += voice
    cues = cue_list(tl)
    for t, name, db, longest in cues:
        s = decode(SFX / f"{name}.ogg")[:round(longest * RATE)]
        fade = min(len(s), RATE // 10)
        s[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)[:, None]
        i = max(0, round(t * RATE))
        n = min(len(s), len(mix) - i)
        mix[i:i + n] += s[:n] / np.abs(s).max() * 10 ** (db / 20)
    data = mix.tobytes()
    log = ffmpeg(*RAW, "-i", "-", "-af", f"{LOUD}:print_format=json", "-f", "null", "-", data=data).stderr.decode()
    m = json.loads(re.search(r"\{[^{}]*\}", log).group(0))
    second = (f"{LOUD}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
              f":measured_thresh={m['input_thresh']}:offset={m['target_offset']},aresample={RATE}")
    ffmpeg(*RAW, "-i", "-", "-af", second, "-ar", str(RATE), "-c:a", "pcm_s16le", str(AUDIO / "mix.wav"), data=data)
    print(f"{AUDIO / 'mix.wav'}  {len(cues)} effects, {tl['duration']} s")


if __name__ == "__main__":
    main()
