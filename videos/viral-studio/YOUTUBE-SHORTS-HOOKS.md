# YouTube Shorts Hooking Playbook & Open-Source Skills (`@TheLinuxDev`)

> Verified web research captured on **2027-01-02** while launching `@TheLinuxDev` on YouTube Shorts (`UCWHb3eiRUJd_MuJvazlptWg`).

---

## 1. Best Open-Source AI Agent Skills

1. **[`sergebulaev/youtube-skills`](https://github.com/sergebulaev/youtube-skills)** — *9 focused packaging & hook-scripting skills (Claude Code & Codex)*
   - Key skill: [`yt-hook-scripter`](https://github.com/sergebulaev/youtube-skills/blob/main/.codex-marketplace/youtube-skills/skills/yt-hook-scripter/SKILL.md) (plus `yt-title-optimizer`, `yt-description-writer`, `hook-formulas.md`)
   - Patterns:
     - `Y7` Restate-and-Raise (long-form 30s)
     - `Y8` Cold-Open Payoff Tease (long-form 30s)
     - `Y9` Question-and-Contract (long-form 30s)
     - `Y10` **Shorts 3-Second Hook** (tension/payoff on frame one + designed loop ending)
   - Install (Codex CLI):
     ```bash
     codex plugin marketplace add sergebulaev/youtube-skills
     codex plugin add youtube-skills@youtube-skills
     ```
   - Install (Claude web/Desktop): *Skills -> Add from GitHub -> `sergebulaev/youtube-skills`*

2. **[`AgriciDaniel/claude-youtube`](https://github.com/agricidaniel/claude-youtube)** — *Full YouTube creator toolkit (14 sub-skills, beta)*
   - `/youtube hook`: generates **5 hook variants** (*shock, problem-agitation, story, curiosity-gap, social proof*) with **drop-off risk ratings**.
   - Also covers `/youtube script`, `/youtube seo`, `/youtube thumbnail`, `/youtube audit`, and Shorts optimization.
   - *Note:* README notes a paid partnership with DataForSEO.

3. **Free Web Library — [Promptslove: YouTube Shorts Hooks (Nov 2026)](https://promptslove.com/blog/youtube-shorts-hooks/)**
   - Highlights YouTube's **~1-second hook window** (citing Jenny Hoyos / YouTube blog), the **`viewed vs. swiped away`** metric, and the **3-layer hook** (*first frame + short on-screen text + first spoken sentence all making the same promise, paying off by second 3*).
   - **60 copy-paste hooks** across *Curiosity Gap, Contrarian Claim, Mistake Warning, Result First, Number & List, Story Teaser*, plus 7 AI prompts.
   - Searchable hook library: `promptslove.com/hooks` (1,488 video hooks, 790 written hooks).

---

## 2. `@TheLinuxDev` YouTube Shorts Hooking Playbook

### The 5 Hook Formulas That Work in Tech / Linux Shorts

| Formula | Why It Works | `@TheLinuxDev` Example |
|---|---|---|
| **Myth -> Slap** | Breaks an assumption every coder holds | *"Your CPU has never seen a single line of C."* / *"Your program does NOT start at `main()`."* |
| **Pain -> Instant Fix** | Hits a frustrating bug viewers actually lived through | *"Download died at 99%? Stop paying for IDM."* / *"Windows blue-screened and your USB won't install? Run 3 Linux commands."* |
| **Mystery Metric** | Creates an itch to resolve a concrete number | *"7 lines of C just became 845 lines, before compiling even started."* |
| **Contradiction / Blame Flip** | Flips who is at fault so the viewer leans in | *"Your torrent stuck at 99% isn't your Wi-Fi."* / *"AI says 'Done'. Your build says 'TypeError'."* |
| **POV / Secret Tool** | Promises insider leverage in seconds | *"One free open-source tool gives Claude Code a whole dev team."* |

*(Early proof on `@TheLinuxDev`: **"Your C Program Starts at `main()`? Wrong: 3 Things Run First"** (`tW9YLfxqWwc`) hit 113 views first — a textbook Myth -> Slap hook.)*

### 3-Layer First-Second Rule (Mute-First)
1. **Frame 0 visual (no fade-in, no logo intro):** Open directly on the problem or diagram (`BUILD FAILED`, `99% Stuck`, `hello.c -> 845 lines`, `main()` crossed out).
2. **First spoken sentence (<= 8-10 words):** Zero filler (*no "Hey guys" / "In this video"*). Start on the conflict.
3. **On-screen headline (3-6 words):** Keep inside the center safe zone (clear of YouTube's bottom title and right-side buttons).

### Retention & Loop Mechanics
- Change visual state every **2-4 seconds** (highlight a line, zoom terminal output, pop an arrow or badge).
- Use **step signposting** (*"Step 1... Step 2... Step 3, and here's the trap"*) to drive completion bias.
- **Cut dead air** between sentences.
- **Loop endings** instead of *"Thanks for watching"*: finish with *"...and that's why"* feeding straight into the Frame-0 hook, or tease Part 2 directly.

### Ready Hook Lines for Remaining Shorts (`04`-`09`)
- `04` **ECC:** *"Your AI keeps saying 'Done' on broken code. Here's the free fix."*
- `05` **Torrent 99%:** *"Your torrent stuck at 99% has nothing to do with your internet."*
- `06` **Phone Control:** *"You can now run your laptop's AI coding agent from your phone."*
- `07` **Linux No USB:** *"Want Linux next to Windows? You don't need a USB stick anymore."*
- `08` **Prism DM:** *"Stop losing 10 GB downloads at 99%. This free app replaces IDM."*
- `09` **Linux Boot:** *"4 hidden programs run before you ever see your Linux login screen."*

### Analytics Benchmark (`Stayed to watch` / Viewed vs. Swiped Away)
- **< 60% stayed:** Rewrite the first 2 seconds and Frame-0 visual.
- **65-75% stayed:** Solid hook; tighten pacing and re-hooks across seconds 5-25.
- **80%+ stayed:** Winner format; clone the structure for the next topic.
