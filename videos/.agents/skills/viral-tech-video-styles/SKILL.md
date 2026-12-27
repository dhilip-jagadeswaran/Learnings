---
name: viral-tech-video-styles
description: >-
  Plans and builds viral tech videos in one of 27 catalogued styles. Each style
  is a buildable kit: palette hex values, typography, cut rhythm, captions,
  sound, hook recipe and pitfalls. Includes a picker that ranks styles by topic,
  platform, energy and on-camera limits, plus the workflow from brief to hook,
  beat sheet, production and QA with retention rules for TikTok, Reels, Shorts
  and YouTube. Use when the user asks for a tech video style, aesthetic, look or
  feel; wants to compare, choose or restyle; or wants a viral tech video plan,
  hook variants, shot list, pacing help or a retention check for AI news,
  gadgets, dev tools, SaaS, cybersecurity or commentary.
metadata:
  version: "2.0"
includes:
  - references/**
  - scripts/**
---

# Viral Tech-Video Styles

Pick one recognizable style and get its buildable kit: palette, type, rhythm, captions, sound, hook recipe and pitfalls. A style (also called a feel) is the half-second impression that tells a viewer what kind of tech video they are watching.

Only need a style? Stay on this page. Planning or building the video too? Follow [references/workflow.md](./references/workflow.md).

## What is inside

- **27 styles** in [references/styles.md](./references/styles.md), grouped into four families.
- **Picker CLI** [scripts/pick-style.mjs](./scripts/pick-style.mjs) - ranks styles from a topic plus optional filters.
- **Machine index** [references/styles.json](./references/styles.json) - data read by the picker.
- **Research notes** [references/research-2026.md](./references/research-2026.md) - sources, definitions and YouTube signal behind the catalog.
- **Safe combinations and a quick chooser** at the end of `references/styles.md`.

## Pick a style

Run from the skill folder (or prefix with `videos/.agents/skills/viral-tech-video-styles/` from the workspace root):

```bash
node scripts/pick-style.mjs --topic "5 AI tools that replace your whole stack" --platform reels --energy high --face no
node scripts/pick-style.mjs --topic "why the M5 chip matters" --platform reels --face no --count 3 --json
node scripts/pick-style.mjs --list
```

- `--platform` `tiktok | reels | shorts | youtube`; `--energy` `low | medium | high`; `--face` `yes | no | optional` (can the creator be on camera?); `--count` 1-10; `--json` for parseable output.
- Pick by what the creator can actually supply: `--face no` penalises styles that need a presenter. Read the top pick; if it does not fit after reading its entry, take the runner-up.
- No keyword match? Text output says "no topic keywords matched"; JSON sets `anyKeywordMatch: false` and ranks by filters only. Judge with the Quick chooser at the end of `styles.md`.
- Exit codes: `0` success; `1` usage error (read stderr, run `--help`); `3` catalog missing or corrupt.

Example:

```
Input:  --topic "new AI coding agent launches" --platform youtube --energy high
Output: 1. Fireship-Fast Dev Explainer (fireship-fast)      - fast, joke-dense, code-card explainer
        2. Synthwave / Cyberpunk Neon (synthwave-cyberpunk) - future-hype accent
        3. Cinematic B-roll + Speed Ramps (cinematic-broll-ramp) - runner-up by filters only
```

## Read the chosen entry and lock the kit

Open `references/styles.md#<slug>` (the picker prints the `Read:` path in every result). Each entry gives:

- **Style** - the one-line promise of the look.
- **Look** - background, palette hex values, texture, grade.
- **Type & graphics** - fonts and recurring graphic devices.
- **Rhythm & captions** - shot length, transitions, caption behaviour.
- **Sound** - music, SFX and voice relationship.
- **Hook recipe** - what must be on screen in the first 0.5-3 seconds.
- **Best for** - topics and formats where the style wins.
- **Build recipe** - the repo tools that build it fastest (HyperFrames, Remotion, FFmpeg, media-use and friends).
- **Avoid** - the failure that kills the style.

Before building, lock: one palette (3-5 hex values), two fonts maximum, one caption style and one keyword colour, two or three transition types and one cut cadence, one sound palette, and at most one accent style used in under 15% of screen time.

## Style index

`--list` prints the same data. `face` = whether a presenter is required, optional or not needed. "all" = tiktok, reels, shorts, youtube.

| Family | Slug | Style | Best for | Sweet spot | Energy / face / platforms |
| --- | --- | --- | --- | --- | --- |
| Scroll-stoppers | `brainrot-stack` | Brainrot Stack | AI news, tool lists, dev gossip | 15-30s | high / optional / tiktok, reels, shorts |
| Scroll-stoppers | `kinetic-caption-pop` | Kinetic Caption Pop | Clips, quotes, talking-head advice | 15-45s | medium-high / optional / tiktok, reels, shorts |
| Scroll-stoppers | `tech-tiktok-hack` | Tech TikTok Hack | Settings, shortcuts, hidden features | 12-35s | high / optional / tiktok, reels, shorts |
| Scroll-stoppers | `raw-premium` | Raw-Premium UGC | Honest reviews, AI tool tests | 20-60s | medium / optional / all |
| Scroll-stoppers | `pov-scenario` | POV Scenario | Dev/engineer humor, relatable work | 10-30s | medium-high / optional / tiktok, reels, shorts |
| Scroll-stoppers | `greenscreen-news` | Greenscreen News Explainer | Tech news, lawsuits, policy | 30-90s | medium / required / all |
| Scroll-stoppers | `audio-reactive-loop` | Audio-Reactive Loop | AI reveals, launches, showreels | 8-20s | high / none / tiktok, reels, shorts |
| Authority & Depth | `mkbhd-premium` | Premium Minimal Review | Flagship reviews, comparisons | 8-15min / 30-60s cutdowns | medium-low / optional / youtube, shorts, reels |
| Authority & Depth | `fireship-fast` | Fireship-Fast Dev Explainer | Dev tools, frameworks, APIs | 60-180s long / 20-45s short | high / optional / all |
| Authority & Depth | `vox-video-essay` | Vox Video Essay Collage | Tech history, industry shifts | 6-20min / 60-90s cutdowns | medium / optional / all |
| Authority & Depth | `documentary-realism` | Documentary Realism | Investigations, chip wars, leaks | 8-25min / 45-90s | medium / optional / youtube, reels, shorts |
| Authority & Depth | `clean-ui-explainer` | Clean UI Explainer | SaaS, apps, tutorials | 30-90s / 2-5min | medium / none / all |
| Authority & Depth | `data-story` | Data-Visual Story | Benchmarks, surveys, market data | 20-60s / 5-10min | medium / none / all |
| Authority & Depth | `blueprint-schematic` | Blueprint Schematic | System design, chips, how it works | 20-60s / 5-15min | medium-low / none / all |
| Authority & Depth | `terminal-hacker` | Terminal / Hacker | Cybersecurity, Linux, CLI, code | 15-45s / 3-10min | medium / none / all |
| Aesthetic-First | `retro-crt` | Retro CRT / VHS | Retro gaming, vintage tech | 15-45s | medium / none / all |
| Aesthetic-First | `y2k-frutiger-aero` | Y2K / Frutiger Aero | 2000s nostalgia, UI history | 15-40s | medium / none / all |
| Aesthetic-First | `synthwave-cyberpunk` | Synthwave / Cyberpunk Neon | Futuristic hardware, AI teasers | 10-30s / 30-60s | high / none / all |
| Aesthetic-First | `neo-brutalist` | Neo-Brutalist Bold | Hot takes, startup/VC takes | 15-45s | high / optional / all |
| Aesthetic-First | `minimal-white` | Minimal White-Space | Premium/design commentary | 15-40s | low / none / all |
| Aesthetic-First | `bento-glass` | Bento Glassmorphism | Tool stacks, feature roundups | 20-50s | medium / none / all |
| Cinematic & Human | `apple-keynote` | Apple-Style Launch Film | Product reveals, brand films | 15-45s | low / none / all |
| Cinematic & Human | `cinematic-broll-ramp` | Cinematic B-roll + Speed Ramps | Desk setups, gear, event recaps | 20-45s | medium-high / none / all |
| Cinematic & Human | `phone-first-cinematic` | Phone-First Cinematic | Solo vlogs, day-in-the-life | 20-60s | medium-low / optional / all |
| Cinematic & Human | `talking-head-static` | Talking-Head Static | Founder/expert commentary | 30-90s / 5-15min | medium / required / all |
| Cinematic & Human | `hands-only-asmr` | Hands-Only ASMR | Keyboard/PC builds, teardowns | 15-45s | low / none / all |
| Cinematic & Human | `flat-lay` | Aesthetic Flat-Lay | EDC, desk gear, lineups | 15-30s | low / none / all |

## Rules for choosing and combining

- One main style. At most one accent style, under 15% of screen time; see Safe combinations in `styles.md`.
- Ambiguous topic? Rank by the job: reach -> Scroll-stoppers; authority or trust -> Authority & Depth or Cinematic & Human; brand or design-led -> Aesthetic-First.
- When two styles tie, choose the one that needs fewer assets the creator does not have.
- The catalog is a starting point, not a ceiling. If the user supplies a proven reference video, rebuild its grammar around their topic and map it to the closest style.
- Borrow grammar only: never a creator's face, voice, logo, channel name, footage or music.

## Answering style questions

- **"Which style should I use?"** Give the top pick, one runner-up and a 1-2 line reason each. Do not dump the catalog.
- **"What is the kit for X?"** Quote palette, fonts, rhythm, captions, sound and the hook recipe from the entry, then one line on what to avoid.
- **"Build or plan the video too."** Follow [references/workflow.md](./references/workflow.md) with the chosen slug.
- **Restyle an existing video.** Identify the current style first, then swap to the chosen style's kit and apply its cut cadence and caption rules.

## Failure modes and gotchas

- **No strong fit:** say so, name the closest style and the asset that would unlock a better one (product footage for `apple-keynote`, clean b-roll for `mkbhd-premium`). Do not stretch a style past its Best for list.
- **Picker errors:** exit `1` = usage error (read stderr, run `--help`); exit `3` = `styles.json` missing or malformed. Fix the catalog, never hand-edit scores.
- **Vocabulary, not intent:** the picker matches keywords. Common words such as review, tools or clean pull several styles, and an unrelated topic can still match a keyword. Confirm the user wants a tech video, and read the `Why` line before trusting a rank.
- **Trend lag:** the catalog is a snapshot dated 2026-12-21. Re-verify trending audio, memes and platform limits with a quick web check before a campaign.
- **AI-slop penalty:** audiences and platforms reject template-looking AI content. Prefer real footage, a human voice and one consistent style; use AI for cleanup, timing and drafts.
- **Silent viewing:** roughly 85% of social video is watched muted. If a style's story does not land with captions and on-screen text alone, it will not land.
- **Crop trap:** never crop a 16:9 edit to 9:16; styles list the platforms they are composed for.
- **Rights:** check music, archival clips, screenshots and font licences before export.
- **Over-cutting and linear keyframes:** motion blur on small text, jump cuts every second and un-eased keyframes are the most common quality killers.

## References

- [references/styles.md](./references/styles.md) - all 27 style kits, safe combinations and quick chooser.
- [references/styles.json](./references/styles.json) - machine index used by `scripts/pick-style.mjs`.
- [scripts/pick-style.mjs](./scripts/pick-style.mjs) - ranking CLI; `--help` prints flags, examples and exit codes.
- [references/research-2026.md](./references/research-2026.md) - sources, definitions and YouTube signal behind the catalog.
- [references/workflow.md](./references/workflow.md) - brief, hook, storyboard, production and delivery steps, with the output format for a video plan.
- [references/playbook.md](./references/playbook.md) - platform matrix, short and long-form skeletons, 12 hook formulas, caption and sound specs, testing, tool routing, QA checklist.

## Rendering lessons

Before writing or changing a render script, read [render-learnings.md](../insta-viral-tech-reels/references/render-learnings.md): deterministic frames, parallel encode, pre-render checks, audio mix.
