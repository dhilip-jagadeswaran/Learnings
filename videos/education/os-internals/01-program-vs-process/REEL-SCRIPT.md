# Reel Script — "A Program Is Not a Process" (`OS Internals 01` · FROZEN)

- **Status:** `FROZEN (SAMPLE RENDERED)`
- **Series / Part:** `Series A — OS Internals · Part 1/10`
- **Style:** `S4 · Amber Lifecycle Stepper` (`#070B14` Obsidian base + `1.5%` dither + `32px` radial dot grid; `#F59E0B` Amber, `#22D3EE` Cyan, `#A78BFA` Violet, `#A3E635` Lime, `#FB7185` Crimson)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), measured runtime **`58.30 s`** (`139/139` `WordBoundary` matches)
- **Analogy & Core Visuals:** **Closed Recipe Book on Disk (Passive Program) → Open 4-Zone Kitchen Workspace in Memory (Active Process)**, **Two Windows of One Text Editor** (`small.txt` vs `huge_log.csv` expanding private `HEAP`), and **`python3` in `TEXT` vs `app.py` in `HEAP`**.
- **Fundamentals Source:** [`notes/01-passive-program-vs-active-process.md`](notes/01-passive-program-vs-active-process.md), [`notes/02-memory-layout-text-data-heap-stack.md`](notes/02-memory-layout-text-data-heap-stack.md), [`notes/03-two-processes-and-isolation.md`](notes/03-two-processes-and-isolation.md), [`notes/04-compiled-vs-interpreted-python-js.md`](notes/04-compiled-vs-interpreted-python-js.md), [`man 2 execve`](https://man7.org/linux/man-pages/man2/execve.2.html), [`man 5 proc_pid_maps`](https://man7.org/linux/man-pages/man5/proc_pid_maps.5.html).
- **Runnable Demo:** [`examples/demo.c`](examples/demo.c), [`examples/inspect_proc.py`](examples/inspect_proc.py), [`examples/inspect_maps.sh`](examples/inspect_maps.sh)
- **CTA Keyword:** `PROCESS`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Curiosity + Specific Twist | `Linux app.py: not 1 program, 2 processes—why?` | **100/100** (`8w/45c`) | `python hook_lint.py --text "Linux app.py: not 1 program, 2 processes—why?" --keyword Linux --payoff "program,processes"` |
| **B (Trial Arm B)** | Paradox | `A program on disk is not a Linux process: here is why.` | **79/100** (`12w/54c`) | `python hook_lint.py --text "A program on disk is not a Linux process: here is why." --keyword Linux --payoff "program,process,memory"` |
| **C (Backup)** | Misconception | `Wait—your Linux computer never runs programs, it runs processes.` | **79/100** (`10w/64c`) | `python hook_lint.py --text "Wait—your Linux computer never runs programs, it runs processes." --keyword Linux --payoff "programs,processes,memory"` |

- **Payoff:** A program is passive instructions and starting data on disk; when launched, the OS loads it into memory with `TEXT`, `DATA`, `HEAP`, and `STACK`, isolates each instance's writable memory, and for Python runs `python3` in `TEXT` while loading `.py` scripts as data in `HEAP`.
- **Frame-0 Visual (`0.00–1.50 s`, `y: 300–1225`):** Clean visual contrast — left cyan card **Closed Book (`PROGRAM · ON DISK · 0% CPU`)** → pulsing amber `LAUNCH` arrow → right glowing amber card **Live Workspace (`PROCESS · IN MEMORY · Active RAM + CPU`)**.
- **Trial Reels A/B Test Plan:** Publish Variant A (Trial Arm A) vs Variant B (Trial Arm B) with identical body, caption, and `S4` cover style; evaluate at 24–72h (`>= 200` views) on 3s Skip Rate, Avg Watch Time, and Sends/Reach.

---

## 2. Measured `58.30 s` Timed 6-Column Storyboard (`faceless-tech-reels`)

| TIME | VISUAL / SHOT | ON-SCREEN TEXT | VOICE / SOUND (`en-US-AndrewNeural -14%`) | TRANSITION | EVIDENCE / SOURCE |
|---|---|---|---|---|---|
| **0.00 – 6.24 s** | `hook`: Split contrast — Closed Book SVG (`PROGRAM · ON DISK`) → `LAUNCH` pulse → Live Workspace (`PROCESS · IN MEMORY`). | `A program is not a process.` · `Closed Book → Live Workspace` | **L1 (`0.18–5.74s`):** *"People say your computer runs programs. Actually, Linux turns them into processes."* (`pop.ogg` on `processes`) | `1.04→1.00` scale settle + `whoosh.ogg` | `notes/01-passive-program-vs-active-process.md` |
| **6.24 – 17.84 s** | `program` *(Step 01)*: SSD file tray + Open Book SVG highlighting `1. CODE (Stored Instructions)` then `2. DATA (Starting Values)`, followed by 3 badges (`Zero Memory`, `Zero CPU`, `No Running State`). | `Passive bytes on disk.` · `Stored Instructions · Starting Values` | **L2 (`6.46–17.34s`):** *"On your drive, a program is passive. Just stored instructions and starting data, sitting quietly like a closed book. Zero memory, zero C P U."* (`tick.ogg` on `instructions`, `data`) | `whoosh.ogg` (`-60ms`) + fade-slide | `notes/01-passive-program-vs-active-process.md` |
| **17.84 – 28.63 s** | `memory` *(Step 02)*: 4-tier Memory Layout highlights 1-by-1 with Andrew's voice: `1. TEXT (Locked 🔒)` → `2. DATA` → `3. HEAP ↑` (expanding meter bar) → `4. STACK ↓`. | `Four zones of a process.` · `TEXT · DATA · HEAP · STACK` | **L3 (`18.06–28.13s`):** *"When you open it, the O S loads it into memory and builds four zones. Locked text for code, fixed data, a growing heap, and a stack for calls."* (`pop`/`tick` per zone) | `whoosh.ogg` (`-60ms`) + segment glow | `notes/02-memory-layout-text-data-heap-stack.md` |
| **28.63 – 37.73 s** | `two_windows` *(Step 03)*: 1 disk file (`text-editor`) branches to 2 separate windows: `PROCESS 1 (small.txt, 2 KB HEAP)` vs `PROCESS 2 (huge_log.csv, 48 MB HEAP ↑ expands taller)`. | `One editor. Two processes.` · `Huge file grows ONLY Process 2's heap` | **L4 (`28.85–37.23s`):** *"Now open two files in the same text editor. Both share the same code, yet a huge file grows its own private heap untouched."* (`click.ogg` on `editor`, `pop.ogg` on `huge`) | `whoosh.ogg` (`-60ms`) + wire split & heap grow | `notes/03-two-processes-and-isolation.md` |
| **37.73 – 48.02 s** | `python` *(Step 04)*: `$ python3 app.py` splits `python3 (Compiled Engine)` → `TEXT (Code)` and `app.py (Plain Text Script)` → `HEAP (Data)`. | `app.py is not the program.` · `python3 → TEXT · app.py → HEAP` | **L5 (`37.95–47.52s`):** *"And notice Python: when running python three on app dot pie, python three sits in text as the program. Your script loads into heap as data."* (`pop.ogg` on `text`, `heap`) | `whoosh.ogg` (`-60ms`) + zone glow | `notes/04-compiled-vs-interpreted-python-js.md` |
| **48.02 – 58.30 s** | `end` *(Takeaway + CTA)*: Clean `PROGRAM (Passive on Disk)` vs `PROCESS (Active in Memory)` cards + `Follow @thelinux.dev →` + `Comment "PROCESS"`. | `Disk vs. Memory.` · `Follow @thelinux.dev →` · `Comment "PROCESS"` | **L6 (`48.24–57.74s`):** *"A program is passive on disk. A process is active in memory. Comment process for the notes, and follow at thelinux dot dev."* (`pop.ogg` on `Comment`) | Card settle + loop bridge | `CAPTIONS-SEO.md` (`100/100` strict) |

---

## 3. TTS Speak/Show Map (`tts-pronunciation` + `build_video.py` Schema)

```python
VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "-14%"
LEAD_IN = 0.18
TAIL = 0.45
SCENE_PAD = 0.28
SCENE_LEAD = 0.22

LINES = [
    dict(id="L1",
         speech="People say your computer runs programs. Actually, Linux turns them into processes.",
         caps=["People", "say", "your", "computer", "runs", "programs.", "Actually,", "Linux", "turns", "them", "into", "processes."]),
    dict(id="L2",
         speech="On your drive, a program is passive. Just stored instructions and starting data, sitting quietly like a closed book. Zero memory, zero C P U.",
         caps=["On", "your", "drive,", "a", "program", "is", "passive.", "Just", "stored", "instructions", "and", "starting", "data,", "sitting", "quietly", "like", "a", "closed", "book.", "Zero", "memory,", "zero", "CPU.|3"]),
    dict(id="L3",
         speech="When you open it, the O S loads it into memory and builds four zones. Locked text for code, fixed data, a growing heap, and a stack for calls.",
         caps=["When", "you", "open", "it,", "the", "OS|2", "loads", "it", "into", "memory", "and", "builds", "four", "zones.", "Locked", "TEXT", "for", "code,", "fixed", "DATA,", "a", "growing", "HEAP,", "and", "a", "STACK", "for", "calls."]),
    dict(id="L4",
         speech="Now open two files in the same text editor. Both share the same code, yet a huge file grows its own private heap untouched.",
         caps=["Now", "open", "two", "files", "in", "the", "same", "text", "editor.", "Both", "share", "the", "same", "code,", "yet", "a", "huge", "file", "grows", "its", "own", "private", "HEAP", "untouched."]),
    dict(id="L5",
         speech="And notice Python: when running python three on app dot pie, python three sits in text as the program. Your script loads into heap as data.",
         caps=["And", "notice", "Python:", "when", "running", "python3|2", "on", "app.py,|3", "python3|2", "sits", "in", "TEXT", "as", "the", "program.", "Your", "script", "loads", "into", "HEAP", "as", "data."]),
    dict(id="L6",
         speech="A program is passive on disk. A process is active in memory. Comment process for the notes, and follow at thelinux dot dev.",
         caps=["A", "program", "is", "passive", "on", "disk.", "A", "process", "is", "active", "in", "memory.", "Comment", "PROCESS", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",        ["L1"]),
    ("program",     ["L2"]),
    ("memory",      ["L3"]),
    ("two_windows", ["L4"]),
    ("python",      ["L5"]),
    ("end",         ["L6"]),
]
```
