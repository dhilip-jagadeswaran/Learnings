# `@thelinux.dev` Official Linux & Systems Video Series (`45–60 s` Viral Format)

Original, beginner-clear Instagram Reels (`<= 60 s` target, **`46–58 s`** sweet spot) anchored in your `Operating system - Theory` (`01–11`) fundamentals notes, **`torvalds/linux`**, **`docs.kernel.org`**, and **`man7.org`**.

> **Teaching & Analogy Rule:** Every episode starts with an everyday paradox (never random CLI jargon), walks visually step-by-step through one deep intuitive analogy using warm conversational pacing (**`en-US-AndrewNeural` at `rate="-14%"`, `SCENE_PAD = 0.28 s`**), and connects cleanly to real Linux behavior.

---

## Series A — **Linux & OS Fundamentals Internals** (10 Episodes · `45–60 s` · `en-US-AndrewNeural -14%`)

*All 10 scripts are **`FROZEN`** with `en-US-AndrewNeural` (`rate="-14%"`, `46.77–58.30 s`, `100%` `WordBoundary` alignment, zero digits in `speech`, `100/100` strict caption lint). Episode 01 sample video rendered & verified (`Program-vs-Process-Explainer.mp4`).*

| Ep | Topic & Visual Analogy | Style (`S#`) | Measured Time | Author Theory Foundation & Linux Anchor | Primary Hook (`hook_lint.py` Verified) | Score | CTA Keyword |
|---|---|---|---|---|---|---|---|
| **01** *(Sample Rendered)* | **A Program Is Not a Process** (`Closed Book` on Disk → `4-Zone Live Workspace` in RAM + `2 Editor Windows` + `python3` in `TEXT`, `app.py` in `HEAP`) | **S4** Amber Stepper | **58.30 s** *(MP4 rendered)* | `01-a-program-is-not-a-process`, `man 2 execve`, `man 5 proc_pid_maps` | `Linux app.py: not 1 program, 2 processes—why?` | **100/100** | **`PROCESS`** |
| **02** *(Script Frozen)* | **Context Switching & `task_struct`** (`One Math Desk + Sticky Bookmark` preventing `12 + 20` vs `100 + 35` collision) | **S2** Violet Bento + Map | **51.47 s** *(TTS verified)* | `02-the-most-successful-idea-in-computer-science`, `08`, `include/linux/sched.h` | `1 CPU core runs 1 task: how Linux shares 10 apps.` | **81/100** | **`CSWITCH`** |
| **03** *(Script Frozen)* | **1-Bit Hardware Shield (`User` vs `Kernel Mode`)** (`Airport Terminal vs Runway Security Gate` via `syscall`) | **S5** Crimson Gate | **49.20 s** *(TTS verified)* | `03-how-a-single-bit-shields-your-os`, `arch/x86/entry/entry_64.S`, `man 2 syscall` | `Why buggy Linux code cannot fry hardware: one 1-bit shield.` | **73/100** | **`SYSCALL`** |
| **04** *(Script Frozen)* | **`fork()` & Copy-on-Write** (`Shared 1,000-Page Master Binder` copying only the `1` edited `4 KB` sheet) | **S1** Emerald Split | **47.67 s** *(TTS verified)* | `01`, `11`, `kernel/fork.c`, `mm/memory.c` | `How Linux clones gigabytes of app memory in 1 millisecond.` | **70/100** | **`FORK`** |
| **05** *(Script Frozen)* | **How Isolated Processes Talk (`Pipes` vs `Shared Memory`)** (`Post-Office Kernel Mailbox` vs `Shared Glass Whiteboard + Locks`) | **S3** Cyan Stack + Split | **51.13 s** *(TTS verified)* | `04-ipc-shared-memory-vs-messages`, `fs/pipe.c`, `ipc/shm.c` | `Linux isolates every app: how do 2 processes share data?` | **78/100** | **`IPC`** |
| **06** *(Script Frozen)* | **Why Threads Exist (`Shared Kitchen, Private Stacks`)** (Filling I/O wait gaps on `1` core + parallel execution across multi-core) | **S6** Sky Terminal + Kernel | **46.77 s** *(TTS verified)* | `05-threads-on-single-core`, `06-threads-on-multicore`, `man 2 clone` | `Why does 1 Linux process need threads on 1 CPU core?` | **83/100** | **`CLONE`** |
| **07** *(Script Frozen)* | **CPU Scheduling & EEVDF (`Express Checkout vs 200-Item Cart`)** (Preventing the Convoy Effect & keeping mouse/audio smooth at `100%` CPU) | **S7** Cyan/Amber Flow Rail | **49.10 s** *(TTS verified)* | `09-cpu-scheduling-algorithms`, `kernel/sched/fair.c`, `sched-eevdf.html` | `CPU at 100%: why your Linux mouse still moves smoothly.` | **77/100** | **`EEVDF`** |
| **08** *(Script Frozen)* | **Race Conditions, Atomics & `futex`** (`Two Clerks Updating One Chalkboard Number Without Taking Turns`) | **S8** Editorial Split / Glitch | **52.00 s** *(TTS verified)* | `10-race-conditions`, `kernel/futex/`, `man 2 futex` | `count++ looks simple: why 2 Linux threads lose numbers.` | **77/100** | **`FUTEX`** |
| **09** *(Script Frozen)* | **Memory Fences, Segfaults & Exit `137`** (`Hardware Bounds Fence` blocking password peeks + `OOM Killer` saving the host) | **S5** Crimson Guard + Trace | **49.80 s** *(TTS verified)* | `11-memory-protection-virtual-memory`, `mm/oom_kill.c` | `From 1-byte segfault to Exit 137: how Linux guards RAM.` *(or `63` Primary)* | **85/100** | **`OOM`** |
| **10** *(Script Frozen · Finale)* | **Same CPU, Different OS (`Syscalls`, `ABI`, `ELF` vs `PE`)** (`Same Engine, Different Traffic Laws & Packaging` + `Python/JVM` bridge) | **S9** Fuchsia Conveyor + Finale | **53.27 s** *(TTS verified)* | `07-why-apps-are-os-specific`, `fs/binfmt_elf.c`, `man 5 elf` | `Exact same Intel CPU: why Windows apps fail on Linux.` | **70/100** | **`KERNELPACK`** |

---

## Series B — **Hardware Mechanics Behind Linux** (`Computer architecture from scratch` 01–06 · Three.js 3D Companion Track)

1. **Transistor Switches → Half Adder** (`S1`, `GATES`) — `01-how-transistors-run-code`
2. **How Feedback Holds 1 Bit (`SR` Latch → Register)** (`S4`, `LATCH`) — `02-how-transistors-remember-data`
3. **Why DRAM Loses Data Every Millisecond (`1T1C` Refresh)** (`S5`, `DRAM`) — `04-capacitors-dram-memory`
4. **How 8 Bits Command a CPU (`IR` + `MUX` + Control Unit)** (`S9`, `TINYCPU`) — `03-crafting-a-cpu-to-run-programs`
5. **3 ALU Flags That Power Every `if` and `while` Loop** (`S6`, `JUMPS`) — `05-how-processors-run-conditions-and-loops`
6. **Inside the Rising Edge: How 1 Clock Syncs Billions of Gates** (`S3`, `CPUKIT` + Finale Deck) — `06-how-the-clock-drives-the-cpu`
