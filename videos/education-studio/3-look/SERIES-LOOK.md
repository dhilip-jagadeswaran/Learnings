# The series look: Inside Linux

One world per series, one set of rules for all of them. The **story shape** changes every episode. People should know it is us in one second, and never feel they have seen it already.

![Three stills: laptop, warehouse, moving label](./look-files-world.jpg)

## What always stays the same

- **It starts in real life, then goes inside.** Desk, phone or street first. Then the camera flies into the machine.
- **One continuous place.** The camera travels through it. No slides, no floating cards.
- **Colours have a meaning.** Gold is your data. Blue is Linux. Green is done or allowed. Red is blocked or lost.
- **The helper.** One small white robot does Linux's work. It acts, it never talks.
- **The frame.** Series name and number top left, `@thelinuxdev` top right.
- **Captions.** One or two short lines in the lower third, one word in gold. No big headline at the top.
- **The look of things.** Real light and shadows, wood, metal, cardboard. Deep blue with warm lamps, never plain black.
- **The ending.** Back to the first place.
- **The voice** and the short opening sound.

## Semantic colours (colour-blind safe)

Red, green and gold collapse under red-green colour blindness, so **never use colour alone**. Pair every role with a non-colour cue, and always put a **`#0B1220` 85% opacity scrim** behind lower-third captions (raises gold from 1.07:1 to 10.5:1).

| Meaning | Hex (on `#0B1220`) | Contrast | Non-colour cue |
|---|---|---|---|
| **Your data (Gold)** | `#F5B82E` | 10.50:1 | Solid glow / physical box or badge shape |
| **Linux (Blue)** | `#38BDF8` | 8.74:1 | White robot helper / structural rails & signs |
| **Done / Allowed (Green)** | `#22C55E` | 8.22:1 | Checkmark (`✓`) + full solid bar |
| **Blocked / Lost (Red)** | `#F43F5E` | 5.10:1 | Cross (`✕`) or striped barrier + stop motion |

On light screens (like a laptop screen `#DDDEE0`), darken status text to **`#15803D`** (green) and **`#B91C1C`** (red) so contrast exceeds 4.5:1.

## What changes: the world

Keep the same four semantic accents and deep-blue base across all series; vary only the world midtone and warm practical light.

| Series | World | Base / Midtone / Warm light | What things are |
|---|---|---|---|
| **Files** | A huge warehouse | `#0B1220` / `#1E3A5F` / `#F59E0B` | Disk = warehouse, file data = boxes, file name = label, folder = board |
| **OS** | A busy city at night | `#090F1E` / `#1E294B` / `#FB923C` | CPU = the one crossing everyone needs, apps = vehicles, RAM = parking space, Linux = traffic control |
| **Commands** | A workshop | `#0D1520` / `#243447` / `#FBBF24` | Command = a tool, terminal = the counter where you ask, pipe = a real pipe between machines |

Use only one comparison per episode, and keep it to the end. If it stops being true somewhere, say so in the notes.

## What changes: the story shape

Never use the same one twice in a row.

| Shape | Good for | Example |
|---|---|---|
| **Race** | Two ways to do one thing | Move or copy |
| **Mystery** | Something impossible happened | You deleted the file, but the disk is still full |
| **Journey** | Follow one thing from start to end | One key press, from keyboard to screen |
| **Disaster** | What if it goes wrong | Memory runs out |
| **Cut open** | What is inside | Inside one folder |
| **Size** | Too big, too small, too fast | How fast one CPU core switches |

## Text, fonts and safe zones (1080 × 1920)

- **Fonts:** **Sora** (700–800) for narration captions, signs and titles; **JetBrains Mono** (600–700, OFL) **only** for real commands, paths and flags (`mv`, `/home`, `-rf`).
- **Sizes:** Captions **64–72 px** (keep 66 px) inside a `#0B1220` 85% scrim; in-world signs **56–72 px**; in-world commands/labels **42–52 px**; top corner tags **32–36 px**.
- **Instagram Reels safe zones:** keep all text and key visuals clear of **top ≥220–250 px**, **bottom ≥380–420 px** (keep captions above `y = 1500 px`), **right ≥120–150 px**, and **left ≥60 px**. Verify on a real phone.
- Text is a sign, a label or a screen **inside the world** whenever possible. At most 7 words at once, plus the caption.
- Real commands stay short, and only appear when the viewer can already guess what they do.

## Motion and camera rules (60 s)

- **First frame already moving** in a real place (no fade from black).
- **Change camera or visual state every 2–4 seconds**; never hold a static frame past 4.5 s.
- **Biggest visual shift before 50%** (scale-jump or cutaway reveal at 20–26 s).
- **Fly-in from real life into the world** at 7–11 s, follow-cam behind the white robot, state-change lighting flips on the "but..." beat, and **bookend return** to the opening desk at 54–60 s.

## Do not

- Copy a scene, character or line from another creator.
- Float labelled boxes in empty space.
- Add motion the voice is not talking about.
- Say a made-up screen is real. Mark it "example".
