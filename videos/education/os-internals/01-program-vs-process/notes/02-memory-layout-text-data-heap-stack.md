# 02 — Memory Layout: `TEXT`, `DATA`, `HEAP`, and `STACK`

When the Linux kernel maps an executable into virtual memory (`man 5 proc_pid_maps`), it organizes the user-space address space into four classic regions:

```text
High addresses  ┌─────────────────────────────┐
                │            STACK            │  rw-p  (grows ↓ per function call)
                │              ↓              │
                │                             │
                │              ↑              │
                │            HEAP             │  rw-p  (grows ↑ via malloc / brk / mmap)
                ├─────────────────────────────┤
                │      DATA (.bss/.data)      │  rw-p  (fixed size; global variables)
                │           .rodata           │  r--p  (fixed size; constants / strings)
                ├─────────────────────────────┤
Low addresses   │            TEXT             │  r-xp  (fixed size; read-only CPU code)
                └─────────────────────────────┘
```

---

## Section-by-Section Behavior

1. **`TEXT` (`r-xp` — Read + Execute, Private):**
   - Holds compiled machine instructions.
   - **Never changes** in size or contents at runtime (`execve` maps it immutable/read-only so bugs or attackers cannot overwrite instructions).
2. **`DATA` (`r--p` / `rw-p` — Constants, `.data`, `.bss`):**
   - Holds global variables, static variables, and constant literals.
   - Size is **fixed** at compile/load time, though values inside writable `.data` / `.bss` can change during execution.
3. **`HEAP` (`rw-p` `[heap]`):**
   - Dynamically allocated memory (`malloc`, `calloc`, Python objects, buffers).
   - **Grows and shrinks dynamically** at runtime via `brk(2)` or anonymous `mmap(2)`.
4. **`STACK` (`rw-p` `[stack]`):**
   - Holds call frames, return addresses, function arguments, and local variables.
   - **Grows and shrinks automatically** as functions are called and return.

---

## Crucial Gotcha

The 4-region diagram (`TEXT / DATA / HEAP / STACK`) is the **memory layout of the process — not the entire process**. A full OS process also includes kernel state inside `struct task_struct`: CPU registers when context-switched out, open file descriptors (`files_struct`), credentials (`uid`/`gid`), signal handlers, and scheduler state.
