# 04 — The Interpreted Language Trap (`main.py` / `app.js` ≠ Program)

## The Misconception

Ask most developers *"What is the program?"* when running `python3 main.py` or `node app.js`, and they point to **`main.py`** or **`app.js`**.

Technically, **a `.py` or `.js` file is NOT a CPU program** — it is plain UTF-8 source text sitting on disk that your CPU cannot understand or execute directly.

---

## Two Passive Entities on Disk → One Running Process

When you run `python3 main.py`, there are two separate files on storage:
1. **`/usr/bin/python3`** (or `node`) — the **compiled native ELF binary**. **This is the actual program.**
2. **`main.py`** (or `app.js`) — **plain text data** passed as an argument.

Inside the running OS process (`man 5 proc_pid_maps` + `/proc/<pid>/exe`):
- **`TEXT` (`r-xp`)** holds the **Python interpreter's** (or Node/V8 engine's) compiled machine instructions — **not** your script.
- **`HEAP` (`rw-p`)** holds your **`main.py` / `app.js` source text**, compiled bytecode/AST objects, and runtime variables as **process data** being read and interpreted by the engine running in `TEXT`.

---

## Proof on Any Linux Machine

Run a sleeping Python script and inspect `/proc/$!/exe` and `/proc/$!/maps`:

```bash
python3 -c "import time; time.sleep(30)" &
readlink -f /proc/$!/exe        # prints /usr/bin/python3.x (NOT your .py file!)
grep -E "python|heap|stack" /proc/$!/maps
```

Even when running a multi-file `.py` app with `#!/usr/bin/env python3`, Linux `execve(2)` reads the shebang line and executes the **interpreter binary** in `TEXT`, passing your script path as `argv[1]`.
