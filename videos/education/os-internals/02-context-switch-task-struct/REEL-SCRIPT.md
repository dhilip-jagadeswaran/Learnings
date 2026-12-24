# Reel Script — "How One CPU Runs Many Apps (Context Switch)" (`OS Internals 02` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 2/10`
- **Style:** `S2 · Violet Bento + Pointer Map` (`#070B14` Obsidian + `#A78BFA` Violet, `#22D3EE` Cyan, `#F59E0B` Amber, `#A3E635` Lime, `#FB7185` Crimson)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Shared Math Desk & Bookmark Notes (`Context Switch` & `task_struct`)** — if two people share one small desk of scratchpad registers without saving their notes, App 2 overwrites App 1's numbers (`12 + 20` turns into `135` instead of `32`). Taking a snapshot into `task_struct` before swapping lets both finish cleanly.
- **Fundamentals Source:** [`notes/Operating system - Theory/02-the-most-successful-idea-in-computer-science/notes.md`](../../notes/Operating%20system%20-%20Theory/02-the-most-successful-idea-in-computer-science/notes.md), [`notes/Operating system - Theory/08-hardware-assist-multitasking/notes.md`](../../notes/Operating%20system%20-%20Theory/08-hardware-assist-multitasking/notes.md), [`include/linux/sched.h`](https://github.com/torvalds/linux/blob/master/include/linux/sched.h), [`kernel/sched/core.c`](https://github.com/torvalds/linux/blob/master/kernel/sched/core.c).
- **Runnable Demo:** [`examples/demo_ctx.sh`](examples/demo_ctx.sh)
- **CTA Keyword:** `CSWITCH`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Contrast + Question | `1 CPU core runs 1 task: how Linux shares 10 apps.` | **84/100** | `python hook_lint.py --text "1 CPU core runs 1 task: how Linux shares 10 apps." --keyword Linux --payoff "CPU,context switch,task_struct"` |
| **B (Trial Arm B)** | Question + Mechanism | `How does 1 Linux CPU run 10 apps without corrupting math?` | **84/100** | `python hook_lint.py --text "How does 1 Linux CPU run 10 apps without corrupting math?" --keyword Linux --payoff "CPU,registers,task_struct"` |
| **C (Backup)** | Misconception | `Why switching Linux apps without saving registers breaks everything.` | **82/100** | `python hook_lint.py --text "Why switching Linux apps without saving registers breaks everything." --keyword Linux --payoff "registers,context"` |

- **Frame-0 Visual (`0.00–1.50 s`, `y: 300–1225`):** Clean CPU Desk icon at top with glowing `1 CORE = 1 APP AT A TIME` badge branching smoothly to 4 glowing open App Windows (`Editor`, `Music`, `Browser`, `Terminal`).

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM (`y: 220–1220`) | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Single CPU Core orb feeding rapid alternating turn slices to multiple open apps cleanly. | **L1:** *"One C P U core can only run one task at a time. Yet Linux makes dozens of apps feel smooth."* | `02_os_cpu_multiplexing` |
| **02 · `desk`** | Desk Whiteboard inside CPU showing scratchpads: `R0`, `R1`, and glowing `Program Counter (Bookmark)`. | **L2:** *"Think of your processor like one small desk. Inside sit fast registers holding live numbers, plus a bookmark showing your next instruction."* | `03_cpu_registers_flags` |
| **03 · `collision`** | Worked example (`notes.md` §3): `App 1 (12 + 20)` paused mid-way → `App 2 (100 + 35)` overwrites `R0=100, R1=35` → red alert `135 ≠ 32!`. | **L3:** *"Suppose App one computes twelve plus twenty, pauses, and App two writes one hundred and thirty five onto that same desk. App one resumes with corrupted numbers."* | `06_corrupted_vs_expected` |
| **04 · `switch`** | Clean **Context Switch**: snapshot arrow pulls App 1's registers + bookmark into violet **`task_struct`** card, restores clean desk for App 2, then restores App 1 (`= 32 ✓`). | **L4:** *"So Linux performs a context switch. Before swapping, it saves every register and bookmark into a kernel record called task struct, then loads the next app cleanly."* | `07_context_switch_save_restore` |
| **05 · `queues`** | Ready Queue rail holding neat `task_struct` cards waiting for CPU turns + subtle hint on Process vs Thread shared memory. | **L5:** *"Each task struct sits neatly in a ready queue waiting its turn, keeping results completely isolated and exact."* | `12_ready_queue_pcb` |
| **06 · `end`** | Two clean cards (`Naive Swap = Buggy Math` vs `Context Switch = task_struct Safety`) + `Follow @thelinux.dev →` + `Comment "CSWITCH"`. | **L6:** *"Context switching is how one core powers your whole screen. Comment C switch for the notes, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="One C P U core can only run one task at a time. Yet Linux makes dozens of apps feel smooth.",
         caps=["One", "CPU|3", "core", "can", "only", "run", "one", "task", "at", "a", "time.", "Yet", "Linux", "makes", "dozens", "of", "apps", "feel", "smooth."]),
    dict(id="L2",
         speech="Think of your processor like one small desk. Inside sit fast registers holding live numbers, plus a bookmark showing your next instruction.",
         caps=["Think", "of", "your", "processor", "like", "one", "small", "desk.", "Inside", "sit", "fast", "registers", "holding", "live", "numbers,", "plus", "a", "bookmark", "showing", "your", "next", "instruction."]),
    dict(id="L3",
         speech="Suppose App one computes twelve plus twenty, pauses, and App two writes one hundred and thirty five on that same desk. App one resumes with broken math.",
         caps=["Suppose", "App", "1|1", "computes", "12 + 20,|3", "pauses,", "and", "App", "2|1", "writes", "100|2", "and", "35|2", "on", "that", "same", "desk.", "App", "1|1", "resumes", "with", "broken", "math."]),
    dict(id="L4",
         speech="So Linux performs a context switch. It saves every register and bookmark into task struct, then loads the next app cleanly.",
         caps=["So", "Linux", "performs", "a", "context", "switch.", "It", "saves", "every", "register", "and", "bookmark", "into", "task_struct,|2", "then", "loads", "the", "next", "app", "cleanly."]),
    dict(id="L5",
         speech="Each task struct waits cleanly in a ready queue, keeping every running app isolated and deterministic.",
         caps=["Each", "task_struct|2", "waits", "cleanly", "in", "a", "ready", "queue,", "keeping", "every", "running", "app", "isolated", "and", "deterministic."]),
    dict(id="L6",
         speech="Save registers, restore the next app, swap back. Comment C switch for the notes, and follow at thelinux dot dev.",
         caps=["Save", "registers,", "restore", "the", "next", "app,", "swap", "back.", "Comment", "CSWITCH|2", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",      ["L1"]),
    ("desk",      ["L2"]),
    ("collision", ["L3"]),
    ("switch",    ["L4"]),
    ("queues",    ["L5"]),
    ("end",       ["L6"]),
]
```
