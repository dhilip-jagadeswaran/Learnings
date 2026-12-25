---
name: trend-radar
description: >-
  Scans for current Reels trends - audio, formats, hooks, topics - and decides
  which ones fit the channel without copying them. Use for a monthly trend
  check, when the user asks "what's trending", whether to use trending audio,
  or how to join a trend in a tech explainer without losing the brand.
metadata:
  version: "1.0"
---

# Trend Radar

Trends are borrowed distribution, not identity. This skill runs a repeatable scan, scores each trend for fit, and defines how to adopt it without turning the channel into a copy machine (which Instagram's originality rules punish).

## What is actually available

- **Reels Trends** (the in-app trending-audio list) requires a **professional account, is US-only and mobile-app only** `[Reported]` Socialinsider, Sep 29 2026. Outside the US, use the music picker's Trending tab, the professional dashboard if shown, and cross-account observation instead.
- Adding trending audio to carousels/photos reportedly makes them eligible for the Reels feed `[Reported]` Buffer, Dec 17 2026.
- No public A/B data isolates original vs trending audio performance `[Gap]`.

## Workflow (20 minutes, weekly; review monthly)

### 1. Collect (10 min)
- In-app: Reels Trends / music picker Trending, if available.
- Competitors: the last 10 Reels from 5 peer accounts in the niche - note views vs their median (outliers only).
- Search: Google News RSS for `Instagram Reels trend <month>` and one Reddit/X scan for `trending reels format`.
- Own data: which of your hooks/formats beat the median this month (`reel-analytics-loop`).

### 2. Write each candidate as a row
| Trend | Type (audio/format/hook/topic) | Evidence of lift | Age | Fit 1-5 | Effort 1-5 | Decision |

Fit criteria:
- topic fit (Linux/C/dev education),
- audience fit (beginner vs advanced),
- can it be original (structure yes, content no),
- does it survive sound-off (captions readable),
- does it age badly in 2 weeks.

Decision = ADOPT (structure), SKIP, or WATCH.

### 3. Adopt the structure, never the content
Examples that work for tech education:
- "my top 10 X" → "my top 5 terminal commands you don't know"
- "wait this is so cool" → reveal a `/proc` trick
- before/after toggle → `df -h` vs `df -i`
- "things I wish I knew" → "3 Linux things I wish I knew before my first server"

Keep the trend's rhythm/format; fill it with your own teaching and visuals. Never re-upload someone's clip, and don't copy captions word for word.

### 4. Audio rules for explainers
- Use the trending sound as a **1–2s sting or low bed**, not as the voice.
- Original voiceover is transcribed and becomes search data; trending music never is `[Practitioner]` Metricool, Jun 24 2026.
- Keep captions complete in case the audio is skipped/muted.

### 5. Log
Keep a trend ledger next to the rotation log: date, trend, decision, result (sends/1K after adopting). After 2 months, retire any trend type that never beat the median.

## Failure modes
- Chasing every trend - each costs a video slot.
- Using a trend that fights the brand's calm explainer tone.
- Copying another creator's exact joke/caption (originality + ethics).
- Music-only Reels (muted Reels are demoted).
- Trend audio that will be muted in some countries (rights).
- Adopting a trend 3 weeks late.
