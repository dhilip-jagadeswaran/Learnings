# Hooks, Faceless Visual Motion & Safe Zones

## Proven Faceless Hook Archetypes (`0.0–1.5s` Hook, `s1 <= 3.5s`)
Open inside the production contradiction or user pain so a **muted** viewer understands the stake in `< 1.5s`. Shift visual focus again by `<= 2.0s`, and finish `s1` within `<= 3.5s`. Never open with raw `/slash` path lists, study tips, or a 3-item summary TOC.
1. **Prod Failure / Paradox:** `"Deleted a 50 GB log — disk is STILL 100% full?"` (Frame 0: `df -h` red 100% alert + `rm app.log` strikethrough).
2. **Wrong Way vs Right Way Split:** `"Stop running grep on 10M lines."` (Frame 0: red slow bar vs locked green speed bar).
3. **Broken Assumption / Strikethrough:** `"Stop looking for C:\\ in Linux."` (`~~C:\\ D:\\~~` giant badge on Frame 0).
4. **Silent Failure / Gotcha:** `"Your custom script vanished after one apt upgrade?"`

## Visual Anchors Replacing a Talking Head (Target `1.5–2.5s`, Hard Max `3.0s`)
Shift the focal point every **1.5–2.5s** (`<= 3.0s` max static hold):
- **Camera Push & Punch-In:** Gentle continuous push **`1.00 → 1.04`** per scene; snappy **`1.00 → 1.08` (`120–180 ms` ease-out)** punch-in on Frame 0 and key reveals. Dim inactive cards only down to **`opacity: 0.45–0.50`** (`>= 1px #1E293B` border) so dark compression never crushes them.
- **3D Card Depth (`tilt3D`):** Apply active perspective tilt during card entrances (`deg` + `translateZ`).
- **Animated Cursor, SVG Wires & Packet Flight:** Animate a visible mouse cursor tapping nodes sequentially (`@bytebytego` pattern), draw **`>= 2px` (`2–3px`)** curved dashed SVG wires (`stroke-dashoffset`), and move glowing packet dots across nodes (`Dir → Inode → Blocks`).
- **Spotlight Terminal Typing:** High-DPI dark terminal (`Cascadia Code` / `JetBrains Mono`) typing 1 command at **`>= 22–24px`** (diagram/card body **`>= 24px`**, hook headlines **`>= 44–56px`**, colored badge weights **`>= 600`**) — never walls of tiny unreadable logs.
- **Red-to-Green State Flip & Progress Races:** Flip failing indicators (`EPERM` / `502`) to emerald (`OK` / `200`) or race dual progress bars with a ticking millisecond stopwatch.

## Instagram Geometry, Continuity & Contrast

### Reels (`1080×1920`, `30 fps` CFR)
- **Top HUD (`0–220 px`):** Keep minimal (`episode pill` + `@handle` only — **no** segmented running timer bars).
- **Safe Stage (`x: 76–940`, `y: 225–1225`):** Clears Instagram's right-side action rail (`x > 940`). Keep **critical `s1` / Feed-hook headlines at `y: 300–1225`** because centered `4:5` Feed auto-play crops to **`y: 285–1635`** (hiding `y < 285` and partially obscuring `y > 1380`).
- **Karaoke Caption Band (`y: 1245–1395`) & WCAG AAA Guard:** `3–4` word chunks (`font-weight >= 700` on neon colors to prevent OLED halation). Never render `#FFFFFF` text on solid `#F59E0B`: use `#070B14` dark backing pills with bright `#22D3EE`/`#F59E0B` active keywords, OR `#070B14` dark bold text inside solid `#22D3EE`/`#F59E0B` highlight pills. Never split intact CLI paths/flags across chunks.
- **Cover Continuity & Grid Crop (`1080×1920`, Center `1080×1080` at `y: 420–1500`):** Derive the custom Cover directly from Frame 0 (`y: 420–1225`) with subtle `@handle | PART X` at `y >= 435` so tapping from Profile/Explore has zero jarring visual jump and survives the `1:1` grid crop.

### Carousels (`1080×1350`, `4:5` Portrait)
- **Outer Margin Safe Zone (`920×1190`, `80px` left/right/top/bottom):** Clears Instagram's top-right `1/10` pill, bottom dots, AND horizontal `3:4` grid crop (`~34px/side`).
- **Slide 1 Core Focal Box (`920×1080`, `y: 135–1215`):** Place Slide 1's giant 4–9 word headline, highlight block, crisp `<svg>` diagram, and `Swipe →` badge inside `920×1080` so both `3:4` and `1:1` thumbnails read cleanly.
- **Readability & Mixed Media:** Card body **`>= 24–26px`** (`34–40px+` on minimal slides), **`<= 40` words/slide**, one `<svg>`/visual mechanism per slide; optionally include 1 looping `<= 15s` silent `1080×1350` motion slide + attach native IG music on publish for Reels-tab eligibility.

## Runtime & Seamless Loop Rules
- **Natural-Crisp Pace (`RATE = "+0%..+4%"`):** Short `8–12` word sentences (`~2.5 words/s`). Standard scene gaps **`0.14–0.20s`**, with **at most one** intentional **`0.30–0.35s`** micro-pause immediately before a benchmark finish or command reveal.
- **Target Durations:** **`15–30s`** (Prod Bug Paradox / Myth-Buster / Speed Race) or **`42–58s` (`<= 60s`)** (Single-Mechanism Deep Dive).
- **Seamless Loop Payoff (`s5` / final beat):** Resolve Frame 0's error (`$ lsof +L1` / `$ findmnt`) in `2.5–3.0s`, add DM-share CTA + continuous BGM groove that loops smoothly into `t=0.0s`.
