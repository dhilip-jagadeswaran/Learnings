# Script Beat Blueprints & Sync Schema

Target **`~2.5 words/sec`** at `RATE = "+0%..+4%"`. Every scene defines concrete
visual beats shifting focus every **`1.5–2.5s` (`<= 3.0s` max)**.

## 1. Format A: `20s` Myth-Buster / Micro Speed Race (`45–55` Words)
- **`s1` (`0.0–3.0s`, `~8w`):** Frame-0 red paradox/strikethrough (`~~grep -rn~~` or `100% FULL`) + `1.00→1.08` punch-in (`deny` SFX at `-50ms`).
- **`s2` (`3.1–9.2s`, `~16w`):** Dual benchmark bar race (`grep` crawling vs `rg` Done) + digital stopwatch (`1.00→1.04` push, `tick` SFX every `2s`).
- **`s3` (`9.3–16.8s`, `~18w`):** Root-cause visual (`.gitignore` skip + SIMD / directory entry→inode) + 1-line spotlighted terminal command (`>= 22px`).
- **`s4` (`17.0–20.0s`, `~8w`):** Emerald payoff (`0.04s`) + `allow` chime + `"And that's why..."` seamless verbal/BGM loop into `t=0.0s`.

## 2. Format B: `45s` Wrong-vs-Right / Benchmark Split (`105–120` Words)
- **`s1` (`0.0–3.4s`, `~9w`):** Pain hook (`"1.8 GB Docker image for a 12 MB binary?"`, `y >= 300`).
- **`s2` (`3.5–13.5s`, `~25w`):** `❌ Wrong Way` breakdown (3 quick highlights `~3s` each: bloated base + build cache + dev tools left inside).
- **`s3` (`13.6–26.5s`, `~32w`):** `✅ Right Way` mechanism (`multi-stage` conveyor + animated cursor/packet transferring binary artifact across build stages).
- **`s4` (`26.6–41.0s`, `~35w`):** Live size gauge (`1.82 GB → 18.4 MB`) + single `0.32s` micro-pause before spotlighted `COPY --from=builder`.
- **`s5` (`41.2–45.0s`, `~10w`):** Production deploy payoff + `"Comment SLIM"` + loop hook back into `s1`.

## 3. Format C: `55s` Lifecycle Deep Dive (`130–145` Words)
- **`s1` (`0.0–3.5s`, `~10w`):** Live 3 AM outage banner (`502 Bad Gateway` flashing crimson inside `y: 300–1225`).
- **`s2` (`3.7–15.0s`, `~28w`):** Happy-path `0-to-100` SVG flow (`Client → Nginx → Upstream Socket`) with moving cursor & glowing packet orb.
- **`s3` (`15.2–31.0s`, `~40w`):** Failure injection (`502` vs `504` split across 2–3 sub-beats `<= 2.8s` each — never frozen boxes).
- **`s4` (`31.2–51.0s`, `~48w`):** 3 read-only CLI checks typed one by one (`ss -lnt`, `curl -I`, error log line spotlight).
- **`s5` (`51.2–55.0s`, `~10w`):** Red→green `200 OK` flip + `"Send to backend on-call"` + loop handoff.

## 4. Format D: `24–40s` Zero-Friction Dev Utility Demo (`@akas.codes` Outlier Pattern)
- **`s1` (`0.0–2.5s`):** Dark IDE grid + dual tool-logo lockup + 2-line `Tool + Friction-Killer` title (`"Antigravity in VS Code"` / `"one command"` or `"Share localhost"` / `"no deployment"`). No intro, no greeting.
- **`s2` (`2.5–10.0s`):** Synthetic VS Code / terminal opens inside a realistic mini workspace (`my-app` / `emmas-bakery`); kinetic 2-word callout (`New [TERMINAL]`) as the exact 1-line command types live (`irm ... | iex`, `ngrok http 3000`, `cloudflared tunnel`).
- **`s3` (`10.0–22.0s`):** Live execution proof (progress bar `100%`, generated URL, or browser preview loading) — or, for multi-item lists (`5–7` tips), flash the preview card early with one middle item blurred (`?`) as a mid-video re-hook.
- **`s4` (`22.0–26.0s`):** Instant result / free-tier caveat + soft `Save` / `Follow` cue, with exact Windows + Mac/Linux copy-paste commands placed directly in the caption (`Track C: copy-paste-utility`) to maximize DM shares.

## 5. Timeline & Playwright Frame Contract
- **Per-scene JSON schema:**
  ```json
  {
    "id": "s2",
    "text": "Spoken TTS text using tts_map tokens",
    "gap_after": 0.16,
    "sfx_cues": [["pop", "word_key", -50]]
  }
  ```
- **Playwright `t=0.0s` Anti-Blank Rule:** Wait for `await page.evaluate("() => document.fonts.ready")` before capturing frame `0`; initialize `s1` elements visible (`opacity: 1`) at `t=0.0s` and start entrance animations at `t=0.04s`. Wrap SVG connectors in `<g>` toggled with their target cards.
