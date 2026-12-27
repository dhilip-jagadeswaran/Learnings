# Style `S10` — Cinema Hardware Teardown (`@thelinux.dev` Master Viral Spec)

Proven reference implementation: `C:\Dhilip\Learnings\linux-rescue-ssd-wipe\video\` (`27.82 s`, `1080×1920`, `30 fps CFR`, `libx264 bt709`, `-14.0 LUFS`).

---

## 1. Visual Theme (Zero Grid / Zero Teal-Cyan Overlap)
- **Canvas Ground (`--bg`):** `#09090B` Matte Studio Carbon (no CAD grid, no corner crosshairs, no CRT scanlines)
- **Lighting:** Overhead drifting radial softbox cone (`rgba(255,250,240,0.06)`) + warm crimson/volt rim washes + `44` deterministic 3D volumetric particles (`#fxParticles` canvas driven inside `renderAt(t)` with zero `requestAnimationFrame` loops)
- **Surfaces:** `#121216` (`--surface`), `#0E0E12` (`--term`), hairlines `#27272A` (`--border`) / `#3F3F46` (`--border-hi`)
- **Palette:**
  - `--volt`: `#D4FF00` (primary action, lock-on highlights, `100% CLEAN` laser sweep, active word highlight)
  - `--crimson`: `#FF2E54` / `--crimson-fill`: `#990D2B` (BSOD frame, USB fail impact, hazard tape, pinned comments badge)
  - `--ink`: `#FAFAFA` | `--chrome`: `#D4D4D8` | `--muted`: `#A1A1AA`
- **Fonts (Windows-verified):**
  - Display Headlines (`--disp`): `'Franklin Gothic Heavy', 'Arial Black', sans-serif` (`letter-spacing: -0.025em`, `line-height: 0.96`)
  - Body / Captions (`--body`): `'Franklin Gothic Demi', 'Franklin Gothic Medium', sans-serif`
  - Terminal / HUD / Flags (`--mono`): `'Cascadia Mono', 'Lucida Console', monospace`

---

## 2. Exact Safe-Zone & Text Placement Architecture (`1080×1920`)
- **Top HUD (`y: 82–130 px`, `x: 72–1008 px`):** Live pulsing crimson dot + `HARDWARE RESCUE · 01` left; `@thelinux.dev` (`#D4FF00`) right.
- **Hero Stage (`#stage`, `y: 215–1235 px`, `x: 72–1008 px`, `perspective: 1500px`):**
  - Scene 1 Tag + Giant 2-Line Headline start cleanly at `y >= 240 px` (clears IG `4:5` Feed crop).
  - Central 3D Hardware Studio Frame (`~820–880 × 495–525 px`): real dark-studio renders feathered at edges (`radial-gradient` CSS mask into `#09090B`) + flood-filled transparent PNG hardware cutouts (e.g. moving NVMe SSD stick glinting and docking into motherboard slot).
  - Action Banner cleanly positioned immediately below hardware deck (`y: ~1100–1180 px`), zero overlap on images.
- **Anodized Caption Capsule (`#capWrap`, `y: 1252–1457 px`, `x: 72–1008 px`):**
  - Rounded `#121216` container (`92%` alpha, `1px solid #27272A`, `45px` font, 1–2 lines max).
  - Upcoming `#FAFAFA`, past `#A1A1AA`, active word `#09090B` on solid `#D4FF00` pill (or `#09090B` on `#FAFAFA` for `.mono` commands/handles).
- **1:1 Cover Center Crop (`y: 445–1465 px`):**
  - Giant `104px` headline with `#D4FF00` block highlight (`ZERO ADAPTERS.`), tilted Before→After real hardware triptych cards (`bsod_pc` → `laptop_bay + nvme_ssd`), `@thelinux.dev` + `#D4FF00` right pill (`COMMANDS BELOW ↓`).

---

## 3. Continuous 3D Motion Rules (No Static Holds `> 1.5s`)
1. Global `#stage` camera gently floats continuously across all `28s` (`translate3d` + `rotateY(±1.4deg)` + `rotateX(±1.0deg)`).
2. **Frame 0 (`t=0.00s`):** Scene 1 explicitly forced visible at `t=0` (`0%`), never black; USB probe impacts & triggers shockwave + red bounce by `0.65s`; bottom rescue banner flips by `<= 1.45s`.
3. **Hardware Docking:** Transparent PNG cutout hovers in `z=+105px` foreground, glides in a parabolic 3D curve (`translate3d` + pitch/roll match) directly into motherboard connector socket, then triggers `#D4FF00` reticle lock + live terminal toast.
4. **3-Command Terminal:** Continuous micro-orbit (`±2deg`), active `.cur` cursor blink (`2 Hz`), sequential numbered steps lighting up `#D4FF00` borders one by one, laser head (`#wpLaser`) sweeping red striped bar to `100% CLEAN`, and scrolling crimson hazard tape.
5. **Final CTA + Loop:** Staggered `translate3d` card entrance with cycling `#D4FF00` border glow, continuous button breathing (`scale`) + diagonal specular sheen, and final spoken/caption bridge (`"...and fix that..."`) flowing straight back into `t=0.00s`.

---

## 4. Viral Sound & Voice Chain (`sound-effects` + `ffmpeg-video-editor`)
- **Voice:** `en-US-AndrewNeural` at `RATE = "+4%"`, per-scene silence trim (`0.025s` head / `0.045s` tail) with tight `0.14–0.16s` inter-scene gaps (`0.14s` tail).
- **Voice DSP:** `highpass=f=85,equalizer=f=3000:width_type=q:w=1.2:g=2.0,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=60`, normalized to `0.118` RMS (`-18.56 dBFS`).
- **BGM Bed:** Warm minor studio chord pad with `200–400 Hz` harmonics, `highpass=f=55,lowpass=f=1800`, RMS-ducked **`-19.5 dB` below voice during speech** and **`-13.0 dB` in gaps** (`80 ms` attack / `350 ms` release).
- **Cue-Locked CC0 SFX (`c:\Dhilip\.agents\skills\sound-effects\sfx\`):** `25` `.ogg` cues (`glitch`, `impact`, `click`, `riser`, `whoosh`, `transition`, `typing`, `tick`, `ding`, `pop`) anchored `33–80 ms` ahead of exact word timestamps (`timeline.json`).
- **Final Loudness Target:** Two-pass `loudnorm=I=-14:TP=-1.5:LRA=4` -> verified `-14.0 LUFS`, `LRA <= 2.0 LU`, `TP <= -1.5 dBFS` on final muxed MP4.
