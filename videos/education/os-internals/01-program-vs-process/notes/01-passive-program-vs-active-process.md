# 01 — Passive Program vs. Active Process

## Why the Distinction Matters

Early computers ran one sequential **job** at a time. When **time-sharing** operating systems arrived, they sliced CPU time across multiple users and later across multiple desktop applications for a single user.

People casually say *"the CPU runs programs"*, but strictly speaking, the CPU executes **processes**. Informally, a process is **"a program in execution"** — plus all the OS state required to pause it, resume it, and isolate it from everything else running.

---

## 1. What a Program Is (Passive Entity)

A **program** is an executable file stored passively on disk (or SSD):
- On Linux, compiled binaries are usually **ELF** files containing:
  1. **Machine instructions (`TEXT` / `.text`)**: binary opcodes ready for the CPU.
  2. **Initial data (`DATA` / `.rodata`, `.data`)**: string literals, constants, and initialized globals.
- Sitting on disk, a program has:
  - **No `PID`** (process ID)
  - **No heap or stack**
  - **No registers or open file descriptors**
  - **Zero CPU time**

Until launched, it is just dead bytes in a filesystem.

---

## 2. How the Kernel Turns a Program Into a Process

When your shell runs `./demo`:
1. The shell calls **`fork()`** (implemented on Linux via the `clone()` syscall) to create a child process with a fresh kernel **`struct task_struct`** and a new **`PID`** whose parent **`PPID`** is the shell's PID.
2. The child calls **`execve("./demo", argv, envp)`** (`man 2 execve`). Per POSIX/Linux semantics, `execve()` **replaces** the calling process's address space with the newly loaded program, initializes fresh `TEXT`, `DATA`, `HEAP`, and `STACK` segments, resets signal dispositions and registers, and starts execution at the binary's entry point.
3. The kernel scheduler (`task_struct->state`) slices CPU time between this process and every other process on the machine.

---

## Summary Rule

> **Program** = passive bytes on disk (`TEXT` + initial `DATA`).
> **Process** = active OS instance (`task_struct` + `PID` + `PPID` + virtual memory + CPU context).
