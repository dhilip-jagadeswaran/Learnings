# Faceless Tech Channel Playbook (`@thelinux.dev`)

What actually makes faceless tech-education Reels viral in 2026, which **subagents** the workflow needs, and which **skills** exist vs. are still missing.

**Compiled:** Dec 22, 2026 · Evidence labels: `[Official]` Meta/Instagram · `[Study n=…]` independent data · `[Reported]` credible media · `[Practitioner]` synthesis/opinion.

---

## 1. What the evidence says makes faceless tech content work

### Distribution
- Reels ranking weights **reshare, full watch, like, audio-page visit**; muted/watermarked/bordered/majority-text/reposted Reels are demoted. `[Official]` about.instagram.com, May 31 2023.
- **Sends per reach correlates with overall reach more than anything else** (Mosseri). `[Official]` SMT, May 19 2024.
- Originality is a gate: aggregators lose recommendations; 75% of US recommendations come from original posts. `[Official]` Apr 30 2024 + Apr 30 2026.
- Unlabeled realistic AI content (and sometimes the profile posting it) can lose recommendations; Meta labels realistic AI audio since Dec 2 2026. `[Official]`
- Trial Reels = the official cold-audience test; 40% of creators who tried them posted more, 80% of those saw higher non-follower reach. `[Official via SMT, Jun 8 2025]`

### Format and length
- 45–60s Reels had the highest ER (0.35%) and median views (10,374); ≥180s collapsed to 0.15%. `[Study n=9.77M Reels]` Socialinsider, Dec 17 2026.
- 90s–3min reached 4–7% more people than each account's own average; <90s barely differs; ≥180s −49.3% reach. `[Study n=3.78M Reels]` Buffer, Nov 12 2026.
- Reels beat every other format on **reach**; carousels win **saves** and slightly higher ER (0.55% vs 0.52%). `[Study n=67.5M posts]` Socialinsider, Feb 20 2026.
- Assume a short average watch time - plan one idea per ~8 seconds, not one per 30. `[Study n=24.36M posts]` Metricool, Jun 16 2026.

### Faceless-specific
- No public study isolates faceless vs talking-head - treat "faceless gets more reach" as `[Opinion]`. What matters is the same for both: hook, watch time, sends.
- Consumer preference for generative-AI creator content fell from 60% (2023) to 26% (2026). `[Reported]` Digiday, Jan 14 2026. Our edge: real terminal demos, real diagrams, human-reviewed accuracy, distinctive voice - not AI-slop templates.
- Sound-off is common (69% prefer mute in public `[Reported survey]` PLOS 2024), but muted Reels are demoted `[Official]` - so voiceover + burned-in word-synced captions, never music-only.
- Captions improve comprehension and perceived effort. `[Study n=202]` 2023.

### Series
- Native Reels linking + "Watch Part 2" button exists (Aug 2025) `[Reported]`.
- Observed part-to-part decay ~31% (ByteByteGo Kafka Shorts 320K → 222K) - plan each part to stand alone.
- Continue a series only when 2–3 consecutive episodes beat your median sends/reach; a single spike is noise. `[Practitioner]`

---

## 2. The 10-stage pipeline and which subagent owns each

Roles chosen from the subagents actually installed in this workspace.

| # | Stage | Primary subagent | Support | Output |
|---|---|---|---|---|
| 0 | Topic scouting / outlier mining | `explore` | `ExternalScout`, `ContextScout` | 3–5 topic candidates with a "who would DM this?" line |
| 1 | Brief + prioritization + series slot | `StoryMapper` | `PrioritizationEngine`, `ContextScout` | one-page brief, style ID, rotation check |
| 2 | Script (hook → mechanism → rule → CTA) | `general` (scriptwriter) | `DocWriter` | 45–75s VO script, word budgeted |
| 3 | Fact check (versions, commands, claims) | `explore` | `ExternalScout` | claim table with source + date, corrected script |
| 4 | Hook + caption + hashtags + packaging | `general` + `instagram-viral-captions` skill | `DocWriter` | 3 hook variants, caption, pinned comment, alt text, ≤5 tags |
| 5 | Voiceover (TTS + pronunciation pass) | `general` + `media-use` skill | — | mastered VO, acronym pronunciation checked |
| 6 | Visual build (scenes, motion, 3D) | `OpenFrontendSpecialist` | `CoderAgent`, `Image Specialist` (cover) | HTML/HyperFrames scenes + cover PNG |
| 7 | Edit, captions burn-in, mix, encode | `CoderAgent` + `ffmpeg-video-editor` skill | `BuildAgent` | 1080×1920 H.264/AAC −14 LUFS master |
| 8 | QA (frames, sync, loudness, safe zones) | `CodeReviewer` | `TestEngineer`, `BuildAgent` | pass/fail checklist + screenshots |
| 9 | Publish (Trial Reels → promote), community | `general` (browser via CDP) | `TaskManager` | trial A/B published, winner promoted, replies handled |
| 10 | Analytics review → next brief | `general` + analytics sheet | `DocWriter`, `ADRManager` (decisions) | weekly report, kill/keep decisions |

**Orchestration:** `StageOrchestrator` for the gated flow; `BatchExecutor` to render 4–6 Reels in parallel batches; `ContextManager` to keep briefs/references tidy; `ADRManager` to record style and format decisions in the rotation log.

**Minimum viable swarm (solo creator):** 6 roles, not 10 - researcher, scriptwriter, fact-checker, editor/designer, publisher, analyst - plus an orchestrator. Voice and sound design are 1–2 hours per batch once templates exist. `[Practitioner]`

**Highest-value specialists** (per evidence, not opinion): **fact-checker** (version numbers and security claims age fastest; AI is weakest here), **caption/audio QA**, **researcher/scriptwriter**. `[Practitioner]`

---

## 3. Skills: installed vs. missing

### Installed and directly useful
| Skill | Use |
|---|---|
| `instagram-viral-captions` | caption/hashtag/alt-text/CTA + linter |
| `insta-viral-tech-reels` | end-to-end Reels playbook, safe zones, loudness |
| `viral-tech-video-styles` | planning workflow + 27 style kits |
| `hyperframes` (+ `cli`, `registry`) | HTML→video motion graphics |
| `remotion-*` | React-driven video, captions |
| `ffmpeg-video-editor` | encode, loudness, burn-in, QA |
| `media-use` | voiceover, music, SFX, images, cutouts |
| `archify` / `archify-pr` | architecture diagrams for scenes/docs |
| `reverse-any-video`, `style-sampling` | rebuild a reference, sample a style |
| `youtube-to-notes` | turn long references into notes |
| `project-orchestration`, `task-management` | multi-agent staging in this repo |

### Missing (recommended next builds, highest value first)
1. **`reel-hook-lab`** - hook formulas + Trial-Reels A/B protocol + skip-rate targets (<40% weak, >80% strong `[Practitioner]`).
2. **`reel-analytics-loop`** - logging sheet (sends/1K views, saves/1K, follows/1K, avg watch time), weekly review routine, kill/keep rules.
3. **`tech-fact-check`** - claim table with source + version + date; stale-claim detector for kernel/distro/version numbers.
4. **`insta-viral-tech-reels` (`references/series-architect.md`)** - multi-part arcs, part-to-part decay handling, "Watch Part 2" linking, finale recap carousel.
5. **`insta-viral-tech-reels` (`references/carousel/guide.md`)** - turn a Reel's 3 takeaways into a 4:5 save-oriented carousel (carousels lead saves).
6. **`tts-pronunciation`** - technical vocabulary lexicon (nginx, kubectl, OAuth, SQL, x86-64, ext4…) and a listen-check list.
7. **`tech-booster-research` (`references/trend-radar.md`)** - monthly check of Reels Trends (US professional accounts only), format patterns, and audio sting usage.
8. **`insta-viral-tech-reels` (`references/cover-design.md`)** - 1080×1920 cover + 1:1 crop-safe variant + title testing.

---

## 4. QA checklist before every upload
- Peak ≤ −1 dBTP, integrated ≈ −14 LUFS, no clipping; VO intelligible over the bed.
- Captions synced at first/middle/last line; paths and commands never split.
- Text inside safe areas (top ~120 px, bottom ~250 px, right rail clear).
- No third-party watermarks; every stock/font/music license receipt kept.
- Code legible at 100% on a phone; every claim has a source and a version/date.
- Cover readable at thumbnail size; alt text + keyword-first caption; ≤5 hashtags.
- Caption keyword matches the on-screen end card.

## 5. Weekly review routine (recommended)
Monday: export the last 7 days into the sheet; compute sends, saves, follows and avg watch time **per 1K views** for each post; compare to your rolling 8-week median, never to industry averages. Pick the top two and worst two by sends/1K and write one sentence on what differed (hook type, length, topic, CTA). Launch this week's Trial Reels as 2–3 identical cuts with one variable changed; read them next Monday against previous trials only. Monthly: aggregate by format and topic to continue, convert to carousel, or kill.

## 6. Key sources
- Instagram ranking explained (Mosseri), May 31 2023 - about.instagram.com/blog/announcements/instagram-ranking-explained
- Helping creators find new audiences, Apr 30 2024 - creators.instagram.com/blog/recommendations-and-originality
- Rewarding original creators, Apr 30 2026 - creators.instagram.com/blog/rewarding-original-creators-on-instagram
- Mosseri on send rates, May 19 2024 - socialmediatoday.com/news/instagram-chief-post-share-rates-key-driver-reach/716540/
- Trial Reels, Dec 10 2024 - creators.instagram.com/blog/instagram-trial-reels; results SMT Jun 8 2025
- Socialinsider Instagram benchmarks, Feb 20 2026 - socialinsider.io/social-media-benchmarks/instagram
- Socialinsider Reels length, Dec 17 2026 - socialinsider.io/blog/instagram-reels-length
- Buffer Reels length (3.78M), Nov 12 2026 - buffer.com/resources/instagram-reels-length
- Metricool Instagram study, Jun 16 2026 - metricool.com/instagram-research-study
- Metricool short-video report (6.18M), Aug 26 2026 - metricool.com/short-video-report
- Instagram upload requirements - help.instagram.com/1038071743007909
- Music guidelines - facebook.com/legal/music_guidelines
- Digiday on AI-creator backlash, Jan 14 2026
- PLOS ONE sound-off study (n=168), Oct 7 2024
