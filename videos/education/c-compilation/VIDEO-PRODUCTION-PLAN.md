# How C Becomes Bytes — Video Production Plan (`@thelinux.dev`)

One deep-dive teaching Reel (**60–70 s**, clean beginner-friendly pace) that
shows what `gcc hello.c` actually does on Linux — from C source to ELF to the
bytes the CPU fetches — and clears up `.hex` / `.exe` confusion.

---

## 1. Deliverables

| Deliverable | Path | Status |
|---|---|---|
| Final Reel (1080×1920, 30 fps, H.264 + AAC) | `video/Hello-C-Compilation-Explainer.mp4` | ✅ 67.70 s · 23.2 MB |
| Cover / thumbnail still | `video/Hello-C-Compilation-Cover.png` | ✅ rendered via `renderCover()` |
| Deterministic scene engine | `video/index.html`, `video/styles.css`, `video/app.js`, `video/timeline.js` | ✅ |
| Build pipeline (TTS → timeline → audio → frames → encode) | `video/build_video.py` | ✅ |
| Script & frame-accurate beat sheet | `REEL-SCRIPTS.md` | ✅ |
| Style blueprint (S9) | `STYLE-BLUEPRINT.md` | ✅ |
| Captions / SEO / pinned comment / alt text | `CAPTIONS-SEO.md` | ✅ |
| Study notes (4 chapters) | `notes/01`–`notes/04` | ✅ |
| Runnable examples + build scripts | `examples/`, `scripts/` | ✅ |
| Quick reference | `README.md`, `cheatsheet.md` | ✅ |

---

## 2. Technical Specification (as built and measured)

| Property | Target | Measured / Actual |
|---|---|---|
| Resolution | 1080×1920 (9:16) | 1080×1920, SAR 1:1 |
| Frame rate | 30 fps | 30 fps, 2031 frames |
| Duration | 60–70 s | **67.70 s** |
| Video codec | H.264 High@4.1, yuv420p, bt709, faststart | h264 (High), yuv420p (tv), bt709, `+faststart` |
| Video bitrate / quality | ~2–3 Mbps CRF 17, presets slow | 2675 kb/s video, CRF 17, subtle 1.5% dark dither |
| Audio codec | AAC-LC 48 kHz stereo 192 kbps | aac (LC), 48 kHz, stereo, 195 kb/s |
| Loudness | −14 LUFS integrated, −1 dBTP | **−14.06 LUFS, −1.49 dBTP** (loudnorm on final MP4) |
| Voice | `en-US-AndrewNeural`, `rate="-3%"`, one continuous pass + `0.28s` scene breathers | same; 153 words, 153/153 boundaries matched |
| Captions | word-synced karaoke, safe `y: 1246–1486` | measured 1270–1462, auto `.long` on 5 lines |
| Layout QA | no clipped text / stage overflow | 0 issues across ~330 sampled times |

---

## 3. Production Pipeline (`video/build_video.py`)

```
LINES[] (11 narration lines, captions with token|spoken_words)
   │
   ├─ 1. TTS  ── ONE edge_tts pass over the whole script (joined with spaces)
   │            voice en-US-AndrewNeural, rate="+0%", boundary="WordBoundary"
   │            → build/audio/narration.mp3 + narration.json (167 word boundaries)
   │              (continuous prosody + natural sentence pauses, no per-line resets)
   │
   ├─ 2. Timeline ── decoded stream placed so word 1 starts at LEAD_IN = 0.38 s;
   │            boundaries mapped sequentially onto the 11 caption lines;
   │            scene starts = first word of scene − 0.24 s; total = last word
   │            + 1.45 s hold → build/timeline.json + video/timeline.js
   │
   ├─ 3. Audio ── voice bus (HPF 85 Hz, +2 dB shelf @ 3 kHz, compressor)
   │            + subtle short room ambience (RT60 0.26 s, 7.5% wet, scipy FFT)
   │            + synth_music(): 120 BPM sub/kick/hat/pad bed in NumPy
   │            → sidechain duck 0.55 (pauses) ↔ 0.21 (speech)
   │            → premaster.wav → two-pass loudnorm → build/master.wav (−14.0 LUFS)
   │
   ├─ 4. Frames ── Playwright (channel="msedge", 1080×1920 DPR 1)
   │            page.evaluate("window.renderAt(t)") per frame → JPEG q93
   │            → build/frames/f_00000.jpg … f_02039.jpg (≈85 ms/frame, ~3 min)
   │
   ├─ 5. Cover ── page.evaluate("window.renderCover()") → Hello-C-Compilation-Cover.png
   │
   └─ 6. Encode ── ffmpeg (imageio_ffmpeg binary)
                -framerate 30 -i f_%05d.jpg -i master.wav
                libx264 high@4.1 crf 17 slow, yuv420p bt709, g=60
                aac 192k 48k, -movflags +faststart -shortest → *.mp4
```

> **Voice naturalness (added after first review):** the first cut synthesized
> each line separately and stitched them with fixed gaps at `rate="-3%"`, which
> read as slow and "AI-choppy". Now the full script is voiced in a single pass
> with `en-US-AndrewNeural` at natural rate — measured against candidates for
> duration and pitch dynamism — plus a faint room tail. Pass `--force-tts` to
> regenerate `build/audio/narration.*` after editing `LINES`, `VOICE_DEFAULT`
> or `RATE`.

### CLI flags (for re-runs)

```powershell
cd C:\Dhilip\Learnings\c-compilation\video
python build_video.py                  # full rebuild (reuses cached TTS/audio)
python build_video.py --force-tts      # regenerate all narration audio + timings
python build_video.py --audio-only     # TTS + timeline + master mix only
python build_video.py --preview "2.2,16.4,55.3"   # still frames in build/preview/
python build_video.py --keep-frames    # keep JPEG frames after encode
python build_video.py --no-cover       # skip cover render
```

### Determinism contract (`app.js`)

* `window.__ready === true` once fonts + layout are ready.
* `window.renderAt(t)` sets every animated property from `t` alone (no
  `Date.now()`, no CSS transitions, no `requestAnimationFrame` state).
* `window.TIMELINE` exposes scene/line/beat times; beat lookups use
  `wtWord(lineId, word)` (spoken word → `t0`) so visuals land on the voice.

---

## 4. Schedule & Sequencing (what happened, in order)

1. **Scope & facts** — target audience (beginners coming from "it compiles to
   bytes, right?"), fact set for x86-64 GCC 13 + glibc 2.39, `.hex`/`.exe`
   clarifications. Exact numbers on screen are labelled representative.
2. **Script** — 11 lines / 167 words drafted for a clear, unhurried voice, then
   time-checked by TTS to land in 60–70 s.
3. **Visual system** — S9 palette and scene storyboard (`STYLE-BLUEPRINT.md`);
   footer/timeline removed from the engine; 3D chip, conveyor, memory board and
   CPU workbench built in HTML/CSS.
4. **First render pass** — previews at 27 timestamps, followed by a Playwright
   layout scan across the full timeline (out-of-stage + clipped-text checks).
   Fixed: preprocess source panel, compile input card, link `libc` card
   overflow, execute panel clipping, `DECODE` field wrap.
5. **Voice revision** — replaced per-line stitching + `-3%` rate with one
   continuous `en-US-AndrewNeural` pass at `+0%` + faint room ambience; rebuilt
   word-level timeline from the single stream; retimed terminal typing and the
   decode→call→syscall phase split to the new pauses; fixed acronym lookups
   (`hello.s`, `a.out`, `ELF`) with a caption-token helper `wtTok()`.
6. **Final render** — full 2040-frame render, cover, encode, loudness check.
7. **Docs** — script sheet, blueprint, this plan, SEO pack, master rotation log.

---

## 5. QA Checklist

- [x] Duration 67.70 s (inside 60–70 s, calm beginner pace)
- [x] 1080×1920 · 30 fps · 2031 frames · Frame `0.00s` instant visible hook
- [x] One continuous narration pass (`-3%` rate + `0.28s` scene breathers), 153/153 word boundaries mapped
- [x] AAC 48 kHz stereo · −14.06 LUFS · −1.49 dBTP on the **final MP4**, plus cue-locked SFX & bass harmonics
- [x] 11 narration lines, every caption token syncs to its spoken word
- [x] Beat triggers verified against `timeline.json` (`#include`, `hello.s`,
      `a.out`, `ELF`, `write`, `decode`, `execute`, `Hello,`)
- [x] No footer timeline / scene counter anywhere
- [x] Layout scan clean (0 clipped text boxes, 0 stage overshoots)
- [x] Cover rendered from the same engine
- [x] Cover + final-MP4 frames visually inspected at 12 timestamps
- [x] Every visual is authored in this project (no external assets)

---

## 6. Reuse for Future Episodes

Clone `c-compilation/video/` as the starting point for the next `@thelinux.dev`
Reel, then: swap `LINES[]` narration + captions → replace scene sections in
`index.html` / `app.js` → set a fresh palette from a new style row in
`MASTER-VIDEO-STYLES.md` (do not repeat S9 back-to-back). Keep the brand
backbone (HUD, caption zone, end-card structure, −14 LUFS mix, 1080×1920 spec).
