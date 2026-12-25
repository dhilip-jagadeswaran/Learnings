---
name: carousel-companion
description: >-
  Turns a Reel, script, or structured topic into a save-optimised 1080x1350 (4:5)
  Instagram or LinkedIn carousel — slide-by-slide narrative copy, swipe
  momentum loops, visual diagram notes, alt text, and hashtags. Combines
  @thelinux.dev Reel-to-carousel production with multi-slide narrative arcs.
metadata:
  version: "2.0"
includes:
  - references/**
---

# Carousel Companion

Reels buy reach; carousels buy saves and shares. Every slide has one job: make the thumb swipe to the next. This hub combines **@thelinux.dev `1080×1350` educational deck specs**, **Narrative Swipe-Momentum Mechanics** ([references/carousel-narratives.md](./references/carousel-narratives.md) & [patterns](./references/carousel-narratives-patterns.md)), and **standalone Carousel formatting** ([references/ig-carousel.md](./references/ig-carousel.md)).

## Slide Architecture (`7–10` Slides Sweet Spot)

| Slide | Role | Rules |
|---|---|---|
| **1. Hook Cover** | Stop the scroll (`<= 2s` skim) | `<= 8` word big claim + 1 clear focal visual + swipe cue (`Swipe ->`) |
| **2. Stakes** | Make it personal & earn Swipe 3 | Show why the viewer loses time/reliability without this |
| **3–N-2. Value Beats** | **One idea per slide** | End each slide on a mini open loop (`"...but there is a catch ->"`), claim -> why -> SVG diagram/code |
| **N-1. Rule / Cheatsheet** | Reference card built for Saves | Clean copyable 3-line summary or runnable CLI snippet |
| **N. Payoff + CTA** | Bookend Slide 1 + Single CTA | Echo opening phrase/number; pair Save + Send + `Follow @thelinux.dev` / `Comment "<KEYWORD>"` |

- **List math:** `N` core items -> `N + 3` slides (Hook + Stakes + Items + Bookend CTA). Split crowded slides rather than squeezing two ideas onto one card.
- **Standalone Slide 2 & 3 rule:** Instagram often re-serves carousels starting on Slide 2 or 3 after 24–48h, so make early body slides punchy on their own.

## Design & Platform Constraints

- **Instagram (`1080×1350`, `4:5`):**
  - Keep `>= 80px` horizontal safety margins (`920px` usable width; Slide 1 hero title + diagram + `Swipe ->` inside `y: 135–1215`, avoiding `top 120px` / `bottom 200px` chrome).
  - Body text `>= 26–28px`, `<= 25–40` words per slide; keep commands/paths intact (never split across slides).
  - Match the Reel's palette (`S1–S9`) cleanly; subtle `(1/8)` counter in top corner.
- **LinkedIn Adaptation (when cross-posting):**
  - Same core deck as PDF document post; tolerates `~20–30%` more text (1 short supporting example), peer-to-peer tone with minimal emoji, and Comment CTA instead of Save.
- **Caption & Packaging:** Hand off deck caption to `instagram-viral-captions` (`<= 5` tags, `<= 125`-char fold hook expanding the compressed slide story) + per-slide descriptive Alt Text. Optional subtle native IG audio for Reels-tab eligibility.

## Failure Modes
- Wall of text or 2 competing concepts crammed onto one slide.
- Weak Slide 1 or middle slide that closes a loop without opening momentum to the next card.
- Mismatched styling or raw unstyled Markdown backticks across slides.
