# Reel Script — "Why `count++` Loses Numbers (Race Conditions & Locks)" (`OS Internals 08` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 8/10`
- **Style:** `S8 · Editorial Split + Glitch` (`#070B14` Obsidian + `#F59E0B` Amber, `#FB7185` Crimson, `#A3E635` Lime)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Two Clerks Updating the Same Chalkboard Number Without Taking Turns (`Non-Atomic Load-Add-Store`)** — one line like `count++` looks instant in code, yet compiles to 3 steps (`Read`, `Add 1`, `Write`). When two threads read `5` simultaneously, both overwrite `6` instead of `7` (**Lost Update**). Only hardware atomic instructions or kernel locks (**`futex` / mutex**) protect the board.
- **Fundamentals Source:** [`notes/Operating system - Theory/10-race-conditions/notes.md`](../../notes/Operating%20system%20-%20Theory/10-race-conditions/notes.md), [`kernel/futex/`](https://github.com/torvalds/linux/tree/master/kernel/futex), [`man 2 futex`](https://man7.org/linux/man-pages/man2/futex.2.html).
- **Runnable Demo:** [`examples/race_vs_atomic.c`](examples/race_vs_atomic.c) + [`examples/Makefile`](examples/Makefile)
- **CTA Keyword:** `FUTEX`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Code Paradox | `count++ looks simple: why 2 Linux threads lose numbers.` | **84/100** | `python hook_lint.py --text "count++ looks simple: why 2 Linux threads lose numbers." --keyword Linux --payoff "threads,race condition,futex"` |
| **B (Trial Arm B)** | Question + Number | `Why 1 line of code breaks across 2 Linux threads?` | **84/100** | `python hook_lint.py --text "Why 1 line of code breaks across 2 Linux threads?" --keyword Linux --payoff "threads,atomic,futex"` |
| **C (Backup)** | Mechanism | `How Linux race conditions happen inside 1 simple line.` | **79/100** | `python hook_lint.py --text "How Linux race conditions happen inside 1 simple line." --keyword Linux --payoff "race condition"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Big `count++` pill running across `Thread 1` + `Thread 2` (`Expect 1000` vs glitching `742` counter). | **L1:** *"One tiny line like count plus plus looks effortless. Yet run it on two threads, and numbers silently disappear."* | `10-race-conditions` §1 |
| **02 · `steps`** | Zoom inside `count++` splitting smoothly into **3 Chalkboard Steps**: `1. Read from RAM`, `2. Add 1 in CPU`, `3. Write back to RAM`. | **L2:** *"The catch is simple: high level code is not one single step. Under the hood, count plus plus reads, adds, then writes."* | `01_c_to_assembly_non_atomic` |
| **03 · `race`** | Clean chalkboard collision: Clerk A reads `5` → interrupted → Clerk B ALSO reads `5` → A writes `6` → B overwrites `6` (`6 ≠ 7!`). | **L3:** *"Picture two clerks reading five from one chalkboard. Both add one inside their heads, and both write six back. One update vanishes."* | `06_c_string_null_terminated` |
| **04 · `rarity`** | Timeline highlighting why naive `bool is_busy` flags still fail AND why race bugs only strike rarely (`14 in 85M` requests). | **L4:** *"Even checking a simple busy flag can break mid step, making race conditions rare, quiet, and painful to reproduce."* | `10-race-conditions` §8 |
| **05 · `fix`** | Hardware **Atomic Lock Turnstile** (`atomic` / Linux `futex`) — Clerk A completes `Read → Add → Write (6)` before Clerk B reads `6 → 7 ✓`. | **L5:** *"The fix needs real atomicity or locks backed by Linux futex, making the read and write finish before anyone else steps in."* | `kernel/futex/` |
| **06 · `end`** | Two clean cards (`Unsynced count++ = Lost Updates` vs `Atomic / Lock = Exact Math`) + `Follow @thelinux.dev →` + `Comment "FUTEX"`. | **L6:** *"Shared updates must never overlap. Comment futex for the notes and C demo, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

---

## 3. TTS Speak/Show Map (`build_video.py` Schema)

```python
VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "-14%"
LEAD_IN = 0.18
TAIL = 0.45
SCENE_PAD = 0.28
SCENE_LEAD = 0.22

LINES = [
    dict(id="L1",
         speech="One simple line like count plus plus looks harmless. Yet run it on two threads, and updates silently vanish.",
         caps=["One", "simple", "line", "like", "count++|3", "looks", "harmless.", "Yet", "run", "it", "on", "two", "threads,", "and", "updates", "silently", "vanish."]),
    dict(id="L2",
         speech="The reason is simple: one line of code is rarely one processor step. Adding one takes three moves: read, add, and write back.",
         caps=["The", "reason", "is", "simple:", "one", "line", "of", "code", "is", "rarely", "one", "processor", "step.", "Adding", "one", "takes", "three", "moves:", "read,", "add,", "and", "write", "back."]),
    dict(id="L3",
         speech="Picture two clerks reading five off the same chalkboard. Both get interrupted, both add one privately, and both write six instead of seven.",
         caps=["Picture", "two", "clerks", "reading", "5|1", "off", "the", "same", "chalkboard.", "Both", "get", "interrupted,", "both", "add", "one", "privately,", "and", "both", "write", "6|1", "instead", "of", "7.|1"]),
    dict(id="L4",
         speech="Even a naive busy flag suffers the exact same gap, turning these race conditions into rare, painful bugs.",
         caps=["Even", "a", "naive", "busy", "flag", "suffers", "the", "exact", "same", "gap,", "turning", "these", "race", "conditions", "into", "rare,", "painful", "bugs."]),
    dict(id="L5",
         speech="Hardware atomics or locks built on Linux futex protect that chalkboard so one worker finishes completely before the next reads.",
         caps=["Hardware", "atomics", "or", "locks", "built", "on", "Linux", "futex|1", "protect", "that", "chalkboard", "so", "one", "worker", "finishes", "completely", "before", "the", "next", "reads."]),
    dict(id="L6",
         speech="One turn at a time keeps shared memory honest. Comment futex for the notes, and follow at thelinux dot dev.",
         caps=["One", "turn", "at", "a", "time", "keeps", "shared", "memory", "honest.", "Comment", "FUTEX|1", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",  ["L1"]),
    ("steps", ["L2"]),
    ("race",  ["L3"]),
    ("rarity", ["L4"]),
    ("fix",   ["L5"]),
    ("end",   ["L6"]),
]
```
