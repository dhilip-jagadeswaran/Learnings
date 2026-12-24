# Reel Script — "Same CPU, Different OS: Why Apps Aren't Portable (ABI & ELF)" (`OS Internals 10` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 10/10 (Finale)`
- **Style:** `S9 · Fuchsia Conveyor + Finale` (`#070B14` Obsidian + `#E879F9` Fuchsia, `#22D3EE` Cyan, `#F59E0B` Amber)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Same Car Engine on Different Roads With Different License Plates & Traffic Laws (`CPU vs Syscalls, ABI & ELF/PE`)** — even running on the exact same x86-64 processor, Windows and Linux apps cannot swap directly because: (1) syscalls differ (`CreateProcess` vs `fork` + `exec`), (2) register/parameter passing rules (**the ABI**) differ, and (3) executable file boxes differ (**`PE`** on Windows vs **`ELF`** on Linux, inspected by magic bytes rather than `.exe`).
- **Fundamentals Source:** [`notes/Operating system - Theory/07-why-apps-are-os-specific/notes.md`](../../notes/Operating%20system%20-%20Theory/07-why-apps-are-os-specific/notes.md), [`fs/binfmt_elf.c`](https://github.com/torvalds/linux/blob/master/fs/binfmt_elf.c), [`man 5 elf`](https://man7.org/linux/man-pages/man5/elf.5.html).
- **Runnable Demo:** [`examples/demo_elf.sh`](examples/demo_elf.sh)
- **CTA Keyword:** `KERNELPACK` *(10-Part Series Pack + Finale Carousel)*

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Paradox + Contrast | `Exact same Intel CPU: why Windows apps fail on Linux.` | **84/100** | `python hook_lint.py --text "Exact same Intel CPU: why Windows apps fail on Linux." --keyword Linux --payoff "CPU,ABI,ELF"` |
| **B (Trial Arm B)** | Question + Mechanism | `Why compiled apps cannot run across Windows and Linux natively?` | **78/100** | `python hook_lint.py --text "Why compiled apps cannot run across Windows and Linux natively?" --keyword Linux --payoff "syscall,ABI,ELF"` |
| **C (Backup)** | Mechanism | `3 hidden reasons Linux rejects Windows binaries on identical CPUs.` | **87/100** | `python hook_lint.py --text "3 hidden reasons Linux rejects Windows binaries on identical CPUs." --keyword Linux --payoff "syscall,ABI,ELF"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Single **x86-64 CPU Chip** at center supporting dual boots (`Windows ✓` vs `Linux ✓`), yet `app.exe` bounces cleanly off Linux! | **L1:** *"Exact same Intel processor, exact same laptop. Yet a Windows program refuses to run natively on Linux. Why?"* | `07-why-apps-are-os-specific` §1 |
| **02 · `syscalls`** | Layer 1 (`Different Syscalls`): Windows calls `CreateProcess(...)` in one jump vs Linux pairing `fork() + execve()`. | **L2:** *"Compiled apps constantly call the operating system. Windows creates processes with one call, while Linux pairs fork and exec."* | `06_unix_fork_clone` |
| **03 · `abi`** | Layer 2 (`Different ABI`): Register map showing `rax / rdi / rsi` parameter lanes & syscall IDs differing completely between OSes! | **L3:** *"Even with identical names, each operating system packs numbers and parameters into different CPU registers, a contract called the A B I."* | `10_chmod_parameter_passing` |
| **04 · `format`** | Layer 3 (`ELF vs PE Wrapper`): Linux reads the file's `ELF` header bytes (`7f E L F`), ignoring file extensions — Windows expects `PE`! | **L4:** *"Finally, the file packaging differs. Windows wraps code inside P E format, while Linux looks inside headers for E L F."* | `man 5 elf` |
| **05 · `runtimes`** | Clean bridge: Why Java JVM / Python run almost anywhere (they talk OS differences for your code!). | **L5:** *"Runtimes like Python or Java hide those operating system differences, translating once for each platform underneath."* | `07-why-apps-are-os-specific` §5 |
| **06 · `end`** | Finale wrap card (`10-Part OS Fundamentals Series Complete!`) + `Follow @thelinux.dev` + `Comment "KERNELPACK"`. | **L6:** *"Different syscalls, A B I, and file headers lock native binaries to one O S. Comment kernel pack for all ten guides, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="Exact same Intel processor on the exact same machine. Yet a Windows binary still fails on Linux. Why?",
         caps=["Exact", "same", "Intel", "processor", "on", "the", "exact", "same", "machine.", "Yet", "a", "Windows", "binary", "still", "fails", "on", "Linux.", "Why?"]),
    dict(id="L2",
         speech="First, compiled apps rely heavily on system calls, and Windows Create Process differs completely from Linux fork plus exec.",
         caps=["First,", "compiled", "apps", "rely", "heavily", "on", "system", "calls,", "and", "Windows", "CreateProcess|2", "differs", "completely", "from", "Linux", "fork", "plus", "exec."]),
    dict(id="L3",
         speech="Second, each operating system picks different register numbers and rules for passing inputs, a contract called the A B I.",
         caps=["Second,", "each", "operating", "system", "picks", "different", "register", "numbers", "and", "rules", "for", "passing", "inputs,", "a", "contract", "called", "the", "ABI.|3"]),
    dict(id="L4",
         speech="Third, executable wrappers differ. Windows writes P E headers, while Linux inspects inside files for E L F signatures.",
         caps=["Third,", "executable", "wrappers", "differ.", "Windows", "writes", "PE|2", "headers,", "while", "Linux", "inspects", "inside", "files", "for", "ELF|3", "signatures."]),
    dict(id="L5",
         speech="Only portable runtimes like Python or Java step in between to translate those differences underneath.",
         caps=["Only", "portable", "runtimes", "like", "Python", "or", "Java", "step", "in", "between", "to", "translate", "those", "differences", "underneath."]),
    dict(id="L6",
         speech="Syscalls, A B I, and file headers tie every native app to its O S. Comment kernel pack for all ten notes, and follow at thelinux dot dev.",
         caps=["Syscalls,", "ABI,|3", "and", "file", "headers", "tie", "every", "native", "app", "to", "its", "OS.|2", "Comment", "KERNELPACK|2", "for", "all", "10|1", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",     ["L1"]),
    ("syscalls", ["L2"]),
    ("abi",      ["L3"]),
    ("format",   ["L4"]),
    ("runtimes", ["L5"]),
    ("end",      ["L6"]),
]
```
