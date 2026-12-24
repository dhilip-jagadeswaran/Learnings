# Style & Render Spec — Prism Download Manager (`videos/viral/`)

Reference specification preserved alongside captions and Drive links so the `S11` Spectral Prism Showcase style, pacing, voice, and audio chain can be reused cleanly without keeping heavy intermediates.

## Style & Format
- **Style ID:** `S11 · Spectral Prism Showcase` (with official IDM UI screenshot comparison)
- **Final Output:** `Prism-Download-Manager-Reel.mp4` (`23.8 MB`, uploaded to Google Drive) + `Prism-Download-Manager-Cover.png`
- **Spec:** `51.452 s` · `1080×1920` (`9:16`) · `30 fps` CFR · `H.264` · `yuv420p` · `BT.709` (`tv` range) · `AAC 192 kbps 48 kHz stereo`

## Voice & Audio Chain
- **Voice:** Edge-TTS `en-US-AndrewNeural`, rate `-2%`, `0` word-parity warnings
- **Music Bed:** *"Pop 09"* by Grigoriy Nuzhny (Mixkit Free License, asset `#702`, `https://assets.mixkit.co/music/702/702.mp3`)
- **SFX:** CC0 1.0 Freesound & Kenney packs from `skills/sound-effects/sfx` (documented in `scripts/render/CREDITS.txt`)

## Scene Structure (`51.452 s`)
1. `hook` (`0.03–2.97 s`, `2.94 s`) — *"Still paying for IDM, or stuck on slow Chrome?"*
2. `speed` (`2.97–13.21 s`, `10.24 s`) — 32-lane download comparison
3. `sites` (`13.21–23.83 s`, `10.61 s`) — browser extensions & `yt-dlp` sites
4. `resume` (`23.83–30.14 s`, `6.32 s`) — crash/pause-safe resume at 94%
5. `aimodels` (`30.14–37.35 s`, `7.21 s`) — Hugging Face GGUF search + SHA-256
6. `cta` (`37.35–51.45 s`, `14.10 s`) — open-distribution CTA

## Reproduce / Render Pipeline
- Source code kept under `scripts/render/`: `build_video.py`, `index.html`, `styles.css`, `app.js`, `timeline.js`, `timeline.json`, `CREDITS.txt`
- Engine: `HTML + Playwright + Edge-TTS -> build/master.wav -> FFmpeg BT.709 libx264`
- Drive link replaces local `.mp4` inside `DRIVE-LINK.txt` after verified upload.
