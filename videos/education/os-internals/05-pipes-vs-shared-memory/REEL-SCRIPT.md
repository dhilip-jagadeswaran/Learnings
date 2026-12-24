# Reel Script — "How Isolated Processes Talk (Pipes vs Shared Memory)" (`OS Internals 05` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 5/10`
- **Style:** `S3 · Cyan Stack + Split` (`#070B14` Obsidian + `#22D3EE` Cyan, `#F59E0B` Amber, `#FB7185` Crimson)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Locked Rooms With a Safe Post-Office Mailbox (`Pipe`) vs. Shared Glass Window (`Shared Memory`)** — processes are isolated by the OS, so cooperating apps use IPC: either safe kernel-managed messages (`pipe`) or a shared memory region (`shm`) where both write directly at RAM speed yet must coordinate or scramble bytes.
- **Fundamentals Source:** [`notes/Operating system - Theory/04-ipc-shared-memory-vs-messages/notes.md`](../../notes/Operating%20system%20-%20Theory/04-ipc-shared-memory-vs-messages/notes.md), [`fs/pipe.c`](https://github.com/torvalds/linux/blob/master/fs/pipe.c), [`ipc/shm.c`](https://github.com/torvalds/linux/blob/master/ipc/shm.c).
- **Runnable Demo:** [`examples/demo_ipc.sh`](examples/demo_ipc.sh)
- **CTA Keyword:** `IPC`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Question + Tension | `Linux isolates every app: how do 2 processes share data?` | **84/100** | `python hook_lint.py --text "Linux isolates every app: how do 2 processes share data?" --keyword Linux --payoff "IPC,pipe,shared memory"` |
| **B (Trial Arm B)** | Contrast | `Pipes vs shared memory on Linux: safety vs raw speed.` | **80/100** | `python hook_lint.py --text "Pipes vs shared memory on Linux: safety vs raw speed." --keyword Linux --payoff "Pipes,shared memory"` |
| **C (Backup)** | Warning | `Why Linux shared memory needs locks while pipes stay safe.` | **83/100** | `python hook_lint.py --text "Why Linux shared memory needs locks while pipes stay safe." --keyword Linux --payoff "shared memory,pipes,locks"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Two sealed app rooms (`App A` vs `App B`) separated by an OS wall (`Isolated RAM`), with a glowing bridge forming between them. | **L1:** *"Linux isolates every app in its own memory. So how can two separate processes share data safely?"* | `05_shared_memory_isolation` |
| **02 · `browser`** | Real everyday example (`notes.md` §5): Browser main process + separate tab processes (`Tab 1`, `Tab 2`) needing to cooperate. | **L2:** *"Think of browser tabs or worker tools. Each runs in its own isolated room, yet they still need to talk."* | `08_browser_architecture` |
| **03 · `pipe`** | Option 1 (**Message Passing / Pipe**): Post-office mailbox inside the OS kernel buffering sealed letters cleanly (`A → Kernel Queue → B`). | **L3:** *"The first way is message passing, like a Linux pipe. App one drops bytes into a kernel mailbox, and the O S delivers them safely in order."* | `01_ipc_overview` |
| **04 · `shm`** | Option 2 (**Shared Memory**): Knock a glass window linking one shared block in both rooms (`mmap / /dev/shm`) — zero kernel copies, blazing RAM speed! | **L4:** *"The second way is shared memory. Linux maps one memory patch into both rooms, so both read and write directly with zero copies."* | `06_shared_memory_region` |
| **05 · `catch`** | Catch visual (`notes.md` §4): Two markers scribbling simultaneously (`smudge ❌`) OR misreading `i8` as `u8`, solved by adding a Lock! | **L5:** *"Shared memory is faster, yet without locks or matching types, two writers can scramble each other's data."* | `07_shared_memory_data_array` |
| **06 · `end`** | Two clean cards (`Pipe = Safe Ordered Messages` vs `Shared Memory = Fast + Needs Locks`) + `Follow @thelinux.dev →` + `Comment "IPC"`. | **L6:** *"Message passing keeps walls intact. Shared memory trades safety for speed. Comment I P C for the notes, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="Linux isolates every app in its own memory. So how can two separate processes share data?",
         caps=["Linux", "isolates", "every", "app", "in", "its", "own", "memory.", "So", "how", "can", "two", "separate", "processes", "share", "data?"]),
    dict(id="L2",
         speech="Think of browser tabs or split worker tools. Each runs in its own isolated room, yet they still need to cooperate.",
         caps=["Think", "of", "browser", "tabs", "or", "split", "worker", "tools.", "Each", "runs", "in", "its", "own", "isolated", "room,", "yet", "they", "still", "need", "to", "cooperate."]),
    dict(id="L3",
         speech="The first way is message passing, like a Linux pipe. One app drops bytes into a kernel mailbox, and the O S delivers them safely.",
         caps=["The", "first", "way", "is", "message", "passing,", "like", "a", "Linux", "pipe.", "One", "app", "drops", "bytes", "into", "a", "kernel", "mailbox,", "and", "the", "OS|2", "delivers", "them", "safely."]),
    dict(id="L4",
         speech="The second way is shared memory. Linux maps one memory patch into both rooms, so both read and write directly with zero copies.",
         caps=["The", "second", "way", "is", "shared", "memory.", "Linux", "maps", "one", "memory", "patch", "into", "both", "rooms,", "so", "both", "read", "and", "write", "directly", "with", "zero", "copies."]),
    dict(id="L5",
         speech="Shared memory is faster, yet without careful locks, two writers can overwrite and corrupt the exact same bytes.",
         caps=["Shared", "memory", "is", "faster,", "yet", "without", "careful", "locks,", "two", "writers", "can", "overwrite", "and", "corrupt", "the", "exact", "same", "bytes."]),
    dict(id="L6",
         speech="Pipes keep isolation intact. Shared memory maximizes speed. Comment I P C for the notes, and follow at thelinux dot dev.",
         caps=["Pipes", "keep", "isolation", "intact.", "Shared", "memory", "maximizes", "speed.", "Comment", "IPC|3", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",    ["L1"]),
    ("browser", ["L2"]),
    ("pipe",    ["L3"]),
    ("shm",     ["L4"]),
    ("catch",   ["L5"]),
    ("end",     ["L6"]),
]
```
