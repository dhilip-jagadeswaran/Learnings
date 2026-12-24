# 03 — One Binary, Two Processes, Total Isolation

Opening the same text editor or running `./demo &` twice does **not** run two threads inside one process — the kernel creates **two completely separate processes**.

---

## What Is Shared vs. What Is Isolated?

Suppose you run `./demo` in Terminal 1 (small input) and `./demo` in Terminal 2 (large 50 MB buffer):

| Segment / Resource | `PID 4242` (Instance 1) | `PID 4243` (Instance 2) | Same or Isolated? |
|---|---|---|---|
| Executable on disk (`./demo`) | Reads same inode | Reads same inode | Same disk file |
| **`TEXT`** (`r-xp` code pages) | Read-only code pages | Read-only code pages | Virtual mappings point to **shared read-only physical pages** (saves RAM) |
| **`DATA`** (globals/statics) | Private copy | Private copy | **Isolated** (Copy-on-Write / private pages) |
| **`HEAP`** (dynamic allocations) | Small allocation | Huge allocation | **Isolated** (separate `[heap]` addresses) |
| **`STACK`** (function call frames) | Private stack | Private stack | **Isolated** |
| **`PID` & `task_struct`** | `PID 4242` | `PID 4243` | **Separate** OS identity |

---

## Why `kill PID1` Never Breaks `PID2`

Because each process owns its own virtual address space (`mm_struct`) and private writable pages (`DATA`, `HEAP`, `STACK`):
- A crash (`SIGSEGV`), out-of-memory error, or `kill 4242` tears down **only Process 1's memory mappings and file descriptors**.
- Process 2 (`PID 4243`) keeps executing without noticing anything happened.
- Similarly, note that `PPID` is initially the launching shell's PID (not `1` unless the parent exits and the kernel reparents the orphan to `init`/PID 1 or a subreaper).
