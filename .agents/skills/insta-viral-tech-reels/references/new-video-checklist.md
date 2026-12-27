# New code-drawn explainer: checklist

The order that worked for Linux Boot, with the dead ends removed. One video so far,
with no performance data yet. Read with [calm-explainer-playbook.md](./calm-explainer-playbook.md)
and [render-learnings.md](./render-learnings.md).

Project: `videos/education/<slug>/`. Starting point: `videos/education/linux-boot/`.

## Order

1. **Match the channel.** Open 2 or 3 earlier episodes: cover, ask, caption, notes PDF.
2. **Research.** Watch a few reels on the topic; write what each does and misses (`RESEARCH.md`).
3. **Facts.** Run every command on a real machine; write claims and exceptions in `FACTS.md`.
4. **Script.** Get the creator's OK on the words before building visuals.
   If `hook_lint.py` fails a hook the creator prefers, say so with the score.
5. **Voice.** Run `make_timeline.py`, listen, fix spellings (`tts-pronunciation` lexicon).
6. **Visuals.** `render.py --preview`, look at the contact sheet, then `--check`.
7. **Render.** `mix.py`, then `render.py --video ... --audio scripts/_tmp/audio/mix.wav`, `--chart`, `--cover`.
8. **Pack.** `CAPTIONS-SEO.md` (`caption_lint.py --strict`), notes PDF, `examples/`.
9. **Review.** Copy the video to Downloads and open it. Keep every version.
10. **Publish.** Video and cover to Drive, add `DRIVE-LINK.txt`, commit, push. The DM notes link can be the committed PDF on GitHub.

## Copying the engine

It is not a template: topic details are hard-coded. Copy `scripts/` without `_tmp/`, run the
`npm install` line in `render.py`, then change:

| File | Change |
|---|---|
| `make_timeline.py` | `LINES`, `STATIONS`, `VOICE`, station start words |
| `engine/stations.js` | the 3D scene for each step |
| `engine/ui.js` | on-screen panels (boot menu, login screen) |
| `engine/chart.js` | `NODES`, recap headline and ask |
| `engine/main.js` | per-station tables (`RAIL`, `RAILC`, `NEAR`, `MERGE`, `COLORS`, `ORDER`), panel timings, kicker, cover |
| `engine/index.html` | cover keyword button, layout CSS |
| `engine/kit.js` | palette, shared parts |
| `render.py` | `STILLS`, step ids in `--check`, cover and chart file names |
| `mix.py` | effect cues by station and beat |
| `notes/build_notes_pdf.py` | title, colors, page text |

Then search `scripts/` and `notes/` for the old topic word and keyword.
