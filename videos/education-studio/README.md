# Education Studio

One place to make an education series people watch, save, send and come back for. For app and tool reels, use the [Viral Studio](../viral-studio/README.md).

**The main goal is retention:** 40% of viewers still watching at the middle first, then 50%.

![The look: real places in 3D](./3-look/look-files-world.jpg)

Not sure which mode? See [viral or education](../VIRAL-VS-EDUCATION.md).

For each step, [the skills page](../STUDIO-SKILLS.md) says which skill to open.

## Make an episode

1. **Learn:** read [what works](./1-research/WHAT-WORKS.md) and [age groups](./1-research/AGE-GROUPS.md) once.
2. **Pick:** take the next episode from the [series plan](./4-series/SERIES-PLAN.md).
3. **Write:** copy the [episode template](./4-series/EPISODE-TEMPLATE.md) into `videos/education/<slug>/REEL-SCRIPT.md` (fill in the three lines at the top; `video_tool.py check` needs them). Follow the [retention plan](./2-retention/RETENTION-PLAN.md) and take the first line from [hooks and re-hooks](./2-retention/HOOKS-AND-REHOOKS.md).
4. **Check facts:** every claim needs a source before the voice is made. Then the creator approves the full voice script.
5. **Draw 3 stills** in the [series look](./3-look/SERIES-LOOK.md): the hook, the middle, the answer. The creator approves these before the full video is built.
6. **Build:** voice first, then every picture on its spoken word. Use the [sound plan](./5-build/SOUND-PLAN.md), [calm explainer guide](./5-build/calm-explainer-playbook.md), [animation](./5-build/animation-principles.md), [sound effects](./5-build/sound-effects.md) and [voice](./5-build/voice.md) guides.
   - **New PC:** install everything in [requirements.txt](../requirements.txt) first.
   - **3D engine setup** (copied from `videos/viral/prism-download-manager/scripts/`):
     1. Run `python3 videos/video_tool.py new <slug> --track education`.
     2. Copy `render.py`, `voice.py`, `align.py`, `mix.py`, `index.html`, `scene.js` and `fonts/` (skip `rename_handle.py`).
     3. In `voice.py`, replace `LINES`, the voice and `SPEED`. (`align.py` uses `~/.venvs/tts-chatterbox/bin/python`.)
     4. In `mix.py`, replace every sound cue; follow the [sound plan](./5-build/SOUND-PLAN.md) (no constant music in education episodes).
     5. In `render.py`, update the hardcoded cover filename.
     6. Rewrite the scenes (reuse the warehouse from `linux-move-vs-copy/scripts/look/scene.js` for Files). three.js and the fonts come from the shared `videos/node_modules`.
   - **Before showing it:** view the finished MP4 at one frame per second, and the first 3 seconds at 10 frames per second. See [render lessons](./5-build/render-learnings.md).
7. **Post:** use the [caption formulas](./5-build/caption-formulas.md). Notes go to people who comment the keyword, plus a public link for teen accounts.
8. **Learn:** after 24 h, 72 h and 7 days, read the graph with the [retention plan](./2-retention/RETENTION-PLAN.md#after-posting-read-the-graph) and change one thing in the next episode.

To start one in chat: `Read videos/education-studio/README.md and make the next episode.`

If this studio and any older guide disagree, **this studio wins** on the look, length, retention beats, voice, ask, sound and style rotation.
