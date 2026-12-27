---
name: viral-tech-video-feels
description: >-
  Plans and builds viral tech videos end to end - brief, hook, beat sheet,
  production and QA - with retention and platform rules for TikTok, Reels,
  Shorts and YouTube. Use when the user wants a viral tech video plan, hook
  variants, caption or pacing help, a shot list, a retention check for AI news,
  gadgets, dev tools, SaaS or cybersecurity content, or wants to produce a video
  in a chosen style (the 27-style catalog, picker and research live in the
  viral-tech-video-styles skill).
metadata:
  version: "1.1"
includes:
  - references/**
---

# Viral Tech-Video Feels

Plan, structure and ship a tech video in one recognizable style. This skill is the planning and production workflow; the style library itself - 27 buildable kits, the picker and the research notes - lives in the sibling skill [viral-tech-video-styles](../viral-tech-video-styles/SKILL.md).

## What this gives you

- **Retention and platform rules** in [references/playbook.md](./references/playbook.md): platform matrix, short-form and long-form skeletons, 12 hook formulas, caption and sound specs, testing protocol, QA checklist, tool routing.
- **The style library** in [../viral-tech-video-styles/SKILL.md](../viral-tech-video-styles/SKILL.md): 27 styles in `references/styles.md`, a picker CLI, machine index and sources.
- **A repeatable workflow** below from brief to delivery.

## Workflow

### 1. Pin the brief (skip what is already known)

Collect: topic, platform(s), target length, goal (reach, trust, conversion), what the creator can supply (face, voice, screen recording, b-roll, products), energy, brand assets, deadline. If key details are missing and would change the pick, ask at most 3 concise questions; otherwise choose sensible defaults and state the assumptions.

### 2. Pick the style

Run the picker from the styles skill folder (or prefix with `.agents/skills/viral-tech-video-styles/` from the workspace root):

```bash
node scripts/pick-style.mjs --topic "AI coding agents are changing how apps get built" --platform youtube --energy high
node scripts/pick-style.mjs --topic "why the M5 chip matters" --platform reels --face no --count 3 --json
node scripts/pick-style.mjs --list
```

- Use `--json` when you will parse the picks; text output is for showing the user.
- If the picker returns a style that does not fit after reading its entry, take the runner-up. Never force a style that needs a face when the creator will not be on camera.
- The catalog is a starting point, not a ceiling. If the topic matches a proven reference the user supplies, rebuild that reference's grammar and map it to the closest style.

Example:

```
Input:  --topic "new AI coding agent launches" --platform youtube --energy high
Output: 1. Fireship-Fast Dev Explainer (fireship-fast)      - fast, joke-dense, code-card explainer
        2. Synthwave / Cyberpunk Neon (synthwave-cyberpunk) - future-hype accent
        3. Cinematic B-roll + Speed Ramps (cinematic-broll-ramp) - runner-up by filters only
```

### 3. Read the chosen style and lock the kit

Open [../viral-tech-video-styles/references/styles.md](../viral-tech-video-styles/references/styles.md) at the `#slug` anchor. Before writing the script, fix:
- one palette (three to five hex values), two fonts maximum;
- one caption style and one keyword color;
- two or three transition types, one cut cadence;
- one sound palette (music, SFX, voice treatment);
- one optional accent style used in under 15% of screen time.

### 4. Write the hook and payoff first

Use the hook recipe in the style entry and the formulas in [references/playbook.md](./references/playbook.md). Write 3 hook variants, choose one, then write the payoff line that resolves the hook. If the payoff is weak, change the idea before changing the visuals.

### 5. Storyboard in beats

Build a shot list with columns: `time | visual | on-screen text | voice/SFX | transition | source/tool`. Follow the short-form or long-form skeleton from the playbook. Every 2-4s in short-form and every 3-5s in educational long-form, something visual must change.

### 6. Produce with the repo's tools

- HTML/CSS motion, typography, UI, data, schematic, bento, terminal scenes: `../hyperframes/SKILL.md`.
- React/TypeScript motion, data-driven charts, audio-reactive animation: `../remotion-create/SKILL.md`, `../remotion-best-practices/SKILL.md`.
- Grades, grain, CRT/VHS, speed ramps, letterbox, captions burn-in, loudness: `../ffmpeg-video-editor/SKILL.md`.
- Music, SFX, footage, voiceover, cutouts, LUTs: `../media-use/SKILL.md`.
- Word-timed captions: `../remotion-captions/SKILL.md`.
- Rebuild a specific reference frame by frame: `../reverse-any-video/SKILL.md`.
- Paid HyperFrames Pro templates (Collage, Finance, Animated Science, 3D Brand, 3D True Crime): `../style-sampling/SKILL.md`.

Each style entry in `../viral-tech-video-styles/references/styles.md` names the tools that fit it best in its Build recipe.

### 7. QA and deliver

Run the pre-export checklist in [references/playbook.md](./references/playbook.md). Deliver: the video file(s), `style-brief.md`, `shotlist.md`, 3 hook variants, the caption file, and a one-page kit so the next video can reuse the same style.

## Output format

When asked to plan a video, respond with:

```markdown
## Style brief: <working title>
- Style: <name> (`<slug>`) + optional accent
- Why this style: <one or two lines tying the style to the topic and constraints>
- Platform & length: <platform>, <seconds/minutes>
- Palette: <hex list>
- Type: <fonts and sizes>
- Rhythm: <cut cadence, transitions>
- Captions: <style and keyword color>
- Sound: <music, SFX, voice treatment>
- Hook (3 variants): <list>
- Payoff: <the line/moment the hook promises>

## Beat sheet
| Time | Visual | On-screen text | Voice/SFX | Transition | Tool/Source |
| --- | --- | --- | --- | --- | --- |

## Production notes
- Build with: <tools from the routing table>
- QA risks: <the Avoid line from the style entry plus any topic-specific risks>
```

If the user only asks which style to use, give the top pick, one runner-up, and a three-line reason each; do not dump the whole catalog.

## Failure modes and gotchas

- **No strong fit:** say so, name the closest style and what asset would unlock a better one (for example, product footage for `apple-keynote`). Do not stretch a style beyond its best-for list.
- **No keyword match from the picker:** the script sets `anyKeywordMatch: false` and ranks by filters only. Read the pick and judge with the Quick chooser at the end of `styles.md`.
- **Picker errors:** exit code `1` means a usage error (read stderr; run with `--help`); exit code `3` means `references/styles.json` is missing or malformed in the styles skill. Fix the catalog, do not hand-edit scores.
- **Styles skill missing:** if `../viral-tech-video-styles/` is not installed, say which skill holds the catalog; do not invent style names or palette hex values.
- **Trend lag:** the research snapshot is dated. Re-verify fast-moving formats (memes, trending audio, platform limits) with a quick web check before a campaign.
- **AI-slop penalty:** audiences and platforms are rejecting template-looking AI content. Prefer real footage, a human voice and one consistent style; use AI for cleanup, timing and drafts, not for the whole voice.
- **Silent viewing:** if the story does not land with sound off, the captions or visual text are failing.
- **Crop trap:** never crop a 16:9 edit to 9:16; recompose and re-check safe zones.
- **Identity copying:** borrow grammar only. Never reuse a creator's face, voice, logo, channel name, footage or music, and do not imply endorsement.
- **Rights:** check licenses for music, archival clips, screenshots and fonts before export.
- **Over-cutting and linear keyframes:** motion blur on small text, jump cuts every second and un-eased keyframes are the most common quality killers in modern edits.

## References

- [../viral-tech-video-styles/SKILL.md](../viral-tech-video-styles/SKILL.md) - style library entry point: 27 style kits, picker CLI, index and research.
- [../viral-tech-video-styles/references/styles.md](../viral-tech-video-styles/references/styles.md) - read only the chosen style entry plus any runner-up (palette, type, rhythm, sound, hook, build recipe, avoid).
- [references/playbook.md](./references/playbook.md) - read before writing the beat sheet or testing: platform matrix, retention skeletons, hook formulas, caption/audio specs, 2026 trend snapshot, tool routing, QA checklist.
- [../viral-tech-video-styles/references/research-2026.md](../viral-tech-video-styles/references/research-2026.md) - read when the user questions a recommendation or wants sources; contains article notes, definitions and YouTube signal.

## Rendering lessons

Before writing or changing a render script, read [render-learnings.md](../insta-viral-tech-reels/references/render-learnings.md): deterministic frames, parallel encode, pre-render checks, audio mix.
