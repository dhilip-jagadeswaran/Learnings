# Hook Bank, CTA Bank, Validation Commands & Recovery

## 1. Parameterized Hook Formula Bank (`<= 12` Words, `<= 125` Chars)
- **Paradox:** `"[Destructive/fix action] and [metric] is STILL [100% / failing]?"`
- **Speed / Stop-Doing:** `"Stop running [legacy tool] on [scale] — [new tool] takes [time]."`
- **3 AM Outage:** `"Getting [HTTP 502 / OOMKilled] in prod? It's NOT [obvious guess]."`
- **Silent Trap:** `"Your [Docker image / cron / service] silently [fails] from 1 default."`

## 2. DM-Share & Deliverable CTA Bank
- **Teammate DM Roast:** `"📤 Send this to a teammate still using :latest / running df -h only."`
- **On-Call Slack Drop:** `"📤 Drop this in #incidents before your next 3 AM page."`
- **Save Bookmark:** `"Save these 3 read-only commands before touching prod."`
- **Deliverable Convention:** Store freebie assets under `deliverables/<KEYWORD>/` (`README.md`, `cheatsheet.md`, runnable `commands.sh` / `Dockerfile.slim`).

## 3. Windows PowerShell Validation Commands
Run after final audio+video render:
```powershell
# 1. Inspect stream geometry, 30fps CFR, BT.709 color & 48kHz AAC stereo
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,color_range,color_space,color_primaries,color_transfer,sample_rate,channels -of json out.mp4

# 2. Measure final encoded loudness (target -14.0 +/- 0.2 LUFS, TP <= -1.0 dBTP)
ffmpeg -i out.mp4 -af ebur128=framelog=quiet -f null -

# 3. Extract Frame 0 (Feed mute check), midpoint, and end-0.5s frames
ffmpeg -y -i out.mp4 -vf "select='eq(n,0)'" -vframes 1 check_f0.png
ffmpeg -y -ss 25 -i out.mp4 -vframes 1 check_mid.png
ffmpeg -y -sseof -0.5 -i out.mp4 -vframes 1 check_end.png
```

## 4. Error-Recovery Rules
- **Narration > 58–60s (`45s` > 48s):** **Never** push `RATE > +4%`. Shorten clauses in `s3/s4` to `<= 10` words (`~2.5 words/s`) and keep `gap_after = 0.14s`.
- **Caption path/flag splits:** Keep a reversible `tts_map` (`{"eye-node": "inode", "five oh two": "502"}`); strip & reattach commas/periods *outside* multi-word token merging, and fail build if `"/"` or `"-"` splits across groups.
- **Blank `t=0.0s` frame:** Await `document.fonts.ready` in Playwright and set `s1` initial CSS to visible (`opacity: 1`).
- **BGM / LUFS / LRA misses:** If `voice_rms - bgm_rms` falls outside `18–21 dB`, scale BGM by the exact RMS delta before `loudnorm`; if final `LRA > 3.0 LU`, raise voice `acompressor` ratio from `2.5` to `3.0`; if encoded `TP > -1.0 dBTP`, lower two-pass `loudnorm` ceiling to `TP=-1.5`.
