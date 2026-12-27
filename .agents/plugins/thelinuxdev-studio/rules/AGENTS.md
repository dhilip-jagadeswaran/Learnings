# TheLinuxDev Studio — Multi-Agent Orchestration Rules

When executing content-production, study-note, or skill-repo workflows in this workspace (`Learnings`), delegate cleanly to the specialized subagents in `thelinuxdev-studio` (or spawn them in parallel/sequence) so each role owns its quality gate:

## 1. Faceless 9:16 Reel Pipeline (`@thelinux.dev`)
1. **`tech-fact-checker`** -> Verifies commands/numbers/claims via shell, docs, or captured UI and writes the **Tech Fact-Check Table** + `deliverables/<KEYWORD>/` pack.
2. **`browser-ui-capturer`** *(can run in parallel when filming a site or needing hardware cutouts)* -> Produces unbranded `scripts/_tmp/raw_capture/seq/f_%05d.jpg` + `capture_marks.json` (verifying non-blank frames) OR studio hardware cutout PNGs.
3. **`reel-script-writer`** -> Uses `videos/.agents/skills/reel-hook-lab/SKILL.md` (Story Loop `Stakes -> Big Question -> True Head Fake -> Cascading Re-Hooks` + 6 Levers + ESL Clarity) inside **Modern `70 -> 90 -> Mini-Peaks`** scripts (`15–30s` or `42–58s`), `s1 <= 3.5s` 3-layer mute-first Frame-0 hook, named-persona DM Send triggers, speak/show `caps` map (`Liam` Track A vs `Andrew` Track B in `videos/VOICE.md`), verifies `hook_lint.py >= 85` AND `hookscore.py >= 65`, and locks `REEL-SCRIPT.md` + `videos/MASTER-VIDEO-STYLES.md`.
4. **`reel-motion-renderer`** -> Builds `1080×1920` visuals (`20:9` mobile-safe `64px` horizontal margins, `92%` linear viewport scale, `<= 3.0s` focus holds), synthesizes Two-Voice Edge-TTS + Clarity EQ (`en-CA-LiamNeural` `+0%` Track A or `en-US-AndrewNeural` `+1%..+4%` Track B) + rotated `MUSIC.md` BGM (zero sine drones) + 20–29 CC0 SFX cues, runs `--validate-only`, inspects `--preview` + Cover (`1:1` `y: 445–1465`), renders `BT.709` `libx264` MP4 (`-14.0 LUFS`, `TP <= -1.0 dBFS`), inspects decoded MP4 frames, and keeps intermediates in `scripts/_tmp/`.
5. **`caption-seo-auditor`** -> Uses `videos/.agents/skills/instagram-viral-captions/SKILL.md` to write & lint `CAPTIONS-SEO.md` (`caption_lint.py --strict` `100/100`, `caption.py`, `<= 5` hashtags, 0-hashtag Pinned Comment, Track A Learning vs Track B Viral), builds `4:5` companion carousels (`insta-viral-tech-reels/references/carousel/guide.md`), and updates `videos/MASTER-VIDEO-STYLES.md`.
6. **`human-reel-critic`** *(mandatory final human gate before delivery)* -> Watches the rendered MP4 (`frames + audio`), Cover PNG, and `CAPTIONS-SEO.md` like a skeptical engineer scrolling Reels, runs `detect.py` + `beats.py` + `caption.py` + Story Loop Skip-Point audit, roasts flaws with timestamps, and applies fixes directly.
7. **Two-Track Archival & Sync (`videos/FOLDER-STANDARD.md`):**
   - **`videos/education/<slug>/`:** Keep `REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, `cheatsheet.md`, `notes/` (Markdown, diagrams, PDFs, examples), `scripts/` source, Cover PNG, and `DRIVE-LINK.txt`.
   - **`videos/viral/<slug>/`:** Keep `REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, `STYLE-AND-RENDER-SPEC.md`, Cover PNG, `deliverables/`, and `DRIVE-LINK.txt` *(delete `scripts/` once approved done)*.
   - Upload final `.mp4` + Cover PNG to Google Drive `thelinuxdev-videos/<track>/<slug>/` (`thelinux.dev1804@gmail.com`), replace local `.mp4` with `DRIVE-LINK.txt`, wipe `scripts/_tmp/` when approved done, and push lightweight updates to GitHub.

**Finish gate (hard stop, all agents):** no video is finished, and none is uploaded, until `python3 videos/video_tool.py check <slug> --track <education|viral>` prints `FINISH GATE PASSED`. Any later edit to the script, caption or MP4 needs a new run. Never edit `QA-GATE.json`, weaken a check or use `--force`; only the user can accept a failure.

## 2. Study PDF, YouTube Notes & Skill Sync
- **`notes-pdf-publisher`** -> Owns multi-page shareable PDFs (`A4` visual notes with diagrams/images), `youtube-to-notes` extraction/audits (`yt_helper.py`), and `dhilip-skills` catalog parity syncs.

## Hard Non-Negotiables Across All Agents
- Follow `videos/VOICE.md` and run `.agents/skills/ig-human/` (`detect.py` / `humanize.py`), `videos/.agents/skills/reel-hook-lab/scripts/` (`hook_lint.py`, `hookscore.py`, `beats.py`), and `videos/.agents/skills/instagram-viral-captions/scripts/` (`caption_lint.py --strict`, `caption.py`) before shipping any copy (`0` em dashes `—`, `0` AI slop words, `0` stacked emoji bullets).
- Use `videos/.agents/skills/ig-growth/references/profile.md` and `videos/.agents/skills/reel-analytics-loop/` (`references/ig-audit.md`, `retention-audit.md`, `channel-formula.md`) whenever reviewing `@thelinux.dev` insights.
- Never leak hidden URLs/brand names in public Reel visuals, Covers, Captions, or Pinned Comments when using a `Comment "<KEYWORD>"` DM funnel.
- Always run network tools (`edge_tts`, Playwright browser launch, `yt-dlp`) outside sandbox if sandbox blocks loopback/pipes/DNS, and run FFmpeg audits and Python linters locally.

## Calm beginner explainers (override)

For "how X works" reels for beginners, every agent follows `videos/.agents/skills/insta-viral-tech-reels/references/calm-explainer-playbook.md`; it overrides the runtime, pacing, motion and music rules above and in the agent profiles. To build one from code, start at `references/new-video-checklist.md` in the same skill.
