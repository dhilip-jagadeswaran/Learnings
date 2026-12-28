---
name: reel-hook-lab
description: >-
  Writes, scores, audits, and A/B-tests short-form hooks and spoken scripts for
  Instagram Reels (@thelinuxdev and international tech/dev audiences). Combines
  3-second hook engineering, Story Loop cascading tension (Stakes, Big
  Question, Head Fake, Re-Hook), the 6 Storytelling Levers, ESL international
  clarity rules, and deterministic script/beat linters (hook_lint.py,
  hookscore.py, beats.py).
metadata:
  version: "2.0"
includes:
  - references/**
  - scripts/**
---

# Reel Hook Lab

First 3 seconds decide whether a viewer stays (`Skip Rate`), and cascading story loops decide whether they watch all the way through. This canonical hub combines **3-Layer Hook Engineering**, **Story Loop Script Arcs**, **The 6 Psychology Levers**, **Global ESL Clarity + Zero-Drift Sync**, and **Trial-Reels A/B testing**.

## What This Hub Bundles

- **Deterministic Scripts (`scripts/`):**
  - [hook_lint.py](./scripts/hook_lint.py) — @thelinuxdev hook rubric (`>= 85/100`), payoff, keywords, clichés.
  - [hookscore.py](./scripts/hookscore.py) & [hooks.json](./scripts/hooks.json) — 5 local cold-scroller checks (`>= 65/100`) & 32 hook formulas.
  - [beats.py](./scripts/beats.py) — Timed WPM beat sheet checking `< 3.0s` hook window & `> 4.0s` stale beat flags.
- **Merged Playbooks & Swipe Banks (`references/`):**
  - [story-loop.md](./references/story-loop.md) & [story-loop-patterns.md](./references/story-loop-patterns.md) — 4-Step Story Loop + line-by-line `[WARMUP-FLUFF]`, `[LABEL-NOT-STAKE]`, `[DEAD-END-CLOSE]`, `[PREDICTABLE]` Skip-Point audit.
  - [storytelling-levers.md](./references/storytelling-levers.md) & [storytelling-patterns.md](./references/storytelling-patterns.md) — 6 Levers (Curiosity gap, Emotional mirror, Conflict engine, Relatability + qualification, Pattern + surprise, Three-act) + bookend closers.
  - [global-esl-clarity.md](./references/global-esl-clarity.md) — International/Tamil/Indian plain-English rules + exact pixels-to-voice `Zero Drift` sync.
  - [viral-hooks/](./references/viral-hooks/SKILL.md) — 3-Layer Muted Hook (Visual + On-screen Text + Verbal), archetypes, and anti-patterns.
  - [tech-hook-starters.md](./references/tech-hook-starters.md) — Fill-in hook starts for Linux, C, Git, AI, networking and tools.
  - [ig-reel.md](./references/ig-reel.md) — Beat sheet checklist & spoken-voice delivery checks.

---

## Workflow

### 1. Pin the Payoff & Story Loop First
State one sentence for what the viewer understands or gains by the end. Never open with intros, logos, or playlist labels. Anchor the **Story Loop** ([story-loop.md](./references/story-loop.md)):
1. **The Stakes (`0.0–3.0s`):** Who to root for, concrete cost/failure at risk, and clock/urgency (`70/100` initial tension).
2. **The Big Question:** Open *one* sharp unresolved gap in Line 1 (`90/100` spike within `5–10s`).
3. **The Head Fake:** True, tight expectation pivot (`A -> B`) that immediately opens a fresh question.
4. **The Re-Hook:** Open beat `N+1` *before* closing beat `N` (zero dead zones) -> Bookend payoff CTA.

### 2. Draft 3 Distinct Hook Variants (3-Layer Mute-First)
Start from [tech-hook-starters.md](./references/tech-hook-starters.md): take 3 different rows and fill them with the exact tool, command or problem.

Pick 3 different intents (Misconception, Stakes, Hidden Mechanism, Contrast, Question, Command, Number, Open Loop — never 3 rewordings of one line). Align all 3 Frame-0 layers (`~85%` muted feed):
- **Visual first frame (`0.0s`):** Live UI contrast, failure state, or motion readable with sound off.
- **Compressed overlay (`3–7` words):** Sharpens the stake; complements rather than duplicates the voice.
- **Spoken line (`5–10` words, `<= 3.5s`):** Leads with concrete nouns/numbers (`<= 12` words, `<= 125` chars).

### 3. Enforce International ESL Clarity & Zero-Drift Sync
Per [global-esl-clarity.md](./references/global-esl-clarity.md):
- Anchor **what the tool/site does** cleanly before diving into isolated UI clicks.
- Write clear global English (avoid US idioms like `"odds"`, `"underdogs"`, `"blind"`, `"no-brainer"`, stacked contractions in TTS, and untranslated jargon).
- Lock exact pixel-to-voice digit parity (`Temperature 0.2` == `"zero point two"`, `6` == `"six"`, `99.75%`).

### 4. Score & Audit Before Shooting
Run all three gates (alongside `ig-human/detect.py`):
```bash
python scripts/hook_lint.py --text "<HOOK>" --keyword <KW> --payoff "<T1,T2>"
python scripts/hookscore.py --hook "<HOOK>"
python scripts/beats.py script.txt --target 45
```
Run the Skip-Point audit ([story-loop.md](./references/story-loop.md)) and rewrite any `[WARMUP-FLUFF]`, `[LABEL-NOT-STAKE]`, `[DEAD-END-CLOSE]`, or `[PREDICTABLE]` line. Target `hook_lint >= 85` and `hookscore >= 65`.

The scores catch weak wording; they do not predict views. Prism V5's hook scores 78 on `hook_lint`, under the limit, and still did well. If a hook the creator likes scores low, show the score and the reason, and let the creator decide.

For tool reels, place the re-hooks as in [viral-app-reel-playbook.md](../insta-viral-tech-reels/references/viral-app-reel-playbook.md).

### 5. Test on Cold Audiences via Trial Reels
Keep body/caption/cover constant; swap only Frame 0 (`0–3s`). Publish Trial A vs Trial B (`>= 200` views, `24–72h`), judge on **3s Skip Rate**, **Avg Watch Time**, and **Sends per Reach**, then log winners in `reel-analytics-loop`.
