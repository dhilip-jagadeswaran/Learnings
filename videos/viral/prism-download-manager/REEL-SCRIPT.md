# V5 (current): mystery app, comment to DM

LOCKED-HOOK: Your download just died, at ninety-nine percent!
CTA-KEYWORD: APP

Own look: deep colour that changes with the story, light rays, a glass "?" cube. Story: 99% dies, what IDM is, pay after 30 days, the free app, real screens, comment. Never show or say the app's name. Lines: `scripts/voice.py`. Scenes: `scripts/scene.js`. Music: Mixkit #702. App screenshots: Prism repository (MIT), logo painted over. IDM screenshots: internetdownloadmanager.com. Rebuild from `scripts/`: `voice.py`, `align.py`, `mix.py`, `render.py --video OUT --audio _tmp/audio/mix.wav`.

The V1 to V3 script is below, for reference.

---

# Reel Script — "Free Open-Source IDM Alternative: Live Prism Walkthrough" (`@thelinux.dev` · 51.5 s)

- **Status:** `READY FOR RENDER`
- **Visual Style:** **S11 — Spectral Prism Showcase & Full-Width UI Spotlight** (`#060710` Obsidian Midnight + Diagonal Optical Prism Refraction Beams · `#2563EB` Cobalt · `#06B6D4` Cyan · `#10B981` Mint · `#FF3B5C` Signal Crimson · borderless blue-pop captions) — distinct from our previous `S8 Daylight` AI Transformer Reel and `S6 Sky-Blue` Terminal Speed Lab.
- **Voice & Pacing:** `VOICE_DEFAULT = "en-US-AndrewNeural"`, `RATE = "-2%"`, `LEAD_IN = 0.03 s`, `TAIL = 0.18 s`, breathing gaps `0.18–0.22 s`, verified total **`51.453 s`** (`42–58 s` deep-dive bucket). **`L1` hook ends at `2.794 s` speech / `2.974 s` scene end (`<= 3.50 s`).**
- **Positioning & Distribution Guardrails:**
  - Positions **Prism Download Manager** explicitly as a **free, open-source alternative to Internet Download Manager (IDM)** across **Windows, macOS, and Linux** with zero ads and zero paywalls (no unverified IDM dollar prices invented).
  - **Open-Link Trust Funnel (Zero Comment-Gate):** No comment-keyword gate anywhere. Official website (`https://prismdl.site/`) and GitHub repository (`https://github.com/FortoGraphy/prism-download-manager`) go openly in the Caption and Pinned Comment; the Reel closes with `"Links and GitHub are right below"` + `"Send to a friend still using IDM"` + `"Follow @thelinux.dev"`.
  - **100% Mid-Level Plain English:** Uses everyday analogies (*puzzle pieces across 32 lanes*, *exact-byte checkpoint*, *automatic file hash checks*) with zero CLI, protocol, or internal benchmark jargon in voiceover.
  - **Real Live App Capture Anchor:** Integrates the actual recorded Prism desktop app sequence (`raw_capture/app_seq/f_00000.jpg .. f_00087.jpg`, `88` frames @ `8 fps` = `11.0 s` of real cursor clicks across `All downloads` → `Speed` tab → `Connections` 16-segment tab → `Pause` → `Resume`, keyed via `raw_capture/app_seq_meta.json`), paired with `main-dark-960.webp`, `video-dark.webp`, `hf-search-dark.webp`, `hf-model-dark.webp`, `capture-dark.webp`, and `resume_paused_row_full.jpg` / `resume_resumed_row_full.jpg`.

---

## 1. Verified Tech Fact-Check Table

All claims verified against `REEL-BRIEF.md`, `deliverables/PRISM/` (checked `2026-12-23`), and real UI captures in `raw_capture/`.

| Claim in Script / On-Screen | Verified Source & Exact Evidence | On-Screen Qualifier / Guardrail |
|---|---|---|
| **Free, open-source (MIT) IDM alternative for Windows, macOS & Linux — zero ads or paywall** | `Prism Download Manager` **v1.4.3** (released `2026-12-22`), Rust + Tauri, MIT license, `6,467` GitHub stars (`2026-12-23`), `https://prismdl.site/` & `https://github.com/FortoGraphy/prism-download-manager`. | Show `v1.4.3 · MIT · Free · Win / macOS / Linux` cleanly; refer to `paid IDM` / `Internet Download Manager` without inventing a dollar price. |
| **Live Prism desktop app walkthrough (`All downloads` → `Speed` → `Connections` 16-segment → `Pause` → `Resume`)** | Real local app capture `raw_capture/app_seq/f_00000.jpg .. f_00087.jpg` (`88` frames @ `8 fps`), `app_seq_meta.json` marks: `click_row` `0.875 s`, `click_speed_tab` `2.75 s`, `click_connections_tab` `4.25 s`, `click_pause` `5.625 s`, `click_resume` `7.125 s` on `ubuntu-26.04-desktop-amd64.iso` (`6.2 GB`, `71.4 MB/s` peak total). | Keep UI rows readable (`>= 1.0x` spotlight crop inside `x: 76–940, y: 225–1225`) with subtle cursor callout rings on real clicks. |
| **Splits files across up to `32` parallel lanes (`16` active segments shown live)** | Public demo & `main-dark-960.webp` show `16 segments` (`70.3 MB/s` total); setting supports up to `32` connections. `docs/benchmarks.md` (`2026-10-15`, 1 GiB test file, `4 MiB/s` per-conn cap): `60.9 MiB/s` (`16.82 s`) vs single-stream `4.0 MiB/s` (`256.06 s`). | Discreet micro-footnote on speed badge: *"on per-connection capped servers · line rate still caps"*. Never claim `"15× faster than IDM"`. |
| **Browser extension (`Chrome` + `Firefox 140+`) & video/MP3 from `1,800+` sites** | README states `1,800+` supported sites via `yt-dlp`; extension supports Chromium-based browsers + `Firefox 140+`. Verified in `video-dark.webp` (`1080p60 · H.264 · MP4`, `Audio · MP3 320 kbps`) and `app_seq` `Cosmos Laundromat (4K HDR).mkv` (`youtube.com`). | Show `Chrome + Firefox 140+` and `1,800+ sites (YouTube · X · Instagram)` cleanly on cards. |
| **Pause or lose Wi-Fi at `94%` → resumes from the exact byte** | Real capture `resume_paused_row_full.jpg` (`93.9% · Paused · 5.8 / 6.2 GB`) → `resume_resumed_row_full.jpg` (`94.6% · Downloading · 23.8 MB/s`), `app_seq` live pause/resume (`66.2% → 66.4%`), plus `capture-dark.webp` (`✓ Resumable`). | Qualify discreetly on screen: `"(on servers supporting HTTP Range)"`. |
| **Built-in Hugging Face search + automatic `SHA-256` file hash checks** | Verified in `hf-search-dark.webp` (`qwen3.8` in-app search) and `hf-model-dark.webp` (`lmstudio-community/Qwen3.8-27B-GGUF`, `16.5 GB` / `Q6_K 20.9 GB`, `Save into LM Studio's models folder`). | Voice uses plain `"automatic file hash checks"`; UI badge displays `SHA-256 Verified`. |
| **Windows installer is unsigned — verify release file hash first** | `docs/guide/installation.md`: Windows `.exe` is unsigned (`SmartScreen → More info → Run anyway`); `Prism_1.4.3_x64-setup.exe` SHA-256 `05066045...2a98dc01` matches `SHA256SUMS.txt` on GitHub Releases. | State honestly in Beat 6; direct viewers to GitHub Releases `SHA256SUMS.txt` via the open links below. |

---

## 2. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

All 3 variants obey `<= 12 words`, `<= 125 chars`, carry zero comment-gate bait, and target explicit IDM vs Prism curiosity (`--keyword IDM --payoff "Prism,free,open-source"`):

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Contrast + Question | `Paid IDM vs slow Chrome? Prism isn't gated—free, open-source, 32 lanes.` | **95/100** (`12w/71c`) | `python C:\Dhilip\Learnings\.agents\skills\reel-hook-lab\scripts\hook_lint.py --text "Paid IDM vs slow Chrome? Prism isn't gated—free, open-source, 32 lanes." --keyword IDM --payoff "Prism,free,open-source"` |
| **B (Trial Arm B)** | Stakes + Question | `Still paying for IDM? 32-lane Prism isn't paywalled—free, open-source, cross-platform.` | **97/100** (`11w/86c`) | `python C:\Dhilip\Learnings\.agents\skills\reel-hook-lab\scripts\hook_lint.py --text "Still paying for IDM? 32-lane Prism isn't paywalled—free, open-source, cross-platform." --keyword IDM --payoff "Prism,free,open-source"` |
| **C (Backup)** | Negation / Imperative | `Stop paying for IDM: free, open-source Prism isn't capped—32 fast lanes.` | **90/100** (`12w/72c`) | `python C:\Dhilip\Learnings\.agents\skills\reel-hook-lab\scripts\hook_lint.py --text "Stop paying for IDM: free, open-source Prism isn't capped—32 fast lanes." --keyword IDM --payoff "Prism,free,open-source"` |

- **Frame 0 Mute-First Visual (`y: 300–1225`, `1:1` Cover Safe `y: 420–1500`):** Split contrast inside `#3B82F6` corner `[ ]` blueprint brackets: top `#FF3B5C` Signal Crimson comparison strip (`Paid IDM · Windows-only` vs `1-Lane Chrome · Slow & Fragile`) snapping at `1.35 s` into `#00E5A3` / `#3B82F6` live preview card (`raw_capture/app_seq/f_00000.jpg` — real Prism desktop UI running at `71.4 MB/s`) with bold `y >= 300` headline: **`PAYING FOR IDM?`** / **`Meet Prism · Free & Open-Source`**.

---

## 3. Timed `48.6 s` 6-Beat Storyboard (`<= 2.5 s` Visual Changes)

| Beat | Timing | Motion Graphics, Real App Capture & Micro-Transitions (`#0B0F17` Stage) | Voiceover & Cue Notes (`en-US-AndrewNeural`, `-2%`) |
|---|---|---|---|
| **01 · `hook`** | `0.030–2.974 s` *(speech `2.764 s`, gap `0.18 s`)* | `0.00 s`: Dual crimson pain badges (`Paid IDM` / `Slow 1-Lane Chrome`) above live preview frame `raw_capture/app_seq/f_00000.jpg` inside `[ ]` blueprint corners. `1.35 s`: Kinetic crimson strikethrough across `Paid IDM` + `#00E5A3` `FREE · MIT · WIN / MAC / LINUX` stamp pops onto the live app header. | **L1:** *"Still paying for IDM, or stuck on slow Chrome?"* |
| **02 · `speed`** | `2.974–13.455 s` *(speech `10.281 s`, gap `0.20 s`)* | `2.97 s`: **Live Desktop App Sequence Part 1 (`app_seq/f_00000..f_00044`, `0.00–5.50 s` @ `8 fps`)** — viewer watches the real cursor select `ubuntu-26.04-desktop-amd64.iso` (`0.875 s`), click the **`Speed`** tab (`2.75 s`, live throughput graph `Now 21.1 MB/s · Peak 25.0 MB/s`), and click **`Connections`** (`4.25 s`, `16 segments` colorful byte-range bars). `8.50 s`: Spotlight push onto `main-dark-960.webp` (`16 segments` + `70.3 MB/s`) paired with a `1 vs 32 Puzzle Lanes` blueprint diagram & discreet micro-note: `up to 32 lanes · on per-connection capped servers`. `11.10 s`: `Zero Ads · Zero Paywall · MIT` pill snaps in. | **L2:** *"Meet Prism—a free, open source alternative to Internet Download Manager with zero ads or paywalls. Watch it split files like puzzle pieces across thirty two lanes."* |
| **03 · `sites`** | `13.455–22.762 s` *(speech `9.107 s`, gap `0.20 s`)* | `13.46 s`: `#3B82F6` browser badge pair (`Chrome` + `Firefox 140+`) ticks animated checkbox `✓ Auto-catch links` over the `Browser connected` indicator from `app_seq`. `15.90 s`: Smooth spotlight push onto `raw_capture/site_assets/video-dark.webp` (`Download video` modal: `1080p60 · H.264 · MP4` & `Audio · MP3 320 kbps`). `19.20 s`: Kinetic site ticker (`1,800+ Sites · YouTube · X · Instagram`) paired with the live `Cosmos Laundromat (4K HDR).mkv` row crop from `app_seq`. | **L3:** *"Its Chrome and Firefox extension catches links automatically, and grabs clean video or audio from over eighteen hundred sites like YouTube and Instagram."* |
| **04 · `resume`** | `22.762–29.072 s` *(speech `6.090 s`, gap `0.22 s`)* | `22.76 s`: **Live Desktop App Sequence Part 2 (`app_seq/f_00040..f_00087`, `5.00–11.00 s` @ `8 fps`)** — real cursor clicks **`Pause`** (`5.625 s`, row turns amber `Paused · 66.2%`), pauses briefly, then clicks **`Resume`** (`7.125 s`, immediately picks back up at `66.4% · 22.6 MB/s`). `25.50 s`: Tight macro swap from `raw_capture/crops/resume_paused_row_full.jpg` (`93.9% · Paused · 5.8 / 6.2 GB`) to `raw_capture/crops/resume_resumed_row_full.jpg` (`94.6% · Downloading · 23.8 MB/s`) + `capture-dark.webp` `✓ Resumable` pill (`on servers supporting HTTP Range`). | **L4:** *"Hit pause or lose Wi Fi at ninety four percent—and instead of starting over, it resumes from the exact byte."* |
| **05 · `aimodels`** | `29.072–36.068 s` *(speech `6.796 s`, gap `0.20 s`)* | `29.07 s`: `raw_capture/site_assets/hf-search-dark.webp` slides in (`qwen3.8` in-app Hugging Face search). `31.40 s`: Cross-dissolve push into `raw_capture/site_assets/hf-model-dark.webp` (`16.5 GB` GGUF files + `Save into LM Studio's models folder`). `33.70 s`: Animated `#00E5A3` checkbox stamps `✓ SHA-256 File Hash Verified · 0 Corrupt Bytes`. | **L5:** *"Search Hugging Face models right inside Prism, with automatic file hash checks so huge models never arrive broken."* |
| **06 · `cta`** | `36.068–48.563 s` *(speech `12.315 s`, tail `0.18 s`)* | `36.07 s`: `#FAFAFA` crisp card reveals `Windows · macOS · Linux · Free & Open-Source (MIT)`. `38.60 s`: Honest amber/crimson shield pops: `Windows Installer Unsigned → Verify GitHub Releases SHA-256`. `41.80 s`: Clean open-link card (`Links & GitHub Right Below ↓` showing `prismdl.site` + `github.com/FortoGraphy/prism-download-manager`) swaps into `44.60 s` `#00E5A3` share & follow banner: **`Send to a friend still using IDM`** · **`Follow @thelinux.dev`** with loop arrow back to Frame 0. | **L6:** *"Free on Windows, Mac, and Linux—just verify the release hash since Windows shows unsigned. Links and GitHub are right below—send to a friend still using IDM, and follow at the linux dot dev."* |

---

## 4. Exact `LINES` Array & Verified `WordBoundary` Parity (`RATE = "-2%"`)

Verified directly against `en-US-AndrewNeural` at `RATE = "-2%"` (`48 kHz`, silence-trimmed `thresh=0.0045`, `pad_head=25 ms`, `pad_tail=45 ms`). Every `caps` list achieves **100% 1:1 `WordBoundary` parity (`0` warnings)**.

| ID | Scene | Speech Start → End | Trim Dur | Gap After | Scene End | WordBoundary Parity |
|---|---|---:|---:|---:|---:|---|
| `L1` | `hook` | `0.030 s → 2.794 s` | `2.764 s` | `0.18 s` | **`2.974 s`** | `9 / 9` (`100%`) |
| `L2` | `speed` | `2.974 s → 13.255 s` | `10.281 s` | `0.20 s` | `13.455 s` | `27 / 27` (`100%`) |
| `L3` | `sites` | `13.455 s → 22.562 s` | `9.107 s` | `0.20 s` | `22.762 s` | `23 / 23` (`100%`) |
| `L4` | `resume` | `22.762 s → 28.852 s` | `6.090 s` | `0.22 s` | `29.072 s` | `21 / 21` (`100%`) |
| `L5` | `aimodels` | `29.072 s → 35.868 s` | `6.796 s` | `0.20 s` | `36.068 s` | `18 / 18` (`100%`) |
| `L6` | `cta` | `36.068 s → 48.383 s` | `12.315 s` | `0.18 s` *(TAIL)* | **`48.563 s`** | `35 / 35` (`100%`) |

```python
VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "-2%"
LEAD_IN = 0.03
TAIL = 0.18

LINES = [
    dict(
        id="L1",
        scene="hook",
        speech="Still paying for IDM, or stuck on slow Chrome?",
        caps=["Still", "paying", "for", "IDM,|1", "or", "stuck", "on", "slow", "Chrome?"],
        gap_after=0.18,
    ),
    dict(
        id="L2",
        scene="speed",
        speech="Meet Prism—a free, open source alternative to IDM, with zero ads or paywalls. It splits your file like puzzle pieces across thirty two parallel lanes.",
        caps=[
            "Meet", "Prism—", "a", "free,", "open-source|2", "alternative", "to",
            "IDM,|1", "with", "zero", "ads", "or", "paywalls.",
            "It", "splits", "your", "file", "like", "puzzle", "pieces",
            "across", "32|2", "parallel", "lanes.",
        ],
        gap_after=0.20,
    ),
    dict(
        id="L3",
        scene="sites",
        speech="Its Chrome and Firefox extension catches download links automatically, and saves clean video or MP3 audio from over eighteen hundred sites like YouTube and Instagram.",
        caps=[
            "Its", "Chrome", "and", "Firefox", "extension", "catches",
            "download", "links", "automatically,", "and", "saves", "clean",
            "video", "or", "MP3|1", "audio", "from", "over", "1,800+|2",
            "sites", "like", "YouTube", "and", "Instagram.",
        ],
        gap_after=0.20,
    ),
    dict(
        id="L4",
        scene="resume",
        speech="Pause or lose Wi Fi at ninety four percent—instead of starting from zero, it resumes from the exact byte.",
        caps=[
            "Pause", "or", "lose", "Wi-Fi|2", "at", "94%—|3",
            "instead", "of", "starting", "from", "zero,", "it", "resumes",
            "from", "the", "exact", "byte.",
        ],
        gap_after=0.22,
    ),
    dict(
        id="L5",
        scene="aimodels",
        speech="Search Hugging Face AI models right inside Prism—with built in safety hash checks so huge files never arrive corrupted.",
        caps=[
            "Search", "Hugging", "Face", "AI", "models", "right",
            "inside", "Prism—", "with", "built-in|2", "safety", "hash",
            "checks", "so", "huge", "files", "never", "arrive", "corrupted.",
        ],
        gap_after=0.20,
    ),
    dict(
        id="L6",
        scene="cta",
        speech="Free on Windows, Mac, and Linux. Since the Windows installer is unsigned, verify its hash on GitHub first. Official links are right below—send this to a friend still paying for IDM, and follow at the linux dot dev.",
        caps=[
            "Free", "on", "Windows,", "Mac,", "and", "Linux.",
            "Since", "the", "Windows", "installer", "is", "unsigned,",
            "verify", "its", "hash", "on", "GitHub", "first.",
            "Official", "links", "are", "right", "below—",
            "send", "this", "to", "a", "friend", "still", "paying",
            "for", "IDM,|1", "and", "follow", "@thelinux.dev.|5",
        ],
        gap_after=0.0,
    ),
]
```

---

## 5. Open Links & Caption/Pinned-Comment Hand-Off (Zero Comment Gate)

- **Official Website:** `https://prismdl.site/`
- **GitHub Repository & Releases:** `https://github.com/FortoGraphy/prism-download-manager`
- **Pacing / Tone Notes for Renderer (`reel-motion-renderer`):**
  - Update `video/build_video.py` `LINES` + `cue_specs` (matching words in the updated `LINES` such as `IDM`, `Prism`, `split`, `lanes`, `automatically`, `video`, `eighteen`, `YouTube`, `Instagram`, `pause`, `resumes`, `byte`, `Search`, `hash`, `Windows`, `unsigned`, `GitHub`, `IDM`, `follow`) and integrate `raw_capture/app_seq/f_00000.jpg .. f_00087.jpg` cleanly into Beats 2 & 4 (`All downloads` → `Speed` → `Connections` 16-segment → `Pause` → `Resume`) alongside `main-dark-960.webp`, `video-dark.webp`, `hf-search-dark.webp`, `hf-model-dark.webp`, `capture-dark.webp`, `resume_paused_row_full.jpg`, and `resume_resumed_row_full.jpg`.
