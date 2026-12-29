# Rendering lessons for code-drawn video

From the Linux Boot reel (94 s, 1080x1920, 30 fps, three.js + canvas in headless
Chromium). Worked code: `videos/education/linux-boot/scripts/` (`render.py`,
`mix.py`, `make_timeline.py`, `engine/`). Read before writing or changing a renderer.

## Engine contract

- One `window.renderAt(t)` that is a pure function of `t`: seeded random only, no clocks, no `Math.random`. Frames can then render in any order and in parallel.
- Load every font weight before setting `window.ready`; the script waits for it and fails with the page errors.
- WebGL needs `preserveDrawingBuffer: true`. Take one warm-up shot: the first capture after load can miss the canvas.
- Serve files with Playwright `page.route` on a fake host. No web server needed.
- Capture with CDP `Page.captureScreenshot` (JPEG 95, `optimizeForSpeed`) piped straight into ffmpeg. No frame files.

## GPU

- Chromium `channel="chromium"` with `--use-angle=gl-egl --ignore-gpu-blocklist --enable-gpu`; on NVIDIA set `__EGL_VENDOR_LIBRARY_FILENAMES` to the NVIDIA ICD. Software fallback: `--use-angle=swiftshader`.
- Print `UNMASKED_RENDERER_WEBGL` in the check to prove which one ran.

## Parallel render and encode

- Split frames into chunks that are multiples of the GOP (60), one browser and one ffmpeg each; join with `-c copy`, mux audio once. 2834 frames took 34 s with 8 workers.
- Do not use `-shortest` when muxing (it drops the last B-frames); set `-t`.
- Write to a temporary name, then rename.
- Delivery: `libx264 -preset slow -crf 18 -maxrate 10M -bufsize 20M -g 60`, BT.709 tv range, `noise=alls=1.5:allf=t`, AAC 192k 48 kHz, `+faststart`. `h264_nvenc` is for drafts only.

## Timing

- Build `timeline.json` from real TTS word boundaries and key every visual and sound to a word, never to typed seconds.
- Offer `--cached` so visual changes reuse the voice. Rebuilding this way gave byte-identical audio and the same timeline.
- Keep the script and voice source in `scripts/`; `scripts/_tmp/` gets wiped.

## Automated check before the full render

`render.py --check` fails on:

- the same `t` giving a different picture (max channel difference over 4)
- any page error, sweeping every 0.25 s
- any character drawn with a system fallback font
- palette text contrast under 4.5:1
- a step without its own headline, or a headline shown under 2.5 s
- the headline hidden at the first or last frame (a stale style shows only when jumping there)
- the recap chart complete for under 2 s

`--smooth` renders every frame and reports sudden jumps; run it after motion changes (it was not run on the final cut here).

## Looking at it

- Define preview stills as (scene, beat name, offset), so they survive script edits.
- After encoding, make a contact sheet from the MP4 itself: `-vf "fps=1/8,scale=270:480,tile=6x2"`.
- Frame checks do not prove motion or voice. Say so.

## Lessons from the OpenCode reels (2D canvas)

- **Check the finished MP4 at one frame per second**, not only previews. V5 was once rendered from an old scene file, and only the finished video showed it.
- **Check the hook at 10 frames per second.** V6 had a white word on a cream background for a moment before the red arrived. Change the background before the first word of the new caption.
- Preview each scene with one caption line and with two. Two lines are where overlaps happen; scale the scene down or put a plate behind the words.
- Official clips: crop to the exact lines being spoken. A full screen shrunk to phone width cannot be read.
- Give a second speaker a different voice, a phone-line filter and a clear label.
- Listen for dead silence between lines. Keep it only where the story needs a stop.
- Keep generated scenes and hand edits apart. If a script writes `scene.js`, running it again removes hand edits.

## Layout traps

- Keep real letter case in the source; CSS `text-transform` hides it.
- Lowercase has descenders: check highlight bars with p, g, y.
- Shrink long headlines to a maximum width instead of wrapping.

## One style, every output

- Render cover and flow chart from the same engine as the video.
- After a style change, rebuild video, cover, chart and the notes PDF that embeds the chart.
- Save a new version (`-V2`, `-V3`); never overwrite a cut the creator has seen.

## Audio

- Decode voice through the voice EQ, peak-set each effect, place it 0.07 s before its word, fade the last 100 ms.
- Two-pass `loudnorm` (`I=-14:TP=-1.5:LRA=4`, `linear=true`). Measured result: -14.0 LUFS, -1.3 dBFS peak.
- No music without a licensed track; it can be added in Instagram.
