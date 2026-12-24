# A Program Is Not a Process — OS Internals 01 (`@thelinux.dev`)

Study pack, runnable C/Python/Linux `/proc` inspection demos, a shareable PDF summary ([OS-Internals-01-Program-Vs-Process-Notes.pdf](OS-Internals-01-Program-Vs-Process-Notes.pdf)), and the finished Reel (**Style S4 — Amber Stepper**, `58.30 s`, `en-US-AndrewNeural -14%`).

> **One-line mental model**
> A **program** is passive bytes (`TEXT` + `DATA`) waiting quietly on disk like a closed book.
> Opening it creates an active **process** in memory (`TEXT`, `DATA`, `HEAP`, `STACK` + OS state) — completely isolated per launch, and for Python (`python3 app.py`), `python3` is the real program in `TEXT` while `app.py` loads into `HEAP`.

---

## Core Ideas Covered

| # | Concept | Key Takeaway | Note |
|---|---|---|---|
| 1 | Passive vs Active | File on disk does nothing (`0% CPU`); launching creates a live OS process | [01-passive-program-vs-active-process.md](notes/01-passive-program-vs-active-process.md) |
| 2 | Memory Layout | `TEXT` is read-only/fixed; `DATA` is fixed globals; `HEAP` & `STACK` grow dynamically | [02-memory-layout-text-data-heap-stack.md](notes/02-memory-layout-text-data-heap-stack.md) |
| 3 | One Binary, Two Windows | Opening two files in one editor shares `TEXT` while keeping separate private `HEAP`s | [03-two-processes-and-isolation.md](notes/03-two-processes-and-isolation.md) |
| 4 | Python / Node Twist | `.py`/`.js` scripts load into `HEAP` as data; `python3` / `node` is the actual binary in `TEXT` | [04-compiled-vs-interpreted-python-js.md](notes/04-compiled-vs-interpreted-python-js.md) |

---

## Quick Verification on Linux

```bash
cd examples
make && ./demo &
python3 inspect_proc.py
```

And regenerate the shareable PDF notes anytime via:

```bash
python video/build_video.py --pdf-only
```
