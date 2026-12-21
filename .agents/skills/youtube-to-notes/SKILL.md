---
name: youtube-to-notes
description: >-
  Converts YouTube videos and playlists on any subject into structured Markdown
  study notes with real 1080p screenshots, a PDF, and an optional series overview
  diagram, using yt-dlp and ffmpeg through the bundled Python helper; also audits
  and fixes existing notes against the video. Use when the user shares a YouTube
  video, playlist or channel URL and wants notes, screenshots, a summary, a
  transcript or a video list, or asks to validate, fix or improve notes made
  from videos. Not for logged-in account actions like Watch Later or Liked Videos.
---

# YouTube to Notes

Turn YouTube videos into accurate study notes with real screenshots, for any
subject. Everything runs through `scripts/yt_helper.py` (`yt-dlp` + `ffmpeg`).

`H` below means `python3 <skill-dir>/scripts/yt_helper.py`, where `<skill-dir>`
is this skill's base directory. `<notes>` is the notes folder for one video
(default `notes/<video-slug>/` in the current project; follow the user's or the
repo's existing layout if there is one). `<scratch>` is a temporary folder
outside `<notes>` (e.g. `$(mktemp -d)`).

## Commands

```bash
H meta "<url>" --full                    # title, channel, duration, chapters, description
H playlist "<playlist_url_or_id>"        # all videos (RSS top-15 fallback without yt-dlp)
H transcript "<url>" --timestamps        # subtitles as [HH:MM:SS] text
H download "<url>" --out-dir <scratch>   # 1080p, video-only, once
H screenshots "<url>" --video <scratch>/video.mp4 --out-dir <scratch>/cand \
  --interval 5 --max-frames 400          # or --timestamps 01:02,01:05,...
H check <notes>                          # quality gate, exit 1 on problems
H pdf <notes>                            # notes.md -> notes.pdf (paths with spaces OK)
```

Exit codes: `0` ok (JSON on stdout), `1` network/ffmpeg/parse error or `check`
problems, `2` bad arguments or URL, `3` missing dependency.

## Workflow: new notes

1. **Source text.** Run `meta --full` and `transcript --timestamps`; save the
   transcript in `<scratch>`. Missing `yt-dlp` (exit 3): `pipx install yt-dlp`.
   If YouTube answers "Sign in to confirm you're not a bot" (rate limit after
   many downloads): wait, add `--cookies-from-browser chrome`, or install `deno`.
   Title and channel still work via
   `curl -s "https://www.youtube.com/oembed?url=<url>&format=json"`.
2. **Frames.** `download` once, then pass `--video` to every `screenshots` call.
   - Animated slides are complete **just before the next scene change**, not
     when the narration starts. Sample densely around each moment, tile
     candidates into a contact sheet (`ffmpeg ... tile=5x8`) to find them, and
     take the **last fully drawn** frame.
   - Read on-screen numbers (counters, sums, values) from the **final** frame
     only.
3. **Inspect every frame at full size** (contact sheets are for finding, not
   approving).
   - Name the file and write its caption **only after viewing it**, from what
     the frame actually shows.
   - Reject: sponsor or ad segments, blank, faded, blurry or mid-transition
     frames, presenter overlays covering content, bare title slides, frames
     below 1080p when the source has 1080p.
   - Copy chosen frames into `<notes>/images/` with ordered names
     (`01_short_topic.png`, ...).
4. **Write `<notes>/notes.md`:**
   ```markdown
   # <Title>

   - **Video:** [<Video title>](https://www.youtube.com/watch?v=ID)
   - **Channel:** <Channel> (`@handle`)
   - **Duration:** 13m 14s
   - **Topics:** Topic A, Topic B, ...
   ```
   Then sections: **TL;DR** (3-5 bullets), section-by-section notes with
   screenshots (`![Caption](./images/01_x.png)`), **Gotchas & Common
   Mistakes**, **Practice / Next Steps** (2-3 exercises).
   - **Stay faithful to the video.** Add no explanations, reasons or examples
     it does not give. Useful extra context must be verified and marked
     `(not in the video)`. If the video itself is wrong, keep its version
     visible and state the correct value.
5. **Validate, then loop once more:**
   - **Coverage:** list every chapter and non-sponsor concept from the
     transcript **and** on-screen-only content (code, diagrams, tables, final
     values); tick each off in `notes.md`.
   - **Accuracy:** fix speech-to-text errors in names, terms, code and numbers;
     recompute every worked example; confirm each specific detail (a number,
     a line, a quote) in the transcript or a frame, otherwise remove it or mark
     it unconfirmed.
   - **Alignment:** each image matches the section and caption beside it.
6. **PDF and gate.** `H pdf <notes>`, then `H check <notes>`: no problems, and
   no low-res warnings except deliberate crops (say so). Delete the scratch
   video and frames; keep the transcript only if more work follows.

## Workflow: validate or fix existing notes

Use when asked to check notes that already exist (made earlier or by someone
else). Run steps 1-6 above against them: `H check` first for the mechanical
problems, then coverage and accuracy against the transcript, then compare
**every** image with fresh 1080p candidates from the downloaded video and
replace any that is lower resolution, incomplete or does not match its caption.
Report per folder: gaps added, errors fixed (old -> new), images replaced and
why, anything unconfirmed.

For many videos, give each one to its own subagent with these same steps, and
re-check their claims: require full-size viewing of every image and a final
`check` output, not a summary.

## Series overview diagram (optional)

Only when the user asks, or a multi-video series needs one picture of how the
parts fit. Use the `archify` skill if it is available. It must cover **every**
video: keep a table video -> main concepts -> where each appears in the diagram,
and fix any video that only gets a word or one line. Rebuild it when a video's
notes change.
