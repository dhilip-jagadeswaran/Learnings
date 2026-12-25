#!/usr/bin/env python3
"""
build_video_liam.py - Viral Modern-Arc (70 -> 90 -> Mini-Peaks) Liam Edition.
- Locked Track A voice: en-CA-LiamNeural, RATE=+0%, PITCH=+0Hz + Verified Clarity EQ
- Real CC0/Mixkit BGM (Mixkit #634 "Your Breath", zero sine drone) + 28 CC0 SFX
- 3-layer Frame-0 hook <= 3.1s, sub-3.5s visual shifts, 1080x1920 bt709, -14.0 LUFS
"""
from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import math
import os
import re
import shutil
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
BGM_MP3 = PROJ_ROOT / "audio" / "mixkit_634_your_breath.mp3"
MARKS_PATH = PROJ_ROOT / "raw_capture" / "capture_marks.json"
SEQ_DIR = PROJ_ROOT / "raw_capture" / "seq"

VIDEO_OUT = HERE / "AI-Next-Token-Visualizer-Explainer-Liam.mp4"
COVER_OUT = HERE / "AI-Next-Token-Visualizer-Cover-Liam.png"

W, H, FPS = 1080, 1920, 30
SR = 48000
AUDIO_SCHEMA_VER = "s8_transformer_liam_viral_v5"

VOICE_DEFAULT = "en-CA-LiamNeural"
RATE = "+0%"
LEAD_IN = 0.03
TAIL = 0.18

# Modern 70 -> 90 -> Mini-Peaks arc, ESL clear phrasing, exact WordBoundary parity
LINES = [
    dict(
        id="L1",
        scene="hook",
        speech="AI never thinks: fifty thousand scores pick your word.",
        caps=["AI", "never", "thinks:", "50,000|2", "scores", "pick", "your", "word."],
        gap_after=0.14,
    ),
    dict(
        id="L2",
        scene="tokens",
        speech="Watch live! Say you type: As the spaceship was approaching the.",
        caps=["Watch", "live!", "Say", "you", "type:", "As", "the", "spaceship", "was", "approaching", "the."],
        gap_after=0.16,
    ),
    dict(
        id="L3",
        scene="tokens",
        speech="First, it splits those words into six numbered tokens.",
        caps=["First,", "it", "splits", "those", "words", "into", "6", "numbered", "tokens."],
        gap_after=0.18,
    ),
    dict(
        id="L4",
        scene="attention",
        speech="Next, a spotlight links real clues together, so approaching snaps straight back to spaceship.",
        caps=["Next,", "a", "spotlight", "links", "real", "clues", "together,", "so", "approaching", "snaps", "straight", "back", "to", "spaceship."],
        gap_after=0.18,
    ),
    dict(
        id="L5",
        scene="layers",
        speech="Then twelve checking layers test fifty thousand words,",
        caps=["Then", "12", "checking", "layers", "test", "50,000|2", "words,"],
        gap_after=0.14,
    ),
    dict(
        id="L6",
        scene="layers",
        speech="and planet wins first place at sixty two percent.",
        caps=["and", "planet", "wins", "first", "place", "at", "62%.|3"],
        gap_after=0.26,
    ),
    dict(
        id="L7",
        scene="temp",
        speech="Turn Temperature down to zero point two: it locks safe at ninety nine percent.",
        caps=["Turn", "Temperature", "down", "to", "0.2:|3", "it", "locks", "safe", "at", "99%.|3"],
        gap_after=0.18,
    ),
    dict(
        id="L8",
        scene="temp",
        speech="Crank it to six, and creative words like moon and station jump up.",
        caps=["Crank", "it", "to", "6,|1", "and", "creative", "words", "like", "moon", "and", "station", "jump", "up."],
        gap_after=0.18,
    ),
    dict(
        id="L9",
        scene="caveat",
        speech="Remember: this site runs tiny GPT two inside your browser, not ChatGPT.",
        caps=["Remember:", "this", "site", "runs", "tiny", "GPT-2|2", "inside", "your", "browser,", "not", "ChatGPT."],
        gap_after=0.18,
    ),
    dict(
        id="L10",
        scene="cta",
        speech="Want to test your own prompt? Send this to a friend learning AI,",
        caps=["Want", "to", "test", "your", "own", "prompt?", "Send", "this", "to", "a", "friend", "learning", "AI,"],
        gap_after=0.14,
    ),
    dict(
        id="L11",
        scene="cta",
        speech="follow at the linux dot dev, and comment AI for the link.",
        caps=["follow", "@thelinux.dev,|5", "and", "comment", "AI", "for", "the", "link."],
        gap_after=0.0,
    ),
]


def _audio_sig() -> str:
    payload = json.dumps({"ver": AUDIO_SCHEMA_VER, "voice": VOICE_DEFAULT, "rate": RATE, "bgm": str(BGM_MP3.name), "lines": LINES}, sort_keys=True)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


async def _synth_scene_tts(line: dict, mp3_out: Path) -> list[dict]:
    for attempt in range(1, 4):
        try:
            comm = edge_tts.Communicate(line["speech"], VOICE_DEFAULT, rate=RATE, boundary="WordBoundary")
            words = []
            with open(mp3_out, "wb") as f:
                async for ev in comm.stream():
                    if ev["type"] == "audio":
                        f.write(ev["data"])
                    elif ev["type"] == "WordBoundary":
                        words.append({"text": ev["text"], "t0": ev["offset"] / 1e7, "dur": ev["duration"] / 1e7})
            if words:
                return words
        except Exception as e:
            print(f"[retry tts {line['id']} #{attempt}] {e}")
            await asyncio.sleep(1.5)
    raise RuntimeError(f"Failed TTS for {line['id']}")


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
    s0 = max(0, int(idx[0]) - int(0.025 * SR))
    s1 = min(len(sig), int(idx[-1]) + int(0.045 * SR))
    shift = s0 / SR
    trimmed = sig[s0:s1].copy()
    new_words = [{"text": w["text"], "t0": max(0.0, round(w["t0"] - shift, 4)), "dur": round(w["dur"], 4)} for w in words]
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
        t0 = seg[0]["t0"] if seg else (toks[-1]["end"] if toks else 0.0)
        t1 = (seg[-1]["t0"] + seg[-1]["dur"]) if seg else (t0 + 0.18)
        toks.append({"text": c_txt, "start": round(t0, 4), "end": round(t1, 4), "mono": mono})
    if wi != len(words):
        print(f"[WARN word parity {lid}] caps consumed {wi} != tts {len(words)} words: {[w['text'] for w in words]}")
    return toks


def load_real_bgm(n_samples: int) -> np.ndarray:
    """Use Mixkit #634 ('Your Breath', Mixkit Free License) softly low-passed, zero sine-drone."""
    if not BGM_MP3.exists():
        raise FileNotFoundError(f"Missing real BGM track: {BGM_MP3}")
    need_s = n_samples / SR + 2.0
    # Start at 14.0s where the clean rhythmic groove sits cleanly
    filt = f"atrim=start=14.0:end={14.0 + need_s:.2f},asetpts=PTS-STARTPTS,highpass=f=90,lowpass=f=1800"
    bgm = _decode_audio(BGM_MP3, filt)
    if len(bgm) < n_samples:
        bgm = np.tile(bgm, int(math.ceil(n_samples / len(bgm))))
    bgm = bgm[:n_samples]
    # Gentle 0.35s fade-in and 0.8s fade-out on bed
    fi = min(n_samples, int(0.35 * SR))
    fo = min(n_samples, int(0.80 * SR))
    bgm[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    bgm[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    rms = float(np.sqrt(np.mean(bgm**2) + 1e-12))
    return (bgm / rms).astype(np.float32)


def word_time(line_obj: dict, pattern: str) -> float:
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
            print("[audio-liam] cache valid -> skipping synthesis & mix")
            return cached

    cur_t = LEAD_IN
    lines_out = []
    scene_groups: dict[str, dict] = {}
    all_raw_voice = [np.zeros(int(round(LEAD_IN * SR)), dtype=np.float32)]

    for i, ln in enumerate(LINES):
        mp3_p = BUILD / f"tts_{ln['id']}.mp3"
        words_raw = asyncio.run(_synth_scene_tts(ln, mp3_p))
        sig_trim, words_rel = _trim_silence(_decode_audio(mp3_p), words_raw)

        s_start = cur_t
        words_abs = [{"text": w["text"], "t0": round(s_start + w["t0"], 4), "dur": w["dur"]} for w in words_rel]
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
        sc = ln["scene"]
        if sc not in scene_groups:
            scene_groups[sc] = {"id": sc, "rate": RATE, "gap_after": gap, "scene_start": round(s_start, 4), "start": round(s_start, 4)}
        scene_groups[sc]["scene_end"] = round(s_end, 4)
        scene_groups[sc]["end"] = round(s_end, 4)
        scene_groups[sc]["gap_after"] = gap
        scene_groups[sc]["scene_duration"] = round(scene_groups[sc]["scene_end"] - scene_groups[sc]["scene_start"], 4)

        all_raw_voice.append(sig_trim)
        if gap > 0:
            all_raw_voice.append(np.zeros(int(round(gap * SR)), dtype=np.float32))
        cur_t = s_end

    scenes_out = list(scene_groups.values())
    total_dur = round(cur_t, 3)
    raw_voice = np.concatenate(all_raw_voice)
    n_samples = len(raw_voice)

    raw_voice_wav = BUILD / "voice_raw.wav"
    with wave.open(str(raw_voice_wav), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(np.clip(raw_voice * 28000.0, -32767, 32767).astype("<i2").tobytes())

    # Locked Liam Clarity EQ (never pitch-shifted, never over-notched)
    voice_proc = _decode_audio(
        raw_voice_wav,
        "highpass=f=115,equalizer=f=200:width_type=h:width=160:g=-2.5,equalizer=f=3200:width_type=h:width=1400:g=2.4,lowpass=f=10500,acompressor=threshold=-18dB:ratio=2.3:attack=5:release=60"
    )[:n_samples]
    if len(voice_proc) < n_samples:
        voice_proc = np.pad(voice_proc, (0, n_samples - len(voice_proc)))

    blk = int(0.010 * SR)
    n_blk = n_samples // blk
    act_rms_vals, act_arr = [], np.zeros(n_samples, dtype=np.float32)
    for b in range(n_blk):
        r = float(np.sqrt(np.mean(voice_proc[b * blk: (b + 1) * blk] ** 2)))
        if r > 0.015:
            act_rms_vals.append(r)
            act_arr[b * blk: (b + 1) * blk] = 1.0
    v_cur_rms = float(np.median(act_rms_vals)) if act_rms_vals else 0.10
    v_target_rms = 0.118
    voice_proc = np.clip(voice_proc * (v_target_rms / max(v_cur_rms, 1e-6)), -0.88, 0.88)

    env = np.zeros(n_samples, dtype=np.float32)
    alpha_a, alpha_r = 1.0 - math.exp(-0.010 / 0.080), 1.0 - math.exp(-0.010 / 0.350)
    cur_e = 0.0
    for b in range(n_blk):
        te = act_arr[b * blk]
        cur_e += (alpha_a if te > cur_e else alpha_r) * (te - cur_e)
        env[b * blk: (b + 1) * blk] = cur_e
    if n_blk * blk < n_samples:
        env[n_blk * blk:] = cur_e

    bgm_unit = load_real_bgm(n_samples)
    g_speech = v_target_rms * (10 ** (-21.0 / 20.0))
    g_gap = v_target_rms * (10 ** (-14.0 / 20.0))
    mix = voice_proc + bgm_unit * (g_gap - (g_gap - g_speech) * env)

    L = {x["id"]: x for x in lines_out}
    cues_log = []
    cue_specs = [
        # Hook (70 tension)
        ("ui-blip/kenney-digital-pepsound1.ogg", max(0.01, word_time(L["L1"], r"\bAI\b") - 0.01), 0.17, None, None),
        ("click/kenney-interface-click-001.ogg", word_time(L["L1"], r"\bfifty\b") - 0.04, 0.21, None, None),
        ("kit/impact.ogg", word_time(L["L1"], r"\bword\b") - 0.04, 0.20, "highpass=f=85", 0.50),
        # 90 Spike: Live Prompt + Splits into Tokens
        ("transition/fs-702773-swipe-wav.ogg", L["L2"]["start"] - 0.05, 0.20, "highpass=f=150", 0.42),
        ("click/kenney-interface-select-001.ogg", word_time(L["L2"], r"\btype\b") - 0.04, 0.21, None, None),
        ("transition/fs-786514-swoosh-v2.ogg", L["L3"]["start"] - 0.05, 0.18, "highpass=f=150", 0.35),
        ("typing/fs-416777-digital-typing-wav.ogg", word_time(L["L3"], r"\bsplits\b") - 0.05, 0.17, "equalizer=f=3200:width_type=q:w=1.0:g=3.5", 0.80),
        ("tick/fs528561.ogg", word_time(L["L3"], r"\btokens\b") - 0.04, 0.20, None, None),
        # Context Spotlight (Attention)
        ("whoosh/fs810485.ogg", L["L4"]["start"] - 0.05, 0.19, "highpass=f=150", 0.40),
        ("ui-blip/kenney-ui-rollover2.ogg", word_time(L["L4"], r"\bspotlight\b") - 0.04, 0.18, None, None),
        ("click/kenney-interface-toggle-001.ogg", word_time(L["L4"], r"\bclues\b") - 0.04, 0.20, None, None),
        ("click/kenney-interface-toggle-001.ogg", word_time(L["L4"], r"\bapproaching\b") - 0.04, 0.20, None, None),
        ("ding/kenney-interface-glass-002.ogg", word_time(L["L4"], r"\bspaceship\b") - 0.04, 0.19, None, None),
        # 12 Layers -> 62% Winner
        ("whoosh/fs830856.ogg", L["L5"]["start"] - 0.05, 0.19, "highpass=f=150", 0.38),
        ("ui-blip/kenney-digital-threetone1.ogg", word_time(L["L5"], r"\blayers\b") - 0.04, 0.18, None, None),
        ("ding/kenney-interface-confirmation-002.ogg", word_time(L["L6"], r"\bplanet\b") - 0.04, 0.21, None, None),
        # Temperature Re-Hook (0.2 Safe -> 1.6 Creative)
        ("transition/fs-683096-woosh.ogg", L["L7"]["start"] - 0.05, 0.19, "highpass=f=150", 0.38),
        ("click/kenney-interface-click-001.ogg", word_time(L["L7"], r"\bdown\b") - 0.04, 0.20, None, None),
        ("ding/kenney-interface-glass-001.ogg", word_time(L["L7"], r"\bninety\b") - 0.04, 0.20, None, None),
        ("riser/kenney-digital-phaserup1.ogg", word_time(L["L8"], r"\bCrank\b") - 0.05, 0.18, None, 0.55),
        ("impact/fs745291.ogg", word_time(L["L8"], r"\bmoon\b") - 0.04, 0.19, "highpass=f=90", None),
        # Honest Sandbox Caveat
        ("transition/fs-702773-swipe-wav.ogg", L["L9"]["start"] - 0.05, 0.18, "highpass=f=150", 0.38),
        ("click/kenney-interface-toggle-002.ogg", word_time(L["L9"], r"\bGPT\b") - 0.04, 0.19, None, None),
        # Send + Follow + Comment "AI" DM Funnel + Loop
        ("transition/fs-816262-broomstick-whoosh-3-quiet-okm1.ogg", L["L10"]["start"] - 0.05, 0.19, "highpass=f=150", 0.40),
        ("pop/kenney-interface-pluck-001.ogg", word_time(L["L10"], r"\btest\b") - 0.04, 0.19, None, None),
        ("pop/kenney-interface-pluck-002.ogg", word_time(L["L10"], r"\bSend\b") - 0.04, 0.19, None, None),
        ("pop/fs527522.ogg", word_time(L["L11"], r"\bcomment\b") - 0.04, 0.19, None, None),
        ("ding/kenney-interface-confirmation-003.ogg", word_time(L["L11"], r"\blink\b") - 0.04, 0.20, None, None),
    ]
    for rel, ts, gn, af, md in cue_specs:
        logged = place_sfx(mix, rel, ts, gn, af=af, max_dur=md)
        if logged:
            cues_log.append(logged)

    premaster = BUILD / "premaster.wav"
    with wave.open(str(premaster), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(np.clip(np.column_stack([mix, mix]) * 32767.0, -32767, 32767).astype("<i2").tobytes())

    pass1 = subprocess.run(["ffmpeg", "-y", "-i", str(premaster), "-af", "loudnorm=I=-14:TP=-1.5:LRA=4:print_format=json", "-f", "null", "-"], capture_output=True, text=True, check=True)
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
        "bgm_source": "Mixkit #634 - Your Breath (Eugenio Mininni, Mixkit Stock Music Free License)",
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
    print(f"[audio-liam] synthesized {len(lines_out)} lines across {len(scenes_out)} scenes @ {RATE}, total={total_dur:.3f}s, cues={len(cues_log)}, seq={seq_count}")
    for sc in scenes_out:
        print(f"  scene {sc['id']:10s}: {sc['scene_start']:6.2f} -> {sc['scene_end']:6.2f} (dur={sc['scene_duration']:.2f}s)")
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
        print(f"[build-liam] cover -> {COVER_OUT.name}")

        if preview_times is not None:
            for pt in preview_times:
                page.evaluate("async t => await window.renderAt(t)", min(pt, dur))
                fp = PREVIEW / f"t_{pt:06.2f}.jpg"
                page.screenshot(path=str(fp), type="jpeg", quality=92)
                print(f"[build-liam] preview {fp.name}")
            browser.close()
            return

        total_frames = int(round(dur * FPS))
        for fno in range(total_frames):
            t = min(dur, fno / FPS)
            page.evaluate("async t => await window.renderAt(t)", t)
            page.screenshot(path=str(FRAMES / f"f_{fno:05d}.jpg"), type="jpeg", quality=92)
            if fno % 120 == 0:
                print(f"[build-liam] frame {fno}/{total_frames} ({t:.1f}s)")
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
    shutil.rmtree(FRAMES, ignore_errors=True)
    shutil.rmtree(PREVIEW, ignore_errors=True)
    print(f"[build-liam] muxed -> {VIDEO_OUT} ({VIDEO_OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", type=str, default=None)
    ap.add_argument("--force-tts", action="store_true")
    ap.add_argument("--validate-only", action="store_true")
    args = ap.parse_args()
    pts = [float(x) for x in args.preview.split(",")] if args.preview else None
    render(preview_times=pts, force_tts=args.force_tts, validate_only=args.validate_only)
