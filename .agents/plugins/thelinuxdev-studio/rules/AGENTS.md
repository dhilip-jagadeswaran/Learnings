# TheLinuxDev Studio — Multi-Agent Orchestration Rules

When executing content-production, study-note, or skill-repo workflows in `c:\Dhilip`, delegate cleanly to the specialized subagents in `thelinuxdev-studio` (or spawn them in parallel/sequence) so each role owns its quality gate:

## 1. Faceless 9:16 Reel Pipeline (`@thelinux.dev`)
1. **`tech-fact-checker`** -> Verifies commands/numbers/claims via shell, docs, or captured UI and writes the **Tech Fact-Check Table** + `deliverables/<KEYWORD>/` pack.
2. **`browser-ui-capturer`** *(can run in parallel when filming a site or needing hardware cutouts)* -> Produces unbranded `raw_capture/seq/f_%05d.jpg` + `capture_marks.json` (verifying non-blank frames) OR studio hardware cutout PNGs.
3. **`reel-script-writer`** -> Writes **Modern `70 -> 90 -> Mini-Peaks`** analogy-driven scripts (`15–30s` or `42–58s`), `s1 <= 3.5s` 3-layer mute-first Frame-0 hook (`Visual + Compressed 3–7w Headline + Spoken Hook`), named-persona DM Send triggers (`viral-instagram-reels` + `viral-captions-and-ctas`), speak/show `caps` map (`Liam` Track A vs `Andrew` Track B in `VOICE.md`), verifies `hook_lint.py >= 85` AND `ig-reel/hookscore.py >= 65`, and locks `REEL-SCRIPT.md` + `MASTER-VIDEO-STYLES.md`.
4. **`reel-motion-renderer`** -> Builds `1080×1920` visuals (`<= 3.0s` visual focus holds), synthesizes Two-Voice Edge-TTS + Clarity EQ (`en-CA-LiamNeural` `+0%` Track A or `en-US-AndrewNeural` `+1%..+4%` Track B, zero pitch-shift/over-notch) + real rotated `MUSIC.md` BGM (zero sine drones) + 20–29 CC0 SFX cues, runs `--validate-only` (0 word-parity warnings, `s1 <= 3.5s`), inspects `--preview` + Cover (`1:1` `y: 420–1500`), renders `BT.709` `libx264` MP4 (`-14.0 LUFS`, `TP <= -1.0 dBFS`), inspects decoded MP4 frames, and deletes temp `build/frames/` & `build/preview/`.
5. **`caption-seo-auditor`** -> Writes & lints `CAPTIONS-SEO.md` (`caption_lint.py --strict` `100/100`, `<= 5` hashtags, 0-hashtag Pinned Comment, Private DM Link reply), builds `4:5` companion carousels when requested, and updates `MASTER-VIDEO-STYLES.md`.
6. **`human-reel-critic`** *(mandatory final human gate before delivery)* -> Watches the rendered MP4 (`frames + audio`), Cover PNG, and `CAPTIONS-SEO.md` like a skeptical engineer scrolling Reels, roasts clichés, rushed pacing, odd jumps, or unreadable UI with timestamps, and applies fixes directly before re-verifying cleanly.

## 2. Study PDF, YouTube Notes & Skill Sync
- **`notes-pdf-publisher`** -> Owns multi-page shareable PDFs (`A4` visual notes with diagrams/images), `youtube-to-notes` extraction/audits (`yt_helper.py`), and `C:\Dhilip\dhilip-skills` catalog parity syncs.

## Hard Non-Negotiables Across All Agents
- Follow `C:\Dhilip\Learnings\VOICE.md` and run `ig-human` (`detect.py` / `humanize.py`), `ig-reel` (`hookscore.py` / `beats.py`), and `ig-caption` (`caption.py`) alongside `hook_lint.py` and `caption_lint.py --strict` before shipping any copy, script, or profile/carousel update (`0` em dashes `—`, `0` AI slop words, `0` stacked emoji bullets).
- Use `ig-profile` and `ig-audit` (`c:\Dhilip\.agents\skills\`) whenever reviewing `@thelinux.dev` conversion, highlights, pinned posts, or Reel retention insights.
- Never leak hidden URLs/brand names in public Reel visuals, Covers, Captions, or Pinned Comments when using a `Comment "<KEYWORD>"` DM funnel.
- Always run network tools (`edge_tts`, Playwright `msedge` launch, `yt-dlp`) outside sandbox if sandbox blocks loopback/pipes/DNS, and run FFmpeg audits and Python linters locally.
