# Reel Script — "Memory Protection & Why Linux Sends Exit 137" (`OS Internals 09` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 9/10`
- **Style:** `S5 · Crimson Guard + Trace` (`#070B14` Obsidian + `#FB7185` Crimson, `#22D3EE` Cyan, `#F59E0B` Amber)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`52–59 s`**
- **Analogy:** **Fenced Yards Inside One Giant Neighborhood (`Hardware Memory Bounds`) + Neighborhood Watch (`Segfault & OOM Killer Exit 137`)** — to RAM hardware, memory is one flat byte array. So CPU hardware checks every address against private bounds (`Base` + `Limit` / page tables). Step over someone's fence → immediate hardware stop (`Segfault`). Fill past your container's total yard limit → Linux `OOM Killer` stops the runaway app (`Exit 137`) to save neighbors!
- **Fundamentals Source:** [`notes/Operating system - Theory/11-memory-protection-virtual-memory/notes.md`](../../notes/Operating%20system%20-%20Theory/11-memory-protection-virtual-memory/notes.md), [`mm/oom_kill.c`](https://github.com/torvalds/linux/blob/master/mm/oom_kill.c), [`man 5 proc_pid_oom_score`](https://man7.org/linux/man-pages/man5/proc_pid_oom_score.5.html).
- **Runnable Demo:** [`examples/demo_oom.sh`](examples/demo_oom.sh)
- **CTA Keyword:** `OOM`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Everyday Question | `Why buggy Linux apps cannot steal passwords from RAM.` | **81/100** | `python hook_lint.py --text "Why buggy Linux apps cannot steal passwords from RAM." --keyword Linux --payoff "memory,bounds,segfault"` |
| **B (Trial Arm B)** | Contrast + Number | `From 1-byte segfault to Exit 137: how Linux guards RAM.` | **83/100** | `python hook_lint.py --text "From 1-byte segfault to Exit 137: how Linux guards RAM." --keyword Linux --payoff "segfault,Exit 137,OOM"` |
| **C (Backup)** | Stakes | `How CPU hardware fences every Linux app's memory.` | **79/100** | `python hook_lint.py --text "How CPU hardware fences every Linux app's memory." --keyword Linux --payoff "CPU,memory,fence"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Big RAM grid (`1D Byte Array`) showing two neighbors: `Your Terminal` trying to peek into `Browser Passwords` → blocked red shield! | **L1:** *"Why cannot a buggy app quietly reach across memory and steal your browser's passwords?"* | `11-memory-protection` §1 |
| **02 · `ram`** | Clean visual: RAM chips don't know apps exist — to hardware, memory is just a long numbered row of bytes! | **L2:** *"To RAM hardware, memory is just one huge array of numbered bytes. RAM itself has no idea which app owns what."* | `02_cpu_and_main_memory` |
| **03 · `fence`** | Privileged **Base & Limit / Bounds Fence** inside CPU checking every read/write (`addr >= base && addr < base + limit`) automatically! | **L3:** *"Software checks would be far too slow, so CPU hardware guards every memory read against strict bounds set by Linux."* | `11_hardware_validator_interrupt` |
| **04 · `segfault`** | Arrow touches **1 byte past the fence** → red interrupt badge flashes **`Segmentation fault`** and halts only that app cleanly! | **L4:** *"Touch even one byte outside your fence, and hardware blocks the bus immediately, triggering a segmentation fault."* | `11-memory-protection` §3 |
| **05 · `oom`** | App keeps asking Linux for MORE RAM until the container hits its memory ceiling → **`OOM Killer` (`SIGKILL` = `Exit 137`)** protects neighbors! | **L5:** *"And if an app leaks until total memory runs dry, the Linux out of memory killer stops it cleanly with Exit one thirty seven."* | `mm/oom_kill.c` |
| **06 · `end`** | Two clean cards (`Out-of-Bounds = Segfault` vs `Out-of-RAM = OOM Exit 137`) + `Follow @thelinux.dev →` + `Comment "OOM"`. | **L6:** *"Fences stop trespassing, memory limits protect the host. Comment O O M for the notes, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="Why cannot one buggy app quietly reach across memory and read another app's passwords?",
         caps=["Why", "cannot", "one", "buggy", "app", "quietly", "reach", "across", "memory", "and", "read", "another", "app's", "passwords?"]),
    dict(id="L2",
         speech="To physical chips, main memory is just one giant array of numbered bytes. Memory hardware does not track ownership.",
         caps=["To", "physical", "chips,", "main", "memory", "is", "just", "one", "giant", "array", "of", "numbered", "bytes.", "Memory", "hardware", "does", "not", "track", "ownership."]),
    dict(id="L3",
         speech="Checking every byte in software would crawl, so CPU hardware places a tight fence around every process using bounds controlled by Linux.",
         caps=["Checking", "every", "byte", "in", "software", "would", "crawl,", "so", "CPU", "hardware", "places", "a", "tight", "fence", "around", "every", "process", "using", "bounds", "controlled", "by", "Linux."]),
    dict(id="L4",
         speech="Reach even one byte outside your fence, and hardware blocks the wire instantly, halting that app with a segmentation fault.",
         caps=["Reach", "even", "one", "byte", "outside", "your", "fence,", "and", "hardware", "blocks", "the", "wire", "instantly,", "halting", "that", "app", "with", "a", "segmentation", "fault."]),
    dict(id="L5",
         speech="And if an app keeps growing until total memory runs dry, the Linux out of memory killer stops it cleanly with exit one thirty seven.",
         caps=["And", "if", "an", "app", "keeps", "growing", "until", "total", "memory", "runs", "dry,", "the", "Linux", "out-of-memory|3", "killer", "stops", "it", "cleanly", "with", "Exit", "137.|3"]),
    dict(id="L6",
         speech="Hardware fences stop trespassing, memory limits save the host. Comment O O M for the notes, and follow at thelinux dot dev.",
         caps=["Hardware", "fences", "stop", "trespassing,", "memory", "limits", "save", "the", "host.", "Comment", "OOM|3", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",     ["L1"]),
    ("ram",      ["L2"]),
    ("fence",    ["L3"]),
    ("segfault", ["L4"]),
    ("oom",      ["L5"]),
    ("end",      ["L6"]),
]
```
