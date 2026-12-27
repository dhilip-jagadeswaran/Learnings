---
name: reel-analytics-loop
description: >-
  Logs and reviews Instagram Reels performance, runs zone-by-zone retention and
  account post-mortems, and codifies/updates a channel's proven winning formula
  from real data. Pairs with reel-hook-lab and tech-booster-research.
metadata:
  version: "2.0"
includes:
  - references/**
  - scripts/**
---

# Reel Analytics Loop

Views are vanity. This canonical hub combines **quantitative KPI logging (`reel_log.py`)**, **outlier post-mortems** ([references/ig-audit.md](./references/ig-audit.md)), **zone-by-zone retention diagnostics** ([references/retention-audit.md](./references/retention-audit.md)), and **winning channel formula extraction** ([references/channel-formula.md](./references/channel-formula.md)).

## Metric Priority (Reels Insights, 2026)

Track derived rates normalized per 1K reach/views — **never compare absolute totals against industry averages**:
1. **3-Second Skip Rate / Hold Rate:** Hook + Frame-0 failure if `< 40–50%` hold (`> 40%` skip).
2. **Avg Watch Time / Completion:** Absolute seconds & curve drops against your own rolling median.
3. **Sends per 1K Reach (`#1` Growth Signal)** & **Saves per 1K (`#2` Depth Signal)**.
4. **Profile Visits / Follows per 1K** & **Non-Follower %**.

## Workflow

### 1. Log & Review Quantitative Baselines (`scripts/reel_log.py`)
```bash
python scripts/reel_log.py init --csv reels.csv
python scripts/reel_log.py add --csv reels.csv --date 2026-12-22 --url ... --series ... --style S9 --hook-type ... --length 45 --topic ... --trial no --views 1200 --nonfollowers 74 --avg-watch 18.5 --sends 21 --saves 34 --likes 60 --comments 5 --profile-visits 9 --follows 3
python scripts/reel_log.py report --csv reels.csv --window 8
```
Compare Trial vs Trial (`>= 200` views, `24–72h`) separately from regular posts. Record weekly **KEEP / WATCH / CUT / CONVERT-TO-CAROUSEL** verdicts in writing.

### 2. Run Account Post-Mortem (`references/ig-audit.md`)
Sort your own last 12–20 Reels by multiple against account median (`>= 2x–3x` winners vs `< 0.7x` flops). Measure 3s Skip Rate, Sends/1K, and Hook Intent side-by-side to see what viewers actually come for vs what dies quietly.

### 3. Diagnose Retention Zone by Zone (`references/retention-audit.md`)
Never critique a retention line globally — compare loser vs channel winner across 5 zones:
- **Cliff (`0:00–0:30` or `0–3s` Reels):** Title/Thumbnail/Cover vs Frame-0 promise mismatch (`confirm the click` failure).
- **Intro / Setup:** Throat-clearing, slow preamble, stakes unclear.
- **Body:** A closed loop without opening the next re-hook (`story-loop` violation) or > 3s static visuals.
- **Sag (`~40–60%`):** Missing mid-video twist / temperature dial / escalation re-hook.
- **End (`last 10%`):** Outro dragging early before payoff.

### 4. Lock & Update Channel Formula (`references/channel-formula.md`)
Maintain a living channel promise (`Core Promise + Evidence Table + Packaging Rules + Never-List`). Every flop adds a concrete **"Never"** rule fed straight back into `reel-hook-lab` and `MASTER-VIDEO-STYLES.md` before scripting the next Reel.
