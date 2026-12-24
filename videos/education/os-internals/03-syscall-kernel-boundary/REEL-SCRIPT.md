# Reel Script — "How One Single Bit Protects Your OS (User vs Kernel Mode)" (`OS Internals 03` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 3/10`
- **Style:** `S5 · Crimson Mode Gate` (`#070B14` Obsidian + `#FB7185` Crimson, `#22D3EE` Cyan, `#F59E0B` Amber)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Airport Terminal vs Runway & One 1-Bit Security Gate (`User Mode 0` / `Kernel Mode 1`)** — both Linux and your app are software on the same CPU, so hardware itself uses a 1-bit Mode Switch (`0` vs `1`) to lock direct disk/network/memory hardware away from normal apps until they request a guarded **System Call** (`syscall`).
- **Fundamentals Source:** [`notes/Operating system - Theory/03-how-a-single-bit-shields-your-os/notes.md`](../../notes/Operating%20system%20-%20Theory/03-how-a-single-bit-shields-your-os/notes.md), [`arch/x86/entry/entry_64.S`](https://github.com/torvalds/linux/blob/master/arch/x86/entry/entry_64.S), [`man 2 syscall`](https://man7.org/linux/man-pages/man2/syscall.2.html).
- **Runnable Demo:** [`examples/demo_syscall.sh`](examples/demo_syscall.sh)
- **CTA Keyword:** `SYSCALL`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Question + Shield | `Why buggy Linux code cannot fry hardware: one 1-bit shield.` | **88/100** | `python hook_lint.py --text "Why buggy Linux code cannot fry hardware: one 1-bit shield." --keyword Linux --payoff "User mode,Kernel mode,syscall"` |
| **B (Trial Arm B)** | Paradox + Gate | `Your Linux app and OS are software: who stops hijacks?` | **78/100** | `python hook_lint.py --text "Your Linux app and OS are software: who stops hijacks?" --keyword Linux --payoff "CPU,mode bit,syscall"` |
| **C (Backup)** | Contrast | `1 hardware bit splits Linux User Mode from Kernel Mode.` | **83/100** | `python hook_lint.py --text "1 hardware bit splits Linux User Mode from Kernel Mode." --keyword Linux --payoff "User Mode,Kernel Mode"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Big glowing `1-BIT MODE SWITCH` dividing `SAFE APP SANDBOX (0)` on top from `HARDWARE + MEMORY CONTROL (1)` below. | **L1:** *"Can a buggy app accidentally fry your computer hardware? Not on Linux, thanks to one tiny bit."* | `03-how-a-single-bit-shields` |
| **02 · `problem`** | Clean split: Both `Your App` and `Linux OS` shown as compiled instructions on CPU — software alone cannot lock out software! | **L2:** *"Here is why. Both your app and Linux are just software running on the same processor. Software alone cannot guard hardware."* | `01_mode_bit_privilege` |
| **03 · `modebit`** | Interactive CPU toggle switch: `0 = USER MODE` (Math, Loops ✓ · Direct Disk/Memory ✕) vs `1 = KERNEL MODE` (Full Hardware Access ✓). | **L3:** *"So the hardware enforces a single mode bit. Zero means user mode, restricted to safe math. One means kernel mode, unlocking full hardware."* | `02_restricted_mode_logic` |
| **04 · `syscall`** | Clean Airport Gate diagram: App needs a file → triggers **`syscall`** trap → bit flips `0 → 1`, OS reads file safely, bit resets `1 → 0`. | **L4:** *"When your app needs a file or socket, it knocks with a system call. Hardware flips the bit, Linux reads safely, then flips back."* | `07_int80_and_iretq` |
| **05 · `timer`** | Hardware **Timer** interrupt firing cleanly to stop an infinite `while(true)` loop so one frozen app never freezes Linux. | **L5:** *"A hardware timer also ticks in kernel mode, pulling control back even if an app freezes inside an endless loop."* | `08_hardware_timer_preemption` |
| **06 · `end`** | Two clean cards (`User Mode (0) = Safe App` vs `Kernel Mode (1) = Guarded OS`) + `Follow @thelinux.dev →` + `Comment "SYSCALL"`. | **L6:** *"One hardware bit keeps every app in its lane. Comment syscall for the notes, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="Can a buggy app accidentally fry your computer hardware? Not on Linux, thanks to one tiny bit.",
         caps=["Can", "a", "buggy", "app", "accidentally", "fry", "your", "computer", "hardware?", "Not", "on", "Linux,", "thanks", "to", "one", "tiny", "bit."]),
    dict(id="L2",
         speech="Here is why. Both your app and Linux are just software running on the same processor. Software alone cannot guard hardware.",
         caps=["Here", "is", "why.", "Both", "your", "app", "and", "Linux", "are", "just", "software", "running", "on", "the", "same", "processor.", "Software", "alone", "cannot", "guard", "hardware."]),
    dict(id="L3",
         speech="So hardware enforces a single mode bit. Zero means user mode, limited to safe math. One means kernel mode, unlocking disks and memory.",
         caps=["So", "hardware", "enforces", "a", "single", "mode", "bit.", "0|1", "means", "User", "Mode,", "limited", "to", "safe", "math.", "1|1", "means", "Kernel", "Mode,", "unlocking", "disks", "and", "memory."]),
    dict(id="L4",
         speech="When your app needs a file, it knocks with a system call. Hardware flips the bit, Linux helps safely, then flips right back.",
         caps=["When", "your", "app", "needs", "a", "file,", "it", "knocks", "with", "a", "system", "call.", "Hardware", "flips", "the", "bit,", "Linux", "helps", "safely,", "then", "flips", "right", "back."]),
    dict(id="L5",
         speech="A hardware timer also ticks in kernel mode, pulling control back even if an app gets stuck in a loop.",
         caps=["A", "hardware", "timer", "also", "ticks", "in", "Kernel", "Mode,", "pulling", "control", "back", "even", "if", "an", "app", "gets", "stuck", "in", "a", "loop."]),
    dict(id="L6",
         speech="One bit keeps every app inside its lane. Comment syscall for the notes, and follow at thelinux dot dev.",
         caps=["One", "bit", "keeps", "every", "app", "inside", "its", "lane.", "Comment", "SYSCALL|1", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",    ["L1"]),
    ("problem", ["L2"]),
    ("modebit", ["L3"]),
    ("syscall", ["L4"]),
    ("timer",   ["L5"]),
    ("end",     ["L6"]),
]
```
