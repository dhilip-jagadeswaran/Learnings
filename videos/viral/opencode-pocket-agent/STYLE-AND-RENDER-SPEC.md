# Style & Render Spec — OpenCode Pocket Agent (`videos/viral/`)

Reference specification preserved alongside captions and Drive links so the visual style, pacing, voice, and audio chain can be reused cleanly without keeping heavy intermediates.

## Format & Delivery
- **Final Output:** `OpenCode-Pocket-Agent-Reel.mp4` (`13.5 MB`, uploaded to Google Drive) + `OpenCode-Pocket-Agent-Cover.png`
- **Spec:** `56.584 s` · `1080×1920` (`9:16`) · `30 fps` CFR · `H.264 High` · `yuv420p` · `BT.709` (`tv` range) · `AAC 192 kbps 48 kHz stereo`
- **Measured Loudness:** `-14.0 LUFS` integrated (stereo), `-1.5 dBTP` true peak, `2.2 LU` LRA (`-17.0 LUFS` mono fold-down)

## Voice & Audio Chain
- **Voice:** Edge-TTS `en-US-AndrewNeural`, rate `-2%`, 12 lines (`L1–L12`), `0` word-parity warnings
- **Voice Processing:** `highpass=85 Hz`, `+2 dB @ 3 kHz`, `2.5:1` compressor, RMS-normalised (`+1 dB` voice boost)
- **Music Bed:** *"Ramp It Up"* by Ahjay Stelino (Mixkit Free License, asset `#69`, `Ramp-It-Up_69.mp3`)
  - Measured `119.82 BPM` (beat `0.50075 s`, half-beat grid `0.25037 s`), excerpt starts at `18.027 s`
  - Ducking: `-20.0 dB` under speech, `-15.0 dB` in gaps (`0.35 s` fade in, `1.4 s` fade out)
- **SFX:** `37` cue-locked CC0 SFX cues (`33` unique files) from `skills/sound-effects/sfx` (`click`, `ding`, `glitch`, `impact`, `pop`, `riser`, `tick`, `transition`, `typing`, `whoosh`)

## Scene Structure (`56.584 s`)
1. `hook` (`0.03–2.54 s`) — *"YOUR PC STAYS HOME"* (`2.51 s`)
2. `what` (`2.75–13.97 s`) — *"WHAT IS OPENCODE"* (`11.21 s`)
3. `features` (`14.27–18.90 s`) — *"WHAT IT DOES"* (`4.63 s`)
4. `connect` (`19.28–23.73 s`) — *"CONNECTS ANY HARNESS"* (`4.45 s`)
5. `pivot` (`24.04–28.29 s`) — *"LEAVE THE DESK?"* (`4.26 s`)
6. `pair` (`28.29–39.09 s`) — *"PAIR IN ONE COMMAND"* (`10.79 s`)
7. Closing CTA + payoff (`39.09–56.58 s`)

## Reproduce / Render Pipeline
- Source code kept under `scripts/render/`: `build_video.py`, `index.html`, `styles.css`, `app.js`, `timeline.js`, `timeline.json`, `QA-REPORT.md`, `SOUND.md`, `CREDITS.txt`
- Engine: `HTML + Playwright + Edge-TTS -> build/master.wav -> FFmpeg BT.709 libx264`
- Drive link replaces local `.mp4` inside `DRIVE-LINK.txt` after verified upload.
