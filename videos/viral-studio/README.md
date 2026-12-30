# Viral Studio

One place to start a new viral reel. For education and series episodes, use the [Education Studio](../education-studio/README.md). Most guides here are links to the real skill files, so they are always current. Edit them here or there; it is the same file.

Not sure which mode? See [viral or education](../VIRAL-VS-EDUCATION.md).

For each step, [the skills page](../STUDIO-SKILLS.md) says which skill to open. On a new PC, install [requirements.txt](../requirements.txt) first.

## Make a new reel

1. **Pick a reference.** Choose one main video from the [ten viral references](./reference-videos/internet/README.md), read its note and watch it. Keep its structure, borrow one or two parts from others, and add one new idea. Do not invent the structure from zero.
2. **Hook:** [how we build hooks](./1-hooks/HOW-WE-BUILD-HOOKS.md), then [hook starters](./1-hooks/tech-hook-starters.md) and [re-hook lines](../education-studio/2-retention/HOOKS-AND-REHOOKS.md#re-hooks).
3. **Story:** app or tool reel: [viral app playbook](./2-story/viral-app-reel-playbook.md). It has two shapes: mystery app, and problem plus named product. **Get the creator's yes on the full voice script before building.** "How it works" reel: [calm explainer playbook](./2-story/calm-explainer-playbook.md).
4. **Look:** choose from [all styles](./3-styles/all-27-styles.md), and check [styles we used](./3-styles/styles-we-used.md) so it does not repeat.
5. **Build:** [animation](./4-motion-and-sound/animation-principles.md), [rendering](./4-motion-and-sound/render-learnings.md), [sound](./4-motion-and-sound/sound-effects.md), [sound plan](../education-studio/5-build/SOUND-PLAN.md) (viral column: music 12–15 dB below voice, 15–25 effects/min, check Meta music rights in-app), [voice](./4-motion-and-sound/voice.md), [cover](./3-styles/cover-design.md). The working V5 3D engine is in `videos/viral/prism-download-manager/scripts/`.
6. **Post:** [caption formulas](./5-caption-and-dm/caption-formulas.md), [hashtags](./5-caption-and-dm/hashtag-system.md), and the [Prism caption and DM](./5-caption-and-dm/example-prism.md) as an example. Keep cover text inside the central 1080×1440 (3:4 grid crop; safest text box x 65–1015, y 270–1250), and include a public link alongside keyword DMs so teen accounts can still get the notes.
7. **Learn:** add the numbers to the results table in the [viral app playbook](./2-story/viral-app-reel-playbook.md).

New reels still go in `videos/viral/<slug>/`, not here.

For a full brief with approval stops, fill in the [reusable prompt](./REUSABLE-PROMPT.md). For story-driven pain-hook explainers modeled on `torrent-stuck-at-99`, use [STORY-EXPLAINER-PROMPT.md](./STORY-EXPLAINER-PROMPT.md) or run `python3 videos/viral-studio/prompt_tool.py "<topic>" --keyword <WORD>`.

To start one in chat: `Read videos/viral-studio/README.md and make a reel about <topic>.`

## Reference videos

**From the internet:** [ten viral videos, one note each](./reference-videos/internet/README.md). Start here.

**Our own**, for our voice, build and quality level:

| Video | Learn this from it |
|---|---|
| [1 Prism](./reference-videos/1-prism-mystery-app.mp4) ([script notes](./reference-videos/1-prism-script.md)) | Hook, re-hooks, mystery app, colour that follows the story |
| [2 Linux No USB](./reference-videos/2-linux-no-usb.mp4) ([script](./reference-videos/2-linux-no-usb-script.md)) | Wrong-belief hook, one trick, simple objects |
| [3 Hello C](./reference-videos/3-hello-c-motion.mp4) | Motion: every move follows the voice |
| [4 Linux Boot](./reference-videos/4-linux-boot-calm.mp4) | Calm step-by-step explaining |

Take the structure and the lesson. Never take another creator's clips, words, drawings or music.

Videos are not in Git; on another PC, copy them over or get them from Google Drive. On Windows, Git may show the linked guides as small text files. The originals are in `videos/.agents/skills/`.
