#!/usr/bin/env python3
"""
build_video.py - Cinema Hardware Teardown 3D Engine + Edge-TTS (+2%) + Cue-Locked CC0 SFX
Builds Linux-SSD-Rescue-Explainer.mp4 (1080x1920, 30fps, bt709, -14.0 LUFS),
Linux-SSD-Rescue-Cover.png, and compact shareable linux-rescue-ssd-wipe-Notes.pdf.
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
import sys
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

VIDEO_OUT = HERE / "Linux-SSD-Rescue-Explainer.mp4"
COVER_OUT = HERE / "Linux-SSD-Rescue-Cover.png"
NOTES_GEN = LEARN_ROOT / "education" / "os-internals" / "scripts" / "generate_notes_pdf.py"

W, H, FPS = 1080, 1920, 30
SR = 48000
AUDIO_SCHEMA_VER = "cinema_teardown_v3"

VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "+4%"
LEAD_IN = 0.02
TAIL = 0.14
GAP_DEFAULT = 0.15
GAP_WIPE = 0.16

LINES = [
    dict(
        id="L1",
        scene="hook",
        speech="Windows crashed, and your USB can't reinstall it?",
        caps=["Windows", "crashed,", "and", "your", "USB|1", "can't", "reinstall", "it?"],
        gap_after=0.14,
    ),
    dict(
        id="L2",
        scene="connect",
        speech="The P C kept loading the broken SSD. So I pulled it out, plugged it into my Linux laptop, and it showed up.",
        caps=["The", "PC|2", "kept", "loading", "the", "broken", "SSD.|1", "So", "I", "pulled", "it", "out,", "plugged", "it", "into", "my", "Linux", "laptop,", "and", "it", "showed", "up."],
        gap_after=0.15,
    ),
    dict(
        id="L3",
        scene="wipe",
        speech="Three simple commands: L S B L K finds the disk, unmount releases it, and wipe F S erases the broken Windows boot.",
        caps=["3", "simple", "commands:", "lsblk|5", "finds", "the", "disk,", "umount|1", "releases", "it,", "and", "wipefs|3", "erases", "the", "broken", "Windows", "boot."],
        gap_after=0.16,
    ),
    dict(
        id="L4",
        scene="fresh",
        speech="I put the SSD back, and the same USB installed Windows cleanly.",
        caps=["I", "put", "the", "SSD|1", "back,", "and", "the", "same", "USB|1", "installed", "Windows", "cleanly."],
        gap_after=0.15,
    ),
    dict(
        id="L5",
        scene="cta",
        speech="Back up first, because wiping erases all data. Commands are pinned below. Follow the Linux dev.",
        caps=["Back", "up", "first,", "because", "wiping", "erases", "all", "data.", "Commands", "are", "pinned", "below.", "Follow", "@thelinuxdev.|3"],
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
                words.append({
                    "text": ev["text"],
                    "t0": ev["offset"] / 1e7,
                    "dur": ev["duration"] / 1e7,
                })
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


def build_tokens(caps: list[str], words: list[dict]) -> list[dict]:
    toks, wi = [], 0
    for c in caps:
        mono = False
        if "|" in c:
            c_txt, n_s = c.rsplit("|", 1)
            n_words = int(n_s)
            mono = True
        else:
            c_txt, n_words = c, len(c.split())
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
        raise SystemExit(f"caption/voice mismatch: caps cover {wi} words, voice has {len(words)}: {caps}")
    return toks


def synth_music(n_samples: int) -> np.ndarray:
    """Warm minor studio hardware bed with 200-400 Hz harmonics, low-passed at 1800 Hz via FFmpeg."""
    t = np.arange(n_samples, dtype=np.float64) / SR
    bar_s = 2.0
    chords = [
        (110.0, 220.0, 261.63, 329.63),  # Am
        (87.31, 174.61, 220.0, 261.63),  # Fmaj
        (98.00, 196.00, 246.94, 293.66), # G
        (82.41, 164.81, 207.65, 246.94), # Em
    ]
    bed = np.zeros(n_samples, dtype=np.float64)
    for b in range(int(math.ceil(n_samples / SR / bar_s))):
        i0 = int(b * bar_s * SR)
        i1 = min(n_samples, int((b + 1) * bar_s * SR))
        if i1 <= i0:
            break
        lt = t[i0:i1] - t[i0]
        bass, mid1, mid2, mid3 = chords[b % len(chords)]
        env = np.minimum(1.0, lt / 0.18) * np.minimum(1.0, np.maximum(0.0, (bar_s - lt) / 0.22 + 0.25))
        sig = (
            0.36 * np.sin(2 * np.pi * bass * lt)
            + 0.18 * np.sin(2 * np.pi * (bass * 2) * lt)
            + 0.15 * np.sin(2 * np.pi * mid1 * lt)
            + 0.12 * np.sin(2 * np.pi * mid2 * lt)
            + 0.08 * np.sin(2 * np.pi * mid3 * lt)
        )
        # Soft bass pulse on quarter beats for motion drive
        pulse = 0.72 + 0.28 * np.cos(2 * np.pi * 2.0 * lt)
        bed[i0:i1] = sig * env * pulse

    tmp_raw = BUILD / "bgm_raw.wav"
    with wave.open(str(tmp_raw), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        pcm = np.clip(bed * 16000.0, -32767, 32767).astype("<i2")
        wf.writeframes(pcm.tobytes())

    filtered = _decode_audio(tmp_raw, "highpass=f=55,lowpass=f=1800")[:n_samples]
    if len(filtered) < n_samples:
        filtered = np.pad(filtered, (0, n_samples - len(filtered)))
    rms = float(np.sqrt(np.mean(filtered**2) + 1e-12))
    return (filtered / rms).astype(np.float32)


def word_time(line_obj: dict, pattern: str, fallback: float = 0.0) -> float:
    re_w = re.compile(pattern, re.I)
    for w in line_obj.get("words", []):
        if re_w.search(w["text"]):
            return float(w["t0"])
    return line_obj["start"] + fallback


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
    sig_hash = _audio_sig()

    if not force_tts and tl_path.exists() and tljs_path.exists() and wav_out.exists():
        cached = json.loads(tl_path.read_text(encoding="utf-8"))
        if cached.get("sig") == sig_hash:
            print("[audio] cache valid -> skipping synthesis & mix")
            return cached

    scene_segments = []
    cur_t = LEAD_IN
    lines_out = []
    scenes_out = []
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

        toks = build_tokens(ln["caps"], words_abs)
        ln_obj = {
            "id": ln["id"],
            "scene": ln["scene"],
            "speech": ln["speech"],
            "start": round(s_start, 4),
            "end": round(s_end_speech, 4),
            "gap_after": gap,
            "words": words_abs,
            "tokens": toks,
        }
        lines_out.append(ln_obj)
        scenes_out.append({
            "id": ln["scene"],
            "start": round(s_start, 4),
            "end": round(s_end, 4),
            "scene_duration": round(s_end - s_start, 4),
            "gap_after": gap,
            "rate": RATE,
        })

        all_raw_voice.append(sig_trim)
        if gap > 0:
            all_raw_voice.append(np.zeros(int(round(gap * SR)), dtype=np.float32))
        cur_t = s_end

    # Snap Scene 1 end <= next scene start seamlessly & assemble voice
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

    # RMS normalize active voice to target v_rms = 0.118 (-18.56 dBFS)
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

    # Exponential 80ms attack / 350ms release envelope for RMS-referenced BGM ducking (-19.5 dB / -13.0 dB)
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

    # Cue-locked bundled CC0 SFX placement anchored strictly 35-80ms ahead of word hits
    L = {x["id"]: x for x in lines_out}
    cues_log = []
    cue_specs = [
        # Scene 1: BSOD glitch, impact punch when USB fails, riser into Linux saved it
        ("glitch/kenney-sci-computernoise-000.ogg", max(0.01, word_time(L["L1"], "crashed") - 0.02), 0.14, "bandpass=f=1200:width_type=h:w=1800", 0.45),
        ("glitch/kenney-interface-glitch-002.ogg", max(0.05, word_time(L["L1"], "crashed") + 0.10), 0.18, None, None),
        ("impact/kenney-impact-impactpunch-heavy-000.ogg", max(0.05, word_time(L["L1"], "USB") - 0.06), 0.25, "equalizer=f=280:width_type=q:w=1.2:g=3.0", 0.60),
        ("click/kenney-interface-toggle-002.ogg", word_time(L["L1"], "can") + 0.05, 0.15, None, None),
        ("riser/kenney-digital-phaserup1.ogg", max(0.1, word_time(L["L1"], "reinstall") - 0.05), 0.14, None, 0.40),
        # Scene 2: Adapter whoosh, SSD glide swipe, M.2 click-lock + lsblk list confirm
        ("whoosh/fs830856.ogg", word_time(L["L2"], "^So$") - 0.10, 0.17, "highpass=f=150", 0.36),
        ("transition/fs-702773-swipe-wav.ogg", word_time(L["L2"], "plugged") - 0.08, 0.20, "highpass=f=150", 0.78),
        ("click/kenney-interface-click-001.ogg", word_time(L["L2"], "laptop") + 0.05, 0.24, None, None),
        ("ding/kenney-interface-confirmation-001.ogg", word_time(L["L2"], "showed") - 0.04, 0.18, None, None),
        # Scene 3: Swoosh cut, 3 command typing bursts, wipefs laser sweep & confirm
        ("transition/fs-786514-swoosh-v2.ogg", scenes_out[2]["start"] - 0.05, 0.17, "highpass=f=150", 0.32),
        ("typing/fs-416777-digital-typing-wav.ogg", word_time(L["L3"], "L") - 0.05, 0.15, "equalizer=f=3200:width_type=q:w=1.0:g=3.5", 0.85),
        ("tick/fs528561.ogg", word_time(L["L3"], "unmount") - 0.05, 0.18, None, None),
        ("typing/fs-447909-keyboard-typing.ogg", word_time(L["L3"], "unmount") + 0.15, 0.14, "equalizer=f=3200:width_type=q:w=1.0:g=3.5", 0.80),
        ("riser/kenney-digital-phaserup3.ogg", word_time(L["L3"], "wipe") - 0.08, 0.16, None, 0.48),
        ("ding/kenney-interface-confirmation-002.ogg", word_time(L["L3"], "erases") - 0.05, 0.20, None, None),
        ("impact/fs745291.ogg", word_time(L["L3"], "broken") - 0.04, 0.18, "highpass=f=90", None),
        # Scene 4: Swoosh back to PC + crisp clean Windows install chime
        ("whoosh/fs810485.ogg", scenes_out[3]["start"] - 0.05, 0.17, "highpass=f=150", 0.50),
        ("ding/fs-571513-soft-notifications-bell-ding-d.ogg", word_time(L["L4"], "installed") - 0.04, 0.20, "highpass=f=220", 0.72),
        ("ding/kenney-interface-glass-001.ogg", word_time(L["L4"], "cleanly") + 0.05, 0.14, None, None),
        # Scene 5: CTA pops + Follow ding
        ("transition/fs-816262-broomstick-whoosh-3-quiet-okm1.ogg", scenes_out[4]["start"] - 0.05, 0.15, "highpass=f=150", 0.38),
        ("pop/kenney-interface-pluck-001.ogg", word_time(L["L5"], "Back") - 0.04, 0.16, None, None),
        ("pop/kenney-interface-pluck-002.ogg", word_time(L["L5"], "Commands") - 0.05, 0.17, None, None),
        ("pop/fs527522.ogg", word_time(L["L5"], "below") + 0.02, 0.16, None, None),
        ("ding/kenney-interface-confirmation-003.ogg", word_time(L["L5"], "follow") - 0.04, 0.19, None, None),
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

    # Two-pass EBU R128 loudnorm -> -14.0 LUFS, TP <= -1.5 dBTP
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
        "duration": total_dur,
        "scenes": scenes_out,
        "lines": lines_out,
        "sfx_cues": cues_log,
    }
    tl_path.write_text(json.dumps(tl, indent=2), encoding="utf-8")
    tla_path.write_text(json.dumps({"rate": RATE, "duration": total_dur, "total_duration": total_dur, "scenes": scenes_out, "cues": cues_log}, indent=2), encoding="utf-8")
    tljs_path.write_text("window.TIMELINE = " + json.dumps(tl, indent=2) + ";\n", encoding="utf-8")
    # Inlined copy of the page, so the studio preflight checks the real markup, styles and captions.
    inline = json.dumps({**tl, "captions": [{"words": x["tokens"]} for x in lines_out]})
    html = (HERE / "index.html").read_text(encoding="utf-8")
    html = html.replace('<link rel="stylesheet" href="styles.css">', '<base href="../"><style>' + (HERE / "styles.css").read_text(encoding="utf-8") + "</style>")
    html = html.replace('<script src="timeline.js"></script>', f"<script>const TIMELINE = {inline}; window.TIMELINE = TIMELINE;</script>")
    (BUILD / "reel.html").write_text(html, encoding="utf-8")
    print(f"[audio] synthesized {len(lines_out)} scenes @ {RATE}, total={total_dur:.3f}s, cues={len(cues_log)}")
    return tl


def render(preview_times: list[float] | None = None, force_tts: bool = False) -> None:
    tl = build_audio_and_timeline(force_tts=force_tts)
    dur = float(tl["duration"])
    url = (HERE / "index.html").resolve().as_uri()
    out_dir = PREVIEW if preview_times is not None else FRAMES
    out_dir.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        launch_kw = {"headless": True, "args": ["--autoplay-policy=no-user-gesture-required"]}
        # Headless Linux without GL cuts off text and leaves dark tiles on the 3D panels.
        if os.name != "nt": launch_kw["args"] += ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
        if os.name == "nt": launch_kw["channel"] = "msedge"
        browser = p.chromium.launch(**launch_kw)
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.goto(url, wait_until="load")
        page.wait_for_function("() => window.__ready === true && document.fonts && document.fonts.status === 'loaded'", timeout=15000)

        page.evaluate("() => window.renderCover()")
        page.screenshot(path=str(COVER_OUT), type="png")
        print(f"[build] cover -> {COVER_OUT.name}")

        if preview_times is not None:
            for pt in preview_times:
                page.evaluate(f"t => window.renderAt(t)", min(pt, dur))
                fp = PREVIEW / f"t_{pt:06.2f}.jpg"
                page.screenshot(path=str(fp), type="jpeg", quality=92)
                print(f"[build] preview {fp.name}")
            browser.close()
            return

        total_frames = int(round(dur * FPS))
        for fno in range(total_frames):
            t = min(dur, fno / FPS)
            page.evaluate("t => window.renderAt(t)", t)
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

    if NOTES_GEN.exists():
        subprocess.run(["python", str(NOTES_GEN), str(PROJ_ROOT)], check=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", type=str, default=None, help="Comma-separated timestamps for quick preview")
    ap.add_argument("--force-tts", action="store_true", help="Force Edge-TTS re-synthesis and audio remix")
    args = ap.parse_args()
    pts = [float(x) for x in args.preview.split(",")] if args.preview else None
    render(preview_times=pts, force_tts=args.force_tts)
