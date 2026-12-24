# Reel Script — "Why Your Mouse Stays Smooth at 100% CPU (Scheduling)" (`OS Internals 07` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 7/10`
- **Style:** `S7 · Code Gutter + Flow Rail` (`#070B14` Obsidian + `#22D3EE` Cyan, `#F59E0B` Amber)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Grocery Express Line vs. One Giant 200-Item Cart (`CPU Scheduling & Linux EEVDF`)** — if processes run purely first-come-first-served, a giant CPU render jams tiny fast tasks (**Convoy Effect**). Instead, the OS alternates small time slices and favors short interactive bursts (and modern Linux `EEVDF` gives tiny slices earlier virtual deadlines) so clicks and audio feel instant.
- **Fundamentals Source:** [`notes/Operating system - Theory/09-cpu-scheduling-algorithms/notes.md`](../../notes/Operating%20system%20-%20Theory/09-cpu-scheduling-algorithms/notes.md), [`kernel/sched/fair.c`](https://github.com/torvalds/linux/blob/master/kernel/sched/fair.c), [`sched-eevdf.html`](https://docs.kernel.org/scheduler/sched-eevdf.html).
- **Runnable Demo:** [`examples/demo_eevdf.sh`](examples/demo_eevdf.sh)
- **CTA Keyword:** `EEVDF`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Everyday Paradox + Number | `CPU at 100%: why your Linux mouse still moves smoothly.` | **89/100** | `python hook_lint.py --text "CPU at 100%: why your Linux mouse still moves smoothly." --keyword Linux --payoff "CPU,scheduler,slice"` |
| **B (Trial Arm B)** | Question + Everyday | `Why doesn't 1 heavy task freeze Linux at 100% CPU?` | **84/100** | `python hook_lint.py --text "Why doesn't 1 heavy task freeze Linux at 100% CPU?" --keyword Linux --payoff "CPU,EEVDF,slice"` |
| **C (Backup)** | Contrast | `How Linux CPU scheduling keeps clicks fast behind heavy work.` | **83/100** | `python hook_lint.py --text "How Linux CPU scheduling keeps clicks fast behind heavy work." --keyword Linux --payoff "CPU,scheduler"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | CPU monitor bar at `100%` during a heavy video export while a cursor glides smoothly across screen! | **L1:** *"How does your mouse stay silky smooth even when your C P U hits one hundred percent?"* | `09-cpu-scheduling-algorithms` §1 |
| **02 · `bursts`** | Task rhythm visual (`notes.md` §4): `Mouse Click / Audio` (short fast bursts + I/O wait) vs `Video Export` (long solid CPU bar). | **L2:** *"Every app alternates between computing and waiting. Most interactive tasks need tiny short bursts, while background jobs run long."* | `03_cpu_vs_io_bursts` |
| **03 · `convoy`** | Grocery checkout jam: 200-item giant cart blocking 4 express shoppers behind it (`First-Come-First-Served ✕ Lag`). | **L3:** *"If Linux simply finished jobs first come first served, one giant export would freeze every tiny click behind it."* | `09` Convoy Effect |
| **04 · `slicing`** | Hardware Timer cutting CPU time into tiny fast **Slices**, moving short interactive tasks through quickly while starving nobody! | **L4:** *"Instead, the scheduler hands out short time slices. Waiting tasks pause cleanly, letting quick interactive bursts finish immediately."* | `Round Robin & Quantum` |
| **05 · `eevdf`** | Linux 6.6+ **`EEVDF`** dial: smaller requested slice earns an earlier deadline without stealing long-term fair share! | **L5:** *"Modern Linux uses E E V D F, giving smaller slices earlier deadlines so clicks stay crisp without starving heavy jobs."* | `kernel/sched/fair.c` |
| **06 · `end`** | Two clean cards (`Fast Response = Tiny Bursts First` vs `Fair Share = Nobody Starves`) + `Follow @thelinux.dev →` + `Comment "EEVDF"`. | **L6:** *"Short bursts finish fast, heavy tasks stay fair. Comment E E V D F for the notes, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="How does your mouse stay silky smooth even when your C P U hits one hundred percent?",
         caps=["How", "does", "your", "mouse", "stay", "silky", "smooth", "even", "when", "your", "CPU|3", "hits", "100%?|3"]),
    dict(id="L2",
         speech="Most interactive tasks only need short tiny bursts on the processor before waiting on input again, while exports run long.",
         caps=["Most", "interactive", "tasks", "only", "need", "short", "tiny", "bursts", "on", "the", "processor", "before", "waiting", "on", "input", "again,", "while", "exports", "run", "long."]),
    dict(id="L3",
         speech="If Linux simply finished jobs first come first served, one heavy video export would freeze every click behind it.",
         caps=["If", "Linux", "simply", "finished", "jobs", "first", "come", "first", "served,", "one", "heavy", "video", "export", "would", "freeze", "every", "click", "behind", "it."]),
    dict(id="L4",
         speech="Instead, the scheduler rotates tasks in tiny time slices, boosting short responsive bursts ahead without starving background work.",
         caps=["Instead,", "the", "scheduler", "rotates", "tasks", "in", "tiny", "time", "slices,", "boosting", "short", "responsive", "bursts", "ahead", "without", "starving", "background", "work."]),
    dict(id="L5",
         speech="Today, modern Linux uses E E V D F, giving smaller slices earlier deadlines so your screen stays instant.",
         caps=["Today,", "modern", "Linux", "uses", "EEVDF,|5", "giving", "smaller", "slices", "earlier", "deadlines", "so", "your", "screen", "stays", "instant."]),
    dict(id="L6",
         speech="Fast response time first, fair share over time. Comment E E V D F for the notes, and follow at thelinux dot dev.",
         caps=["Fast", "response", "time", "first,", "fair", "share", "over", "time.", "Comment", "EEVDF|5", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",    ["L1"]),
    ("bursts",  ["L2"]),
    ("convoy",  ["L3"]),
    ("slicing", ["L4"]),
    ("eevdf",   ["L5"]),
    ("end",     ["L6"]),
]
```
