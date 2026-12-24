# Reel Script — "How Transformers Predict the Next Word Live" (`@thelinux.dev` · ~50s Deep-Dive)

- **Status:** `VALIDATED · UPGRADED 70->90 MODERN STORY ARC · LIAM + MIXKIT #634`
- **Visual Style:** **`S8 · Daylight Editorial Live-UI Zoom`** (`#F3F4F8` Crisp Studio Surface · `#FFFFFF` Floating Browser Window · `#0F172A` Slate Ink · `#6D28D9` Electric Violet · `#E11D48` Alert Coral · `#FDE047` Active Gold Pill)
- **Growth Mechanic (Zero-Leak Comment-to-DM + Sends Funnel):**
  - Browser URL, `TRANSFORMER EXPLAINER` header logo, external icons, 600MB download text, and bottom-right docs icon are **100% hidden** in all video & cover frames, plus omitted from Caption and Pinned Comment (and zero `"ChatGPT"` on Frame 0).
  - Named-persona DM Share prompt (`"Send this to a friend learning AI"`) + Comment keyword **`AI`** (`follow @thelinux.dev + comment "AI"` -> DM link; zero Vote clutter).
- **Voice, Music & Pacing (`VOICE.md` Track A):** `en-CA-LiamNeural`, `RATE = "+0%"`, `PITCH = "+0Hz"` + Verified Liam Clarity EQ (`highpass=115, -2.5dB@200Hz, +2.4dB@3.2kHz, lowpass=10500`), real Mixkit #634 (`"Your Breath"`, `1800 Hz` LPF, ducked `-21 dB` under speech, zero sine drone) + `28` CC0 SFX cues, **`hook = 3.23 s <= 3.50 s`**, **`total = 42.173 s`**.

---

## 1. Tech Fact-Check Table (`tech-fact-check` Primary Sources)

| Claim in Script / On Screen | Verified Source & Measurement | Date Verified |
|---|---|---|
| Runs GPT-2 (small, 124M) locally with 12 identical Transformer blocks | Polo Club Transformer Explainer paper/docs + live UI label (`Transformer Block 1` + `11 more identical Transformer Blocks`) | 2026-12-23 |
| Vocabulary exceeds 50,000 tokens (`50,257` tokens in GPT-2) | OpenAI GPT-2 / Transformer Explainer architecture | 2026-12-23 |
| `"As the spaceship was approaching the"` -> `planet 62.24%` (`Temp 0.8`), `99.75%` (`Temp 0.2`), `24.35% / 19.55% / 18.80% / 18.67%` (`Temp 6`) | Directly observed in `raw_capture/seq/f_00165.jpg`, `f_00302.jpg`, and `f_00360.jpg` | 2026-12-23 |
| It is an educational GPT-2 demo, NOT ChatGPT | Explicitly clarified in Scene 6 (`35.80–42.76 s`), Caption & Alt Text (omitted from opening Frame 0) | 2026-12-23 |

---

## 2. Hook Variants (`reel-hook-lab` — Artifact-First, Zero Clickbait, Zero "ChatGPT" on Opening)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Check |
|---|---|---|---|---|
| **A (Primary)** | Misconception + Live Odds | `AI isn't thinking: it scores 50,000 word odds?` | **95/100 `[STRONG]`** | `hook_lint.py --text "AI isn't thinking: it scores 50,000 word odds?" --keyword AI --payoff "50,000,word"` |
| **B (Trial Arm B)** | Mechanism + 12 Blocks | `GPT-2 doesn't read sentences: 12 AI blocks score 50,000 odds?` | **97/100 `[STRONG]`** | `hook_lint.py --text "GPT-2 doesn't read sentences: 12 AI blocks score 50,000 odds?" --keyword AI --payoff "50,000,odds"` |
| **C (Backup)** | Question Contrast | `How does AI pick 1 word from 50,000 without thinking?` | **89/100 `[STRONG]`** | `hook_lint.py --text "How does AI pick 1 word from 50,000 without thinking?" --keyword AI --payoff "word,50,000"` |

---

## 3. Timed 7-Beat Storyboard & Audio Map (`en-US-AndrewNeural`, `RATE = "-3%"`, Plain-English Mid-Level Flow)

| Beat | Target Window | Live UI Capture Zoom + Plain-English Visuals | Narration (`speech`) & Cue-Locked SFX |
|---|---|---|---|
| **01 · `hook`** | `0.03–3.26s` | Live `Probabilities` (`54.67% -> 20.87%`..`6.11%`) showing how an interactive site traces every word. | **L1:** *"How does AI choose its next word? Watch live."* · UI blip + click + impact |
| **02 · `tokens`** | `3.26–14.08s` | Explains the website story: type `"As the spaceship was approaching the"` and watch AI split words into small numbered parts. | **L2:** *"This interactive website lets you see inside an AI model step by step. Say we type: As the spaceship was approaching the. First, it splits the words into small numbered parts."* · Swipe + select + typing + tick |
| **03 · `attention`** | `14.08–21.75s` | Context spotlight connecting clues (`approaching` -> `spaceship`) instead of guessing randomly. | **L3:** *"Next, instead of guessing randomly, a spotlight connects helpful clues together, so approaching links directly back to spaceship."* · Swoosh + rollover + toggle clicks + chime |
| **04 · `layers`** | `21.75–29.95s` | 12 checking layers pass clues forward across 50,000+ words until `"planet"` wins first place (`62.24%`). | **L4:** *"Then twelve checking layers pass those clues forward across fifty thousand words, until planet wins first place at sixty two percent."* · Whoosh + threetone + confirm |
| **05 · `temp`** | `29.95–40.17s` | Temperature control dial (`0.2 -> 99.75% safe` vs `1.6 -> moon & station`). | **L5:** *"And this control dial is called Temperature. Turn it low, and AI picks safe at ninety nine percent. Turn it high, and creative words like moon and station appear."* · Whoosh + click + glass chime + riser + impact |
| **06 · `caveat`** | `40.17–47.66s` | Full overview pull-back + honest note (`GPT-2 small learning model inside browser, not ChatGPT itself`). | **L6:** *"Just remember: this learning website runs a small GPT two model inside your browser, not ChatGPT itself."* · Whoosh + toggle |
| **07 · `cta`** | `47.66–54.34s` | Clean ESL-friendly discussion + DM link CTA (`prefer safe or creative?`, `comment AI`). | **L7:** *"Which mode do you prefer, safe or creative? Tell me below, and comment AI to get this website link in your DM."* · Whoosh + 3 pops + confirm |

---

## 4. Exact Spoken Map (`build_video.py` — Universal Storytelling Script @ `-5%`)

```python
VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "-5%"
LEAD_IN = 0.03
TAIL = 0.20

LINES = [
    dict(
        id="L1",
        scene="hook",
        speech="How does AI choose its next word? Watch live.",
        caps=["How", "does", "AI", "choose", "its", "next", "word?", "Watch", "live."],
        gap_after=0.20,
    ),
    dict(
        id="L2",
        scene="tokens",
        speech="This interactive website lets you see inside an AI model step by step. Say we type: As the spaceship was approaching the. First, it splits the words into small numbered parts.",
        caps=["This", "interactive", "website", "lets", "you", "see", "inside", "an", "AI", "model", "step", "by", "step.", "Say", "we", "type:", "As", "the", "spaceship", "was", "approaching", "the.", "First,", "it", "splits", "the", "words", "into", "small", "numbered", "parts."],
        gap_after=0.22,
    ),
    dict(
        id="L3",
        scene="attention",
        speech="Next, instead of guessing randomly, a spotlight connects helpful clues together, so approaching links directly back to spaceship.",
        caps=["Next,", "instead", "of", "guessing", "randomly,", "a", "spotlight", "connects", "helpful", "clues", "together,", "so", "approaching", "links", "directly", "back", "to", "spaceship."],
        gap_after=0.22,
    ),
    dict(
        id="L4",
        scene="layers",
        speech="Then twelve checking layers pass those clues forward across fifty thousand words, until planet wins first place at sixty two percent.",
        caps=["Then", "12", "checking", "layers", "pass", "those", "clues", "forward", "across", "50,000|2", "words,", "until", "planet", "wins", "first", "place", "at", "62%.|3"],
        gap_after=0.30,
    ),
    dict(
        id="L5",
        scene="temp",
        speech="And this control dial is called Temperature. Turn it low, and AI picks safe at ninety nine percent. Turn it high, and creative words like moon and station appear.",
        caps=["And", "this", "control", "dial", "is", "called", "Temperature.", "Turn", "it", "low,", "and", "AI", "picks", "safe", "at", "99%.|3", "Turn", "it", "high,", "and", "creative", "words", "like", "moon", "and", "station", "appear."],
        gap_after=0.22,
    ),
    dict(
        id="L6",
        scene="caveat",
        speech="Just remember: this learning website runs a small GPT two model inside your browser, not ChatGPT itself.",
        caps=["Just", "remember:", "this", "learning", "website", "runs", "a", "small", "GPT-2|2", "model", "inside", "your", "browser,", "not", "ChatGPT", "itself."],
        gap_after=0.22,
    ),
    dict(
        id="L7",
        scene="cta",
        speech="Which mode do you prefer, safe or creative? Tell me below, and comment AI to get this website link in your DM.",
        caps=["Which", "mode", "do", "you", "prefer,", "safe", "or", "creative?", "Tell", "me", "below,", "and", "comment", "AI", "to", "get", "this", "website", "link", "in", "your", "DM."],
        gap_after=0.0,
    ),
]
```
