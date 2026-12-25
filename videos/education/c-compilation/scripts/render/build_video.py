#!/usr/bin/env python3
"""
build_video.py - Build the 65s Instagram Reel "How C Becomes Bytes" (@thelinux.dev)

Pipeline:
  1. Edge TTS (neural voice, rate +0%) per narration line, with WordBoundary timings.
  2. Compute timeline (scene + line + word + caption-token timings) -> timeline.js
  3. Compose voice track, synthesize a 120 BPM dark-tech music bed in numpy,
     sidechain-duck the bed under speech, two-pass EBU R128 loudnorm to -14 LUFS / -1 dBTP.
  4. Render 1080x1920 frames with Playwright (Edge/Chrome) calling window.renderAt(t)
     on video/index.html (deterministic 3D CSS + JS animation).
  5. Encode H.264 High@4.1 yuv420p (bt709) + AAC 48k, +faststart.
  6. Render cover PNG.

Usage:
  python build_video.py                  # full build
  python build_video.py --tts-only       # only voices + timeline.js + master.wav
  python build_video.py --preview 2.5,9,16   # write stills to build/preview
  python build_video.py --frames-only
  python build_video.py --encode-only
  python build_video.py --force-tts      # re-download voice lines
"""
from __future__ import annotations

import argparse
import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
AUDIO_DIR = BUILD / "audio"
FRAMES_DIR = BUILD / "frames"
PREVIEW_DIR = BUILD / "preview"
OUT_MP4 = ROOT / "Hello-C-Compilation-Explainer.mp4"
OUT_COVER = ROOT / "Hello-C-Compilation-Cover.png"

FPS = 30
W, H = 1080, 1920
SR = 48000

VOICE_DEFAULT = "en-US-AndrewNeural"  # warm, conversational narrator (natural sentence flow)
RATE = "-3%"                          # calm, beginner-clear teaching pace

# -----------------------------------------------------------------------------
# Narration script (final). caps: token|spoken_word_count
# Spelled letters (G C C, E L F, lib C) make Edge TTS say each letter clearly.
# Concise and beginner-deep: every line says WHAT happens and WHY it matters.
# -----------------------------------------------------------------------------
LINES = [
    dict(id="L1",
         speech="Your processor only understands numbers. It has never seen C.",
         caps=["Your", "processor", "only", "understands", "numbers.", "It", "has", "never", "seen", "C."]),
    dict(id="L2",
         speech="Watch hello dot C become bytes your processor can run.",
         caps=["Watch", "hello.c|3", "become", "bytes", "your", "processor", "can", "run."]),
    dict(id="L3",
         speech="G C C is a driver that runs four tools: preprocessor, compiler, assembler, linker.",
         caps=["gcc|3", "is", "a", "driver", "that", "runs", "four", "tools:",
               "preprocessor,", "compiler,", "assembler,", "linker."]),
    dict(id="L4",
         speech="The preprocessor expands hash include and macros, pasting headers in. hello dot I is still C.",
         caps=["The", "preprocessor", "expands", "#include|2", "and", "macros,",
               "pasting", "headers", "in.", "hello.i|3", "is", "still", "C."]),
    dict(id="L5",
         speech="The compiler translates C into assembly, hello dot S: one instruction per line, load, call, return.",
         caps=["The", "compiler", "translates", "C", "into", "assembly,", "hello.s|3",
               "one", "instruction", "per", "line:", "load,", "call,", "return."]),
    dict(id="L6",
         speech="The assembler turns instructions into machine code bytes: hello dot O, an E L F with unresolved calls.",
         caps=["The", "assembler", "turns", "instructions", "into", "machine", "code", "bytes:",
               "hello.o|3", "an", "ELF|3", "with", "unresolved", "calls."]),
    dict(id="L7",
         speech="The linker adds startup code and lib C, resolves calls, and writes a dot out.",
         caps=["The", "linker", "adds", "startup", "code", "and", "libc,|2", "resolves",
               "calls,", "and", "writes", "a.out|3"]),
    dict(id="L8",
         speech="At runtime, the kernel maps the E L F. The dynamic loader loads lib C, then jumps in.",
         caps=["At", "runtime,", "the", "kernel", "maps", "the", "ELF|3",
               "The", "dynamic", "loader", "loads", "libc,|2", "then", "jumps", "in."]),
    dict(id="L9",
         speech="Inside your CPU, instructions loop: fetch, decode, execute. Then write syscall prints fourteen bytes: Hello, World!",
         caps=["Inside", "your", "CPU,", "instructions", "loop:", "fetch,", "decode,", "execute.",
               "Then", "write", "syscall", "prints", "fourteen", "bytes:", "Hello,", "World!"]),
    dict(id="L10",
         speech="Dot hex? That's Intel HEX, for microcontrollers. Linux runs E L F.",
         caps=[".hex?|2", "That's", "Intel", "HEX,", "for", "microcontrollers.", "Linux", "runs", "ELF|3"]),
    dict(id="L11",
         speech="Comment bytes, and follow at thelinux dot dev.",
         caps=["Comment", "BYTES,", "and", "follow", "@thelinux.dev|4"]),
]

LEAD_IN = 0.22
TAIL = 0.65
SCENE_PAD = 0.28   # clean breathing pause inserted between adjacent scenes

SCENES = [
    ("hook",       ["L1", "L2"]),
    ("pipeline",   ["L3"]),
    ("preprocess", ["L4"]),
    ("compile",    ["L5"]),
    ("assemble",   ["L6"]),
    ("link",       ["L7"]),
    ("load",       ["L8"]),
    ("execute",    ["L9"]),
    ("end",        ["L10", "L11"]),
]
SCENE_LEAD = 0.34   # scene starts this long before its first spoken word


def log(*a):
    msg = "[build] " + " ".join(str(x) for x in a)
    try:
        print(msg, flush=True)
    except UnicodeEncodeError:
        sys.stdout.buffer.write(msg.encode("utf-8", "replace") + b"\n")
        sys.stdout.flush()


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def get_ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


# ─────────────────────────────────────────────────────────────────────────────
# 1. TTS
# ─────────────────────────────────────────────────────────────────────────────
def words_in(text: str) -> int:
    return len(text.split())


def tokenize_caps(caps):
    out = []
    for c in caps:
        if "|" in c:
            disp, n = c.rsplit("|", 1)
            out.append((disp.strip(), int(n)))
        else:
            out.append((c, 1))
    return out


async def _tts_script(text, voice, rate, mp3_path: Path, force=False, tries=5):
    """Voice the ENTIRE script as one continuous stream.

    Edge TTS then applies real sentence prosody and its own pause lengths at
    commas / full stops, so the read flows like a person explaining instead of
    N separately-synthesized sentences glued together with fixed gaps.
    """
    import edge_tts
    meta_path = mp3_path.with_suffix(".json")
    if mp3_path.exists() and meta_path.exists() and not force:
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        if meta.get("voice") == voice and meta.get("rate") == rate:
            return meta
    last_err = None
    for attempt in range(1, tries + 1):
        try:
            com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
            audio = bytearray()
            boundaries = []
            async for ch in com.stream():
                if ch["type"] == "audio":
                    audio.extend(ch["data"])
                elif ch["type"] == "WordBoundary":
                    boundaries.append({
                        "t": ch["offset"] / 1e7,
                        "d": ch["duration"] / 1e7,
                        "text": ch.get("text", ""),
                    })
            if len(audio) < 1000:
                raise RuntimeError("empty audio")
            mp3_path.write_bytes(bytes(audio))
            meta = {"voice": voice, "rate": rate, "boundaries": boundaries}
            meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
            return meta
        except Exception as e:  # network flakiness
            last_err = e
            await asyncio.sleep(1.5 * attempt)
    raise RuntimeError(f"TTS failed: {last_err}")


def decode_mp3(ffmpeg, mp3_path: Path, f32_path: Path, force=False):
    if f32_path.exists() and not force and mp3_path.stat().st_mtime <= f32_path.stat().st_mtime:
        return np.fromfile(f32_path, dtype=np.float32)
    cmd = [ffmpeg, "-y", "-loglevel", "error", "-i", str(mp3_path),
           "-ar", str(SR), "-ac", "1", "-f", "f32le", str(f32_path)]
    run(cmd)
    return np.fromfile(f32_path, dtype=np.float32)


def synth_voices(voice, force=False):
    """Synthesize the full narration in ONE pass and return a single voice track."""
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg = get_ffmpeg()
    script = " ".join(line["speech"] for line in LINES)
    n_words = sum(words_in(line["speech"]) for line in LINES)
    mp3 = AUDIO_DIR / "narration.mp3"
    meta = asyncio.run(_tts_script(script, voice, RATE, mp3, force=force))
    bounds = meta["boundaries"]
    log(f"TTS single pass: voice={voice} rate={RATE} words={len(bounds)}/{n_words} audio={mp3.stat().st_size} bytes")
    if len(bounds) != n_words:
        log(f"  WARN: {len(bounds)} word boundaries vs {n_words} script words (will proportionally time mismatched lines)")
    samples = decode_mp3(ffmpeg, mp3, mp3.with_suffix(".f32"), force=force)

    # Insert clean silent pauses at inter-scene boundaries so every stage has breathing room
    if SCENE_PAD > 0 and len(bounds) == n_words:
        line_words = {ln["id"]: words_in(ln["speech"]) for ln in LINES}
        cum, split_word_idxs = 0, []
        scene_line_starts = {lids[0] for _, lids in SCENES[1:]}
        for ln in LINES:
            if ln["id"] in scene_line_starts:
                split_word_idxs.append(cum)
            cum += line_words[ln["id"]]

        pad_n = int(round(SCENE_PAD * SR))
        fade_n = min(int(0.012 * SR), pad_n // 4)
        # Apply from back to front so earlier indices stay valid
        for wi in reversed(split_word_idxs):
            t_prev_end = bounds[wi - 1]["t"] + bounds[wi - 1]["d"]
            t_next = bounds[wi]["t"]
            mid_t = 0.5 * (t_prev_end + t_next)
            # Snap cut point to lowest-energy window in middle half of the gap
            lo = max(0, int(round((t_prev_end + 0.04) * SR)))
            hi = min(len(samples) - 1, int(round((t_next - 0.04) * SR)))
            cut = int(round(mid_t * SR))
            if hi > lo + 256:
                win = np.abs(samples[lo:hi])
                cut = lo + int(np.argmin(win))
            if 0 < cut < len(samples):
                left = samples[:cut].copy()
                right = samples[cut:].copy()
                if fade_n > 1 and len(left) >= fade_n and len(right) >= fade_n:
                    left[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
                    right[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
                samples = np.concatenate([left, np.zeros(pad_n, dtype=np.float32), right])
                for bj in range(wi, len(bounds)):
                    bounds[bj]["t"] += SCENE_PAD

    dur = len(samples) / SR
    # place the stream so the first spoken word starts at LEAD_IN
    first_t = bounds[0]["t"] if bounds else 0.0
    place = max(0.0, LEAD_IN - first_t)
    last_end = (place + bounds[-1]["t"] + bounds[-1]["d"]) if bounds else dur
    log(f"  narration audio {dur:.2f}s  first word @ {place + first_t:.2f}s  last word ends @ {last_end:.2f}s")
    return {"samples": samples, "dur": dur, "boundaries": bounds, "place": place}


# ─────────────────────────────────────────────────────────────────────────────
# 2. Timeline
# ─────────────────────────────────────────────────────────────────────────────
def is_mono_token(text):
    core = re.sub(r"^[^A-Za-z0-9.#]+|[.,:;!?]+$", "", text)
    return bool(re.search(r"[.@_/]|[a-z]+\d|0x", core))


def build_timeline(vdata):
    """Turn ONE continuous voice track + word boundaries into caption/scene timings."""
    total_spoken = sum(words_in(line["speech"]) for line in LINES)
    bounds = vdata["boundaries"]
    place, dur = vdata["place"], vdata["dur"]

    if len(bounds) == total_spoken:
        words_all = []
        for b in bounds:
            t0 = place + b["t"]
            t1 = t0 + max(b["d"], 0.12)
            words_all.append({"t0": round(t0, 3), "t1": round(t1, 3), "text": b.get("text", "")})
        for k in range(len(words_all) - 1):
            words_all[k]["t1"] = round(min(words_all[k]["t1"], max(words_all[k]["t0"] + 0.06, words_all[k + 1]["t0"])), 3)
        log(f"  word timings: {len(bounds)} natural boundaries mapped to {len(LINES)} caption lines")
    else:
        log(f"  WARN: {len(bounds)} boundaries vs {total_spoken} words -> proportional fallback")
        t_first = place + (bounds[0]["t"] if bounds else 0.0)
        t_last = place + (bounds[-1]["t"] + bounds[-1]["d"] if bounds else dur)
        spoken = [w for line in LINES for w in line["speech"].split()]
        weights = [max(len(w), 1) for w in spoken]
        acc, tot, words_all = 0.0, sum(weights), []
        for wt in weights:
            t0 = t_first + acc / tot * (t_last - t_first)
            acc += wt
            t1 = t_first + acc / tot * (t_last - t_first)
            words_all.append({"t0": round(t0, 3), "t1": round(t1, 3), "text": ""})

    lines_out = []
    line_by_id = {}
    wi = 0
    for line in LINES:
        lid = line["id"]
        n_spoken = words_in(line["speech"])
        groups = tokenize_caps(line["caps"])
        assert sum(n for _, n in groups) == n_spoken, f"{lid}: cap words {sum(n for _, n in groups)} != spoken {n_spoken}"
        words = words_all[wi: wi + n_spoken]
        wi += n_spoken
        tokens = []
        wj = 0
        for disp, n in groups:
            first = wj
            last = wj + n - 1
            wj += n
            t0 = words[first]["t0"]
            t1 = words[last]["t1"]
            if t1 <= t0:
                t1 = t0 + 0.22
            tokens.append({
                "text": disp,
                "start": round(t0 - 0.03, 3),
                "end": round(t1, 3),
                "mono": is_mono_token(disp),
            })
        rec = {
            "id": lid,
            "speech": line["speech"],
            "start": round(words[0]["t0"], 3),
            "end": round(words[-1]["t1"], 3),
            "tokens": tokens,
            "words": words,
        }
        lines_out.append(rec)
        line_by_id[lid] = rec

    # total = end of last word + hold, or end of audio + small pad (whichever is later)
    last_end = lines_out[-1]["end"]
    total = max(last_end + TAIL, place + dur + 0.10)
    total = math.ceil(total * FPS) / FPS  # frame-aligned

    # scenes
    scenes_out = []
    for si, (sid, lids) in enumerate(SCENES):
        first_start = line_by_id[lids[0]]["start"]
        st = 0.0 if si == 0 else max(0.0, first_start - SCENE_LEAD)
        scenes_out.append({"id": sid, "start": round(st, 3), "end": None, "lines": lids})
    for i in range(len(scenes_out) - 1):
        scenes_out[i]["end"] = scenes_out[i + 1]["start"]
    scenes_out[-1]["end"] = round(total, 3)

    tl = {
        "title": "How C Becomes Bytes (Linux Compilation Pipeline)",
        "width": W, "height": H, "fps": FPS,
        "duration": round(total, 3),
        "voice": VOICE_DEFAULT,
        "rate": RATE,
        "scenes": scenes_out,
        "lines": lines_out,
    }
    return tl, {ln["id"]: ln["start"] for ln in lines_out}


def write_timeline_js(tl):
    js = "window.TIMELINE = " + json.dumps(tl, ensure_ascii=False, indent=1) + ";\n"
    (ROOT / "timeline.js").write_text(js, encoding="utf-8")
    (BUILD / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    log("timeline written: duration %.2fs, %d scenes, %d lines" % (tl["duration"], len(tl["scenes"]), len(tl["lines"])))
    for sc in tl["scenes"]:
        log(f"  scene {sc['id']:<11} {sc['start']:6.2f} -> {sc['end']:6.2f}  ({sc['end']-sc['start']:.2f}s)")
    for ln in tl["lines"]:
        log(f"  line  {ln['id']:<4} {ln['start']:6.2f} -> {ln['end']:6.2f}  ({ln['end']-ln['start']:.2f}s)")


# ─────────────────────────────────────────────────────────────────────────────
# 3. Audio
# ─────────────────────────────────────────────────────────────────────────────
def add_room(x, wet=0.075, rt60=0.26, sr=SR):
    """Very subtle short room ambience so the dry neural voice sits in a space."""
    try:
        from scipy.signal import fftconvolve
    except Exception:
        return x
    rng = np.random.default_rng(11)
    n = int(rt60 * 1.7 * sr)
    t = np.arange(n) / sr
    ir = rng.standard_normal(n).astype(np.float64) * np.exp(-6.91 * t / rt60)
    k = np.hanning(41); k /= k.sum()                      # darken the tail (warm, no hiss)
    ir = np.convolve(ir, k, mode="same")
    pd = int(0.014 * sr)
    ir[:pd] *= np.linspace(0, 1, pd)                      # 14 ms pre-delay
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    wet_sig = fftconvolve(x.astype(np.float64), ir, mode="full")[: len(x)]
    out = x.astype(np.float64) + wet * wet_sig
    return out.astype(np.float32)


def compose_voice(vdata, tl):
    n = int(round(tl["duration"] * SR))
    voice = np.zeros(n, dtype=np.float32)
    s = vdata["samples"].astype(np.float32)
    off = int(round(vdata["place"] * SR))
    end = min(n, off + len(s))
    voice[off:end] += s[: end - off]
    return voice


def process_voice(ffmpeg, voice):
    af = ("highpass=f=85,"
          "equalizer=f=3000:t=q:w=1.0:g=2.5,"
          "acompressor=threshold=-18dB:ratio=3:attack=5:release=110:makeup=2")
    cmd = [ffmpeg, "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
           "-af", af, "-f", "f32le", "-ar", str(SR), "-ac", "1", "pipe:1"]
    p = subprocess.run(cmd, input=voice.astype(np.float32).tobytes(), capture_output=True, check=True)
    out = np.frombuffer(p.stdout, dtype=np.float32).astype(np.float32).copy()
    if len(out) < len(voice):
        out = np.pad(out, (0, len(voice) - len(out)))
    return out[: len(voice)]


def synth_music(duration, scene_starts):
    """120 BPM dark-tech synth bed synthesized with numpy. Stereo float32."""
    n = int(round(duration * SR))
    out = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(7)

    def add(buf_sig, start_s, pan=0.0, gain=1.0):
        i0 = int(round(start_s * SR))
        if i0 >= n:
            return
        L = min(len(buf_sig), n - i0)
        s = (buf_sig[:L] * gain).astype(np.float32)
        out[i0:i0 + L, 0] += s * math.sqrt((1 - pan) / 2) if False else s * (0.5 * (1 - pan) + 0.5)
        out[i0:i0 + L, 1] += s * (0.5 * (1 + pan) + 0.5) * 0.0 + s * (0.5 * (1 + pan))

    bpm = 120.0
    beat = 60.0 / bpm
    bar = 4 * beat
    eighth = beat / 2
    sixteenth = beat / 4

    # chord progression (one per bar): Am - F - Dm - E
    chords = [
        dict(root=110.00, tones=[220.00, 261.63, 329.63]),   # A2 | A3 C4 E4
        dict(root=87.31,  tones=[174.61, 220.00, 261.63]),   # F2 | F3 A3 C4
        dict(root=73.42,  tones=[146.83, 174.61, 220.00]),   # D2 | D3 F3 A3
        dict(root=82.41,  tones=[164.81, 207.65, 246.94]),   # E2 | E3 G#3 B3
    ]

    n_bars = int(math.ceil(duration / bar)) + 1

    def env_ad(nsamp, a, d, s=0.0, r=0.05, sus=1.0, sr=SR):
        t = np.arange(nsamp) / sr
        e = np.where(t < a, t / max(a, 1e-4), sus)
        e = np.where(t > a + d, sus + (s - sus) * (t - a - d) / max(r, 1e-4), e)
        return np.clip(e, 0, 1)

    # pads + bass + arp + drums, per bar
    for bi in range(n_bars):
        b0 = bi * bar
        if b0 >= duration:
            break
        ch = chords[bi % 4]
        # ---- pad (2 detuned saws summed as few harmonics, slow attack/release)
        pn = int((bar + 0.35) * SR)
        tt = np.arange(pn) / SR
        att = 0.45
        rel = 0.35
        env = np.minimum(1.0, tt / att) * np.minimum(1.0, np.maximum(0.0, (bar + 0.35 - tt) / rel))
        for k, f in enumerate(ch["tones"]):
            for det, pan in [(-0.0018, -0.45), (0.0018, 0.45)]:
                ph = 2 * np.pi * f * (1 + det) * tt
                sig = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
                sig = sig * env * (0.030 + 0.006 * k)
                sig = sig.astype(np.float32)
                i0 = int(round(b0 * SR))
                L = min(len(sig), n - i0)
                if L <= 0:
                    continue
                out[i0:i0 + L, 0] += sig[:L] * (0.55 - 0.35 * pan)
                out[i0:i0 + L, 1] += sig[:L] * (0.55 + 0.35 * pan)

        # ---- bass pulse on every beat
        for b in range(4):
            t0 = b0 + b * beat
            if t0 >= duration:
                break
            bn = int(0.42 * SR)
            bt = np.arange(bn) / SR
            envb = np.exp(-bt * 7.5) * np.minimum(1.0, bt / 0.008)
            f0 = ch["root"] if b % 2 == 0 else ch["root"] * 1.0
            f1 = ch["root"] * 2.0
            sig = (np.sin(2 * np.pi * f0 * bt) * 0.72 + np.sin(2 * np.pi * f1 * bt) * 0.45)  # 200Hz harmonic warmth for phone speakers
            sig = (sig * envb).astype(np.float32)
            i0 = int(round(t0 * SR))
            if i0 >= n:
                continue
            L = min(bn, n - i0)
            out[i0:i0 + L, 0] += sig[:L] * 0.085
            out[i0:i0 + L, 1] += sig[:L] * 0.085

        # ---- arp plucks on 16ths (pattern)
        pat = [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1]
        for step in range(16):
            t0 = b0 + step * sixteenth
            if t0 >= duration - 0.05:
                break
            idx = pat[step] % len(ch["tones"])
            f = ch["tones"][idx] * 2.0
            an = int(0.24 * SR)
            at = np.arange(an) / SR
            envp = np.exp(-at * 16.0) * np.minimum(1.0, at / 0.004)
            sig = (np.sin(2 * np.pi * f * at) + 0.28 * np.sin(2 * np.pi * 2 * f * at)) * envp
            sig = (sig * (0.030 if step % 4 else 0.040)).astype(np.float32)
            i0 = int(round(t0 * SR))
            if i0 >= n:
                continue
            L = min(an, n - i0)
            pan = 0.35 if step % 2 else -0.35
            out[i0:i0 + L, 0] += sig[:L] * (0.62 - pan * 0.35)
            out[i0:i0 + L, 1] += sig[:L] * (0.62 + pan * 0.35)

        # ---- kick on every beat (soft, low)
        for b in range(4):
            t0 = b0 + b * beat
            if t0 >= duration - 0.05:
                break
            kn = int(0.22 * SR)
            kt = np.arange(kn) / SR
            freq = 46.0 + 85.0 * np.exp(-kt * 38.0)
            phase = 2 * np.pi * np.cumsum(freq) / SR
            envk = np.exp(-kt * 16.0) * np.minimum(1.0, kt / 0.003)
            sig = (np.sin(phase) * envk).astype(np.float32)
            i0 = int(round(t0 * SR))
            if i0 >= n:
                continue
            L = min(kn, n - i0)
            out[i0:i0 + L, 0] += sig[:L] * 0.085
            out[i0:i0 + L, 1] += sig[:L] * 0.085

        # ---- hats (off-beat 8ths, high-passed noise)
        for b in range(4):
            t0 = b0 + b * beat + eighth
            if t0 >= duration - 0.05:
                break
            hn = int(0.075 * SR)
            noise = rng.standard_normal(hn).astype(np.float32)
            noise = np.diff(noise, prepend=0.0)  # crude high-pass
            ht = np.arange(hn) / SR
            envh = np.exp(-ht * 62.0)
            sig = noise * envh.astype(np.float32) * 0.018
            i0 = int(round(t0 * SR))
            if i0 >= n:
                continue
            L = min(hn, n - i0)
            out[i0:i0 + L, 0] += sig[:L] * 0.9
            out[i0:i0 + L, 1] += sig[:L] * 0.9

    # ---- scene transition whooshes (high-passed >150 Hz so sweeps stay clean)
    for si, st in enumerate(scene_starts):
        if si == 0 or st <= 0.05 or st >= duration - 0.1:
            continue
        wn = int(0.45 * SR)
        wt = np.arange(wn) / SR
        noise = rng.standard_normal(wn).astype(np.float32)
        noise = noise - np.convolve(np.pad(noise, (160, 159)), np.ones(320, dtype=np.float32) / 320.0, mode="valid")[:wn]
        envw = np.sin(np.clip(wt / 0.45, 0, 1) * np.pi) ** 2
        sig = noise * envw.astype(np.float32) * 0.045
        i0 = max(0, int(round((st - 0.08) * SR)))
        L = min(wn, n - i0)
        out[i0:i0 + L, 0] += sig[:L] * 0.75
        out[i0:i0 + L, 1] += sig[:L] * 0.60

    # ---- gentle fade in / out
    fin = int(0.5 * SR)
    fout = int(1.1 * SR)
    out[:fin] *= np.linspace(0, 1, fin, dtype=np.float32)[:, None]
    out[-fout:] *= np.linspace(1, 0, fout, dtype=np.float32)[:, None]
    # remove DC
    out -= out.mean(axis=0, keepdims=True)
    # normalize RMS to target
    rms = float(np.sqrt(np.mean(out.astype(np.float64) ** 2)))
    if rms > 1e-6:
        out *= np.float32(0.06 / rms)
    return out.astype(np.float32)


def speech_activity(voice, sr=SR, block=480):
    """0..1 activity envelope from voice RMS, block=10ms, with attack/release."""
    n = len(voice)
    nb = int(math.ceil(n / block))
    padded = np.zeros(nb * block, dtype=np.float32)
    padded[:n] = np.abs(voice)
    rms = np.sqrt((padded.reshape(nb, block) ** 2).mean(axis=1))
    act = np.zeros(nb, dtype=np.float32)
    y = 0.0
    atk = 0.80  # per 10ms -> fast attack
    rel = 0.06  # slow release
    for i in range(nb):
        target = 1.0 if rms[i] > 0.035 else 0.0
        if target > y:
            y = atk * y + (1 - atk) * target
        else:
            y = rel * y + (1 - rel) * target
        act[i] = y
    env = np.repeat(act, block)[:n]
    return env


def write_wav_f32(path, data, sr=SR):
    """data: (n,) mono or (n,2) stereo float32 -> 32-bit IEEE-float WAV (format tag 3)."""
    import struct
    data = np.asarray(data, dtype="<f4")
    ch = 1 if data.ndim == 1 else data.shape[1]
    n = data.shape[0]
    raw = data.tobytes()
    fmt = struct.pack("<HHIIHH", 3, ch, sr, sr * ch * 4, ch * 4, 32)  # 3 = IEEE float
    fact = struct.pack("<I", n)
    chunks = (b"fmt " + struct.pack("<I", len(fmt)) + fmt +
              b"fact" + struct.pack("<I", len(fact)) + fact +
              b"data" + struct.pack("<I", len(raw)) + raw)
    with open(path, "wb") as f:
        f.write(b"RIFF" + struct.pack("<I", 4 + len(chunks)) + b"WAVE" + chunks)


def measure_loudnorm(ffmpeg, wav_path):
    cmd = [ffmpeg, "-hide_banner", "-nostats", "-i", str(wav_path),
           "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"]
    p = subprocess.run(cmd, capture_output=True, text=True)
    txt = p.stderr
    m = re.search(r"\{\s*\"input_i\".*?\}", txt, re.S)
    if not m:
        raise RuntimeError("could not parse loudnorm output:\n" + txt[-800:])
    return json.loads(m.group(0))


def synth_sfx(tl):
    """Cue-locked tactile SFX (mechanical key ticks, deny buzz, stage pops, chimes)."""
    n = int(round(tl["duration"] * SR))
    sfx = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(42)
    ln_map = {ln["id"]: ln for ln in tl["lines"]}

    def add_tone(t_s, dur, f0, f1, amp, hpf=False):
        i0 = max(0, int(round(t_s * SR)))
        if i0 >= n:
            return
        m = min(int(round(dur * SR)), n - i0)
        tt = np.arange(m) / SR
        if hpf:
            # crisp mechanical key click (2-5 kHz snap)
            w = rng.standard_normal(m).astype(np.float32)
            w = np.diff(w, prepend=0.0)
            sig = (w * np.exp(-tt * 75.0) + 0.5 * np.sin(2 * np.pi * f0 * tt) * np.exp(-tt * 50.0)) * amp
        else:
            freq = f0 + (f1 - f0) * np.linspace(0, 1, m)
            sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * (8.0 / max(dur, 0.08))) * amp
        sfx[i0:i0 + m, 0] += sig.astype(np.float32)
        sfx[i0:i0 + m, 1] += sig.astype(np.float32)

    def find_word(lid, target):
        for w in ln_map[lid]["words"]:
            if target.lower() in w["text"].lower():
                return w["t0"]
        return ln_map[lid]["start"]

    # Hook deny buzz + keyboard ticks on L2 command typing
    add_tone(find_word("L1", "never") - 0.04, 0.16, 175.0, 110.0, 0.16)
    l2s = ln_map["L2"]["start"] + 0.16
    for k in range(6):
        add_tone(l2s + k * 0.11, 0.035, 3200.0 + k * 140.0, 2800.0, 0.075, hpf=True)

    # Cue-locked pops across tools & stages
    for lid, word in [("L3", "preprocessor"), ("L3", "compiler"), ("L3", "assembler"), ("L3", "linker"),
                      ("L4", "hash"), ("L5", "assembly"), ("L6", "unresolved"), ("L7", "out"),
                      ("L8", "kernel"), ("L8", "jumps"), ("L9", "decode"), ("L9", "execute")]:
        add_tone(find_word(lid, word) - 0.04, 0.09, 640.0, 920.0, 0.095)

    # Stdout Hello, World! chime + BYTES CTA chime
    hw = find_word("L9", "Hello") - 0.04
    add_tone(hw, 0.22, 880.0, 1320.0, 0.12)
    add_tone(find_word("L11", "Comment") - 0.04, 0.20, 740.0, 1110.0, 0.11)
    return sfx


def build_audio(tl, vdata, ffmpeg):
    log("composing voice track...")
    voice_raw = compose_voice(vdata, tl)
    voice = process_voice(ffmpeg, voice_raw)
    voice = add_room(voice)
    # normalize voice RMS over active regions
    act = speech_activity(voice)
    active = voice[act > 0.5]
    vrms = float(np.sqrt(np.mean(active.astype(np.float64) ** 2))) if len(active) else 0.1
    voice *= np.float32(0.115 / max(vrms, 1e-4))
    # soft peak control
    peak = float(np.max(np.abs(voice)))
    if peak > 0.89:
        voice *= np.float32(0.89 / peak)

    log("synthesizing music bed + cue SFX...")
    music = synth_music(tl["duration"], [s["start"] for s in tl["scenes"]])
    sfx = synth_sfx(tl)
    n = len(voice)
    if len(music) < n:
        music = np.pad(music, ((0, n - len(music)), (0, 0)))
    music = music[:n]
    # sidechain ducking: 0.55 in pauses -> 0.21 during speech
    duck = (0.55 - 0.34 * act).astype(np.float32)
    music_ducked = music * duck[:, None]

    # widen voice slightly to stereo + layer cue-locked SFX
    mix = np.zeros((n, 2), dtype=np.float32)
    mix[:, 0] = voice * 0.98 + music_ducked[:, 0] + sfx[:, 0] * 0.55
    mix[:, 1] = voice * 0.98 + music_ducked[:, 1] + sfx[:, 1] * 0.55
    # safety soft clip
    mix = np.clip(mix, -0.98, 0.98)

    pre = BUILD / "premaster.wav"
    write_wav_f32(pre, mix)
    log("loudnorm pass 1...")
    meas = measure_loudnorm(ffmpeg, pre)
    log("  measured: I=%s LUFS TP=%s LRA=%s" % (meas.get("input_i"), meas.get("input_tp"), meas.get("input_lra")))
    master = BUILD / "master.wav"
    af = ("loudnorm=I=-14:TP=-1.5:LRA=4:"
          f"measured_I={meas['input_i']}:measured_TP={meas['input_tp']}:measured_LRA={meas['input_lra']}:"
          f"measured_thresh={meas['input_thresh']}:offset={meas['target_offset']}:linear=true:print_format=summary")
    cmd = [ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i", str(pre), "-af", af,
           "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(master)]
    run(cmd)
    # verify loudness
    try:
        meas2 = measure_loudnorm(ffmpeg, master)
        log("  master:  I=%s LUFS TP=%s LUFS/TruePeak  (target -14 / -1)" % (meas2.get("input_i"), meas2.get("input_tp")))
    except Exception as e:
        log("  (verify skipped)", e)
    # write voice-only + music-only stems for reference
    write_wav_f32(BUILD / "stem_voice.wav", np.stack([voice, voice], axis=1))
    write_wav_f32(BUILD / "stem_music.wav", music_ducked)
    return master


# ─────────────────────────────────────────────────────────────────────────────
# 4. Render
# ─────────────────────────────────────────────────────────────────────────────
def open_page():
    from playwright.sync_api import sync_playwright
    pw = sync_playwright().start()
    browser = pw.chromium.launch(headless=True, **({"channel": "msedge"} if os.name == "nt" else {}),
                                 args=["--force-color-profile=srgb", "--hide-scrollbars", "--disable-lcd-text"])
    page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
    page.goto((ROOT / "index.html").resolve().as_uri(), wait_until="load")
    page.wait_for_function("window.__ready === true", timeout=30000)
    page.evaluate("() => document.fonts.ready.then(() => true)")
    return pw, browser, page


def render_stills(times):
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    pw, browser, page = open_page()
    for t in times:
        page.evaluate("(t) => window.renderAt(t)", t)
        out = PREVIEW_DIR / f"t_{t:06.2f}.jpg"
        page.screenshot(path=str(out), type="jpeg", quality=90)
        log("preview", out.name)
    browser.close()
    pw.stop()


def render_frame_file(page, t, path: Path, quality=93):
    page.evaluate("(t) => window.renderAt(t)", t)
    page.screenshot(path=str(path), type="jpeg", quality=quality)


def render_frames(tl, keep=True):
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    nframes = int(round(tl["duration"] * FPS))
    pw, browser, page = open_page()
    t0 = time.time()
    for i in range(nframes):
        t = i / FPS
        render_frame_file(page, t, FRAMES_DIR / f"f_{i:05d}.jpg")
        if i % 60 == 0:
            el = time.time() - t0
            log(f"frame {i}/{nframes}  ({el:.0f}s elapsed, {el/max(i,1)*1000:.0f} ms/frame)")
    browser.close()
    pw.stop()
    log(f"rendered {nframes} frames in {time.time()-t0:.0f}s")


def render_cover():
    pw, browser, page = open_page()
    page.evaluate("() => window.renderCover()")
    page.screenshot(path=str(OUT_COVER), type="png")
    log("cover →", OUT_COVER.name)
    browser.close()
    pw.stop()


def encode(tl, master):
    nframes = int(round(tl["duration"] * FPS))
    ffmpeg = get_ffmpeg()
    vf = "scale=in_range=full:out_color_matrix=bt709:out_range=tv:flags=lanczos,noise=alls=1.5:allf=t,format=yuv420p,setsar=1"
    cmd = [ffmpeg, "-y", "-hide_banner", "-loglevel", "warning",
           "-framerate", str(FPS), "-start_number", "0", "-i", str(FRAMES_DIR / "f_%05d.jpg"),
           "-i", str(master),
           "-vf", vf,
           "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-maxrate", "10M", "-bufsize", "20M",
           "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p", "-aq-mode", "3",
           "-g", "60", "-keyint_min", "30", "-sc_threshold", "0", "-r", str(FPS), "-fps_mode", "cfr",
           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
           "-movflags", "+faststart", "-shortest", "-t", f"{nframes / FPS:.3f}",
           str(OUT_MP4)]
    run(cmd)
    log("encoded →", OUT_MP4.name)
    # probe
    probe_cmd = [get_ffprobe() or ffmpeg, ]
    ffprobe = get_ffprobe()
    if ffprobe:
        p = subprocess.run([ffprobe, "-v", "error", "-show_entries",
                            "format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels",
                            "-of", "json", str(OUT_MP4)], capture_output=True, text=True)
        log("probe:", p.stdout.strip().replace("\n", " ")[:600])
    else:
        p = subprocess.run([ffmpeg, "-hide_banner", "-i", str(OUT_MP4)], capture_output=True, text=True)
        log("probe:", "\n".join(l for l in p.stderr.splitlines() if "Duration" in l or "Stream" in l))


def get_ffprobe():
    # look next to ffmpeg binary
    try:
        ffmpeg = get_ffmpeg()
        cand = Path(ffmpeg).with_name(Path(ffmpeg).name.replace("ffmpeg", "ffprobe"))
        if cand.exists():
            return str(cand)
        return shutil.which("ffprobe")
    except Exception:
        return None


# ─────────────────────────────────────────────────────────────────────────────
# main
# ─────────────────────────────────────────────────────────────────────────────
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default=VOICE_DEFAULT)
    ap.add_argument("--force-tts", action="store_true")
    ap.add_argument("--tts-only", action="store_true")
    ap.add_argument("--audio-only", action="store_true")
    ap.add_argument("--frames-only", action="store_true")
    ap.add_argument("--encode-only", action="store_true")
    ap.add_argument("--preview", default=None, help="comma list of times (seconds) for stills")
    ap.add_argument("--no-cover", action="store_true")
    ap.add_argument("--keep-frames", action="store_true")
    args = ap.parse_args()

    BUILD.mkdir(parents=True, exist_ok=True)

    if args.preview:
        times = [float(x) for x in args.preview.split(",") if x.strip()]
        # make sure timeline exists
        if not (ROOT / "timeline.js").exists():
            log("timeline.js missing - run with --tts-only first")
            sys.exit(1)
        render_stills(times)
        return

    ffmpeg = get_ffmpeg()
    tl = None
    if (BUILD / "timeline.json").exists() and not args.force_tts and not args.encode_only:
        tl = json.loads((BUILD / "timeline.json").read_text(encoding="utf-8"))

    if args.encode_only:
        tl = json.loads((BUILD / "timeline.json").read_text(encoding="utf-8"))
        encode(tl, BUILD / "master.wav")
        return

    if args.frames_only:
        tl = json.loads((BUILD / "timeline.json").read_text(encoding="utf-8"))
        if not args.no_cover:
            render_cover()
        render_frames(tl)
        return

    if tl is None or args.force_tts:
        log("synthesizing voices with", args.voice)
        vdata = synth_voices(args.voice, force=args.force_tts)
        tl, starts = build_timeline(vdata)
        tl["voice"] = args.voice
        write_timeline_js(tl)
        np.save(BUILD / "line_starts.npy", np.array([starts[l["id"]] for l in LINES]))
        # save decoded samples duration info for later audio build
        if args.tts_only:
            master = build_audio(tl, vdata, ffmpeg)
            log("tts-only done. master:", master)
            return
        master = build_audio(tl, vdata, ffmpeg)
        if args.audio_only:
            return
    else:
        log("reusing cached timeline/audio (use --force-tts to regenerate)")
        if not (BUILD / "master.wav").exists():
            vdata = synth_voices(args.voice, force=False)
            master = build_audio(tl, vdata, ffmpeg)
        else:
            master = BUILD / "master.wav"
        if args.tts_only or args.audio_only:
            log("audio ready:", master)
            return

    if not args.no_cover:
        log("rendering cover...")
        render_cover()
    log("rendering frames...")
    render_frames(tl)
    log("encoding...")
    encode(tl, master)

    if not args.keep_frames:
        # keep frames by default? they are large; remove to save disk
        shutil.rmtree(FRAMES_DIR, ignore_errors=True)
        log("removed build/frames (pass --keep-frames to keep)")
    log("DONE →", OUT_MP4)


if __name__ == "__main__":
    main()
