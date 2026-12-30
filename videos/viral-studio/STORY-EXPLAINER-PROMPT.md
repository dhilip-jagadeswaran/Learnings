# Reusable Prompt Tool: Story-Driven Viral Explainer (`torrent-stuck-at-99` Bar)

Updated with the production and QA lessons from the `cursor_linux_boot_video_generation.md` transcript (universal pain hook without jargon, non-spoiling human-passing captions, live primary-source verification, versioning, black-frame/audio checks, and two-tier PDF deliverables).

For **mystery app / tool launch** Reels, keep using [REUSABLE-PROMPT.md](./REUSABLE-PROMPT.md).

## Quick CLI Generator

```bash
python3 videos/viral-studio/prompt_tool.py "why Wi-Fi drops during downloads" --keyword WIFI --pain "download fails at 94%"
```

Optional flags: `--reference 03` (a number from the [viral references](./reference-videos/internet/README.md)), `--duration`, `--voice`, `--out <file>`.

## Key Lessons Captured From Production Sessions
1. **Universal hook at 0:00, topic name by 0:06:** `"Why is your download stuck at 99%?"` reaches people who have never heard the word `"torrent"`, then defines it in one line right after.
2. **Never spoil the ending in the caption** and keep the `"Send this to a friend..."` line jargon-free.
3. **Pass both `caption_lint.py --strict` (100) AND `ig-human/detect.py` (>= 70)** — catch stiff uniform sentences and stock phrases like `"Watch till the end"`.
4. **Verify live binary/source numbers today**, never trust memory or an older cached file (`24.04` vs `26.04.1`).
5. **Version renders (`V1`, `V2`, `V3`, `V4`)**, check every frame for dropped black frames / off-by-one badges, and never clip trailing consonants when editing audio.
6. **Two-tier DM pack:** 1-page beginner PDF + optional 2-page technical PDF, test public Drive links signed out.
