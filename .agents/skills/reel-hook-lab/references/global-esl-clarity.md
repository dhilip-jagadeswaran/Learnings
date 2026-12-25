---
name: global-storytelling-reels
description: >-
  Turns technical AI tools, interactive websites, and coding explainers into
  clear, slow-paced, story-driven Instagram Reels tailored for non-native
  global English audiences (including Tamil, Indian, and international devs).
  Use when a technical Reel feels rushed, jargon-heavy, disconnected from the
  website's core idea, or hard to follow by ear.
metadata:
  version: "1.0"
---

# Global Storytelling Reels (ESL-First Clarity & Zero-Drift Sync)

Technical Reels fail when they read like fast American podcasts or jump straight
into isolated UI widgets without telling the viewer **what the site or tool is
for**. This skill locks four hard gates learned directly from live watch-test
audience feedback.

## 1. Story-First Narrative Arc (Show What the Site Does, Not Just Widgets)

Every walkthrough of a website or developer tool must trace **one continuous story**
from user input to final outcome:

1. **Hook (`0.0–3.5s`):** Ask a concrete, curiosity-driven question over live UI proof (*"How does AI choose its next word? Watch live."* / *"Still paying for IDM, or stuck on slow Chrome?"*).
2. **Anchor the Website / Tool Idea First (`~3.5–10s`):** State in one plain sentence what the site lets the user *actually see or test* (*"This interactive website lets you see inside an AI model step by step."*), then introduce **one running example** (`"As the spaceship was approaching the"` or a `20 GB` ISO download).
3. **Trace One Connected Journey (`10–35s`):** Every step must cause the next step:
   - Never name an internal word (`"approaching"`, `"spaceship"`) unless the previous beat already showed and spoke that prompt.
   - Replace textbook jargon with concrete analogies:
     - Tokens -> **small numbered word parts**
     - Self-Attention (`Q/K/V`) -> **a spotlight connecting clues together**
     - Transformer Layers / MLP / Softmax -> **checking layers narrowing down the list**
     - Temperature -> **a simple control dial (`safe` vs `creative`)**
     - Parallel HTTP Ranges -> **splitting one file like puzzle pieces across fast lanes**
4. **Aha! Control Knob + Honest Reality Check (`35–46s`):** Show the user-controlled payoff (`Temperature 0.2 -> 99.75%` vs `1.6 -> moon / station`; or `unsigned installer -> verify SHA-256`) and give any honest sandbox note (*"runs a small GPT-2 model inside your browser, not ChatGPT itself"*).
5. **Low-Cringe Peer CTA (`End`):** Pair one real choice question (`"Safe or creative?"` / `"Would you replace Chrome's downloader?"`) with either a clean Comment-to-DM trigger or open link in Caption/Pinned Comment.

## 2. Universal Global English Rules (Tamil / Indian & International Viewers)

Write every spoken script as if a bright developer whose **first language is Tamil,
Hindi, Telugu, German, or Japanese** is listening on phone speakers at 11 PM:

- **Ban US idioms & rapid slang in voiceover:** Never write `"odds"`, `"underdogs"`, `"guessing blind"`, `"no-brainer"`, `"right off the bat"`, `"plays safe"`, `"game changer"`, or `"drop your pick"`.
  - Use clear global equivalents: `"scores"` / `"chances"`, `"other words"`, `"guessing randomly"`, `"simple choice"`, `"picks safe"`, `"tell me below"`.
- **Minimize slurred contractions:** Prefer `"does not"`, `"is not"`, `"will"` over fast `"isn't"`, `"doesn't"`, `"I'll"` when phrasing a key takeaway or hook.
- **Short crisp clauses (`6–11` words per sentence):** End sentences cleanly so Neural TTS drops pitch naturally and gives listeners time to absorb one idea per beat.
- **Calm Global Pacing (`RATE`):**
  - Conceptual AI / OS / Architecture explainers: **`RATE = "-5%"` to `"-3%"`**, inter-scene breaths **`0.20–0.28s`** (plus up to one `0.30–0.32s` reveal pause).
  - Visual walkthrough / product showcase: **`RATE = "-3%"` to `"+0%"`**.
  - Avoid slow extremes (`<= -8%` drags) and rushed speeds (`>= +3%` clips non-native comprehension on dense topics).

## 3. Strict UI + Audio + Number Sync (`Zero Drift` Rule)

Automated linters cannot catch numbers or screens drifting out of sync with speech:

1. **Digits Spoken == Digits Visible (`100%` Exact):** If the live browser shows `Temperature = 0.2` and `99.75%`, **never** narrate `"ninety seven percent"` or put `97.31%` on a Cover badge (`0.2 -> 99.75%`, `1.6 -> 24.35% / 18.67%`).
2. **No Mid-Transition Blanks on Frame 0–3.5s:** Clamp `hook` capture ranges strictly before any dropdown click or state reset so Frame 0–3s stay 100% populated.
3. **Never Chop Left/Right Edges During Zooms:** Keep zoomed target tokens (`Embedding`, `Probabilities`, file sizes) comfortably inside the viewport (`>= 24px` padding) with zero clipped letters (`"eship"`).
4. **Hide Distracting Floating Buttons (`docs`, external links, top bars):** Mask floating corner icons explicitly when zoomed out on full-flow overviews.

## 4. Mandatory Human Watch-Test Sign-Off

Never declare a Reel done after `ffprobe` / `caption_lint.py` alone. Always invoke **`human-reel-critic`** (`read_file` with `VideoOptions` `frames + audio`, `FPS=1`, `0..60000 ms`) + Cover inspection (`read_file` `ImageOptions`) to check:
- Does the spoken story explain *what the tool/site does*?
- Can a Tamil/Indian/ESL viewer follow every word comfortably without squinting?
- Does every spoken number match the pixels shown right at that second?
