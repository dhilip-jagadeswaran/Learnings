#!/usr/bin/env python3
"""Generate a ready-to-paste viral explainer prompt modeled on torrent-stuck-at-99
and the proven workflow from the Cursor/Grok Build production sessions.
"""
from __future__ import annotations

import argparse
from pathlib import Path

TEMPLATE = """Make a viral faceless Instagram Reel (1080x1920, 30 fps, ~{duration}) for @thelinuxdev about: {topic}
DM keyword: {keyword}{pain_line}

Reference bar (study structure, storytelling, honesty, and QA habits; never copy visuals blindly):
- videos/viral/torrent-stuck-at-99/REEL-SCRIPT.md
- videos/viral/torrent-stuck-at-99/scripts/voice.py
- videos/viral/torrent-stuck-at-99/scripts/mix.py
- videos/viral/torrent-stuck-at-99/video/review-sheet-V3.jpg

Main viral reference: {reference}
- Read videos/viral-studio/reference-videos/internet/README.md, then that reference's .md note, and watch the video.
- Do not invent the structure from zero: keep its opening shape, beat order and ending, borrow 1-2 parts from other references, add ONE new idea.
- Write MAIN REFERENCE / KEPT FROM IT / BORROWED / OUR NEW IDEA at the top of REEL-SCRIPT.md.
- If it disagrees with the story formula below, follow the reference, but keep the fact checks, honesty and approval stop.
- Never reuse another creator's clips, words, drawings, voice or music.

Follow this storytelling, QA, and build formula:

1. HOOK FOR *EVERYONE* (No Jargon Needed at 0:00)
- Open at 0:00 on a universal pain anyone has felt WITHOUT requiring the topic's jargon in Line 1 (e.g., "Why is your DOWNLOAD stuck at 99%?" NOT "Why is your TORRENT stuck at 99%?").
- Frame 0 must show the pain muted (stuck progress, error screen, stressed device, "time left infinity").
- In the VERY next line (by ~0:06), define the topic in one plain sentence ("It's a torrent. It lets you download big files from other people's computers.").
- Do NOT answer the opening question until ~85-90% of the video. Teach every concept on the way to answering it.

2. SHOW "DOING", NOT LECTURING
- Start from a real user action ("Watch. I want X, so I click...") using a real cropped screenshot/webpage + mouse click -> app opens -> action starts.
- Drop a SECOND HOOK at ~12-16s that flips expectations ("But no website is sending it. Strangers are!").
- Include one relatable, funny beat viewers will send to a friend (no jargon in the share line — e.g., "a friend whose download is always stuck at 99%").
- End with the payoff resolving the 0:00 pain -> loop smoothly -> single CTA ("Comment {keyword} and I'll send you the simple guide.").

3. BEGINNER-FRIENDLY + VERIFIED HONESTY
- Zero jargon walls or hex dumps in the voiceover. Tuck real technical terms into tiny quiet micro-notes at the bottom of the frame (e.g., "This check is called a hash", "Ubuntu = a free system, like Windows").
- Verify EVERY number, file size, version, and count directly against the live primary source or binary today (never rely on memory or an older saved version). Record the check date in REEL-SCRIPT.md.
- Qualify generalizations honestly ("usually", "most common reason") and label any drawn or sped-up UI ("Example app, sped up"). Legal examples only.

4. VISUAL CRAFT (Reference Style, Our Own Drawings)
- Follow the main reference's type of picture and pace, with our own drawings and colours (do NOT clone its artwork or repeat our last reel).
- Give objects personality and emotion, and shift mood colors cleanly across story beats (pain -> curiosity -> twist -> payoff -> CTA).
- Keep captions to 2-4 large bold words per beat (active word highlighted, upcoming words muted grey) with zero scene-transition bleed/overlap.
- Create a matching Cover PNG (1080x1920, key text safely inside the central 3:4 grid crop).

5. VOICE, MUSIC, SYNC & AUDIO QA
- Voice: {voice}, energetic +6% to +10% pace, slowing to +3%..+4% on the big reveal/answer line, +0Hz pitch (zero pitch-shift mud).
- Sync: STRICT 1:1 `assert` lock between every spoken word and Edge-TTS WordBoundary timestamps (zero guessed/character-weighted timings).
- Music: Story-driven bed that shifts emotion with the plot (bouncy groove -> ticking tension at the cliffhanger -> triumph chime on payoff), ducked under speech.
- SFX: Cue-locked subtle CC0 micro-SFX right on clicks, pops, impacts, cross-outs, and scene changes.
- Loudness: -14.0 LUFS (+/- 0.2), true peak <= -1.0 dBFS, zero black frames or silence gaps.
- When cutting or editing any spoken word (like "@thelinuxdev"), never clip trailing consonants ("s" in Linux) and verify via speech-recognition transcript check.

6. VERSIONING, FRAME QA & TWO-TIER DELIVERABLES
- STOP once after writing REEL-SCRIPT.md so I can approve the script and fact-check before rendering.
- Always save renders as a new version (V1, V2, V3...) — never overwrite a video I have already reviewed.
- Check the finished MP4 programmatically for random black/dropped frames, freezes, silence, typos, off-by-one numbers (e.g., 24,728 vs 24,729), and caption overlap; inspect a full decoded contact sheet.
- Build deliverables/{keyword}/ with: (a) a simple 1-page beginner PDF + DM-MESSAGE.txt, and (b) an optional 2-page technical PDF for viewers who want the real protocol/internals. Flag any placeholder Drive link clearly; test public links signed out.
- Write CAPTIONS-SEO.md that: does NOT spoil the ending, avoids jargon in the "Send to a friend..." line, passes `caption_lint.py --strict` (100/100) AND `ig-human/detect.py` (>= 70 PASS, 0 em dashes, 0 AI slop, 0 stock phrases like "Watch till the end", <= 4-5 targeted tags, 0-tag pinned comment).
- Run `python3 videos/video_tool.py check <slug> --track viral` until it prints `FINISH GATE PASSED`.
- Copy the final MP4 + Cover to ~/Downloads/, report honestly what passed vs what was not human-listened, and never promise view counts.
"""


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate a torrent-stuck-at-99-style viral explainer prompt.")
    ap.add_argument("topic", help="Video topic or idea (e.g. 'why DNS feels slow')")
    ap.add_argument("--keyword", default="GUIDE", help="DM comment keyword (default: GUIDE)")
    ap.add_argument("--pain", default="", help="Optional Frame-0 pain hook")
    ap.add_argument("--duration", default="55-68s", help="Target duration (default: 55-68s)")
    ap.add_argument("--voice", default="en-US-AndrewNeural", help="Edge-TTS voice (default: en-US-AndrewNeural)")
    ap.add_argument("--reference", default="choose the best match for this topic and say why",
                    help="Main reference from reference-videos/internet (e.g. 03)")
    ap.add_argument("--out", help="Write prompt to this file path instead of stdout only")
    args = ap.parse_args()

    pain_line = f"\nFrame-0 pain to open on: {args.pain}" if args.pain.strip() else ""
    text = TEMPLATE.format(
        topic=args.topic.strip(),
        keyword=args.keyword.strip().upper(),
        pain_line=pain_line,
        reference=args.reference.strip(),
        duration=args.duration.strip(),
        voice=args.voice.strip(),
    )
    if args.out:
        Path(args.out).write_text(text, encoding="utf-8")
        print(f"Wrote prompt to {args.out}")
    else:
        print(text)


if __name__ == "__main__":
    main()
