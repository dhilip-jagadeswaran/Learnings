# What Runs Before `main()` on Linux — One-Page Cheatsheet

> Companion to Part 2 Reel (`@thelinuxdev`) — *"Your C program starts at `main`? Wrong: 3 things run first."*

## The 3 Helpers (Kitchen Analogy)

| Order | Kitchen Analogy | Real Linux Component | What It Actually Does |
|---|---|---|---|
| **1** | Turns on the light & opens the room | **Kernel** (`execve`) | Creates the process address space, maps `PT_LOAD` segments (`code`, `rodata`, `data`, `bss`), allocates the stack with `argc`, `argv`, `envp`. |
| **2** | Brings the `printf` toolbox | **Dynamic Loader** (`ld-linux-x86-64.so.2`) | Reads `PT_INTERP` + `DT_NEEDED`, maps `libc.so.6` via `mmap`, resolves shared-library symbols so `printf` / `puts` can run. |
| **3** | Rings the bell: "your turn!" | **`_start`** (from `Scrt1.o` / `crt1.o`) | Aligns stack, passes `main`, `argc`, `argv` to `__libc_start_main`, which runs `.init_array` constructors and calls `main()`. |
| **4** | Chef cooks the meal | **`main()`** | Your code runs, calls `printf` (often optimized to `puts`), writes to stdout (`fd 1`), returns exit code to `__libc_start_main` → `.fini_array` / `atexit` → `exit()`. |

## Real Startup Chain

```text
./a.out
  │
  ▼
[1] Kernel: execve() ──▶ maps PT_LOAD segments + stack (argc, argv, envp)
  │
  ▼
[2] Dynamic loader (/lib64/ld-linux-x86-64.so.2) ──▶ maps libc.so.6, resolves symbols
  │
  ▼
[3] _start (0x1060, Scrt1.o) ──▶ __libc_start_main(main, argc, argv, ...)
  │                                  ├─ runs .init_array (constructors)
  │                                  ├─ calls main()
  │                                  └─ runs .fini_array / atexit() → exit(ret)
  ▼
[4] main() (0x1149) ──▶ puts("Hello, World!") ──▶ write(1, "Hello, World!\n", 14)
```

## Commands to Prove It Yourself on Linux

| What You Want to See | Command | Look For |
|---|---|---|
| Entry point is `_start`, not `main` | `readelf -h ./a.out \| grep Entry` | `Entry point address: 0x1060` |
| Kernel segments & loader path | `readelf -l ./a.out` | `INTERP` (`/lib64/ld-linux-x86-64.so.2`) + `LOAD` segments |
| Which shared libraries load | `ldd ./a.out` | `libc.so.6`, `ld-linux-x86-64.so.2`, `linux-vdso.so.1` |
| Exact instructions in `_start` | `objdump -d --disassemble=_start ./a.out` | `lea main(%rip), %rdi` → `call *__libc_start_main` |
| Init/fini hook tables | `readelf -d ./a.out \| grep ARRAY` | `INIT_ARRAY` / `FINI_ARRAY` |
| Watch kernel + loader live | `strace -e trace=execve,brk,mmap,openat,write ./a.out` | `execve` → `openat libc.so.6` → `mmap` → `write(1, ...)` |

## 3-Line Interview Answer

> **Kernel gives space.** (`execve` maps segments and builds the stack.)  
> **Loader brings tools.** (`ld-linux.so` maps `libc.so.6` and resolves symbols.)  
> **`_start` calls `main`.** (via `__libc_start_main`, after running `.init_array` constructors.)

## Bonus Facts That Impress Interviewers

- **`printf("Hello, World!\n")` becomes `puts("Hello, World!")`:** GCC optimizes constant newline-terminated `printf` calls to `puts` (even at `-O0` on modern GCC!).
- **`.bss` takes zero file bytes:** Uninitialized globals live in memory (`MemSiz > FileSiz` on the RW `LOAD` segment) and are zero-filled by the kernel.
- **No `libc`? No `_start`!** With `gcc -nostdlib`, you must write your own `_start` and invoke the `exit` syscall directly — returning from `_start` segfaults.
- **Code before & after `main()`:** `__attribute__((constructor))` runs in `.init_array` before `main()`; `__attribute__((destructor))` and `atexit()` run after `main()` returns.
