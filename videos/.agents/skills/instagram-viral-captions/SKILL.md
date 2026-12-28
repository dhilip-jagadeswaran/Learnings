---
name: instagram-viral-captions
description: >-
  Writes, audits and ships viral Instagram Reels captions, hashtags and
  packaging for tech/Linux education channels (@thelinuxdev). Use when the
  user asks for a Reel caption, caption pack, hashtag set, pinned comment, alt
  text, comment-keyword CTA, hook variants for the caption, or a pre-publish
  caption check. Encodes the 2026 platform rules: 5-hashtag cap, ~125-char
  fold, 2,200-char limit, keyword search, sends-first ranking.
metadata:
  version: "1.0"
includes:
  - references/**
  - scripts/**
---

# Instagram Viral Captions

Write captions that earn the two signals Instagram actually ranks on: **sends/shares first, saves second** - with a hook and primary keyword visible before the `...more` fold, and a hashtag block that respects the 2026 five-tag cap.

## What this gives you

- **Research brief** - [references/research-brief.md](./references/research-brief.md): what Instagram officially rewards in Reels (ranking signals, originality, quality, search) plus dated third-party benchmarks.
- **Caption formulas** - [references/caption-formulas.md](./references/caption-formulas.md): hook formulas by intent, the brand caption skeleton, CTA patterns, and a hook-variant table template.
- **Hashtag system** - [references/hashtag-system.md](./references/hashtag-system.md): the 5-tag rule, tiered sets per pillar, rotation ledger, banned/generic tags, pre-publish page check.
- **Caption kits** - [references/caption-kits.md](./references/caption-kits.md): 8 ready-to-adapt kits for upcoming videos (hooks, captions, pinned comments, alt text, tag sets).
- **Anti-bait & CTA bank** - [references/viral-captions-and-ctas/](./references/viral-captions-and-ctas/SKILL.md) (including [bait-check.md](./references/viral-captions-and-ctas/assets/bait-check.md), [ctas-that-work.md](./references/viral-captions-and-ctas/references/ctas-that-work.md)) and [references/ig-caption.md](./references/ig-caption.md).
- **Linters (`scripts/`):** [caption_lint.py](./scripts/caption_lint.py) (strict pack & tag checks) and [caption.py](./scripts/caption.py) (live `125`-char feed-fold visualizer & single-ask auditor).

## Workflow

### 1. Pin the video facts (skip what is known)
Collect: topic, style ID (from `MASTER-VIDEO-STYLES.md`), on-screen terms, end-card CTA keyword, runtime, cover title, target audience. If the user gives only a topic, choose sensible defaults and state them - do not stall.

### 2. Pick the hook intent
Choose one primary intent from [caption-formulas.md](./references/caption-formulas.md): **misconception**, **hidden mechanism**, **stakes/danger**, **contrast**, or **command**. Write 3 hook variants for the first line; every one must be <= 125 characters and contain the primary keyword.

### 3. Pick the Caption Track & Write the Full Caption
Never force every Reel into one rigid template — pick the right track for the video goal:

- **Track A · Learning Series Style** *(deep-dives, OS/compiler fundamentals, visual explainers)*:
  1. Hook line (`<= 125` chars, `<= 12` words).
  2. One-sentence mechanism preview inside the fold.
  3. Structured **3–4 numbered Save points** (`1. / 2. / 3.`) teaching the concept cleanly.
  4. Send trigger + `Follow @handle & Comment "<KEYWORD>"` when delivering a study pack/PDF/sandbox link via DM.
  5. `3–5` targeted hashtags.
- **Track B · Viral Discovery / Tool Launch Style** *(open-source apps, IDM/Chrome replacements, quick fixes, trending dev tools)*:
  - **Do NOT write a numbered school syllabus (`Save the 5-point breakdown: 1... 5...`)!** Write for fast scrolling & DM shares:
  1. Crisp Hook line (`<= 90` chars, pain or contrast).
  2. 1–2 punchy human sentences framing the real everyday problem vs what this tool does (`no ads, no paywall`).
  3. Tight **`->` scannable arrow hits** (`3–4` short fragments, 10–14 words max each — never paragraph bullets).
  4. Any quick real-world honesty note in 1 casual line (`Heads up: ...`).
  5. Open URLs directly (Official Site + GitHub) or short action CTA + genuine 1-line debate/share question (`"Send to someone still..."` + `"A, B, or C?"`).
  6. `3–5` crisp hashtags.
  - **Mystery app variant** (the video hides the app's name): no name or links in the caption or pinned comment; end with `Follow @thelinuxdev & Comment "<KEYWORD>"`. The DM is one message with the name, links and safe steps, no questions. See the [viral app reel playbook](../insta-viral-tech-reels/references/viral-app-reel-playbook.md).
- **Track C · Copy-Paste Utility Cheatsheet** *(CLI setups, shortcuts, 1-command dev tools — zero DM gatekeeping, built for ~0.7–0.9x Share-to-Like ratios)*:
  1. **Tool + Friction-Killer Hook (`<= 90` chars):** Name the tool + exact zero-friction payoff (`"...in one command"`, `"...no deployment"`).
  2. **Copy-paste numbered steps (`1️⃣ / 2️⃣ / 3️⃣` or `👉`):** Put the exact command/shortcuts directly in the caption—include OS variants (`Windows PowerShell` vs `Mac / Linux`, or `Windows` vs `Mac` shortcuts).
  3. **Honest 1-line free-tier/limit note:** (`✅ Free to start... limits apply`) to prevent skeptical comments and boost credibility.
  4. **Low-friction close:** `📌 Save this for your next project.` + `0–3` exact niche tags (`#vscode #ai #coding`) + `Follow @handle for more.` (Zero tags is also valid when the topic is self-evident in Line 1; lint with `--style copy-paste-utility`).

### 4. Assemble the rest of the pack
Pinned comment, alt text (real description with topic keywords), 3 Topics, and the 5-tag set from [hashtag-system.md](./references/hashtag-system.md). For a new video, start from the closest kit in [caption-kits.md](./references/caption-kits.md).

### 5. Lint before publishing
Save the caption to a temp text file and run both linters (plus `ig-human/detect.py`):

```bash
python scripts/caption_lint.py caption.txt --keyword BYTES --term gcc --term "C compilation" --strict
python scripts/caption.py caption.txt --keywords "gcc,C compilation"
```

Fix every error. Treat warnings as decisions to justify, not noise. Never write code directives like `#include` in a caption - Instagram turns them into hashtags and they count toward the 5-tag total ("include directive" instead).

### 6. Test with Trial Reels
Publish hook A and hook B as Trial Reels (non-followers only), compare non-follower reach, avg watch time, sends/reach and saves/reach after ~72h, promote the winner. Log style + hook variant + tag set in the rotation log.

## Output format

```markdown
## Caption pack: <working title>
- Style / runtime: <S#> / <seconds>
- CTA keyword: <KEYWORD> -> delivers <exact deliverable>

### Hook variants (all <= 125 chars)
- A (shipped): ...
- B: ...
- C: ...

### Caption
```text
...
```

### Pinned comment
...

### Alt text
...

### Hashtags (<= 5)
#tag1 #tag2 #tag3

### Lint
`PASS - 0 error(s), N warning(s), score NN/100`
```

## Rules that override older advice

- **Keyword in quotes:** write `Comment "BOOT"`, never `Comment Boot`, in the caption, pinned comment, voice card and end card.
- **Match the channel first:** open the last 2 or 3 `CAPTIONS-SEO.md` files and keep their caption shape.
- **Max 5 hashtags.** More than 5 on one post can block publishing (Instagram Help Center, 2026). Older packs with 10-30 tags must be trimmed before reuse.
- **Hashtags do not drive reach.** Instagram's head says they help classification and search at best; put the effort into the hook, the concept and the share trigger.
- **The fold is the billboard.** First ~125 characters must carry the hook and the primary keyword.
- **Design for sends.** Before writing, answer: "who would a viewer DM this to?" If there is no answer, change the angle of the video or the caption promise.
- **No engagement bait** ("tag 10 friends", "follow for follow") - it is a Recommendation-Guidelines exclusion.
- **Never invent stats.** Cite `[Official]`, `[Study]` with sample size, or `[Opinion]` in research notes; keep the caption itself clean of unverified numbers.

## Failure modes and gotchas

- **15-tag legacy captions:** rejected at publish time - run the linter, trim to 5.
- **`#include` / `#define` in captions:** counted as hashtags; rephrase as "include directive".
- **Keyword not matching the end card:** the CTA keyword must be identical in video, caption and pinned comment.
- **Emoji wall:** more than 2-3 emoji reads as spam; keep the arrow/bullet/bolt only.
- **Markdown in caption:** backticks and `**bold**` render literally - write plain text.
- **Caption longer than the video deserves:** >2,200 chars is rejected; >80% of the limit is a warning.
- **Fold overflow:** keyword or hook only after 125 chars is invisible in feed - move it up.
- **Tag set rot:** re-check tag pages quarterly; restricted tags silently stop appearing.
