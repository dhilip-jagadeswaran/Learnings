#!/usr/bin/env python3
"""
build_video.py - Style S8 Daylight Editorial Live-UI Zoom (~50s Deep-Dive)
Composites the live unbranded browser recording (raw_capture/seq/f_%05d.jpg)
across 7 well-paced instructional beats with virtual camera pan/zooms, kinetic 3D captions,
Edge-TTS (+0%), 27 cue-locked CC0 SFX, and -14.0 LUFS mastering.
"""
from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import math
import os
import re
import subprocess
import wave
from pathlib import Path

import edge_tts
import numpy as np
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
BUILD = HERE / "build"
BUILD.mkdir(parents=True, exist_ok=True)
PROJ_ROOT = HERE.parent
FRAMES = BUILD / "frames"
PREVIEW = BUILD / "preview"
LEARN_ROOT = next(p for p in Path(__file__).resolve().parents if (p / ".agents").is_dir())
SFX_ROOT = LEARN_ROOT / ".agents" / "skills" / "sound-effects" / "sfx"
MARKS_PATH = PROJ_ROOT / "raw_capture" / "capture_marks.json"
SEQ_DIR = PROJ_ROOT / "raw_capture" / "seq"

VIDEO_OUT = HERE / "AI-Next-Token-Visualizer-Explainer.mp4"
COVER_OUT = HERE / "AI-Next-Token-Visualizer-Cover.png"

W, H, FPS = 1080, 1920, 30
SR = 48000
AUDIO_SCHEMA_VER = "s8_transformer_story_v8"

VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "-5%"
LEAD_IN = 0.03
TAIL = 0.20

LINES = [
    dict(
        id="L1",
        scene="hook",
        speech="How does AI choose its next word? Watch live.",
        caps=["How", "does", "AI", "choose", "its", "next", "word?", "Watch", "live."],
        gap_after=0.20,
    ),
    dict(
        id="L2",
        scene="tokens",
        speech="This interactive website lets you see inside an AI model step by step. Say we type: As the spaceship was approaching the. First, it splits the words into small numbered parts.",
        caps=["This", "interactive", "website", "lets", "you", "see", "inside", "an", "AI", "model", "step", "by", "step.", "Say", "we", "type:", "As", "the", "spaceship", "was", "approaching", "the.", "First,", "it", "splits", "the", "words", "into", "small", "numbered", "parts."],
        gap_after=0.22,
    ),
    dict(
        id="L3",
        scene="attention",
        speech="Next, instead of guessing randomly, a spotlight connects helpful clues together, so approaching links directly back to spaceship.",
        caps=["Next,", "instead", "of", "guessing", "randomly,", "a", "spotlight", "connects", "helpful", "clues", "together,", "so", "approaching", "links", "directly", "back", "to", "spaceship."],
        gap_after=0.22,
    ),
    dict(
        id="L4",
        scene="layers",
        speech="Then twelve checking layers pass those clues forward across fifty thousand words, until planet wins first place at sixty two percent.",
        caps=["Then", "12", "checking", "layers", "pass", "those", "clues", "forward", "across", "50,000|2", "words,", "until", "planet", "wins", "first", "place", "at", "62%.|3"],
        gap_after=0.30,
    ),
    dict(
        id="L5",
        scene="temp",
        speech="And this control dial is called Temperature. Turn it low, and AI picks safe at ninety nine percent. Turn it high, and creative words like moon and station appear.",
        caps=["And", "this", "control", "dial", "is", "called", "Temperature.", "Turn", "it", "low,", "and", "AI", "picks", "safe", "at", "99%.|3", "Turn", "it", "high,", "and", "creative", "words", "like", "moon", "and", "station", "appear."],
        gap_after=0.22,
    ),
    dict(
        id="L6",
        scene="caveat",
        speech="Just remember: this learning website runs a small GPT two model inside your browser, not ChatGPT itself.",
        caps=["Just", "remember:", "this", "learning", "website", "runs", "a", "small", "GPT-2|2", "model", "inside", "your", "browser,", "not", "ChatGPT", "itself."],
        gap_after=0.22,
    ),
    dict(
        id="L7",
        scene="cta",
        speech="Which mode do you prefer, safe or creative? Tell me below, and comment AI to get this website link in your DM.",
        caps=["Which", "mode", "do", "you", "prefer,", "safe", "or", "creative?", "Tell", "me", "below,", "and", "comment", "AI", "to", "get", "this", "website", "link", "in", "your", "DM."],
        gap_after=0.0,
    ),
]


def _audio_sig() -> str:
    payload = json.dumps({"ver": AUDIO_SCHEMA_VER, "rate": RATE, "lines": LINES}, sort_keys=True)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


async def _synth_scene_tts(line: dict, mp3_out: Path) -> list[dict]:
    comm = edge_tts.Communicate(line["speech"], VOICE_DEFAULT, rate=RATE, boundary="WordBoundary")
    words = []
    with open(mp3_out, "wb") as f:
        async for ev in comm.stream():
            if ev["type"] == "audio":
                f.write(ev["data"])
            elif ev["type"] == "WordBoundary":
                words.append({"text": ev["text"], "t0": ev["offset"] / 1e7, "dur": ev["duration"] / 1e7})
    return words


def _decode_audio(path: Path, vf_filter: str | None = None) -> np.ndarray:
    cmd = ["ffmpeg", "-y", "-i", str(path)]
    if vf_filter:
        cmd += ["-af", vf_filter]
    cmd += ["-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"]
    p = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).copy()


def _trim_silence(sig: np.ndarray, words: list[dict], thresh: float = 0.0045) -> tuple[np.ndarray, list[dict]]:
    idx = np.where(np.abs(sig) > thresh)[0]
    if len(idx) == 0:
        return sig, words
    pad_head = int(0.025 * SR)
    pad_tail = int(0.045 * SR)
    s0 = max(0, int(idx[0]) - pad_head)
    s1 = min(len(sig), int(idx[-1]) + pad_tail)
    shift = s0 / SR
    trimmed = sig[s0:s1].copy()
    new_words = [
        {"text": w["text"], "t0": max(0.0, round(w["t0"] - shift, 4)), "dur": round(w["dur"], 4)}
        for w in words
    ]
    return trimmed, new_words


def build_tokens(caps: list[str], words: list[dict], lid: str) -> list[dict]:
    toks, wi = [], 0
    for c in caps:
        mono = False
        if "|" in c:
            c_txt, n_s = c.rsplit("|", 1)
            n_words = int(n_s)
            mono = True
        else:
            c_txt, n_words = c, 1
        seg = words[wi: wi + n_words]
        wi += n_words
        if seg:
            t0 = seg[0]["t0"]
            t1 = seg[-1]["t0"] + seg[-1]["dur"]
        else:
            t0 = toks[-1]["end"] if toks else 0.0
            t1 = t0 + 0.18
        toks.append({"text": c_txt, "start": round(t0, 4), "end": round(t1, 4), "mono": mono})
    if wi != len(words):
        print(f"[WARN word parity {lid}] caps consumed {wi} != tts {len(words)} words: {[w['text'] for w in words]}")
    return toks


def synth_music(n_samples: int) -> np.ndarray:
    t = np.arange(n_samples, dtype=np.float64) / SR
    bar_s = 2.0
    chords = [
        (130.81, 261.63, 329.63, 392.00),
        (146.83, 293.66, 369.99, 440.00),
        (123.47, 246.94, 293.66, 369.99),
        (164.81, 246.94, 329.63, 392.00),
    ]
    bed = np.zeros(n_samples, dtype=np.float64)
    for b in range(int(math.ceil(n_samples / SR / bar_s))):
        i0 = int(b * bar_s * SR)
        i1 = min(n_samples, int((b + 1) * bar_s * SR))
        if i1 <= i0:
            break
        lt = t[i0:i1] - t[i0]
        bass, m1, m2, m3 = chords[b % len(chords)]
        env = np.minimum(1.0, lt / 0.16) * np.minimum(1.0, np.maximum(0.0, (bar_s - lt) / 0.20 + 0.25))
        sig = (
            0.34 * np.sin(2 * np.pi * bass * lt)
            + 0.18 * np.sin(2 * np.pi * (bass * 2) * lt)
            + 0.14 * np.sin(2 * np.pi * m1 * lt)
            + 0.11 * np.sin(2 * np.pi * m2 * lt)
            + 0.08 * np.sin(2 * np.pi * m3 * lt)
        )
        pulse = 0.74 + 0.26 * np.cos(2 * np.pi * 2.0 * lt)
        bed[i0:i1] = sig * env * pulse

    tmp_raw = BUILD / "bgm_raw.wav"
    with wave.open(str(tmp_raw), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(np.clip(bed * 16000.0, -32767, 32767).astype("<i2").tobytes())

    filtered = _decode_audio(tmp_raw, "highpass=f=60,lowpass=f=1800")[:n_samples]
    if len(filtered) < n_samples:
        filtered = np.pad(filtered, (0, n_samples - len(filtered)))
    rms = float(np.sqrt(np.mean(filtered**2) + 1e-12))
    return (filtered / rms).astype(np.float32)


def word_time(line_obj: dict, pattern: str, fallback: float = 0.0) -> float:
    re_w = re.compile(pattern, re.I)
    for w in line_obj.get("words", []):
        if re_w.search(w["text"]):
            return float(w["t0"])
    raise ValueError(f"word_time failed to match {pattern!r} in {line_obj['id']}: {[w['text'] for w in line_obj.get('words', [])]}")


def place_sfx(mix: np.ndarray, rel_path: str, t_sec: float, gain: float, af: str | None = None, max_dur: float | None = None) -> dict | None:
    p = SFX_ROOT / rel_path
    if not p.exists():
        print(f"[warn] missing SFX: {p}")
        return None
    filt = af or "aresample=48000"
    if max_dur is not None:
        fade_at = max(0.05, max_dur - 0.12)
        filt = f"{filt},atrim=duration={max_dur:.3f},afade=t=out:st={fade_at:.3f}:d=0.12"
    clip = _decode_audio(p, filt)
    peak = float(np.max(np.abs(clip)) + 1e-9)
    clip = (clip / peak) * gain
    i0 = int(round(t_sec * SR))
    if i0 < 0 or i0 >= len(mix):
        return None
    i1 = min(len(mix), i0 + len(clip))
    mix[i0:i1] += clip[: i1 - i0]
    return {"file": rel_path, "time": round(t_sec, 3), "gain": gain}


def build_audio_and_timeline(force_tts: bool = False) -> dict:
    tl_path = BUILD / "timeline.json"
    tla_path = BUILD / "timeline_audio.json"
    tljs_path = HERE / "timeline.js"
    wav_out = BUILD / "master.wav"
    marks = json.loads(MARKS_PATH.read_text(encoding="utf-8")) if MARKS_PATH.exists() else {}
    seq_count = len(list(SEQ_DIR.glob("f_*.jpg"))) if SEQ_DIR.exists() else 0
    sig_hash = _audio_sig()

    if not force_tts and tl_path.exists() and tljs_path.exists() and wav_out.exists():
        cached = json.loads(tl_path.read_text(encoding="utf-8"))
        if cached.get("sig") == sig_hash and cached.get("seq_count") == seq_count:
            print("[audio] cache valid -> skipping synthesis & mix")
            return cached

    cur_t = LEAD_IN
    lines_out, scenes_out = [], []
    all_raw_voice = [np.zeros(int(round(LEAD_IN * SR)), dtype=np.float32)]

    for i, ln in enumerate(LINES):
        mp3_p = BUILD / f"tts_{ln['id']}.mp3"
        words_raw = asyncio.run(_synth_scene_tts(ln, mp3_p))
        sig_raw = _decode_audio(mp3_p)
        sig_trim, words_rel = _trim_silence(sig_raw, words_raw)

        s_start = cur_t
        words_abs = [
            {"text": w["text"], "t0": round(s_start + w["t0"], 4), "dur": w["dur"]}
            for w in words_rel
        ]
        s_end_speech = s_start + len(sig_trim) / SR
        gap = ln["gap_after"] if i < len(LINES) - 1 else TAIL
        s_end = s_end_speech + gap

        toks = build_tokens(ln["caps"], words_abs, ln["id"])
        lines_out.append({
            "id": ln["id"],
            "scene": ln["scene"],
            "speech": ln["speech"],
            "start": round(s_start, 4),
            "end": round(s_end_speech, 4),
            "gap_after": gap,
            "words": words_abs,
            "tokens": toks,
        })
        scenes_out.append({
            "id": ln["scene"],
            "rate": RATE,
            "gap_after": gap,
            "scene_start": round(s_start, 4),
            "scene_end": round(s_end, 4),
            "scene_duration": round(s_end - s_start, 4),
            "start": round(s_start, 4),
            "end": round(s_end, 4),
        })
        all_raw_voice.append(sig_trim)
        if gap > 0:
            all_raw_voice.append(np.zeros(int(round(gap * SR)), dtype=np.float32))
        cur_t = s_end

    total_dur = round(cur_t, 3)
    raw_voice = np.concatenate(all_raw_voice)
    n_samples = len(raw_voice)

    raw_voice_wav = BUILD / "voice_raw.wav"
    with wave.open(str(raw_voice_wav), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(np.clip(raw_voice * 28000.0, -32767, 32767).astype("<i2").tobytes())

    voice_proc = _decode_audio(
        raw_voice_wav,
        "highpass=f=85,equalizer=f=3000:width_type=q:w=1.2:g=2.0,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=60"
    )[:n_samples]
    if len(voice_proc) < n_samples:
        voice_proc = np.pad(voice_proc, (0, n_samples - len(voice_proc)))

    blk = int(0.010 * SR)
    n_blk = n_samples // blk
    act_rms_vals = []
    act_arr = np.zeros(n_samples, dtype=np.float32)
    for b in range(n_blk):
        seg = voice_proc[b * blk: (b + 1) * blk]
        r = float(np.sqrt(np.mean(seg**2)))
        if r > 0.015:
            act_rms_vals.append(r)
            act_arr[b * blk: (b + 1) * blk] = 1.0
    v_cur_rms = float(np.median(act_rms_vals)) if act_rms_vals else 0.10
    v_target_rms = 0.118
    voice_proc = np.clip(voice_proc * (v_target_rms / max(v_cur_rms, 1e-6)), -0.88, 0.88)

    env = np.zeros(n_samples, dtype=np.float32)
    alpha_a = 1.0 - math.exp(-0.010 / 0.080)
    alpha_r = 1.0 - math.exp(-0.010 / 0.350)
    cur_e = 0.0
    for b in range(n_blk):
        target_e = act_arr[b * blk]
        cur_e += (alpha_a if target_e > cur_e else alpha_r) * (target_e - cur_e)
        env[b * blk: (b + 1) * blk] = cur_e
    if n_blk * blk < n_samples:
        env[n_blk * blk:] = cur_e

    bgm_unit = synth_music(n_samples)
    g_speech = v_target_rms * (10 ** (-19.5 / 20.0))
    g_gap = v_target_rms * (10 ** (-13.0 / 20.0))
    bgm_gain = g_gap - (g_gap - g_speech) * env
    mix = voice_proc + bgm_unit * bgm_gain

    L = {x["id"]: x for x in lines_out}
    cues_log = []
    cue_specs = [
        # 1. Hook
        ("ui-blip/kenney-digital-pepsound1.ogg", max(0.01, word_time(L["L1"], r"\bAI\b") - 0.01), 0.17, None, None),
        ("click/kenney-interface-click-001.ogg", word_time(L["L1"], r"\bchoose\b") - 0.04, 0.21, None, None),
        ("kit/impact.ogg", word_time(L["L1"], r"\blive\b") - 0.04, 0.21, "highpass=f=85", 0.55),
        # 2. Website Story + Numbered Parts (Tokens)
        ("transition/fs-702773-swipe-wav.ogg", scenes_out[1]["start"] - 0.05, 0.20, "highpass=f=150", 0.45),
        ("click/kenney-interface-select-001.ogg", word_time(L["L2"], r"\btype\b") - 0.04, 0.21, None, None),
        ("typing/fs-416777-digital-typing-wav.ogg", word_time(L["L2"], r"\bsplits\b") - 0.06, 0.17, "equalizer=f=3200:width_type=q:w=1.0:g=3.5", 0.85),
        ("tick/fs528561.ogg", word_time(L["L2"], r"\bparts\b") - 0.04, 0.20, None, None),
        # 3. Context Spotlight (Attention)
        ("transition/fs-786514-swoosh-v2.ogg", scenes_out[2]["start"] - 0.05, 0.20, "highpass=f=150", 0.38),
        ("ui-blip/kenney-ui-rollover2.ogg", word_time(L["L3"], r"\bspotlight\b") - 0.04, 0.18, None, None),
        ("click/kenney-interface-toggle-001.ogg", word_time(L["L3"], r"\bclues\b") - 0.04, 0.21, None, None),
        ("click/kenney-interface-toggle-001.ogg", word_time(L["L3"], r"\bapproaching\b") - 0.04, 0.21, None, None),
        ("ding/kenney-interface-glass-002.ogg", word_time(L["L3"], r"\bspaceship\b") - 0.04, 0.19, None, None),
        # 4. 12 Checking Layers -> Winner Reveal
        ("whoosh/fs810485.ogg", scenes_out[3]["start"] - 0.05, 0.19, "highpass=f=150", 0.42),
        ("ui-blip/kenney-digital-threetone1.ogg", word_time(L["L4"], r"\blayers\b") - 0.04, 0.18, None, None),
        ("ding/kenney-interface-confirmation-002.ogg", word_time(L["L4"], r"\bplanet\b") - 0.04, 0.21, None, None),
        # 5. Control Dial (Temperature 0.2 vs 1.6)
        ("whoosh/fs830856.ogg", scenes_out[4]["start"] - 0.05, 0.19, "highpass=f=150", 0.38),
        ("click/kenney-interface-click-001.ogg", word_time(L["L5"], r"\blow\b") - 0.04, 0.21, None, None),
        ("ding/kenney-interface-glass-001.ogg", word_time(L["L5"], r"\bninety\b") - 0.04, 0.20, None, None),
        ("riser/kenney-digital-phaserup1.ogg", word_time(L["L5"], r"\bhigh\b") - 0.05, 0.18, None, 0.55),
        ("impact/fs745291.ogg", word_time(L["L5"], r"\bmoon\b") - 0.04, 0.19, "highpass=f=90", None),
        # 6. Caveat overview
        ("transition/fs-683096-woosh.ogg", scenes_out[5]["start"] - 0.05, 0.19, "highpass=f=150", 0.40),
        ("click/kenney-interface-toggle-002.ogg", word_time(L["L6"], r"\bGPT\b") - 0.04, 0.19, None, None),
        # 7. CTA Funnel + Discussion
        ("transition/fs-816262-broomstick-whoosh-3-quiet-okm1.ogg", scenes_out[6]["start"] - 0.05, 0.19, "highpass=f=150", 0.40),
        ("pop/kenney-interface-pluck-001.ogg", word_time(L["L7"], r"\bprefer\b") - 0.05, 0.20, None, None),
        ("pop/kenney-interface-pluck-002.ogg", word_time(L["L7"], r"\bcreative\b") - 0.05, 0.20, None, None),
        ("pop/fs527522.ogg", word_time(L["L7"], r"\bcomment\b") - 0.04, 0.19, None, None),
        ("ding/kenney-interface-confirmation-003.ogg", word_time(L["L7"], r"\bDM\b") - 0.04, 0.21, None, None),
    ]
    for rel, ts, gn, af, md in cue_specs:
        logged = place_sfx(mix, rel, ts, gn, af=af, max_dur=md)
        if logged:
            cues_log.append(logged)

    premaster = BUILD / "premaster.wav"
    with wave.open(str(premaster), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        st_arr = np.column_stack([mix, mix])
        wf.writeframes(np.clip(st_arr * 32767.0, -32767, 32767).astype("<i2").tobytes())

    pass1 = subprocess.run(
        ["ffmpeg", "-y", "-i", str(premaster), "-af", "loudnorm=I=-14:TP=-1.5:LRA=4:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True
    )
    jm = re.search(r"\{.*?\}", pass1.stderr, re.S)
    stats = json.loads(jm.group(0)) if jm else {}
    ln_filt = (
        f"loudnorm=I=-14:TP=-1.5:LRA=4:"
        f"measured_I={stats.get('input_i', '-18.0')}:"
        f"measured_TP={stats.get('input_tp', '-3.0')}:"
        f"measured_LRA={stats.get('input_lra', '3.0')}:"
        f"measured_thresh={stats.get('input_thresh', '-28.0')}:"
        f"offset={stats.get('target_offset', '0.0')}:linear=true"
    )
    subprocess.run(["ffmpeg", "-y", "-i", str(premaster), "-af", ln_filt, "-ar", str(SR), "-ac", "2", str(wav_out)], check=True)

    tl = {
        "sig": sig_hash,
        "voice": VOICE_DEFAULT,
        "rate": RATE,
        "total_duration": total_dur,
        "duration": total_dur,
        "seq_count": seq_count,
        "capture_fps": 20,
        "marks": marks,
        "scenes": scenes_out,
        "lines": lines_out,
        "sfx_cues": cues_log,
    }
    tl_path.write_text(json.dumps(tl, indent=2), encoding="utf-8")
    tla_path.write_text(json.dumps({"rate": RATE, "total_duration": total_dur, "duration": total_dur, "scenes": scenes_out, "cues": cues_log}, indent=2), encoding="utf-8")
    tljs_path.write_text("window.TIMELINE = " + json.dumps(tl, indent=2) + ";\n", encoding="utf-8")
    print(f"[audio] synthesized {len(scenes_out)} scenes @ {RATE}, total={total_dur:.3f}s, cues={len(cues_log)}, seq={seq_count}")
    for sc in scenes_out:
        print(f"  scene {sc['id']:10s}: {sc['scene_start']:6.2f} -> {sc['scene_end']:6.2f} (dur={sc['scene_duration']:.2f}s, gap={sc['gap_after']:.2f}s)")
    return tl


def render(preview_times: list[float] | None = None, force_tts: bool = False, validate_only: bool = False) -> None:
    tl = build_audio_and_timeline(force_tts=force_tts)
    if validate_only:
        return
    dur = float(tl["duration"])
    url = (HERE / "index.html").resolve().as_uri()
    out_dir = PREVIEW if preview_times is not None else FRAMES
    out_dir.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        launch_kw = {"headless": True, "args": ["--autoplay-policy=no-user-gesture-required"]}
        if os.name == "nt": launch_kw["channel"] = "msedge"
        browser = p.chromium.launch(**launch_kw)
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.goto(url, wait_until="load")
        page.wait_for_function("() => window.__ready === true && document.fonts && document.fonts.status === 'loaded'", timeout=15000)

        page.evaluate("async () => await window.renderCover()")
        page.screenshot(path=str(COVER_OUT), type="png")
        print(f"[build] cover -> {COVER_OUT.name}")

        if preview_times is not None:
            for pt in preview_times:
                page.evaluate("async t => await window.renderAt(t)", min(pt, dur))
                fp = PREVIEW / f"t_{pt:06.2f}.jpg"
                page.screenshot(path=str(fp), type="jpeg", quality=92)
                print(f"[build] preview {fp.name}")
            browser.close()
            return

        total_frames = int(round(dur * FPS))
        for fno in range(total_frames):
            t = min(dur, fno / FPS)
            page.evaluate("async t => await window.renderAt(t)", t)
            page.screenshot(path=str(FRAMES / f"f_{fno:05d}.jpg"), type="jpeg", quality=92)
            if fno % 90 == 0:
                print(f"[build] frame {fno}/{total_frames} ({t:.1f}s)")
        browser.close()

    tmp_mp4 = BUILD / "video_rendering.mp4"
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", str(FRAMES / "f_%05d.jpg"),
        "-i", str(BUILD / "master.wav"),
        "-vf", "scale=1080:1920:in_range=full:out_color_matrix=bt709:out_range=tv,noise=alls=1.5:allf=t,format=yuv420p,setsar=1",
        "-c:v", "libx264", "-preset", "slow", "-crf", "18",
        "-maxrate", "10M", "-bufsize", "20M", "-g", "60", "-keyint_min", "30", "-sc_threshold", "0", "-aq-mode", "3",
        "-r", str(FPS), "-fps_mode", "cfr",
        "-pix_fmt", "yuv420p", "-color_range", "tv",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-ac", "2",
        "-shortest", "-movflags", "+faststart",
        str(tmp_mp4),
    ]
    subprocess.run(cmd, check=True)
    os.replace(tmp_mp4, VIDEO_OUT)
    print(f"[build] muxed -> {VIDEO_OUT} ({VIDEO_OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", type=str, default=None)
    ap.add_argument("--force-tts", action="store_true")
    ap.add_argument("--validate-only", action="store_true")
    args = ap.parse_args()
    pts = [float(x) for x in args.preview.split(",")] if args.preview else None
    render(preview_times=pts, force_tts=args.force_tts, validate_only=args.validate_only)
