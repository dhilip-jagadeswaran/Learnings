#!/usr/bin/env python3
"""V12 Beginner-First Explainer Voice:
Names EVERY skill out loud (Grill Me, Grill With Docs, Improve Architecture, TDD, Handoff)
and explains WHAT IT IS + HOW IT WORKS in plain everyday English (zero rushed 3s dumps,
zero fake .ts/.md jargon!). Calm, expressive en-US-AndrewNeural + wav2vec2 alignment.
"""
import asyncio
import json
import os
import re
import subprocess
from pathlib import Path

import edge_tts
import numpy as np

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / "_tmp" / "audio"
AUDIO.mkdir(parents=True, exist_ok=True)
RATE = 48000
VOICE = os.environ.get("REEL_VOICE", "en-US-AndrewNeural")

LINES = [
    ("hook", [("Thirty eight million installs for one free folder of plain text notes?", "+6%", 0.0)], 0.24),
    ("twist", [("They turn your A I from a rushed coder into a careful worker. Here are the top five.", "+3%", 0.0)], 0.26),
    ("grill", [
        ("Number one: Grill Me.", "+1%", 0.16),
        ("Before writing any code, it stops and asks you questions, one by one. You answer what you really want, until nothing is unclear.", "+1%", 0.0),
    ], 0.28),
    ("docs", [
        ("Number two: Grill With Docs.", "+1%", 0.16),
        ("While asking those questions, it saves your answers into simple project notes. So A I never forgets your rules, or mixes up words like order and ticket.", "+1%", 0.0),
    ], 0.28),
    ("arch", [
        ("Number three: Improve Architecture.", "+1%", 0.16),
        ("When one feature is scattered across messy places, it spots the mess. Then it shows how to merge it into one neat box you can fix easily.", "+1%", 0.0),
    ], 0.28),
    ("tdd", [
        ("Number four: T D D, or Test Driven Development.", "+1%", 0.16),
        ("Before fixing a bug, you write a quick check that catches it. It fails red first. Then A I writes code until it turns green, and cleans up safely.", "+0%", 0.0),
    ], 0.28),
    ("handoff", [
        ("Number five: Handoff.", "+1%", 0.16),
        ("When a chat gets too long and A I loses track, it writes a short summary of what is done and what is next. You paste that into a fresh chat and keep going.", "+1%", 0.0),
    ], 0.30),
    ("reveal", [("All five are free, open source, and have three hundred sixty two thousand GitHub stars.", "+2%", 0.0)], 0.28),
    ("catch", [("The catch? Five minutes thinking first, so you do not waste hours fixing the wrong thing.", "+0%", 0.0)], 0.26),
    ("cta", [("Comment skills, and I will send you the free link plus a simple cheat sheet for all five.", "+3%", 0.0)], 0.80),
]

SLOTS = asyncio.Semaphore(4)


def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


async def say(name: str, text: str, rate: str):
    out_mp3 = AUDIO / f"{name}.mp3"
    for attempt in range(9):
        try:
            words, data = [], b""
            async with SLOTS, asyncio.timeout(14):
                comm = edge_tts.Communicate(text, VOICE, rate=rate, boundary="WordBoundary")
                async for c in comm.stream():
                    if c["type"] == "audio":
                        data += c["data"]
                    elif c["type"] == "WordBoundary":
                        words.append((c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7))
            out_mp3.write_bytes(data)
            break
        except Exception as exc:
            if attempt == 8:
                raise RuntimeError(f"TTS failed on {name}: {exc}") from exc
            await asyncio.sleep(1 + attempt)

    pcm = np.frombuffer(
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(out_mp3), "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-"],
            capture_output=True, check=True,
        ).stdout,
        np.float32,
    )
    loud = np.flatnonzero(np.abs(pcm) > 0.012)
    a = max(0, int(loud[0]) - 960)
    b = min(len(pcm), int(loud[-1]) + 3600)
    seg = pcm[a:b]
    rms = float(np.sqrt(np.mean(seg[np.abs(seg) > 0.012] ** 2)))
    seg = seg * (0.088 / max(rms, 1e-5))
    shifted = [(w, max(0.0, s - a / RATE), max(0.0, e - a / RATE)) for w, s, e in words]
    return seg, shifted


async def main():
    jobs = []
    for si, (sid, parts_spec, _) in enumerate(LINES):
        for pi, (txt, rate, _) in enumerate(parts_spec):
            jobs.append((si, pi, say(f"v12_{si:02}_{pi}", txt, rate)))
    results = await asyncio.gather(*(j[2] for j in jobs))
    by_line = {}
    for (si, pi, _), res in zip(jobs, results):
        by_line.setdefault(si, []).append(res)

    lines, segments, audio_parts, t = [], [], [], 0.0
    for si, (sid, parts_spec, scene_gap) in enumerate(LINES):
        scene_words = []
        for pi, ((text, _, mid_gap), (pcm, got)) in enumerate(zip(parts_spec, by_line[si])):
            raw = text.split()
            wi = 0
            for g_txt, a, b in got:
                gn = norm(g_txt)
                acc_tok, acc_n = [], ""
                while wi < len(raw) and len(acc_n) < len(gn):
                    acc_tok.append(raw[wi])
                    acc_n += norm(raw[wi])
                    wi += 1
                assert acc_n == gn, f"Sync mismatch on {sid}: got={g_txt!r} matched={acc_tok!r}"
                scene_words.append({"w": " ".join(acc_tok), "t": round(t + a, 3), "e": round(t + b, 3)})
            assert wi == len(raw), f"Leftover on {sid}: {raw[wi:]}"
            g_smp = round(mid_gap * RATE)
            audio_parts.append(pcm)
            if g_smp > 0:
                audio_parts.append(np.zeros(g_smp, np.float32))
            t += (len(pcm) + g_smp) / RATE

        g_smp = round(scene_gap * RATE)
        audio_parts.append(np.zeros(g_smp, np.float32))
        t += g_smp / RATE
        segments.append({
            "scene": sid,
            "display": " ".join(w["w"] for w in scene_words),
            "start": scene_words[0]["t"],
            "end": scene_words[-1]["e"],
            "words": list(scene_words),
        })
        lines.append({
            "id": sid,
            "start": scene_words[0]["t"],
            "end": scene_words[-1]["e"],
            "words": list(scene_words),
        })

    voice_wav = AUDIO / "voice.wav"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", str(voice_wav)],
        input=np.concatenate(audio_parts).tobytes(), check=True,
    )
    dur = round(t * 30) / 30
    (ROOT / "timeline.json").write_text(json.dumps({"fps": 30, "duration": dur, "voice": VOICE, "lines": lines, "segments": segments}, indent=2))
    print(f"VOICE_V12_OK {VOICE} duration={dur:.2f}s lines={len(lines)}")
    for ln in lines:
        print(f"  {ln['id']:8s} {ln['start']:5.2f}s -> {ln['end']:5.2f}s ({ln['end']-ln['start']:4.2f}s, {len(ln['words'])}w)")


if __name__ == "__main__":
    asyncio.run(main())
