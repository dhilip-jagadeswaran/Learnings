# Final Caption Pack (`@thelinux.dev` · GPT-2 Next-Word Reel)

> Validated 24 Dec 2026 across `ig-caption`, `instagram-viral-captions`, `ig-human`, and `viral-captions-and-ctas`.
> Goal: comment **AI** + follow **@thelinux.dev** -> auto-DM the live GPT-2 visualizer link.

---

## 1. Final Caption (copy-ready)

```text
AI next word prediction: 50,000 scores, 1 winner.
Comment AI and I'll DM you the live GPT-2 link. Follow @thelinux.dev.

1. Six tokens go in.
2. Attention makes "approaching" snap straight back to "spaceship" in one bright line, and all of that happens before you can even blink.
3. Twelve layers test 50,000 words until "planet" wins at 62.24%.
4. Dial Temperature to zero point two and you're 99.75% safe. Crank it to one point six and "moon" and "station" jump up, which honestly caught me off guard the first time I tried it.
This is tiny GPT-2 running in your browser, not ChatGPT.

#AI #MachineLearning #GPT2 #LLM
```

- **Characters:** 619 / 2200
- **First 125 chars (fold preview):**
  `AI next word prediction: 50,000 scores, 1 winner.`
  `Comment AI and I'll DM you the live GPT-2 link. Follow @thelinux.dev.`
- **CTA keyword:** `AI` (matches end-card and auto-DM trigger exactly)
- **Ask:** one (comment AI for the DM link; follow line is attached)
- **Hashtags:** 4 (`#AI #MachineLearning #GPT2 #LLM`)

---

## 2. Pinned Comment

```text
Comment AI and I'll DM you the live GPT-2 visualizer.
Follow @thelinux.dev so the link reaches you, then tell me which dial you trust more: 0.2 Safe or 1.6 Creative?
```

## 3. Auto-DM Reply

```text
Here's the live GPT-2 visualizer from the Reel:
https://poloclub.github.io/transformer-explainer/

Slide Temperature from 0.2 to 1.6 and watch "planet" turn into "moon".
Which dial do you trust more?

Follow @thelinux.dev if you want more AI explained like this.
```

## 4. Alt Text

**Reel Alt Text:**
```text
Daylight white and electric violet Reel by @thelinux.dev: "AI never thinks: 50,000 score your word" plays over live GPT-2 next-word odds. "As the spaceship was approaching the" splits into six numbered tokens; attention links "approaching" back to "spaceship"; 12 layers rank "planet" first at 62.24%; Temperature drops to 0.2 (99.75% safe) then rises to 1.6 (letting "moon" and "station" jump up). Ends with a tiny GPT-2 browser note and a Comment "AI" plus Follow @thelinux.dev prompt.
```

**Cover Alt Text (fixed to 9:16):**
```text
Vertical 9:16 Reel cover for @thelinux.dev reading "AI NEVER THINKS: 50,000 SCORE WORDS" over a GPT-2 browser visualizer showing attention lines and shifting percentages, with the @thelinux.dev handle and a "COMMENT AI" pill.
```

**3 IG Topics:** `Artificial Intelligence`, `Tech & Science`, `Computers & Technology`

---

## 5. Validation Receipt

| Check | Result |
|---|---|
| `ig-caption/caption.py` (keywords: `AI next word prediction`, `GPT-2`, `comment AI`) | **READY** - 8/8 PASS, 0 warnings |
| `instagram-viral-captions/scripts/caption_lint.py` (`--keyword AI` + 3 terms) | **PASS** - 0 errors, 0 warnings, **100/100** |
| `ig-human/humanize.py` | **CLEAN** - 0 artefacts, 0 structural tells |
| `ig-human/detect.py` | **PASS 86.8** - burstiness 78.5, specificity 100, slop 100, fingerprint 100, voice 83.3 |

### Why shorter candidates were filtered out

| Candidate | Chars | Caption linters | `ig-human` | Decision |
|---|---:|---|---|---|
| Ultra-short | 287 | READY + 100/100 | 46.6 FLAGGED | Rejected: uniform sentences, no voice |
| 4-point structured | 443 | READY + 100/100 | 40.3 FLAGGED | Rejected: hashtag wall + uniform length |
| **Final** | **619** | **READY + 100/100** | **86.8 PASS** | **Shipped** |

## 6. Search Terms Used

- `AI next word prediction` (first line, inside the fold)
- `GPT-2` (second line, inside the fold)
- `comment AI` (second line, inside the fold)

> Note: `CAPTIONS-SEO.md` was left untouched because it was modified separately at 11:56; replace it with this pack when the video cut is final.
