# Program vs Process — 1-Page Study Guide (`@thelinux.dev`)

## 1. Program vs. Process at a Glance

| Property | Program | Process |
|---|---|---|
| State | Passive file sitting on disk | Active execution running in memory |
| Resources | `0%` CPU, zero RAM, no PID | `task_struct` + `PID` + `TEXT`, `DATA`, `HEAP`, `STACK` |
| Analogy | Closed recipe book on a shelf | Live kitchen actively cooking |
| Launching twice | Same single binary on disk | Two separate isolated processes |

---

## 2. Four Memory Zones of a Running Process (`man 5 proc_pid_maps`)

| Zone | Permissions | Behavior | Holds |
|---|---|---|---|
| **TEXT** | `r-xp` | Locked & fixed size | Compiled machine instructions |
| **DATA** | `rw-p` / `r--p` | Fixed size (globals mutable) | Constants, strings, global variables |
| **HEAP ↑** | `rw-p` `[heap]` | Grows dynamically | `malloc()`, objects, open file buffers, **loaded `.py`/`.js` code** |
| **STACK ↓** | `rw-p` `[stack]` | Grows/shrinks per call | Function call frames, return addresses, locals |

---

## 3. Why Two Open Editor Windows Never Mix

- Opening **`small.txt`** (`2 KB`) and **`huge_log.csv`** (`50 MB`) runs **two separate processes** from one editor file.
- Both read identical read-only **`TEXT`** code, while each owns completely isolated **`DATA`**, **`HEAP`**, and **`STACK`** memory.
- Window 2 expands its private **`HEAP`** to `50 MB` without touching or crashing Window 1.

---

## 4. The Interpreted Language Twist (`python3 app.py`)

- Your `.py` or `.js` file is plain UTF-8 text — **not** a native CPU program.
- Linux loads the compiled interpreter (`/usr/bin/python3` or `node`) into **`TEXT`** as the real program, and loads `app.py` into **`HEAP`** as data being read and executed.

---

## 5. Quick Verify on Linux

```bash
# Inspect two running windows / processes from the same executable
ps -o pid,ppid,comm -C demo

# Confirm Python's real program binary is python3 (not your .py file)
python3 examples/inspect_proc.py &
readlink -f /proc/$!/exe        # -> /usr/bin/python3.x
grep -E "python|heap|stack" /proc/$!/maps
```
