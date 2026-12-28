# Calm explainer playbook (from the Linux Boot reel, Dec 2026)

For basic-to-mid "how X works" reels that must be understood on first watch.
These are the creator's own review notes. Where they disagree with the fast-cut
rules elsewhere in this skill, these win for explainers.

**Making an Education Studio series episode?** `videos/education-studio/` wins: 55 to 70 s, no recap chart, no black background, no big headline.

Worked example: `videos/education/linux-boot/` (scripts, captions, notes PDF).
No performance data yet: check its 24h/72h numbers before calling it a winning format.

## Before building

1. Open 2 or 3 earlier episodes and match them: cover, comment ask, caption, notes PDF. Do this first, not after review.
2. Ask what level the viewer is. Default: a beginner who has used the thing but never looked inside.

## Script

- Hook states the viewer's problem, then the question: "Stop! Your PC can't find Linux." then "So who gets you to this login screen?"
- Add one open loop ("Six steps, and one of them is a trap") and pay it off.
- Say what a thing **is** before what it **does** ("First comes UEFI, the startup program built into your motherboard"). Define bootloader, driver and kernel the first time.
- Hardest step gets one everyday picture, carried all the way through (driver on the locked disk = car keys locked in the car, initramfs = spare key).
- Skip no step. Leave out side topics (Secure Boot).
- Length: 90-95 s is fine when cutting would remove a step. Do not trim explanation to hit a number; ask first.
- End with a flow-chart recap of every step, fully visible for at least 2 s.

## Voice

- `en-CA-LiamNeural`: hook `+8%` `+6Hz`, body `-6%`. At this level "calmer" was preferred over pace.
- A comma after "Stop" keeps a natural pause.

## Screen

- Black background, small clean text, one idea per frame, room to breathe.
- No flashes, zoom jolts or sudden moves. Slow eased motion.
- Headlines in normal sentence case. **All caps reads as odd.** Keywords such as `BOOT` stay capital.
- No "STEP 1/6" or "1. 2. 3." counters. A named progress rail is enough.
- Gap between headline and content. Captions low, never over the animation.
- `@thelinuxdev` top right.
- Show screens the viewer recognizes (a PC "Please select boot device:" menu), not command output a beginner can't read. Label made-up screens "example".

## Motion standard (from C compilation V3)

Start from `videos/education/c-compilation/scripts/render/` (`motion.js`, `motion.css`, `render_v3.py`): keep the camera, rail, flying pieces, beams and scene changes, and rewrite only the per-scene functions in `F`.

- Every move starts on the spoken word that names it, read from the word timings. Nothing moves just to look busy.
- Show the thing happening: header lines pour out of `#include`, files fly into the linker, bytes land in the terminal. A panel that only sits there is not finished.
- Scenes leave left and arrive from the right, cut while moving. No fade to black and no flash.
- Panels are already coming in at the cut. A headline over an empty screen for a second is a fault.
- Zoom only when text is too small for a phone (about 1.5x), inside a fixed window so it never covers the headline or captions. Otherwise stay within about 1.08x and centered, so nothing is cropped.
- Dim what is not being talked about. A few flying pieces at a time, never a pile over text.
- A named rail at the top shows where we are (`hello.c` to `CPU`).
- Use the bundled fonts, so every PC renders the same.
- Check stills from every scene, plus 8 frames around each scene change, before calling it done.

## Ask, cover, caption

- Keyword always in quotes: `Comment "BOOT"` (voice, end card, caption, pinned comment).
- Cover: problem headline, one hero image, `@thelinuxdev` bottom left, `Comment "BOOT"` button bottom right, inside the 3:4 grid crop.

## Notes PDF (what commenters get)

Short notes were rejected. Build a real study guide:

- Dark cover with the flow chart, then one page per step with a colored title bar and page numbers.
- Each step: table of Gets / Does / Hands over, "In plain words", What happens, commands to see it, "If it breaks" table.
- Close with "Where did it stop?" (symptom to step) and "Check yourself".
- Read-only commands only. Render the pages to PNG and look for pages that spill over.
- Working builder to copy: `videos/education/linux-boot/notes/build_notes_pdf.py`.

## Review loop

- Keep each version (`-V1`, `-V2`, `-V3`); never overwrite one the creator has seen.
- Check a contact sheet of frames after every render. Say plainly that motion and voice were not watched.
- When asked "would people watch or scroll?", give an honest score and the weakest moment. Never promise a view count.
- When asked for the video, copy it to Downloads and open it; a repo path is not enough.

## Before publishing

- No hostname, username, serials, UUIDs, MACs or employer names on screen or in committed files. Repos are public.
- Qualify claims: a bootloader and initramfs are common, not strictly required.
- Keep script and voice source in `scripts/`, never in `scripts/_tmp/` (it gets wiped).
