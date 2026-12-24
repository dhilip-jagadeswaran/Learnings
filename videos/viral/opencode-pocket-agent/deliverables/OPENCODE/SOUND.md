# SOUND.md — The Pocket Agent

**Final:** `OpenCode-Pocket-Agent-Reel.mp4` · 56.584 s · 1080×1920 · 30 fps CFR · H.264 High · BT.709
**Measured (AAC in MP4):** −14.0 LUFS integrated (stereo), true peak −1.5 dBTP, LRA 2.2 LU**Mono fold-down:** −17.0 LUFS, true peak −1.5 dBTP
**Target:** −14.0 LUFS ±0.2 · TP ≤ −1.0 dBTP → PASS

## Voice
- Edge-TTS `en-US-AndrewNeural`, rate `−2%`, 12 lines (L1–L12).
- High-pass 85 Hz, +2 dB at 3 kHz, gentle compressor (2.5:1), RMS-normalised (+1 dB voice boost), then loudness-normalised with the full mix.

## Music (real licensed track, not synthesised)
- **“Ramp It Up”** by **Ahjay Stelino** · Mixkit Stock Music Free License (mixkit.co).
- Source file: `audio/music/Ramp-It-Up_69.mp3` (Mixkit asset 69).
- Measured **119.82 BPM** · beat **0.50075 s** · excerpt starts at **18.027 s**.
- The beat grid drives gap quantisation (half-beat grid 0.250 s), so scene starts land on musical beats.
- Fade in 0.35 s, fade out 1.4 s; side-chain ducking −20.0 dB under speech, −15.0 dB in gaps (voice stays well above the bed).

## SFX (CC0 library)
- **37 cues · 33 unique files**, all from `skills/sound-effects/sfx` (Kenney UI packs + Freesound CC0).
- Families used: `click/`, `ding/`, `glitch/`, `impact/`, `pop/`, `riser/`, `tick/`, `transition/`, `typing/`, `whoosh/`.
- Cues are locked to spoken words or scene starts (see `timeline.json` → `sfx_cues`; audit in `checks/cue_audit.txt`).
- No SFX or music was generated in code.

## Provenance
- Mix/master chain: `video/build_video.py` → `build/master.wav` → AAC 192 kbps, 48 kHz stereo.
- Loudness measured on the final MP4 with `ffmpeg ebur128=peak=true` (stereo + mono).
