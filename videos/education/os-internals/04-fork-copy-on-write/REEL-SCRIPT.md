# Reel Script — "How Linux Clones Apps Instantly (Copy-on-Write)" (`OS Internals 04` · FROZEN)

- **Status:** `FROZEN (PRE-RENDER)`
- **Series / Part:** `Series A — OS Internals · Part 4/10`
- **Style:** `S1 · Emerald Spatial Split` (`#070B14` Obsidian + `#10B981` Emerald, `#22D3EE` Cyan, `#F59E0B` Amber)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="-14%"` (`SCENE_PAD = 0.28 s`), target runtime **`50–58 s`**
- **Analogy:** **Shared 1,000-Page Master Binder (`Copy-on-Write`)** — instead of photocopying a massive app's whole memory binder when cloning a process with `fork()`, Parent and Child read the same locked binder pages first (`0` copies). Only when someone grabs a red pen to change 1 page does Linux photocopy **just that single page**!
- **Fundamentals Source:** [`notes/Operating system - Theory/01-a-program-is-not-a-process/notes.md`](../../notes/Operating%20system%20-%20Theory/01-a-program-is-not-a-process/notes.md), [`notes/Operating system - Theory/11-memory-protection-virtual-memory/notes.md`](../../notes/Operating%20system%20-%20Theory/11-memory-protection-virtual-memory/notes.md), [`kernel/fork.c`](https://github.com/torvalds/linux/blob/master/kernel/fork.c), [`mm/memory.c`](https://github.com/torvalds/linux/blob/master/mm/memory.c).
- **Runnable Demo:** [`examples/cow_demo.c`](examples/cow_demo.c) + [`examples/Makefile`](examples/Makefile)
- **CTA Keyword:** `FORK`

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Misconception + Mechanism | `How Linux clones gigabytes of app memory in 1 millisecond.` | **80/100** | `python hook_lint.py --text "How Linux clones gigabytes of app memory in 1 millisecond." --keyword Linux --payoff "fork,copy-on-write,page"` |
| **B (Trial Arm B)** | Question + Numbers | `Linux fork() skips copying 10 GB of RAM: how?` | **84/100** | `python hook_lint.py --text "Linux fork() skips copying 10 GB of RAM: how?" --keyword Linux --payoff "fork,RAM,copy"` |
| **C (Backup)** | Contrast | `1 giant binder, 0 copies upfront: Linux Copy-on-Write explained.` | **79/100** | `python hook_lint.py --text "1 giant binder, 0 copies upfront: Linux Copy-on-Write explained." --keyword Linux --payoff "binder,copy"` |

---

## 2. Storyboard (`en-US-AndrewNeural -14%` · Simple Visual Diagrams)

| SCENE | VISUAL DIAGRAM | VOICE / SOUND (`en-US-AndrewNeural -14%`) | SOURCE |
|---|---|---|---|
| **01 · `hook`** | Big `4 GB App` cloning smoothly in `< 1 ms` with green `0 GB Copied Upfront` badge. | **L1:** *"Linux can clone a massive app in less than one millisecond without copying its memory."* | `fork(2)` |
| **02 · `problem`** | Naive photocopier struggling over a giant stack of `1,000` memory pages (`Copy Everything ✕ Too Slow`). | **L2:** *"At first, copying a four gigabyte process sounds like photocopying an entire thousand page binder before starting."* | `Analogy Setup` |
| **03 · `share`** | Parent & Child windows pointing to **ONE Shared Binder** pinned `READ-ONLY 🔒` (`0 pages copied`). | **L3:** *"Instead, fork cheats smartly. Parent and child both point to the exact same locked pages first, copying zero bytes upfront."* | `kernel/fork.c` |
| **04 · `write`** | Red pen touches **Page 42** inside Child → hardware pauses → copies **ONLY that 1 single 4 KB sheet** cleanly! | **L4:** *"The moment the child tries to edit one page, Linux pauses, copies only that single tiny sheet, and keeps writing cleanly."* | `mm/memory.c` (`do_wp_page`) |
| **05 · `isolation`** | Both apps now live: untouched pages remain shared, edited page is 100% private (`Parent untouched ✓`). | **L5:** *"Everything unread stays shared for free, while every change stays completely private and isolated."* | `cow_demo.c` |
| **06 · `end`** | Two clean cards (`Read = Shared Free` vs `Write = Copy 1 Page`) + `Follow @thelinux.dev →` + `Comment "FORK"`. | **L6:** *"Share until modified — that is copy on write. Comment fork for the notes, and follow at thelinux dot dev."* | `CAPTIONS-SEO.md` |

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
         speech="Linux can clone a massive app in less than one millisecond without copying its memory.",
         caps=["Linux", "can", "clone", "a", "massive", "app", "in", "less", "than", "one", "millisecond", "without", "copying", "its", "memory."]),
    dict(id="L2",
         speech="At first, cloning a huge process sounds like photocopying an entire thousand page binder before doing any work.",
         caps=["At", "first,", "cloning", "a", "huge", "process", "sounds", "like", "photocopying", "an", "entire", "1,000-page|2", "binder", "before", "doing", "any", "work."]),
    dict(id="L3",
         speech="Instead, fork cheats smartly. Parent and child both point to the exact same locked pages first, copying zero bytes upfront.",
         caps=["Instead,", "fork()", "cheats", "smartly.", "Parent", "and", "child", "both", "point", "to", "the", "exact", "same", "locked", "pages", "first,", "copying", "0|1", "bytes", "upfront."]),
    dict(id="L4",
         speech="The moment either one edits a byte, Linux catches that write, copies just that single small page, and resumes.",
         caps=["The", "moment", "either", "one", "edits", "a", "byte,", "Linux", "catches", "that", "write,", "copies", "just", "that", "single", "small", "page,", "and", "resumes."]),
    dict(id="L5",
         speech="Everything untouched stays shared for free, while every written page stays completely private between processes.",
         caps=["Everything", "untouched", "stays", "shared", "for", "free,", "while", "every", "written", "page", "stays", "completely", "private", "between", "processes."]),
    dict(id="L6",
         speech="Share until edited. That is copy on write. Comment fork for the notes, and follow at thelinux dot dev.",
         caps=["Share", "until", "edited.", "That", "is", "Copy-on-Write.|3", "Comment", "FORK|1", "for", "the", "notes,", "and", "follow", "@thelinux.dev|4"]),
]

SCENES = [
    ("hook",      ["L1"]),
    ("problem",   ["L2"]),
    ("share",     ["L3"]),
    ("write",     ["L4"]),
    ("isolation", ["L5"]),
    ("end",       ["L6"]),
]
```
