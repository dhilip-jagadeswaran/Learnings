# @thelinuxdev Voice & Style Card

Single source of truth for spoken scripts, captions, pinned comments, replies, DM notes, and profile copy across `@thelinuxdev`.

## 1. Who Is Speaking & Who We Teach
- **Channel:** `@thelinuxdev` — faceless Linux, C systems, embedded hardware rescues, and practical AI/dev tool internals.
- **Audience:** Curious mid-level developers, students, and sysadmins in India (Tamil/Hindi/global English viewers) and worldwide.
- **Tone:** Direct, practical, calm teacher who has actually debugged the machine at midnight. Never hype-bro, never corporate marketing, never robotic lecture notes.

## 2. Locked Voice, Pace & Clarity Stack
- **Two-Voice Separation (`Andrew` kept separate):**
  - **Track A Conceptual & Beginner Explainers (`AI`, `DSA`, `OS Internals`):** `en-CA-LiamNeural` (`RATE = "+0%"`, `PITCH = "+0Hz"`, Microsoft Edge-TTS `WordBoundary` auto-sync). Verified in `ai-transformer-explainer/video-liam/AI-Next-Token-Visualizer-Explainer-Liam.mp4`.
  - **Track B Tool, Hardware Rescue & Command Reels:** `en-US-AndrewNeural` (`RATE = "+1%"` to `"+4%"`, `PITCH = "+0Hz"`), kept separate for punchy fast fixes.
- **Steady Instagram Pace (`155–168 WPM`):** Keep Liam at `"+0%"` (`~155 WPM`, `~34%` natural clause breathing pauses for ESL comprehension) and Andrew at `"+1%"` to `"+4%"` for rapid tool/hardware fixes. Outside the calm explainer below, never go slower than `"+0%"`.
- **Calm Beginner Explainer (overrides Track A pace; used for every Education Studio episode):** `en-CA-LiamNeural`, hook `+8%` `+6Hz`, body `-6%`. See `insta-viral-tech-reels/references/calm-explainer-playbook.md`.
- **Verified Zero-Huskiness Clarity EQ (Never Over-Notch or Pitch-Shift):**
  - **Liam Learning Preset:** `highpass=f=115,equalizer=f=200:width_type=h:width=160:g=-2.5,equalizer=f=3200:width_type=h:width=1400:g=2.4,lowpass=f=10500,acompressor=threshold=-18dB:ratio=2.3:attack=5:release=60` before `loudnorm=I=-14:TP=-1.5:LRA=4`.
  - **Andrew Tech Preset:** `highpass=f=110,equalizer=f=210:width_type=h:width=160:g=-1.8,equalizer=f=3200:width_type=h:width=1500:g=2.2` before `loudnorm=I=-14:TP=-1.5:LRA=4`.
  - **Hard Guardrail:** Never apply `pitch="+20Hz"` or deep narrow cuts/boosts (`-5.8 dB @ 185 Hz` + `+4.2 dB @ 375 Hz`), which create a split "girlish + broad male" timbre and hollow "speaking in a well" / "shouting" resonance.
  - **Track Mix Guardrail:** Keep BGM subtle behind voice (`-19.5 dB` under speech, `-13 dB` max in pauses) and avoid repetitive loud tonal synth beeps.
- **Universal international English (Write for the Ear):** Short `6–12` word spoken clauses with conversational 1-on-1 cues (*"Look at this..."*, *"Suppose we type..."*) instead of stiff essay prose. Swap US idioms (`"odds"`, `"underdogs"`, `"guessing blind"`, `"no-brainer"`, `"right off the bat"`, `"game changer"`) for plain clear words (`"chances"`, `"other choices"`, `"simple control dial"`).
- **Spoken TTS vs Caption Copy:**
  - In **spoken Reel TTS audio**, avoid slurred stacked contractions (`"isn't"`, `"shouldn't've"`) and spell numbers/symbols phonetically in `speech` (`"fifty thousand"`, `"the Linux dev"`, `"GPT two"`).
  - In **written Instagram captions, comments, and replies**, light everyday contractions (`"don't"`, `"it's"`, `"you'll"`, `"I'll"`) and direct `"you/your"` address make copy read like a real person instead of a press release.
- **Show concrete proof early:** Prefer exact commands (`lsblk`, `wipefs --all`), real figures (`685 views`, `32 lanes`, `60.9 MiB/s`, `0.2` vs `1.6`), and exact hardware details (M-key NVMe vs B+M SATA) over abstract claims.

## 3. Hard Typographic & Slop Bans (`ig-human`)
Run `python3 .agents/skills/ig-human/detect.py` on drafts and `humanize.py --report` before shipping:
- **Zero em dashes (`—`):** Never use `—`. Use `, `, `: `, `( )`, or a short period instead.
- **Zero curly quotes (`“ ” ‘ ’`), ellipses (`…`), or non-breaking spaces.**
- **Zero stacked emoji bullet blocks (`📤 ...` / `💬 ...` / `📌 ...`):** Write CTA lines as clean plain sentences (max `1–3` emoji total in a caption, `0` in `Line 1`).
- **Zero AI stock terms:** Never use *"under the hood"*, *"delve"*, *"leverage"*, *"robust"*, *"seamless"*, *"crucial"*, *"game changer"*, *"stop scrolling"*, *"in today's video"*, *"follow for more"*, *"unlock the power"*, *"not just X, it's Y"*.

## 4. Two Caption Tracks (`caption_lint.py` + `instagram-viral-captions`)
1. **Track A — Learning Series Reels** *(OS internals, C compilation, AI concepts)*:
   - Concrete Line 1 (`<= 125` chars, lands before `... more`) + short numbered mental model (`1..4`) + **1 single ask** (`Comment "AI"` or `Comment "BYTES"` DM funnel; never leak hidden DM links publicly).
2. **Track B — Viral Open-Discovery Tool / Fix Reels** *(Prism, hardware rescues)*:
   - Concrete Line 1 + 1–2 crisp sentences + `->` short scannable arrows (zero numbered school lists) + **1 single ask** + official public links when not gated.
- **Pinned First Comment (`0` hashtags):** Reinforces 1 clear question or exact verified commands/links, plus `@thelinuxdev`.
- **Hashtags:** `<= 5` targeted topic tags at the bottom (never `#viral`, `#fyp`, `#reels`).

## 5. Mandatory Pre-Ship Quality Gates
- **Voiceover & Hooks:** `hook_lint.py >= 85`, `reel-hook-lab/scripts/hookscore.py >= 65`, `reel-hook-lab/scripts/beats.py` (beat 1 `<= 3s` or `< 10` words; no static beats `> 4s`), `ig-human/detect.py` (`SLOP DENSITY 100`, `FINGERPRINT 100`, target `>= 70 PASS`).
- **Captions:** `caption_lint.py --strict 100/100` + `instagram-viral-captions/scripts/caption.py` (visible fold check, `1` ask) + `ig-human/detect.py` (`0` em dashes, `0` emoji-bullets).
- **Profile & Retention Audits:** Monthly `ig-growth` profile check (`rubric.json`) + `reel-analytics-loop` outlier/send analysis once a month using live insights.
