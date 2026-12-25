---
name: series-architect
description: >-
  Designs multi-part Reel series (3-6 parts) that each stand alone yet pull
  viewers forward, with the finale recap carousel. Use when planning a series,
  deciding part boundaries, writing part-to-part CTAs, linking Reels, or
  reviewing whether a series should continue or be killed. Respects the
  @thelinux.dev style rotation (never the same style back-to-back).
metadata:
  version: "1.0"
---

# Series Architect

A series compounds an audience only if every part is a complete video. This skill designs the arc, the boundaries, the CTA chain and the finale, then decides - from data - whether the series continues.

## Evidence to respect

- Native Reels linking + "Watch Part 2" button exists (Aug 2025, `[Reported]`).
- Part-to-part decay is real: observed ~31% drop (ByteByteGo Kafka Shorts 320K → 222K `[Observed]`). Each part must survive cold-audience testing.
- Continue a series only when 2–3 consecutive episodes beat your median sends/reach; a single spike is noise. `[Practitioner]`
- Never ship the same visual style back-to-back - rotate S1–S9 (`MASTER-VIDEO-STYLES.md`).

## Workflow

### 1. Choose the arc shape (3–6 parts)
| Shape | Parts | Use for |
|---|---|---|
| Anatomy | overview → each layer → how they meet | filesystem, TCP/IP stack |
| Lifecycle | what happens in order | boot, syscall, compilation |
| Contrast | A vs B per part → verdict | threads vs processes, RAM vs SSD |
| Myth-bust | one misconception per part | beginners series |
| Build | tiny project grows each part | "build a shell" |

Rules:
- Part 1 must be shareable alone (it is the entry point).
- Every part = hook → one mechanism → one example/caveat → 3-line rule → handoff.
- The finale delivers the promised artifact (cheatsheet, simulator, poster).

### 2. Define the series bible (one page)
```markdown
# Series: <name> (<N> parts)
Audience: <beginner / dev / admin>
Promise: <what they can do after the finale>
Keyword CTA: <KEYWORD> -> delivers <artifact>
Arc: 1 <title> - 2 <title> - ... - finale <title>
Style rotation: S1, S2, S3, S4, S5, S6 (no repeats back-to-back)
```

### 3. Write the CTA chain
- Part N end card: `Next: Part N+1 - <specific question it answers>`.
- Caption: `Follow @thelinux.dev for Part N+1: <topic>`.
- Link the Reels natively where available; name the next part in the first line of the pinned comment.
- Do not promise a part you have not scripted.

### 4. Plan the finale
- Recap in 60–75s: one line per part, then the big picture.
- Deliver the artifact: the carousel poster (`Poster-00` map + one summary card per part) and/or the file pack behind the keyword.
- End with the series-level CTA, then the next-series tease.

### 5. Review and decide (after each part)
Use `reel-analytics-loop`:
- KEEP the series if the last 2–3 parts beat the median on sends and watch time.
- RE-BRIEF if views fall but watch time holds (topic weak, format fine).
- CUT if 3 parts in a row lose on both - finish the arc in one finale instead of dragging it.

## Part-to-part decay mitigations
- Restate the premise in the first 3 seconds of every part ("Part 4: how Linux boots").
- One new concrete example per part - never recap the previous part for more than 5s.
- Numbered badges on screen (`Part 4/6`) - we already do this.
- Publish parts on a steady cadence; gaps lose the thread.

## Failure modes
- Parts that only make sense in order.
- A series that becomes a 6-part video with 6 intros.
- Promising "Part 2" with no script or style slot.
- Same style twice in a row.
- Continuing a series after it stopped beating the median.
