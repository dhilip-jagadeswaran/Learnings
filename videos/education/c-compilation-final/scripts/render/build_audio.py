#!/usr/bin/env python3
"""
build_audio.py - Synthesize voice, timeline.js, and master.wav for
"How C Becomes a.out" (Part 1, final mix, @thelinuxdev).

Matches c-before-main-final's exact voice (en-US-AndrewNeural, -4%, single pass)
and timeline.js schema so world.js / render_v3.py drive frame-accurate motion.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import math
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
AUDIO_DIR = BUILD / "audio"

FPS = 30
W, H = 1080, 1920
SR = 48000

VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "-4%"

LINES = [
    dict(
        id="L1",
        speech="Your CPU reads C code? Wrong: four helpers translate it first.",
        caps="Your CPU reads C code? Wrong: 4 helpers translate it first.".split(),
    ),
    dict(
        id="L2",
        speech="Think of hello dot C as a handwritten recipe. Your CPU only reads bytes.",
        caps="Think of hello.c|3 as a handwritten recipe. Your CPU only reads bytes.".split(),
    ),
    dict(
        id="L3",
        speech="So first comes the preprocessor. It copies in borrowed pages from standard I O dot H. Now seven lines become eight hundred forty five.",
        caps="So first comes the preprocessor. It copies in borrowed pages from stdio.h|5 Now 7 lines become 845.|4".split(),
    ),
    dict(
        id="L4",
        speech="Next comes the compiler. It rewrites your C into simple steps the chip understands, called assembly.",
        caps="Next comes the compiler. It rewrites your C into simple steps the chip understands, called assembly.".split(),
    ),
    dict(
        id="L5",
        speech="Then the assembler stamps those steps into raw machine bytes. It builds hello dot O, with a blank hole where print F should go.",
        caps="Then the assembler stamps those steps into raw machine bytes. It builds hello.o,|3 with a blank hole where printf|2 should go.".split(),
    ),
    dict(
        id="L6",
        speech="Last comes the linker. It plugs in the C library and snaps on start. Out comes a dot out, ready for part two.",
        caps="Last comes the linker. It plugs in the C library and snaps on _start. Out comes a.out,|3 ready for Part 2.".split(),
    ),
    dict(
        id="L7",
        speech="So, how does C become bytes? Copy headers. Write assembly. Stamp bytes. Link libraries.",
        caps="So, how does C become bytes? Copy headers. Write assembly. Stamp bytes. Link libraries.".split(),
    ),
    dict(
        id="L8",
        speech="Comment bytes for the cheat sheet, and follow the Linux dev.",
        caps='Comment "BYTES" for the cheat sheet, and follow @thelinuxdev|3'.split(),
    ),
]

LEAD_IN = 0.20
TAIL = 0.65
SCENE_PAD = 0.14
SCENE_LEAD = 0.34

SCENES = [
    ("hook", ["L1"]),
    ("recipe", ["L2"]),
    ("cpp", ["L3"]),
    ("cc1", ["L4"]),
    ("as", ["L5"]),
    ("ld", ["L6"]),
    ("recap", ["L7"]),
    ("end", ["L8"]),
]


def log(*a):
    print("[audio]", *a, flush=True)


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
        except Exception as e:
            last_err = e
            await asyncio.sleep(1.5 * attempt)
    raise RuntimeError(f"TTS failed: {last_err}")


def decode_mp3(ffmpeg, mp3_path: Path, f32_path: Path, force=False):
    if f32_path.exists() and not force and mp3_path.stat().st_mtime <= f32_path.stat().st_mtime:
        return np.fromfile(f32_path, dtype=np.float32)
    subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", str(mp3_path),
                    "-ar", str(SR), "-ac", "1", "-f", "f32le", str(f32_path)], check=True)
    return np.fromfile(f32_path, dtype=np.float32)


def synth_voices(voice, force=False):
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg = shutil.which("ffmpeg")
    script = " ".join(line["speech"] for line in LINES)
    n_words = sum(words_in(line["speech"]) for line in LINES)
    mp3 = AUDIO_DIR / "narration.mp3"
    meta = asyncio.run(_tts_script(script, voice, RATE, mp3, force=force))
    bounds = meta["boundaries"]
    log(f"TTS single pass: voice={voice} rate={RATE} words={len(bounds)}/{n_words} bytes={mp3.stat().st_size}")
    if len(bounds) != n_words:
        log(f"WARN: {len(bounds)} boundaries vs {n_words} words")
    samples = decode_mp3(ffmpeg, mp3, mp3.with_suffix(".f32"), force=force)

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
        for wi in reversed(split_word_idxs):
            t_prev_end = bounds[wi - 1]["t"] + bounds[wi - 1]["d"]
            t_next = bounds[wi]["t"]
            lo = max(0, int(round((t_prev_end + 0.04) * SR)))
            hi = min(len(samples) - 1, int(round((t_next - 0.04) * SR)))
            cut = int(round(0.5 * (t_prev_end + t_next) * SR))
            if hi > lo + 256:
                cut = lo + int(np.argmin(np.abs(samples[lo:hi])))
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
    first_t = bounds[0]["t"] if bounds else 0.0
    place = max(0.0, LEAD_IN - first_t)
    log(f"narration={dur:.2f}s first={place + first_t:.2f}s")
    return {"samples": samples, "dur": dur, "boundaries": bounds, "place": place}


def is_mono_token(text):
    core = re.sub(r"^[^A-Za-z0-9.#_]+|[.,:;!?]+$", "", text)
    return bool(re.search(r"(\.c|\.i|\.s|\.o|\.h|a\.out|_start|printf|puts)", core))


def build_timeline(vdata):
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
    else:
        log(f"WARN: {len(bounds)} != {total_spoken}, using proportional fallback")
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

    lines_out, line_by_id, wi = [], {}, 0
    for line in LINES:
        lid = line["id"]
        n_spoken = words_in(line["speech"])
        groups = tokenize_caps(line["caps"])
        assert sum(n for _, n in groups) == n_spoken, f"{lid}: cap {sum(n for _, n in groups)} != spoken {n_spoken}"
        words = words_all[wi: wi + n_spoken]
        wi += n_spoken
        tokens, wj = [], 0
        for disp, n in groups:
            t0 = words[wj]["t0"]
            t1 = words[wj + n - 1]["t1"]
            wj += n
            tokens.append({
                "text": disp,
                "start": round(t0 - 0.03, 3),
                "end": round(max(t1, t0 + 0.22), 3),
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

    total = math.ceil(max(lines_out[-1]["end"] + TAIL, place + dur + 0.10) * FPS) / FPS
    scenes_out = []
    for si, (sid, lids) in enumerate(SCENES):
        st = 0.0 if si == 0 else max(0.0, line_by_id[lids[0]]["start"] - SCENE_LEAD)
        scenes_out.append({"id": sid, "start": round(st, 3), "end": None, "lines": lids})
    for i in range(len(scenes_out) - 1):
        scenes_out[i]["end"] = scenes_out[i + 1]["start"]
    scenes_out[-1]["end"] = round(total, 3)

    tl = {
        "title": "How C becomes a.out",
        "width": W, "height": H, "fps": FPS,
        "duration": round(total, 3),
        "voice": VOICE_DEFAULT,
        "rate": RATE,
        "scenes": scenes_out,
        "lines": lines_out,
    }
    (ROOT / "timeline.js").write_text("window.TIMELINE = " + json.dumps(tl, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    (BUILD / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    log(f"timeline written: duration={tl['duration']:.2f}s")
    for sc in scenes_out:
        log(f"  scene {sc['id']:<8} {sc['start']:6.2f} -> {sc['end']:6.2f} ({sc['end']-sc['start']:.2f}s)")
    return tl


def add_room(x, wet=0.075, rt60=0.26, sr=SR):
    rng = np.random.default_rng(11)
    n = int(rt60 * 1.7 * sr)
    t = np.arange(n) / sr
    ir = rng.standard_normal(n).astype(np.float64) * np.exp(-6.91 * t / rt60)
    k = np.hanning(41); k /= k.sum()
    ir = np.convolve(ir, k, mode="same")
    pd = int(0.014 * sr)
    ir[:pd] *= np.linspace(0, 1, pd)
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    m = len(x) + len(ir)
    return (x.astype(np.float64) + wet * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x)]).astype(np.float32)


def process_voice(ffmpeg, voice):
    af = "highpass=f=85,equalizer=f=3000:t=q:w=1.0:g=2.5,acompressor=threshold=-18dB:ratio=3:attack=5:release=110:makeup=2"
    p = subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
                        "-af", af, "-f", "f32le", "-ar", str(SR), "-ac", "1", "pipe:1"],
                       input=voice.astype(np.float32).tobytes(), capture_output=True, check=True)
    out = np.frombuffer(p.stdout, dtype=np.float32).copy()
    return np.pad(out, (0, max(0, len(voice) - len(out))))[:len(voice)]


def synth_music(duration, scene_starts):
    n = int(round(duration * SR))
    out = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(19)
    bpm = 112.0  # calm companion tempo to Part 2
    beat = 60.0 / bpm
    bar = 4 * beat
    eighth = beat / 2
    sixteenth = beat / 4
    chords = [
        dict(root=110.00, tones=[220.00, 261.63, 329.63]),
        dict(root=87.31,  tones=[174.61, 220.00, 261.63]),
        dict(root=73.42,  tones=[146.83, 174.61, 220.00]),
        dict(root=82.41,  tones=[164.81, 207.65, 246.94]),
    ]
    for bi in range(int(math.ceil(duration / bar)) + 1):
        b0 = bi * bar
        if b0 >= duration:
            break
        ch = chords[bi % 4]
        pn = int((bar + 0.35) * SR)
        tt = np.arange(pn) / SR
        env = np.minimum(1.0, tt / 0.45) * np.minimum(1.0, np.maximum(0.0, (bar + 0.35 - tt) / 0.35))
        for k, f in enumerate(ch["tones"]):
            for det, pan in [(-0.0018, -0.45), (0.0018, 0.45)]:
                ph = 2 * np.pi * f * (1 + det) * tt
                sig = ((np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)) * env * (0.030 + 0.006 * k)).astype(np.float32)
                i0 = int(round(b0 * SR)); L = min(len(sig), n - i0)
                if L > 0:
                    out[i0:i0 + L, 0] += sig[:L] * (0.55 - 0.35 * pan)
                    out[i0:i0 + L, 1] += sig[:L] * (0.55 + 0.35 * pan)
        for b in range(4):
            t0 = b0 + b * beat
            if t0 >= duration:
                break
            bn = int(0.42 * SR); bt = np.arange(bn) / SR
            sig = ((np.sin(2 * np.pi * ch["root"] * bt) * 0.72 + np.sin(2 * np.pi * ch["root"] * 2 * bt) * 0.45)
                   * np.exp(-bt * 7.5) * np.minimum(1.0, bt / 0.008)).astype(np.float32)
            i0 = int(round(t0 * SR)); L = min(bn, n - i0)
            if L > 0:
                out[i0:i0 + L, 0] += sig[:L] * 0.08
                out[i0:i0 + L, 1] += sig[:L] * 0.08
        pat = [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1]
        for step in range(16):
            t0 = b0 + step * sixteenth
            if t0 >= duration - 0.05:
                break
            f = ch["tones"][pat[step] % len(ch["tones"])] * 2.0
            an = int(0.24 * SR); at = np.arange(an) / SR
            sig = ((np.sin(2 * np.pi * f * at) + 0.25 * np.sin(4 * np.pi * f * at))
                   * np.exp(-at * 16.0) * np.minimum(1.0, at / 0.004)
                   * (0.028 if step % 4 else 0.038)).astype(np.float32)
            i0 = int(round(t0 * SR)); L = min(an, n - i0)
            if L > 0:
                pan = 0.35 if step % 2 else -0.35
                out[i0:i0 + L, 0] += sig[:L] * (0.62 - pan * 0.35)
                out[i0:i0 + L, 1] += sig[:L] * (0.62 + pan * 0.35)
        for b in range(4):
            t0 = b0 + b * beat + eighth
            if t0 >= duration - 0.05:
                break
            hn = int(0.075 * SR); noise = np.diff(rng.standard_normal(hn).astype(np.float32), prepend=0.0)
            sig = (noise * np.exp(-np.arange(hn) / SR * 62.0) * 0.015).astype(np.float32)
            i0 = int(round(t0 * SR)); L = min(hn, n - i0)
            if L > 0:
                out[i0:i0 + L, 0] += sig[:L] * 0.9
                out[i0:i0 + L, 1] += sig[:L] * 0.9
    for si, st in enumerate(scene_starts):
        if si == 0 or st <= 0.05 or st >= duration - 0.1:
            continue
        wn = int(0.45 * SR); wt = np.arange(wn) / SR
        noise = rng.standard_normal(wn).astype(np.float32)
        noise = noise - np.convolve(np.pad(noise, (160, 159)), np.ones(320, dtype=np.float32) / 320.0, mode="valid")[:wn]
        sig = (noise * np.sin(np.clip(wt / 0.45, 0, 1) * np.pi) ** 2 * 0.04).astype(np.float32)
        i0 = max(0, int(round((st - 0.08) * SR))); L = min(wn, n - i0)
        out[i0:i0 + L, 0] += sig[:L] * 0.75
        out[i0:i0 + L, 1] += sig[:L] * 0.60
    fin, fout = int(0.5 * SR), int(1.1 * SR)
    out[:fin] *= np.linspace(0, 1, fin, dtype=np.float32)[:, None]
    out[-fout:] *= np.linspace(1, 0, fout, dtype=np.float32)[:, None]
    out -= out.mean(axis=0, keepdims=True)
    rms = float(np.sqrt(np.mean(out.astype(np.float64) ** 2)))
    if rms > 1e-6:
        out *= np.float32(0.058 / rms)
    return out


def synth_sfx(tl):
    n = int(round(tl["duration"] * SR))
    sfx = np.zeros((n, 2), dtype=np.float32)
    ln_map = {ln["id"]: ln for ln in tl["lines"]}

    def add_tone(t_s, dur, f0, f1, amp):
        i0 = max(0, int(round(t_s * SR)))
        if i0 >= n:
            return
        m = min(int(round(dur * SR)), n - i0)
        tt = np.arange(m) / SR
        freq = f0 + (f1 - f0) * np.linspace(0, 1, m)
        sig = (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * (8.0 / max(dur, 0.08))) * amp).astype(np.float32)
        sfx[i0:i0 + m, 0] += sig
        sfx[i0:i0 + m, 1] += sig

    def find_word(lid, target):
        for w in ln_map[lid]["words"]:
            if target.lower() in w["text"].lower():
                return w["t0"]
        return ln_map[lid]["start"]

    add_tone(find_word("L1", "wrong") - 0.04, 0.16, 175.0, 110.0, 0.15)
    for lid, word in [
        ("L1", "four"), ("L1", "helpers"), ("L1", "translate"),
        ("L3", "copies"), ("L3", "seven"), ("L3", "eight"),
        ("L4", "rewrites"), ("L4", "assembly"),
        ("L5", "stamps"), ("L5", "blank"),
        ("L6", "plugs"), ("L6", "snaps"),
        ("L7", "copy"), ("L7", "write"), ("L7", "stamp"), ("L7", "link"),
    ]:
        add_tone(find_word(lid, word) - 0.04, 0.09, 640.0, 920.0, 0.09)
    for lid, word in [("L6", "out"), ("L8", "comment")]:
        add_tone(find_word(lid, word) - 0.04, 0.28, 1320.0, 1320.0, 0.10)
    return sfx


def speech_activity(voice, sr=SR, block=480):
    n = len(voice)
    nb = int(math.ceil(n / block))
    padded = np.zeros(nb * block, dtype=np.float32)
    padded[:n] = np.abs(voice)
    rms = np.sqrt((padded.reshape(nb, block) ** 2).mean(axis=1))
    act = np.zeros(nb, dtype=np.float32)
    y = 0.0
    for i in range(nb):
        target = 1.0 if rms[i] > 0.035 else 0.0
        y = (0.80 * y + 0.20 * target) if target > y else (0.06 * y + 0.94 * target)
        act[i] = y
    return np.repeat(act, block)[:n]


def write_wav_f32(path, data, sr=SR):
    data = np.asarray(data, dtype="<f4")
    ch = 1 if data.ndim == 1 else data.shape[1]
    raw = data.tobytes()
    fmt = struct.pack("<HHIIHH", 3, ch, sr, sr * ch * 4, ch * 4, 32)
    fact = struct.pack("<I", data.shape[0])
    chunks = b"fmt " + struct.pack("<I", len(fmt)) + fmt + b"fact" + struct.pack("<I", len(fact)) + fact + b"data" + struct.pack("<I", len(raw)) + raw
    Path(path).write_bytes(b"RIFF" + struct.pack("<I", 4 + len(chunks)) + b"WAVE" + chunks)


def measure_ebur(ffmpeg, path):
    p = subprocess.run([ffmpeg, "-hide_banner", "-nostats", "-i", str(path),
                        "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    m_i = re.findall(r"I:\s*(-?[\d.]+)\s*LUFS", p.stderr)
    m_p = re.findall(r"Peak:\s*(-?[\d.]+)\s*dBFS", p.stderr)
    return (float(m_i[-1]) if m_i else -20.0), (float(m_p[-1]) if m_p else 0.0)


def build_audio(tl, vdata):
    ffmpeg = shutil.which("ffmpeg")
    n = int(round(tl["duration"] * SR))
    voice = np.zeros(n, dtype=np.float32)
    s = vdata["samples"].astype(np.float32)
    off = int(round(vdata["place"] * SR))
    voice[off:min(n, off + len(s))] += s[:min(n, off + len(s)) - off]
    voice = add_room(process_voice(ffmpeg, voice))
    act = speech_activity(voice)
    active = voice[act > 0.5]
    voice *= np.float32(0.115 / max(float(np.sqrt(np.mean(active.astype(np.float64) ** 2))) if len(active) else 0.1, 1e-4))
    pk = float(np.max(np.abs(voice)))
    if pk > 0.89:
        voice *= np.float32(0.89 / pk)

    music = synth_music(tl["duration"], [sc["start"] for sc in tl["scenes"]])
    sfx = synth_sfx(tl)
    if len(music) < n:
        music = np.pad(music, ((0, n - len(music)), (0, 0)))
    duck = (0.55 - 0.34 * act).astype(np.float32)
    mix = np.zeros((n, 2), dtype=np.float32)
    mix[:, 0] = voice * 0.98 + music[:n, 0] * duck + sfx[:n, 0] * 0.55
    mix[:, 1] = voice * 0.98 + music[:n, 1] * duck + sfx[:n, 1] * 0.55
    mix = np.clip(mix, -0.98, 0.98)

    pre = BUILD / "premaster.wav"
    master = BUILD / "master.wav"
    write_wav_f32(pre, mix)

    # 4-pass gain + alimiter loop (keeps AAC cleanly at -14.0 LUFS, Peak <= -2.5 dBFS)
    gain_db = 0.0
    for it in range(4):
        af = f"volume={gain_db:.2f}dB,alimiter=limit=0.64:level=false:attack=2:release=60"
        subprocess.run([ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i", str(pre),
                        "-af", af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(master)], check=True)
        i_lufs, tp = measure_ebur(ffmpeg, master)
        log(f"master pass {it+1}: gain={gain_db:+.2f}dB -> I={i_lufs:.1f} LUFS, Peak={tp:.1f} dBFS")
        if abs(i_lufs - (-14.0)) <= 0.25:
            break
        gain_db += (-14.0 - i_lufs) * 1.15
    return master


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force-tts", action="store_true")
    args = ap.parse_args()
    vdata = synth_voices(VOICE_DEFAULT, force=args.force_tts)
    tl = build_timeline(vdata)
    build_audio(tl, vdata)


if __name__ == "__main__":
    main()
