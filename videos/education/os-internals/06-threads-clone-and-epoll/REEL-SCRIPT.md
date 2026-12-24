# Reel Script — "Why Threads Exist Inside One Process" (`OS Internals 06` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 6/10`
- **Style:** `S6 · Sky Terminal + Kernel` (`#070B14` Obsidian + `#38BDF8` Sky Blue, `#22D3EE` Cyan, `#F59E0B` Amber)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Several Workers in One Kitchen With Private Notepads (`Threads Sharing Heap, Private Stacks`)** — a single-threaded process has only 1 bookmark, so waiting on disk/network freezes the whole app. Threads share one kitchen (`TEXT`, `DATA`, `HEAP`, open files) while giving each worker its own stack and bookmark — filling slow I/O waits on 1 core and running simultaneously across multiple cores!
- **Fundamentals Source:** [`notes/Operating system - Theory/05-threads-on-single-core/notes.md`](../../notes/Operating%20system%20-%20Theory/05-threads-on-single-core/notes.md), [`notes/Operating system - Theory/06-threads-on-multicore/notes.md`](../../notes/Operating%20system%20-%20Theory/06-threads-on-multicore/notes.md), [`kernel/fork.c`](https://github.com/torvalds/linux/blob/master/kernel/fork.c), [`man 2 clone`](https://man7.org/linux/man-pages/man2/clone.2.html).
- **Runnable Demo:** [`examples/demo_threads.py`](examples/demo_threads.py)
- **CTA Keyword:** `CLONE`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Question + Contrast | `Why does 1 Linux process need threads on 1 CPU core?` | **84/100** | `python hook_lint.py --text "Why does 1 Linux process need threads on 1 CPU core?" --keyword Linux --payoff "threads,CPU,stack"` |
| **B (Trial Arm B)** | Question + Mechanism | `Threads vs processes on Linux: what shares memory, what stays private?` | **84/100** | `python hook_lint.py --text "Threads vs processes on Linux: what shares memory, what stays private?" --keyword Linux --payoff "threads,memory,stack"` |
| **C (Backup)** | Contrast | `Concurrency vs parallelism on Linux: 1 core vs multi-core threads.` | **79/100** | `python hook_lint.py --text "Concurrency vs parallelism on Linux: 1 core vs multi-core threads." --keyword Linux --payoff "concurrency,parallelism,threads"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Single Process box stalled on a slow grey disk icon (`1 Bookmark = Whole App Freezes`) vs smooth multi-thread progress. | **L1:** *"Why would an app ever need multiple threads when your computer only has one core?"* | `05-threads-on-single-core` |
| **02 · `blocking`** | Request timeline (`notes.md` §4): Task 1 waits on slow Disk/Network I/O (`grey idle gap`) while Task 2 stalls behind it. | **L2:** *"A classic process has only one bookmark. When one task waits for slow disk or network data, the whole app stalls."* | `06_cpu_vs_io_burst` |
| **03 · `threads`** | Solution diagram (`notes.md` §5): **One Shared Address Space** (`TEXT`, `DATA`, `HEAP`) housing **3 Threads** (`PC + Stack 1`, `PC + Stack 2`, `PC + Stack 3`). | **L3:** *"Threads split execution inside one process. They share code and heap like chefs in one kitchen, yet each keeps its own private stack and bookmark."* | `08_threads_shared_memory_stacks` |
| **04 · `multicore`** | Top-to-bottom visual (`notes.md` §4): Single Core interleaving I/O gaps smoothly (**Concurrency**) vs 4 Cores running threads at once (**Parallelism**). | **L4:** *"On one core, threads keep the processor busy while another thread waits. Add four cores, and Linux spreads those threads to run truly simultaneously."* | `05_concurrency_vs_parallelism` |
| **05 · `caution`** | Subtle safety note: Threads share the same Heap — lightweight to create via `clone()`, yet shared writes need locks! | **L5:** *"Unlike spawning whole processes, threads save huge memory, though shared heap edits require careful locks."* | `09_threads_vs_processes_memory` |
| **06 · `end`** | Two clean cards (`Share = Code, Data, Heap` vs `Private = Stack + Registers`) + `Follow @thelinux.dev →` + `Comment "CLONE"`. | **L6:** *"Shared kitchen, private notebooks — that is how threads scale. Comment clone for the notes, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="Why would an app ever need multiple threads, even on one single core?",
         caps=["Why", "would", "an", "app", "ever", "need", "multiple", "threads,", "even", "on", "one", "single", "core?"]),
    dict(id="L2",
         speech="A normal process owns just one bookmark. When one task waits for a slow disk or network read, the whole app waits idle.",
         caps=["A", "normal", "process", "owns", "just", "one", "bookmark.", "When", "one", "task", "waits", "for", "a", "slow", "disk", "or", "network", "read,", "the", "whole", "app", "waits", "idle."]),
    dict(id="L3",
         speech="Threads fix this inside one process. Everyone shares the same code and heap, while each thread keeps its own private stack and bookmark.",
         caps=["Threads", "fix", "this", "inside", "one", "process.", "Everyone", "shares", "the", "same", "code", "and", "HEAP,|1", "while", "each", "thread", "keeps", "its", "own", "private", "STACK|1", "and", "bookmark."]),
    dict(id="L4",
         speech="On one core, another thread fills those idle wait gaps. On multiple cores, Linux runs several threads at the exact same instant.",
         caps=["On", "one", "core,", "another", "thread", "fills", "those", "idle", "wait", "gaps.", "On", "multiple", "cores,", "Linux", "runs", "several", "threads", "at", "the", "exact", "same", "instant."]),
    dict(id="L5",
         speech="Spawning threads is far lighter than new processes, though sharing one heap means shared writes still need synchronization.",
         caps=["Spawning", "threads", "is", "far", "lighter", "than", "new", "processes,", "though", "sharing", "one", "HEAP|1", "means", "shared", "writes", "still", "need", "synchronization."]),
    dict(id="L6",
         speech="One kitchen, private notebooks. Comment clone for the notes, and follow at thelinux dot dev.",
         caps=["One", "kitchen,", "private", "notebooks.", "Comment", "CLONE|1", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",      ["L1"]),
    ("blocking",  ["L2"]),
    ("threads",   ["L3"]),
    ("multicore", ["L4"]),
    ("caution",   ["L5"]),
    ("end",       ["L6"]),
]
```
