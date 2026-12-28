# Master Video & Carousel Style Reference (`@thelinuxdev`)

A reusable **100% faceless** technical content playbook powered by our installed
skills (`insta-viral-tech-reels`, `hyperframes`, `hyperframes-registry`,
`style-sampling`, `media-use`, `reverse-any-video`, `remotion-best-practices`, `ffmpeg-video-editor`) and synced with `insta-viral-tech-reels`.

> **Golden Rule:** Never ship two consecutive Reels in the same visual grammar,
> never open with raw `/paths` or a 3-item table of contents, and never hold a
> static frame longer than **3.0 seconds** (`1.5–2.5s` target cadence).
> **Exception:** [Education Studio](./education-studio/README.md) series keep one look and run 55 to 70 s.

> **Artifact retention:** once a video is verified and delivered, keep only the
> final MP4, the cover PNG, the source build files (HTML/JS/CSS/`build_video.py`),
> the docs/scripts and the small metadata (`timeline.json`, `line_starts.npy`).
> Delete frames, previews, QA screenshots, audio stems and intermediate WAVs -
> they are regenerable and can be hundreds of MB per video.

---

## 1. Faceless Algorithm, Contrast & Encoding Backbone

- **Gatekeeper Signals:**
  - **3-Second Skip Rate (`< 35%` target, `< 45%` healthy, `> 40%` triggers rewrite):** Open at `0.0–1.5s` on a prod failure, `100%` alert, or `3–6` word paradox (`y: 300–1225` so `4:5` Feed auto-play `y: 285–1635` never slices top headlines), shift focus by `<= 2.0s`, and keep **`s1 <= 3.5s`**.
  - **Watch Time & Loops:** Either **`15–30s`** (Myth-Buster / Paradox / Speed Race) or **`42–58s` (`<= 60s`)** (Single-Mechanism Deep Dive). End with a `2.5–3s` payoff looping back to Frame 0.
  - **Sends per Reach & Saves:** Always include a relatable `"Send to a teammate who..."` line and copy-pasteable CLI fix.
- **Narration Speed & Pauses:** `RATE = "+0%..+4%"`, `8–12` word sentences, `gap_after = 0.14–0.20s` (max one `0.30–0.35s` punchline beat pause before a key reveal).
- **Safe Stage, Typography & Contrast:**
  - Safe stage: `x: 76–940, y: 225–1225` (critical `s1` hooks `y >= 300`); no top timer bar; dimmed cards `opacity >= 0.45`; `>= 2px` SVG strokes; `>= 24px` card labels; `>= 22–24px` terminal text; `>= 44–56px` hook headlines; `1.5–2%` dark noise dither against `#070B14` banding (`#08050F` reserved for `S9`).
  - Karaoke bar (`y: 1245–1395`): `font-weight >= 700` (OLED halation guard), `#070B14` text on solid `#22D3EE`/`#F59E0B` pills OR `#070B14` dark backing pill + bright active keyword (**never** white text on solid `#F59E0B`).
  - Cover Continuity (`1080×1920`, grid crops to `3:4`, `y: 240–1680`; text safest in `y: 420–1250`): derive directly from Frame 0 (`y: 420–1225`).
- **Delivery Encoding (`libx264` + `48 kHz AAC`):**
  - `1080×1920`, `30 fps` CFR, `libx264 -preset slow -crf 18 -maxrate 10M -bufsize 20M -g 60 -keyint_min 30 -sc_threshold 0 -aq-mode 3`, filter `scale=1080:1920:in_range=full:out_color_matrix=bt709:out_range=tv,noise=alls=1.5:allf=t,format=yuv420p,setsar=1`, `-pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart`.
- **Audio Chain:** Voice `85 Hz` HPF, `+2 dB @ 3 kHz`, `2.5:1` comp; BGM `1.8 kHz` LPF ducked RMS-relative **`-18 to -21 dB` below voice** (`-12 to -14 dB` gaps, `80ms/350ms`); cue-locked `(scene_id, cue_key)` SFX + `200–400 Hz` sub-harmonics; two-pass `loudnorm` (`I=-14:TP=-1.5:LRA=4` pre-AAC → verified **`-14.0 LUFS` ± 0.2**, **`<= -1.0 dBTP`**, `LRA <= 3.0 LU`).
- **Carousels (`1080×1350`, `4:5` Portrait):** `80px` safety margins (`920×1190` usable area; keep Slide 1 core headline + `<svg>` + `Swipe →` inside **`920×1080`**, `y: 135–1215`, surviving both `3:4` grid crop and `1:1` previews), Slides 2–3 standalone re-entry hooks, copy-paste CLI Slide 9, DM-share Slide 10, attach subtle native IG music for **Reels tab** indexing.
- **SEO & Funnel:** `<= 125`-char Line-1 hook + `300–800+` body, `<= 5` hashtags total (caption + comments), Display Name keywords, 3 Pinned Posts, Story share (preview uncovered), pinned comment to the next part, Trial Reels (`1–3/day`, 24h eval).

---

## 2. Rotatable Visual Style Catalog (Pick a Different Style Each Video)

| ID | Style Name | Palette & Grid Background | Visual Grammar & Animations | Best Topics |
|---|---|---|---|---|
| **S1** | **Spatial Split + Inverted Tree** | `#10B981` Emerald · Square blueprint grid (`48px`) | Misconception vs truth strikethrough, curved SVG tree draw, glowing packet hop, mount overlay | Architectures, hierarchies, mounting, monolith vs microservices |
| **S2** | **Asymmetric Bento + Pointer Map** | `#A78BFA` Violet · Dot matrix (`30px`) | Modular Bento cards, animated pointer wires, red partition wall block, live `df -i` race bars | Data structures, memory/inodes, pointers, DB indexes, caching |
| **S3** | **Layered Stack + Symlink Morph** | `#22D3EE` Cyan · Diagonal `45°` hatch grid | Legacy-vs-modern split stack, morphing symlink rows, `initramfs` bridge, 3-lane `$PATH` rail | Migrations, UsrMerge, container layers, HTTP/TLS/network stacks |
| **S4** | **Lifecycle Stepper Pipeline** | `#F59E0B` Amber · Radial dot grid (`32px`) | Numbered chronological chain (`1→2→3→4`) with active camera push + stage cards | Boot chains, request lifecycles, CI/CD, auth flows, query plans |
| **S5** | **Dual Resource Gauge + Recovery Trace** | `#F43F5E` Crimson · Crosshair grid (`36px`) | Animated RAM bar gauges, `1777` EPERM shield flash, animated SVG crash → orphan recovery trace | RAM vs SSD, quotas/limits, locking, crash recovery, trade-offs |
| **S6** | **Live Terminal + Kernel Driver Panels** | `#38BDF8` Sky Blue · Terminal grid (`42px`) | Spotlighted multi-line `$` terminal typing with color-highlighted IDs + animated driver router below | CLI deep-dives, `/dev`/`/proc`/`/sys`, networking (`tcpdump`/`ss`), debugging |
| **S7** | **Code Gutter + Agent Flow Rail** | `#22D3EE` + `#F59E0B` Cyan/Amber · Carbon grid | Left-gutter animated Python/TS highlights, handoff flow rails, red→green guardrails | AI agents, SDK walkthroughs, clean code patterns, FastAPI/backend |
| **S8** | **Editorial Motion / Split Comparison** | Custom per topic (Pro templates via `hyperframes`) | Collage/data charts (`hyperframes-registry`), 3D/camera moves, or `❌ Wrong Way vs ✅ Right Way` | History of tech, system design deep-dives, benchmarks, myth-busters |
| **S9** | **Byte Conveyor + Benchmark Race** | `#E879F9` Fuchsia + `#22D3EE` Cyan · Fuchsia grid on `#08050F` | Artifact changing containers row-by-row, 3D isometric chip, byte-packet flight, live registers/progress race | Compilation pipelines, build systems, serialization, CLI speed comparisons |
| **S10** | **Cinema Hardware Teardown** | `#09090B` Matte Studio Carbon · `#D4FF00` Volt Lime · `#FF2E54` Signal Crimson · `#121216` Anodized Panels (`Franklin Gothic Heavy` / `Demi` + `Cascadia Mono`, zero CAD grid) | Real studio hardware/UI cutouts (`bsod_pc`, `laptop_bay`, transparent `nvme_ssd`, `win_setup`), continuous 3D camera orbit, deterministic `#fxParticles` depth field, animated probe impact & laser wipe sweep, 25 cue-locked CC0 SFX (`-19.5 dB` RMS ducking) | Hardware rescues, real-world fixes, SSD/boot troubleshooting, live Linux flexibility showcases |
| **S11** | **Spectral Prism Showcase & Full-Width UI Spotlight** | Deep dark studio stage + optical prism refraction rays · Electric/Spectral Blue pop accents (no boxy HUD/capsules) | Full-width live desktop app capture (`app_seq` + real UI tabs), animated optical prism light rays, borderless blue-pop captions | Open-source app & desktop tool showcases, live UI walkthroughs, IDM/browser alternatives |

### Style S10 Recipe Summary (Reusable Blueprint for Future Viral Hardware & Real-World Fixes)
- **Zero Grid Repetition:** Pure `#09090B` matte carbon studio + moving overhead radial softbox + 44 deterministic 3D volumetric particles (`requestAnimationFrame`-free, time-driven in `window.renderAt(t)`).
- **Fonts:** `'Franklin Gothic Heavy'` headlines (`-0.025em` tracking), `'Franklin Gothic Demi'` captions/UI, `'Cascadia Mono'` commands/HUD.
- **Visual Assets + 3D Depth:** Pair bespoke dark-studio hardware PNGs (`#080C12`/`#09090B` feathered with radial masks + flood-filled transparent cutouts for moving components like `nvme_ssd.png`) with continuous 3D `perspective(1500px)` drift so no element stays static `> 1.5s`.
- **Caption Pill Contrast (WCAG AAA):** `#121216` (`92%` alpha) rounded bar + `#27272A` hairline; `#09090B` ink on `#D4FF00` active pill; `#09090B` on `#FAFAFA` `.mono` commands; `#FAFAFA` on `#990D2B` warning pills.
- **Sound Design (`sound-effects`):** Mix 20–25 cue-locked CC0 `.ogg` recordings (`glitch`, `impact`, `typing`, `riser`, `whoosh`, `ding`, `pop`) `33–80 ms` ahead of word hits over an RMS-ducked `1800 Hz` low-passed bed (`-19.5 dB` under speech, `-13.0 dB` in gaps, `80 ms / 350 ms`).
- **Full `S10` Reference Spec:** [s10-cinema-hardware-teardown.md](.agents/skills/insta-viral-tech-reels/references/s10-cinema-hardware-teardown.md) (proven project: `C:\Dhilip\Learnings\linux-rescue-ssd-wipe\video\`).

---

## 3. Rotation Log (Never Repeat Back-to-Back!)

| Project / Video | Style Used | Next Recommended Style |
|---|---|---|
| Google ADK (`Google-ADK-Explainer-IG.mp4`) | **S7** (Code Gutter + Agent Flow Rail) | **S1** |
| Linux Series — Parts 1–6 | **S1 → S2 → S3 → S4 → S5 → S6** | **S9** or **S8** |
| **How C Becomes Bytes** (`Hello-C-Compilation-Explainer.mp4`) | **S9** (Byte Conveyor Pipeline) | **S8** or **S10** |
| **BSOD Even On Installer USB? 3 Linux Commands** (`Linux-SSD-Rescue-Explainer.mp4`) | **S10** (Cinema Hardware Teardown) · SFX: Heavy impacts + Kenney tactical + cyber bed | **S8** or **S11** |
| **AI Never Thinks: 50,000 Score Your Word (42.5s)** (`AI-Next-Token-Visualizer-Explainer-Liam.mp4`) | **S8** (Daylight Editorial Live-UI Zoom · `70->90` Modern Arc · `en-CA-LiamNeural` `+0%` Track A Clarity EQ) · Music: **Mixkit #634 ("Your Breath")** + 28 CC0 SFX | **S11** or **S6** |
| **Stop Paying for IDM: Meet Free Prism (51.5s)** (`Prism-Download-Manager-Reel.mp4`) | **S11** (Spectral Prism Showcase: live `app_seq` + IDM 6.38 contrast + borderless blue-pop captions) · Music: **Mixkit #702 ("Pop 09")** + Freesound/Digital CC0 SFX rotation | **S3** or **S4** |
| **The Pocket Agent: OpenCode + OpenTunnel (57.6s)** (`OpenCode-Pocket-Agent-Reel.mp4`) | **S8** (Daylight Editorial Split Comparison: cream paper, PC/phone panes, top progress bar, official OpenCode Mobile/Terminal/Desktop captures, `opencode pair --remote` terminal, blind-TLS diagram, numbered install end card) · Music: **Mixkit #69 ("Ramp It Up", 119.82 BPM)** + 37 CC0 SFX cues | **S11** or **S6** |
| **How Linux Boots** (`videos/education/linux-boot`, 94.5s, `Linux-Boot-V3.mp4`) | **S4** (Lifecycle Stepper Pipeline, calm 3D: 6-step boot rail, black stage, sentence-case headlines, `en-CA-LiamNeural` body `-6%`) | **S6** or **S11** |
| **Install Linux Without a USB Stick** (`videos/viral/linux-no-usb`, about 46s, `Linux-No-USB-Reel.mp4`) | Custom bold-colour 3D (two backgrounds only: yellow story, blue PC; problem-to-trick story; `en-CA-LiamNeural` hook `+8%`, body `-6%`; words appear as spoken) | **S6** or **S11** |
| **Mystery free IDM alternative, V5** (`videos/viral/prism-download-manager`, 49s, `Prism-Download-Manager-Reel-V5.mp4`) | Custom story-colour 3D (deep colour with light rays, glass "?" cube, real screens of both tools, hidden app name; `en-US-AndrewNeural`, hook `+6%`) · Music: **Mixkit #702** · 2.4k+ on day one · see `viral-app-reel-playbook.md` | anything with a new look and hero object |

---

## 4. Next Faceless Series Roadmap (`@thelinuxdev`)
1. **Modern Rust/Linux CLI Speed Races (`S8` → `S6` → `S3` → `S2`):** `grep` vs `rg` (`22s` Benchmark Race), `pip` vs `uv`, `du` vs `ncdu` / `fd`. High DM shares + fast Trial Reel hooks.
2. **3 AM Prod Outages & Request Lifecycle (`S4` → `S5` → `S6` → `S8`):** 0-to-100 Request Lifecycle (`502`/`504`), Deleted Log Still Full (`lsof +L1`), Port Exhaustion (`ss -s`), `kill -9` vs `SIGTERM`.
3. **Docker, Python & AI Infra Traps (`S3` → `S7` → `S2`):** 1.8 GB Docker multi-stage slimming, Async FastAPI/Agent event-loop freeze, Local LLM KV-Cache OOM.
