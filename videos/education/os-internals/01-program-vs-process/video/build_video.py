#!/usr/bin/env python3
"""
build_video.py - Build OS Internals 01 Reel "A Program Is Not a Process" (@thelinux.dev)
Style: S4 Amber Stepper + warm beginner voice (en-US-AndrewNeural -14%) + visual diagrams from notes.md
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
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
AUDIO_DIR = BUILD / "audio"
FRAMES_DIR = BUILD / "frames"
PREVIEW_DIR = BUILD / "preview"
LEARN_ROOT = next(p for p in Path(__file__).resolve().parents if (p / ".agents").is_dir())
SFX_KIT = LEARN_ROOT / ".agents" / "skills" / "sound-effects" / "sfx" / "kit"
OUT_MP4 = ROOT / "Program-vs-Process-Explainer.mp4"
OUT_COVER = ROOT / "Program-vs-Process-Cover.png"

FPS = 30
W, H = 1080, 1920
SR = 48000

VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "-14%"

LINES = [
    dict(id="L1",
         speech="People say your computer runs programs. Actually, Linux turns them into processes.",
         caps=["People", "say", "your", "computer", "runs", "programs.", "Actually,", "Linux", "turns", "them", "into", "processes."]),
    dict(id="L2",
         speech="On your drive, a program is passive. Just stored instructions and starting data, sitting quietly like a closed book. Zero memory, zero C P U.",
         caps=["On", "your", "drive,", "a", "program", "is", "passive.", "Just", "stored", "instructions", "and", "starting", "data,", "sitting", "quietly", "like", "a", "closed", "book.", "Zero", "memory,", "zero", "CPU.|3"]),
    dict(id="L3",
         speech="When you open it, the O S loads it into memory and builds four zones. Locked text for code, fixed data, a growing heap, and a stack for calls.",
         caps=["When", "you", "open", "it,", "the", "OS|2", "loads", "it", "into", "memory", "and", "builds", "four", "zones.", "Locked", "TEXT", "for", "code,", "fixed", "DATA,", "a", "growing", "HEAP,", "and", "a", "STACK", "for", "calls."]),
    dict(id="L4",
         speech="Now open two files in the same text editor. Both share the same code, yet a huge file grows its own private heap untouched.",
         caps=["Now", "open", "two", "files", "in", "the", "same", "text", "editor.", "Both", "share", "the", "same", "code,", "yet", "a", "huge", "file", "grows", "its", "own", "private", "HEAP", "untouched."]),
    dict(id="L5",
         speech="And notice Python: when running python three on app dot pie, python three sits in text as the program. Your script loads into heap as data.",
         caps=["And", "notice", "Python:", "when", "running", "python3|2", "on", "app.py,|3", "python3|2", "sits", "in", "TEXT", "as", "the", "program.", "Your", "script", "loads", "into", "HEAP", "as", "data."]),
    dict(id="L6",
         speech="A program is passive on disk. A process is active in memory. Comment process for the notes, and follow at thelinux dot dev.",
         caps=["A", "program", "is", "passive", "on", "disk.", "A", "process", "is", "active", "in", "memory.", "Comment", "PROCESS", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

LEAD_IN = 0.18
TAIL = 0.45
SCENE_PAD = 0.28
SCENE_LEAD = 0.22

SCENES = [
    ("hook",        ["L1"]),
    ("program",     ["L2"]),
    ("memory",      ["L3"]),
    ("two_windows", ["L4"]),
    ("python",      ["L5"]),
    ("end",         ["L6"]),
]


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
        if meta.get("voice") == voice and meta.get("rate") == rate and meta.get("script") == text:
            return meta
    last_err = None
    for attempt in range(1, tries + 1):
        try:
            com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
            audio, boundaries = bytearray(), []
            async for ch in com.stream():
                if ch["type"] == "audio":
                    audio.extend(ch["data"])
                elif ch["type"] == "WordBoundary":
                    boundaries.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "text": ch.get("text", "")})
            if len(audio) < 1000:
                raise RuntimeError("empty audio")
            mp3_path.write_bytes(bytes(audio))
            meta = {"voice": voice, "rate": rate, "script": text, "boundaries": boundaries}
            meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
            return meta
        except Exception as e:
            last_err = e
            await asyncio.sleep(1.5 * attempt)
    raise RuntimeError(f"TTS failed: {last_err}")


def decode_audio(ffmpeg, path: Path, sr=SR, ch=1):
    cmd = [ffmpeg, "-y", "-loglevel", "error", "-i", str(path), "-ar", str(sr), "-ac", str(ch), "-f", "f32le", "pipe:1"]
    p = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(p.stdout, dtype=np.float32).copy()
    return arr.reshape(-1, ch) if ch > 1 else arr


def synth_voices(voice, force=False):
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg = get_ffmpeg()
    script = " ".join(line["speech"] for line in LINES)
    n_words = sum(words_in(line["speech"]) for line in LINES)
    mp3 = AUDIO_DIR / "narration.mp3"
    meta = asyncio.run(_tts_script(script, voice, RATE, mp3, force=force))
    bounds = [dict(b) for b in meta["boundaries"]]
    log(f"TTS single pass: voice={voice} rate={RATE} words={len(bounds)}/{n_words} audio={mp3.stat().st_size} bytes")
    if len(bounds) != n_words:
        log(f"  WARN: {len(bounds)} word boundaries vs {n_words} script words")
    samples = decode_audio(ffmpeg, mp3, SR, 1)

    if SCENE_PAD > 0 and len(bounds) == n_words:
        line_words = {ln["id"]: words_in(ln["speech"]) for ln in LINES}
        cum, split_word_idxs = 0, []
        scene_line_starts = {lids[0] for _, lids in SCENES[1:]}
        for ln in LINES:
            if ln["id"] in scene_line_starts:
                split_word_idxs.append(cum)
            cum += line_words[ln["id"]]
        pad_n = int(round(SCENE_PAD * SR))
        fade_n = min(int(0.015 * SR), pad_n // 4)
        for wi in reversed(split_word_idxs):
            t_prev_end = bounds[wi - 1]["t"] + bounds[wi - 1]["d"]
            t_next = bounds[wi]["t"]
            lo = max(0, int(round((t_prev_end + 0.04) * SR)))
            hi = min(len(samples) - 1, int(round((t_next - 0.04) * SR)))
            cut = int(round(0.5 * (t_prev_end + t_next) * SR))
            if hi > lo + 256:
                cut = lo + int(np.argmin(np.abs(samples[lo:hi])))
            if 0 < cut < len(samples):
                left, right = samples[:cut].copy(), samples[cut:].copy()
                left[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
                right[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
                samples = np.concatenate([left, np.zeros(pad_n, dtype=np.float32), right])
                for bj in range(wi, len(bounds)):
                    bounds[bj]["t"] += SCENE_PAD

    dur = len(samples) / SR
    first_t = bounds[0]["t"] if bounds else 0.0
    place = max(0.0, LEAD_IN - first_t)
    last_end = (place + bounds[-1]["t"] + bounds[-1]["d"]) if bounds else dur
    log(f"  narration audio {dur:.2f}s  first word @ {place + first_t:.2f}s  last word ends @ {last_end:.2f}s")
    return {"samples": samples, "dur": dur, "boundaries": bounds, "place": place}


def is_mono_token(text):
    core = re.sub(r"^[^A-Za-z0-9.#]+|[.,:;!?]+$", "", text)
    return bool(re.search(r"[.@_/]|[a-z]+\d|TEXT|DATA|HEAP|STACK|PID|CPU|OS|PROCESS", core))


def build_timeline(vdata):
    total_spoken = sum(words_in(line["speech"]) for line in LINES)
    bounds = vdata["boundaries"]
    place, dur = vdata["place"], vdata["dur"]

    if len(bounds) == total_spoken:
        words_all = [{"t0": round(place + b["t"], 3), "t1": round(place + b["t"] + max(b["d"], 0.12), 3), "text": b.get("text", "")} for b in bounds]
        for k in range(len(words_all) - 1):
            words_all[k]["t1"] = round(min(words_all[k]["t1"], max(words_all[k]["t0"] + 0.06, words_all[k + 1]["t0"])), 3)
        log(f"  word timings: {len(bounds)} natural boundaries mapped to {len(LINES)} lines")
    else:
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
        assert sum(n for _, n in groups) == n_spoken, f"{lid}: cap words != spoken"
        words = words_all[wi: wi + n_spoken]
        wi += n_spoken
        tokens, wj = [], 0
        for disp, n in groups:
            t0, t1 = words[wj]["t0"], words[wj + n - 1]["t1"]
            wj += n
            tokens.append({"text": disp, "start": round(t0 - 0.03, 3), "end": round(max(t1, t0 + 0.22), 3), "mono": is_mono_token(disp)})
        rec = {"id": lid, "speech": line["speech"], "start": round(words[0]["t0"], 3), "end": round(words[-1]["t1"], 3), "tokens": tokens, "words": words}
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

    tl = {"title": "A Program Is Not a Process (OS Internals 01)", "width": W, "height": H, "fps": FPS, "duration": round(total, 3), "voice": VOICE_DEFAULT, "rate": RATE, "scenes": scenes_out, "lines": lines_out}
    return tl


def write_timeline_js(tl):
    (ROOT / "timeline.js").write_text("window.TIMELINE = " + json.dumps(tl, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    (BUILD / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    log(f"timeline written: duration {tl['duration']:.2f}s, {len(tl['scenes'])} scenes")
    for sc in tl["scenes"]:
        log(f"  scene {sc['id']:<12} {sc['start']:6.2f} -> {sc['end']:6.2f} ({sc['end']-sc['start']:.2f}s)")


def compose_voice(vdata, tl):
    n = int(round(tl["duration"] * SR))
    voice = np.zeros(n, dtype=np.float32)
    s, off = vdata["samples"].astype(np.float32), int(round(vdata["place"] * SR))
    end = min(n, off + len(s))
    voice[off:end] += s[:end - off]
    return voice


def process_voice(ffmpeg, voice):
    # Soft, warm explanatory voice chain (no harsh 3kHz peak)
    af = "highpass=f=75,equalizer=f=210:t=q:w=1.2:g=1.2,equalizer=f=5000:t=q:w=1.0:g=-1.5,acompressor=threshold=-20dB:ratio=2.0:attack=8:release=140:makeup=1.5"
    p = subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0", "-af", af, "-f", "f32le", "-ar", str(SR), "-ac", "1", "pipe:1"], input=voice.astype(np.float32).tobytes(), capture_output=True, check=True)
    out = np.frombuffer(p.stdout, dtype=np.float32).copy()
    return np.pad(out, (0, max(0, len(voice) - len(out))))[:len(voice)]


def synth_music(duration):
    n = int(round(duration * SR))
    out = np.zeros((n, 2), dtype=np.float32)
    bpm, beat = 96.0, 0.625
    chords = [(98.00, [196.00, 246.94, 293.66]), (82.41, [164.81, 196.00, 246.94]), (65.41, [130.81, 164.81, 196.00]), (73.42, [146.83, 196.00, 220.00])]
    bar = 4 * beat
    for bi in range(int(math.ceil(duration / bar)) + 1):
        b0 = bi * bar
        root, tones = chords[bi % len(chords)]
        pn = int((bar + 0.35) * SR)
        tt = np.arange(pn) / SR
        pad = sum(np.sin(2 * np.pi * f * tt) for f in tones) / len(tones)
        env = np.minimum(1.0, tt / 0.25) * np.exp(-tt * 0.35)
        i0 = int(round(b0 * SR))
        L = min(pn, n - i0)
        if L > 0:
            out[i0:i0 + L, 0] += pad[:L] * env[:L] * 0.036
            out[i0:i0 + L, 1] += pad[:L] * env[:L] * 0.036
        # soft warm pulse every 2 beats
        for bk in (0, 2):
            t0 = b0 + bk * beat
            if t0 >= duration - 0.05:
                break
            bn = int(0.28 * SR)
            bt = np.arange(bn) / SR
            sig = np.sin(2 * np.pi * root * bt) * np.minimum(1.0, bt / 0.02) * np.exp(-bt * 7.0) * 0.045
            j0 = int(round(t0 * SR))
            Lb = min(bn, n - j0)
            if Lb > 0:
                out[j0:j0 + Lb] += sig[:Lb, None]
    out -= out.mean(axis=0, keepdims=True)
    rms = float(np.sqrt(np.mean(out.astype(np.float64) ** 2)))
    if rms > 1e-6:
        out *= np.float32(0.034 / rms)
    return out


def load_sfx_kit(ffmpeg):
    kit = {}
    for name in ["whoosh", "click", "pop", "tick"]:
        p = SFX_KIT / f"{name}.ogg"
        if p.exists():
            arr = decode_audio(ffmpeg, p, SR, 2)
            pk = float(np.max(np.abs(arr))) + 1e-6
            kit[name] = (arr / pk).astype(np.float32)
    log(f"loaded {len(kit)} CC0 SFX assets from sound-effects kit")
    return kit


def place_sfx(tl, kit):
    n = int(round(tl["duration"] * SR))
    sfx = np.zeros((n, 2), dtype=np.float32)
    ln_map = {ln["id"]: ln for ln in tl["lines"]}

    def add(name, t_s, gain=0.14):
        if name not in kit:
            return
        clip = kit[name]
        i0 = max(0, int(round(t_s * SR)))
        if i0 >= n:
            return
        L = min(len(clip), n - i0)
        sfx[i0:i0 + L] += clip[:L] * gain

    def find_word(lid, target):
        for w in ln_map[lid]["words"]:
            if target.lower() in w["text"].lower():
                return w["t0"]
        return ln_map[lid]["start"]

    for sc in tl["scenes"][1:]:
        add("whoosh", sc["start"] - 0.06, gain=0.13)

    for lid, word, sfx_name, g in [
        ("L1", "processes", "pop", 0.14),
        ("L2", "instructions", "tick", 0.10),
        ("L2", "data", "tick", 0.10),
        ("L3", "text", "pop", 0.13),
        ("L3", "data", "tick", 0.11),
        ("L3", "heap", "pop", 0.14),
        ("L3", "stack", "pop", 0.14),
        ("L4", "editor", "click", 0.13),
        ("L4", "huge", "pop", 0.15),
        ("L5", "text", "pop", 0.14),
        ("L5", "heap", "pop", 0.14),
        ("L6", "Comment", "pop", 0.15),
    ]:
        add(sfx_name, find_word(lid, word) - 0.03, gain=g)
    return sfx


def speech_activity(voice, sr=SR, block=480):
    n = len(voice)
    nb = int(math.ceil(n / block))
    padded = np.zeros(nb * block, dtype=np.float32)
    padded[:n] = np.abs(voice)
    rms = np.sqrt((padded.reshape(nb, block) ** 2).mean(axis=1))
    act, y = np.zeros(nb, dtype=np.float32), 0.0
    for i in range(nb):
        target = 1.0 if rms[i] > 0.028 else 0.0
        y = (0.78 * y + 0.22 * target) if target > y else (0.94 * y)
        act[i] = y
    return np.repeat(act, block)[:n]


def write_wav_f32(path, data, sr=SR):
    import struct
    data = np.asarray(data, dtype="<f4")
    ch = 1 if data.ndim == 1 else data.shape[1]
    raw = data.tobytes()
    fmt = struct.pack("<HHIIHH", 3, ch, sr, sr * ch * 4, ch * 4, 32)
    fact = struct.pack("<I", data.shape[0])
    chunks = b"fmt " + struct.pack("<I", len(fmt)) + fmt + b"fact" + struct.pack("<I", len(fact)) + fact + b"data" + struct.pack("<I", len(raw)) + raw
    with open(path, "wb") as f:
        f.write(b"RIFF" + struct.pack("<I", 4 + len(chunks)) + b"WAVE" + chunks)


def measure_loudnorm(ffmpeg, wav_path):
    p = subprocess.run([ffmpeg, "-hide_banner", "-nostats", "-i", str(wav_path), "-af", "loudnorm=I=-14:TP=-1.5:LRA=4:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"\{\s*\"input_i\".*?\}", p.stderr, re.S)
    if not m:
        raise RuntimeError("loudnorm parse failed:\n" + p.stderr[-600:])
    return json.loads(m.group(0))


def build_audio(tl, vdata, ffmpeg):
    voice_raw = compose_voice(vdata, tl)
    voice = process_voice(ffmpeg, voice_raw)
    act = speech_activity(voice)
    active = voice[act > 0.5]
    vrms = float(np.sqrt(np.mean(active.astype(np.float64) ** 2))) if len(active) else 0.1
    voice *= np.float32(0.118 / max(vrms, 1e-4))
    peak = float(np.max(np.abs(voice)))
    if peak > 0.88:
        voice *= np.float32(0.88 / peak)

    music = synth_music(tl["duration"])[:len(voice)]
    kit = load_sfx_kit(ffmpeg)
    sfx = place_sfx(tl, kit)[:len(voice)]

    duck = (0.45 - 0.28 * act).astype(np.float32)
    mix = np.clip(voice[:, None] * 0.98 + music * duck[:, None] + sfx * 0.60, -0.98, 0.98).astype(np.float32)
    pre = BUILD / "premaster.wav"
    write_wav_f32(pre, mix)
    meas = measure_loudnorm(ffmpeg, pre)
    master = BUILD / "master.wav"
    af = f"loudnorm=I=-14:TP=-1.5:LRA=4:measured_I={meas['input_i']}:measured_TP={meas['input_tp']}:measured_LRA={meas['input_lra']}:measured_thresh={meas['input_thresh']}:offset={meas['target_offset']}:linear=true:print_format=summary"
    run([ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i", str(pre), "-af", af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(master)])
    meas2 = measure_loudnorm(ffmpeg, master)
    log(f"master: I={meas2['input_i']} LUFS TP={meas2['input_tp']} dBTP LRA={meas2['input_lra']}")
    return master


def open_page():
    from playwright.sync_api import sync_playwright
    pw = sync_playwright().start()
    launch_kw = {"headless": True, "args": ["--force-color-profile=srgb", "--hide-scrollbars", "--disable-lcd-text"]}
    if os.name == "nt":
        launch_kw["channel"] = "msedge"
    browser = pw.chromium.launch(**launch_kw)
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


def render_cover():
    pw, browser, page = open_page()
    page.evaluate("() => window.renderCover()")
    page.screenshot(path=str(OUT_COVER), type="png")
    log("cover →", OUT_COVER.name)
    browser.close()
    pw.stop()


def render_frames(tl):
    if FRAMES_DIR.exists():
        shutil.rmtree(FRAMES_DIR, ignore_errors=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    nframes = int(round(tl["duration"] * FPS))
    pw, browser, page = open_page()
    t0 = time.time()
    for i in range(nframes):
        page.evaluate("(t) => window.renderAt(t)", i / FPS)
        page.screenshot(path=str(FRAMES_DIR / f"f_{i:05d}.jpg"), type="jpeg", quality=93)
        if i % 90 == 0:
            log(f"frame {i}/{nframes} ({time.time()-t0:.0f}s)")
    browser.close()
    pw.stop()
    log(f"rendered {nframes} frames in {time.time()-t0:.0f}s")


def encode(tl, master):
    nframes = int(round(tl["duration"] * FPS))
    ffmpeg = get_ffmpeg()
    tmp_mp4 = ROOT / "Program-vs-Process-Explainer.rendering.mp4"
    vf = "scale=in_range=full:out_color_matrix=bt709:out_range=tv:flags=lanczos,noise=alls=1.5:allf=t,format=yuv420p,setsar=1"
    run([
        ffmpeg, "-y", "-hide_banner", "-loglevel", "warning",
        "-framerate", str(FPS), "-start_number", "0", "-i", str(FRAMES_DIR / "f_%05d.jpg"),
        "-i", str(master), "-vf", vf,
        "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-maxrate", "10M", "-bufsize", "20M",
        "-profile:v", "high", "-level:v", "4.1", "-pix_fmt", "yuv420p", "-aq-mode", "3",
        "-g", "60", "-keyint_min", "30", "-sc_threshold", "0", "-r", str(FPS), "-fps_mode", "cfr",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest", "-t", f"{nframes / FPS:.3f}",
        str(tmp_mp4)
    ])
    shutil.move(str(tmp_mp4), str(OUT_MP4))
    log("encoded →", OUT_MP4.name)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force-tts", action="store_true")
    ap.add_argument("--tts-only", action="store_true")
    ap.add_argument("--pdf-only", action="store_true")
    ap.add_argument("--no-pdf", action="store_true")
    ap.add_argument("--preview", type=str, default="")
    ap.add_argument("--keep-frames", action="store_true")
    args = ap.parse_args()

    if args.pdf_only:
        sys.path.insert(0, str(ROOT.parent.parent / "scripts"))
        from generate_notes_pdf import render_pdf_for_episode
        render_pdf_for_episode(ROOT.parent)
        return

    BUILD.mkdir(parents=True, exist_ok=True)
    ffmpeg = get_ffmpeg()
    tl_json, master = BUILD / "timeline.json", BUILD / "master.wav"
    if args.tts_only or args.force_tts or not (tl_json.exists() and master.exists() and (ROOT / "timeline.js").exists()):
        vdata = synth_voices(VOICE_DEFAULT, force=args.force_tts)
        tl = build_timeline(vdata)
        write_timeline_js(tl)
        master = build_audio(tl, vdata, ffmpeg)
    else:
        tl = json.loads(tl_json.read_text(encoding="utf-8"))

    if args.tts_only:
        return
    if args.preview:
        render_cover()
        render_stills([float(x) for x in args.preview.split(",") if x.strip()])
        return

    render_cover()
    render_frames(tl)
    encode(tl, master)
    if not args.keep_frames and FRAMES_DIR.exists():
        shutil.rmtree(FRAMES_DIR, ignore_errors=True)
    if not args.no_pdf:
        sys.path.insert(0, str(ROOT.parent.parent / "scripts"))
        from generate_notes_pdf import render_pdf_for_episode
        render_pdf_for_episode(ROOT.parent)
    log("DONE →", OUT_MP4)


if __name__ == "__main__":
    main()
