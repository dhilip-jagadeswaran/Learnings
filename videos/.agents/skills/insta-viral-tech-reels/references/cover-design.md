# Cover Design

The cover is the thumbnail in the grid and the Reels tab - it is the only frame most people will ever see. Design for 32 px first, 1080 px second.

## Constraints

| Format | Size | Notes |
|---|---|---|
| Reels cover | 1080×1920 | the grid shows the centre 1080×1440 (3:4); keep text in x 65–1015, y 270–1250 |
| Feed/carousel | 1080×1350 | 4:5 |
| Story/thumbnail check | 360 wide | squint test at phone size |

Safe zones: keep the title, badge and keyword inside `y: 420–1500` (the centre square); the very top and bottom are UI chrome.

## Workflow

### 1. One idea per cover
- Headline: <= 5 words, one keyword ("HOW GCC MAKES BYTES").
- One supporting visual (a diagram fragment, a chip, a terminal line) - not a screenshot of the whole video.
- Optional: episode badge (`Part 6/6`), keyword chip (`Comment "LINUX"`), handle.

### 2. Type
- Huge headline: 90–140 px at 1080 width; max two lines.
- Contrast ratio high (white on dark, or accent on dark). Never thin weights.
- Same font family as the video HUD; one accent colour from the style palette.

### 3. Compose
- Keep the brand backbone: dark base `#070B14`-family, minimal HUD, `@thelinuxdev`.
- Put the headline in the upper half of the centre square; the visual below it.
- Leave breathing room: >= 60 px margins inside the square.
- Avoid full-frame text walls - a cover is an image with a title, not a slide.

### 4. Squint test
Scale to 360 px: if the headline is not readable in one second, cut words or raise size.

### 5. Variants
Make 2–3 covers per video (A: question, B: number, C: contrast). Change the cover after publishing if the first 24h flop - the grid position can be re-tested without touching the video.

### 6. Alt text
`Cover: "<exact title>" on a <palette> <grid> background, showing <visual>, with @thelinuxdev and Comment "<KEYWORD>".`

## Output format
```markdown
## Cover: <video>
- Headline: "<5 words>"
- Sub: "<optional>"
- Badge: Part N/M · Keyword chip
- Palette: #... / #...
- Variants: A <...>, B <...>
- Alt text: <...>
```

## Failure modes
- Title cropped by the 3:4 grid crop.
- 8-word headline that becomes unreadable at 32 px.
- A busy screenshot as the background.
- Mismatch between cover promise and video (kills retention).
- Cover text without any visual.
- Forgetting alt text.
- Different fonts/palette from the video - the feed stops looking like a set.

## Approved explainer layout (@thelinuxdev)

- Problem headline in normal sentence case ("Your PC can't find Linux"), not all caps.
- One hero image, `@thelinuxdev` bottom left, `Comment "<KEYWORD>"` button bottom right.
- All inside the 3:4 crop. Compare with the last 2 or 3 covers before showing it.

## Dual-Icon + Tool & Friction-Killer Lockup (Dev-Utility Pattern, 183K–630K Outliers)

Observed on `@akas.codes` (24K followers, 183K–630K views on dev-tool Reels):
- **Top Icon Lockup:** Place 1–2 recognizable tool logos above the headline (`VS Code + Antigravity`, `VS Code + Cloudflare`, `GitHub`) for 0.2s pattern recognition.
- **2-Line Headline + Friction-Killer Sub-line:**
  - Line 1 (White bold): Concrete tool or action (`Share your localhost with ngrok`, `4 VS Code shortcuts`, `5 GitHub link tricks`).
  - Line 2 (Accent pill/underline): Immediate friction-killer or spectrum qualifier (`one command, no deployment`, `free, without any deployment`, `change one word in the link`, `from the easiest to the hardest`, `for messy code`).
- **Preview-Card Cover Variant:** Show the clean 3-card or 6-tile grid (or a 7-row command card with item #5 blurred as `?`) right inside `y: 420–1500` so the cover previews the exact artifact viewers get by watching or saving.
