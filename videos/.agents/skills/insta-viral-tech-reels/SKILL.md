---
name: insta-viral-tech-reels
description: >-
  End-to-end playbook for creating viral 100% faceless Instagram Reels and
  Carousels for tech, Linux, AI, and developer channels (such as @thelinuxdev).
  Use when creating or upgrading a tech Reel, 9:16 explainer, Reels cover image,
  educational Carousel deck, Google/IG SEO caption, or pre-publish audit
  covering 3s Skip Rate, DM Shares, Saves, pacing, SFX, BT.709/libx264 delivery,
  and broadcast audio loudness (-14.0 LUFS). Also for calm beginner "how it
  works" explainers, cover design and cover alt text, planning or ending a
  multi-part Reel series, and turning a Reel into an Instagram or LinkedIn
  carousel.
---

# Viral Instagram Faceless Tech Reels & Carousels

Build high-retention `9:16` faceless developer Reels and `4:5` educational
Carousels engineered for Instagram's 2025–2026 ranking signals: **3-second Skip
Rate (`< 35%`, `< 45%` healthy, `> 40%` triggers rewrite)**, **Watch Time /
seamless loops**, **Sends per Reach (DM shares)**, **Saves**, and **Comment-to-DM
velocity**.

## Stack Selection & Handoff Contract

### Universal Project Layout, Two-Track Storage & Drive Archival (`FOLDER-STANDARD.md`)
Every project lives under `videos/education/<slug>/` or `videos/viral/<slug>/`. Target Google Drive root: **`thelinuxdev-videos/`** (`thelinux.dev1804@gmail.com`). Never commit `.mp4`, `.wav`, or intermediates to Git:
- **`education/<slug>/` (Learning Series):** Keep `REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, `cheatsheet.md`, `DRIVE-LINK.txt`, **all `notes/`** (Markdown, diagrams, posters, exported PDFs, examples), **all `scripts/` source** (`.py/.html/.css/.js`), and Cover PNG (`video/*-Cover*.png`). Upload `.mp4` + Cover PNG to `thelinuxdev-videos/education/<slug>/`, then replace local `.mp4` with `DRIVE-LINK.txt`.
- **`viral/<slug>/` (Viral Discovery / Tool Reels):** Keep `REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, **`STYLE-AND-RENDER-SPEC.md`** (exact style ID, voice, BGM, SFX, render specs), `DRIVE-LINK.txt`, Cover PNG (`video/*-Cover*.png`), and `deliverables/` (if any). Build scripts can stay local only (no upload needed). Upload `.mp4` + Cover PNG to `thelinuxdev-videos/viral/<slug>/`, then replace local `.mp4` with `DRIVE-LINK.txt`.
- **Intermediates & Cleanup:** Store ALL generated intermediates (`raw_capture/`, `audio/`, `frames/`, `preview/`, `*.wav`, `tts_*.mp3`) inside `scripts/_tmp/`. Only after the user confirms *"done, no more changes"*, wipe `scripts/_tmp/`.
- **Master Subagent Pipeline:** (1) `tech-fact-checker` -> (2) `browser-ui-capturer` (if needed) -> (3) `reel-script-writer` (`reel-hook-lab` hub) -> (4) `reel-motion-renderer` (render + Cover + audit) -> (5) `caption-seo-auditor` (`instagram-viral-captions` hub) -> (6) `human-reel-critic` (mandatory final watch-test) -> (7) Drive upload + `DRIVE-LINK.txt` + GitHub sync (`Learnings` & `dhilip-skills`).

Pick the rendering engine once during Step 0 (never mix uncalibrated defaults):
- **Default (`S1–S7, S9` — CLI, Linux, code, architecture series):** `HTML + Playwright + edge_tts` driven by [script-blueprints.md](./references/script-blueprints.md), handed off to `ffmpeg-video-editor` (or Windows PowerShell `ffmpeg` commands in [banks-and-validation.md](./references/banks-and-validation.md)) for audio ducking, two-pass `loudnorm`, `BT.709` color muxing, and atomic `*.rendering.mp4 -> *.mp4` rename.
- **Motion / Chart / 3D / Remix (`S8`, `reverse-any-video`, `style-sampling`):** Read `hyperframes` + `hyperframes-registry`. Override HyperFrames' default `1920×1080` to **`1080×1920`**, skip its 3-storyline pause once your `insta-viral-tech-reels` blueprint is locked, enforce `@thelinuxdev` stage (`x: 76–940, y: 225–1225`) & caption band (`y: 1245–1395`), obey `<template>` / `window.__timelines`, and finalize audio/colorspace via `ffmpeg-video-editor`.
- **React / Element Packs (`remotion-best-practices`):** Use its create, markup, captions and elements guides locked to `1080×1920`, `30 fps`, `libx264 BT.709 tv`, matching the same stage/caption safe zones, then master audio to `-14.0 LUFS`.
- **Artifact Handoff Interface:** Renderers output `video_silent.mp4` (`1080×1920`, `30 fps` CFR), `voice.wav` (`48 kHz` stereo), `bgm.wav`, and `sfx_cues.json` → FFmpeg mastering pipeline outputs delivery MP4.

---

## Viral app and tool reels: read this first

For a "free app that replaces a paid one" or any comment-to-DM tool reel, follow [viral-app-reel-playbook.md](./references/viral-app-reel-playbook.md). It is built from the Prism V5 reel, and its story, look, motion and ending rules override the defaults below.

## Calm beginner explainers: read this first

For a "how X works" reel aimed at beginners, follow [calm-explainer-playbook.md](./references/calm-explainer-playbook.md). Its runtime, motion, caps and voice rules override the faster defaults below.

Starting a new code-drawn video: follow [new-video-checklist.md](./references/new-video-checklist.md).

## Guides for one part of the job

- Cover image or cover variants: [cover-design.md](./references/cover-design.md)
- Multi-part series, part-to-part CTAs, finale: [series-architect.md](./references/series-architect.md)
- Instagram or LinkedIn carousel: [carousel/guide.md](./references/carousel/guide.md)

## Workflow

### 0. Scope, Runtime, Visual & Audio Style Rotation
- **Runtime discipline:** Either **`15–30s`** (Prod Bug Paradox / Flag Myth-Buster / CLI Benchmark Race) OR **`42–58s` (`<= 60s`)** (Single-Mechanism Deep Dive). Never bloat into `70–95s` multi-topic dumps or vague `30–42s` pacing. Exception: a step-by-step explainer on one topic may run `90–95s` (see the calm explainer playbook).
- **Visual & Audio Rotation:** Consult [video-style-rotation.md](./references/video-style-rotation.md) and `MASTER-VIDEO-STYLES.md` (if absent in another repo, maintain a local `.reel-rotation.json` log) — never repeat a visual style ID, color mood, **music bed track, or SFX take palette** back-to-back. Rotate distinct BGM genres/tempos (`MUSIC.md` / CC0 stems) and distinct SFX takes (`fs-*` vs `kenney-*` from `sound-effects/sfx/`) per Reel.

### 0.5. Technical Fact-Check & Deliverable Folder (Resource-First Gate)
- **Verify every claim first:** Execute commands in a real shell / inspect `man`/official docs before scripting. Ban unmeasured speed claims (`"14x faster"` without measured run or cited benchmark) and include accurate qualifiers (`"on one filesystem"`, `"many modern distros"`, `"not guaranteed"`). Use universal paths (`/etc/hosts`, `/mnt/usb`, `photo.png`) — never personal host paths.
- **Build deliverable pack:** Create `deliverables/<KEYWORD>/` containing `cheatsheet.md`, verified runnable snippets (`commands.sh` / `Dockerfile.slim`), and a 1-page summary before batch-rendering so Comment-to-DM fulfills immediately.

### 1. Faceless Hook & 70->90 Modern Story Loop Arc (`s1 <= 3.5s`)
- **Modern Retention Curve (`70 -> 90 -> Stacked Mini-Peaks`) + `story-loop`:** Never open on slow 5-act buildup (`intro -> rising action`) or raw `/paths`, study tips, or 3-card TOCs. Run every script through **Story Loop (`story-loop`) + Six Levers (`storytelling-hooks`)**: (1) **The Stakes** (who to root for, concrete risk, clock at `0.0s` = `70/100` tension), (2) **The Big Question** (one crisp curiosity loop spiking to `90/100` by `5–10s`), (3) **The Head Fake** (true, short `A -> B` expectation snap opening a fresh question), and (4) **The Re-Hook** (open the next loop before closing the last one every `1.5–2.5s` until payoff; run a Skip-Point audit to delete warm-up fluff and dead-end closes).
- **3-Layer Mute-First Hook (`0.0–1.5s`, `viral-hooks`):** Roughly `85%` watch muted, so align all 3 layers simultaneously inside `y: 300–1225` (clears `4:5` Feed crop `y: 285–1635`):
  1. **Visual layer:** Live contrast/failure state readable with sound off (plus focal shift `<= 2.0s`).
  2. **On-screen headline (`3–7` words):** Bold compressed stake that sharpens the voiceover instead of repeating it word-for-word.
  3. **Verbal hook (`5–10` words, `<= 3.5s`):** Lead with the highest-stakes noun/number (`Proof`, `Case`, `Path`, `Restart`, `Turnaround` from DesireHooks + `viral-hooks` archetypes).
- **Beat Blueprint & Formula Banks:** Draft short `6–12` word spoken clauses (~`2.5 words/sec`) using [script-blueprints.md](./references/script-blueprints.md) (`20s`, `45s`, `55s` timelines) and [banks-and-validation.md](./references/banks-and-validation.md). End with a `2.5–3s` payoff solving Frame 0 + named-persona DM-share hook + verbal/audio bridge looping back into `t=0.0s`.

### 2. TTS Synthesis & Word-Timestamp Lock (Run BEFORE Graphics)
- **Two-Voice Separation & Clarity EQ (`VOICE.md`):** Use `en-CA-LiamNeural` (`RATE = "+0%"`, `PITCH = "+0Hz"`, `highpass=115`, `-2.5 dB @ 200Hz`, `+2.4 dB @ 3.2kHz`, `lowpass=10500`) for Track A conceptual explainers (`AI`/`DSA`/`OS`), and keep `en-US-AndrewNeural` (`RATE = "+1%..+4%"`, `PITCH = "+0Hz"`, `highpass=110`, `-1.8 dB @ 210Hz`, `+2.2 dB @ 3.2kHz`) separate for Track B fast command/hardware fixes. Never pitch-shift (`+20Hz`) or use steep narrow well/shout notches (`-5.8 dB @ 185Hz`). Keep `gap_after = 0.14–0.24s`, allowing **at most one** `0.28–0.35s` beat pause before a punchline, paired with **`global-storytelling-reels`** plain international English.
- **Caption token normalization:** Spell out symbols via a reversible `tts_map` (`"eye-node" -> "inode"`, `"L-S dash L, I" -> "ls -li"`), re-merge tokens into intact paths/flags while preserving trailing punctuation outside the merge (never split paths across lines), and inspect outputs cleanly.
- **Cue-locked SFX timestamps:** Bind SFX strictly to `(scene_id, cue_key)` word timestamps (`33–100 ms` ahead of visual hits). Ban global single-letter substring matching (`"M"`, `"D"`, `"L"`).

### 3. Build 9:16 Motion Graphics & Cover (`1080×1920`, `30 fps`)
- **Safe stage & HUD (Desktop + 20:9 Mobile Safe):** Top HUD at **`y: 108–142`** (clears IG mobile top `< Reels / Friends` header) with **`>= 64px` horizontal inset (`x: 64–1016`, `952px` safe width)** so tall `20:9` phone `object-fit: cover` crops never clip left/right badges, headings, or browser corners without shrinking cards small. Keep critical stage content inside `x: 64–1016, y: 146–1095` (linear scale viewport proportionally ~`92%`!). Center karaoke bar inside **`x: 115–945` (`max-width: 810px`, `y: 1120–1360`)** so captions look centered while clearing left phone crop and IG's right-rail icons (`x > 920`).
- **Anti-static faceless motion:** Target a visual focal transition every **`1.5–2.5s` (hard max `3.0s` static hold)**: animated mouse cursor, glowing packet flight, SVG wire draw (`stroke-dashoffset`), active `tilt3D()`, spotlighted typing (`>= 22–24px`), camera push (`1.00 → 1.04`, `1.00 → 1.08` punch-in), or red→green flips. Dimmed cards keep `opacity >= 0.45`.
- **Compression & WCAG guards:** Apply `>= 24px` card labels, `>= 2px` SVG strokes, `>= 600` weight on colored labels (`>= 700` on neon karaoke captions to prevent OLED halation), `1.5–2%` dark background dither, SVG `<g>` lockstep with target cards, and WCAG AAA caption pills (`#070B14` text on solid `#22D3EE`/`#F59E0B` pills, or `#070B14` backing pill + bright keyword — **never** `#FFFFFF` on solid `#F59E0B`).
- **Cover Continuity & Dual Safe-Zone:** Derive the `1080×1920` cover directly from Frame 0 (`y: 300–1225`) with all giant hook text, `@handle | PART X` badge, and mini-visual inside **`y: 420–1500` (`1:1` profile grid center)** so zero jump occurs when tapped.
- **10-Slide Educational Carousels (`1080×1350` `4:5`):** `80px` outer horizontal/vertical safety margins (`920×1190` usable area; keep Slide 1 core title + `<svg>` inside `920×1080`, `y: 135–1215`, with clear `Swipe →` cue). Make Slides 2 & 3 standalone re-entry hooks (24–48h IG re-serving), put real `<svg>` diagrams/contrasts on Slides 4–8 (`>= 24–26px` body, `<= 40` words/slide), add a copy-pasteable CLI cheatsheet on Slide 9, and pair Save + DM-Share + Comment CTA on Slide 10. Never use AI cartoon/slop memes.

### 4. Audio Mastering & IG-Ready Video Encoding
- **Audio DSP chain:** Voice `highpass=f=85`, `+2 dB @ 3 kHz`, `2.5:1` compressor (`48 kHz` stereo). BGM low-passed at `1.8 kHz`, ducked relative to voice RMS (`-18 to -21 dB` below voice during speech; `-12 to -14 dB` in gaps; `80ms` attack / `350ms` release). Layer `200–400 Hz` sub-harmonics + `150 Hz` HPF on `whoosh` + `2–5 kHz` snap on keyboard foley for phone speakers. Two-pass EBU R128 `loudnorm` targeting **`-14.0 LUFS` ± 0.2**, **`TP <= -1.5 dBTP` pre-AAC** (`<= -1.0 dBTP` final), `LRA <= 3.0 LU`.
- **Video encode flags (BT.709 matrix fix + compression guard):** Render atomically (`*.rendering.mp4 -> *.mp4`) using **`libx264 -preset slow -crf 18 -maxrate 10M -bufsize 20M -g 60 -keyint_min 30 -sc_threshold 0 -aq-mode 3 -r 30 -fps_mode cfr`**, filter `-vf "scale=1080:1920:in_range=full:out_color_matrix=bt709:out_range=tv,noise=alls=1.5:allf=t,format=yuv420p,setsar=1"`, `-pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart`. Keep `<= 60s` Reels around `15–50 MB`.

### 5. Pre-Render Sanity, Media Verification & Companion Skill Gates
- **Companion quality chain (`Learnings/videos/.agents/skills/` & absorbed `references/`):** Validate every new Reel/Carousel before rendering/publishing using the canonical hubs:
  - `reel-hook-lab` (`scripts/hook_lint.py`, `scripts/hookscore.py`, `scripts/beats.py`, `references/story-loop.md`, `references/storytelling-levers.md`, `references/viral-hooks/`, `references/global-esl-clarity.md`) for Story Loop `70->90` arcs, Skip-Point audits, ESL clarity, 3-layer muted hooks, and Trial-Reel A/B variants;
  - `instagram-viral-captions` (`scripts/caption_lint.py --strict`, `scripts/caption.py`, `references/viral-captions-and-ctas/assets/bait-check.md`) + [references/viral-instagram-reels/references/sends-playbook.md](./references/viral-instagram-reels/references/sends-playbook.md) enforcing `<= 5` hashtags, `<= 125`-char fold, named-persona Send triggers, and `<= 3` emojis;
  - `tts-pronunciation` (`references/lexicon.md`) for speak/show token maps before TTS synthesis;
  - `tech-fact-check` for primary-source command/version claim tables;
  - [cover-design.md](./references/cover-design.md) (with `titles-and-thumbnails`) for the `3:4` grid crop (`y: 240–1680`) and `360px` squint-test compliance;
  - [series-architect.md](./references/series-architect.md), [carousel-narratives.md](./references/carousel/carousel-narratives.md), `tech-booster-research` (`scripts/swipe.py`, `references/trend-radar.md`), and `reel-analytics-loop` (`scripts/reel_log.py`, `references/retention-audit.md`, `references/channel-formula.md`, `references/ig-audit.md`) for multi-part arcs, carousel narratives, outlier mining, zone diagnosis, and 24h/72h KPI logging;
  - Local pattern archives inside this skill: [references/faceless-patterns/](./references/faceless-patterns/references/PATTERNS.md), [references/viral-instagram-reels/](./references/viral-instagram-reels/SKILL.md), and [references/viral-short-form/](./references/viral-short-form/SKILL.md).
- **Pre-render Python gate:** Run `python scripts/preflight_check.py <part_dir>` before Playwright rendering to enforce `RATE`, `gap_after`, `s1`, duration, token merges, contrast, and Blueprint SVG markers.
- **Post-render media audit:** Run `ffprobe` + `ebur128` verification commands in [banks-and-validation.md](./references/banks-and-validation.md); inspect extracted decoded PNGs at `t=0.0s` (silent Feed/Cover legibility at `360px` width), midpoint (`<= 3.0s` static check + caption clearance), and `t=end-0.5s` (loop continuity).
- **Series, Keyword & Grid Check:** Confirm `PART X` continuity (same series name; pinned comment to the next part), unique `"<KEYWORD>"` across active DM triggers matching `deliverables/<KEYWORD>/`, and distinct thumbnail alternation against the previous 2 posts in the 3-column grid.

### 6. SEO Package, Publishing, Trial Reels & 24h/72h KPI Loop
- **Caption + Meta:** Line 1 `<= 125 chars` (`<= 12` words, keyword early for `...more` fold + Google SERP), `300–800+` char searchable body (zero raw Markdown backticks), 3-line Save rule, DM-Share line (`"📤 Send this to..."`), `Follow @handle & Comment "<KEYWORD>"`, **`<= 5` hashtags total (caption + comments combined)**, **Pinned Comment** (0 hashtags), **Alt Text**, and **3 IG Topics**. Keep Search Engine Indexing enabled on Public Creator/Business accounts.
- **Publish & Amplify:** Default Reels to **Original Audio** (voice + SFX; optional `1–5%` trending bed) with zero third-party watermarks; attach subtle native IG music on **Carousels** for Reels-tab indexing; stay active 30–60m replying (`> 3–4` words) and repost to Stories without covering the preview; use **Link a Reel** / Collabs cleanly; follow ManyChat/Meta API & Trial Reel (`1–3/day`, 24h eval before 72h graduation) rules and diagnose performance via the **24h/72h KPI Tree** in [audio-and-seo.md](./references/audio-and-seo.md).

## Rendering lessons

Before writing or changing a render script, read [render-learnings.md](./references/render-learnings.md): deterministic frames, parallel encode, pre-render checks, audio mix.
