# What Runs Before `main()` on Linux?

> **Part 2 of the C Program Series (`@thelinuxdev`)**  
> Pairs directly with Part 1 (`videos/education/c-compilation-final`, *"How C Becomes `a.out`"*).  
> Every command output below was captured live on **Linux 7.0.0-56-generic**, **GCC 15.2.0**, **glibc 2.43** (`x86-64`). Exact addresses vary between builds/ASLR runs, while the startup sequence stays identical.

---

## The Short Answer

Most beginners assume Linux jumps straight into `main()` when you run `./a.out`. It does not.

Think of **`main()` as a chef**. A chef cannot cook in a dark, empty kitchen. Before your first line inside `main()` executes, **3 helpers get the kitchen ready**:

1. **Kernel (`execve`)** — turns on the lights and gives your program its own space in memory (`code`, `data`, `stack`).
2. **Dynamic Loader (`ld-linux-x86-64.so.2`)** — brings in `printf` (and the rest of the C library) from `libc.so.6`.
3. **`_start` (added by GCC via `Scrt1.o`)** — prepares arguments, calls `__libc_start_main`, runs startup hooks, and tells `main()`: *"your turn."*

Only then does `main()` run, print `"Hello, World!"`, and return `0`.

---

## 1. Starting Point: `a.out` Waiting on Disk

We use the classic 6-line program from Part 1 (`videos/education/c-compilation/notes/examples/hello.c`):

```c
#include <stdio.h>

int main(void)
{
    printf("Hello, World!\n");
    return 0;
}
```

Compiled on Ubuntu with `gcc 15.2.0`, this produces a `15,952`-byte **64-bit Position-Independent Executable (PIE)**. Check its entry point right away:

```bash
$ readelf -h hello | grep -E 'Class|Type|Machine|Entry'
  Class:                             ELF64
  Type:                              DYN (Position-Independent Executable file)
  Machine:                           Advanced Micro Devices X86-64
  Entry point address:               0x1060
```

Now compare `0x1060` with the symbol addresses in the same binary:

```bash
$ readelf -s hello | grep -E ' (_start|main|puts@|__data_start|__bss_start)'
     3: 0000000000000000     0 FUNC    GLOBAL DEFAULT  UND puts@GLIBC_2.2.5 (3)
    21: 0000000000000000     0 FUNC    GLOBAL DEFAULT  UND puts@GLIBC_2.2.5
    24: 0000000000004000     0 NOTYPE  GLOBAL DEFAULT   25 __data_start
    29: 0000000000001060    38 FUNC    GLOBAL DEFAULT   14 _start
    30: 0000000000004010     0 NOTYPE  GLOBAL DEFAULT   26 __bss_start
    31: 0000000000001149    30 FUNC    GLOBAL DEFAULT   14 main
```

**Proof:** the ELF entry point `0x1060` points to **`_start`**, NOT `main` (`0x1149`).

---

## 2. Helper 1 — The Kernel Gives Space (`execve`)

*Kitchen analogy: the kernel flips on the light and builds an empty room for the program.*

When your shell runs `./a.out`, it calls the Linux `execve()` system call. The kernel:
- Replaces the current process image with a fresh virtual address space.
- Reads the ELF **program headers** (`PT_LOAD`) and **maps** each segment with the right permissions (it lazily maps file pages on demand rather than blindly copying the whole file into RAM).
- Creates the **stack** and places `argc`, `argv`, and `envp` on top of it.
- Sees the `PT_INTERP` header pointing to the dynamic loader and hands control there instead of jumping straight into `_start`.

Check those headers with `readelf -l`:

```bash
$ readelf -l hello | grep -E 'INTERP|interpreter|LOAD|Type' -A1
  Type           Offset             VirtAddr           PhysAddr
                 FileSiz            MemSiz              Flags  Align
  INTERP         0x0000000000000374 0x0000000000000374 0x0000000000000374
                 0x000000000000001c 0x000000000000001c  R      0x1
      [Requesting program interpreter: /lib64/ld-linux-x86-64.so.2]
  LOAD           0x0000000000000000 0x0000000000000000 0x0000000000000000
                 0x0000000000000608 0x0000000000000608  R      0x1000
  LOAD           0x0000000000001000 0x0000000000001000 0x0000000000001000
                 0x0000000000000175 0x0000000000000175  R E    0x1000
  LOAD           0x0000000000002000 0x0000000000002000 0x0000000000002000
                 0x0000000000000148 0x0000000000000148  R      0x1000
  LOAD           0x0000000000002db8 0x0000000000003db8 0x0000000000003db8
                 0x0000000000000258 0x0000000000000260  RW     0x1000
```

Notice the last `LOAD` segment: `FileSiz = 0x258`, `MemSiz = 0x260`. Those extra **8 bytes** are `.bss` (uninitialized globals) — zero-filled in memory by the kernel while occupying zero bytes inside the file on disk.

### Process Memory Board (Simplified)

```text
High addresses
┌───────────────────────────────────────────┐
│  stack   (grows down)                     │  argc, argv, envp, call frames
│          ↓                                │  (main() frame, then puts/printf)
├───────────────────────────────────────────┤
│  libc.so.6  (mapped by dynamic loader)    │  printf, puts, malloc, exit...
├───────────────────────────────────────────┤
│  heap    (grows up via brk / mmap)        │  dynamic allocations (malloc)
├───────────────────────────────────────────┤
│  data & .bss  (RW, 0x3db8 / 0x4000)       │  globals, .init_array, .fini_array
├───────────────────────────────────────────┤
│  .rodata      (R,  0x2000)                │  "Hello, World!" string constant
├───────────────────────────────────────────┤
│  .text        (RX, 0x1060)                │  _start (0x1060), main (0x1149)
└───────────────────────────────────────────┘
Low addresses (PIE base added by ASLR)
```

---

## 3. Helper 2 — The Dynamic Loader Brings `printf` (`ld-linux.so`)

*Kitchen analogy: your code calls `printf`, which you never wrote. The loader walks in with the C library toolbox.*

In `readelf -s` above, `puts` was marked `UND` (undefined). Your binary does not embed the full C standard library; instead, its `.dynamic` section records a dependency on `libc.so.6`:

```bash
$ readelf -d hello | grep -E 'NEEDED|INIT_ARRAY|FINI_ARRAY'
 0x0000000000000001 (NEEDED)             Shared library: [libc.so.6]
 0x0000000000000019 (INIT_ARRAY)         0x3db8
 0x000000000000001b (INIT_ARRAYSZ)       8 (bytes)
 0x000000000000001a (FINI_ARRAY)         0x3dc0
 0x000000000000001c (FINI_ARRAYSZ)       8 (bytes)
```

And `ldd` confirms every library mapped at runtime:

```bash
$ ldd hello
	linux-vdso.so.1 (0x0000734f67371000)
	libc.so.6 => /usr/lib/x86_64-linux-gnu/libc.so.6 (0x0000734f67000000)
	/lib64/ld-linux-x86-64.so.2 (0x0000734f67373000)
```

You can literally **watch** the kernel and loader work together using `strace`:

```bash
$ strace -e trace=execve,brk,mmap,openat,write ./hello
execve("videos/education/c-compilation/notes/examples/hello", [...], /* 94 vars */) = 0
brk(NULL)                               = 0x5d806c112000
mmap(NULL, 8192, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x78661a933000
openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3
mmap(NULL, 124187, PROT_READ, MAP_PRIVATE, 3, 0) = 0x78661a914000
openat(AT_FDCWD, "/usr/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
mmap(NULL, 2231696, PROT_READ, MAP_PRIVATE|MAP_DENYWRITE, 3, 0) = 0x78661a600000
mmap(0x78661a628000, 1671168, PROT_READ|PROT_EXEC, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x28000) = 0x78661a628000
mmap(0x78661a7c0000, 319488, PROT_READ, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x1c0000) = 0x78661a7c0000
mmap(0x78661a80e000, 24576, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x20e000) = 0x78661a80e000
mmap(0x78661a814000, 52624, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_FIXED|MAP_ANONYMOUS, -1, 0) = 0x78661a814000
mmap(NULL, 12288, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x78661a911000
brk(NULL)                               = 0x5d806c112000
brk(0x5d806c134000)                     = 0x5d806c134000
write(1, "Hello, World!\n", 14)         = 14
+++ exited with 0 +++
```

Look at those lines: `/etc/ld.so.cache` → `openat libc.so.6` → `mmap` its R/RX/RW segments into memory → fill the GOT slot → **only then** does `write(1, "Hello, World!\n", 14)` happen.

---

## 4. Helper 3 — `_start` Calls `main()` (via `__libc_start_main`)

*Kitchen analogy: `_start` rings the bell and tells `main()`, "your turn!"*

`_start` is a tiny 38-byte function GCC links in from `Scrt1.o` (C runtime startup). Here is the real disassembly from our binary:

```bash
$ objdump -d --disassemble=_start hello
0000000000001060 <_start>:
    1060: f3 0f 1e fa           endbr64
    1064: 31 ed                 xor    %ebp,%ebp        # deepest stack frame (helps debuggers stop)
    1066: 49 89 d1              mov    %rdx,%r9         # arg 6: rtld_fini (from ld-linux.so)
    1069: 5e                    pop    %rsi             # arg 2: argc (popped from stack)
    106a: 48 89 e2              mov    %rsp,%rdx        # arg 3: argv (now at top of stack)
    106d: 48 83 e4 f0           and    $0xfffffffffffffff0,%rsp  # 16-byte align stack (SysV ABI)
    1071: 50                    push   %rax
    1072: 54                    push   %rsp             # arg 7: stack_end
    1073: 45 31 c0              xor    %r8d,%r8d        # arg 5: fini (NULL in glibc 2.34+)
    1076: 31 c9                 xor    %ecx,%ecx        # arg 4: init (NULL in glibc 2.34+)
    1078: 48 8d 3d ca 00 00 00  lea    0xca(%rip),%rdi  # arg 1: main (0x1149)
    107f: ff 15 53 2f 00 00     call   *0x2f53(%rip)    # __libc_start_main@GLIBC_2.34
    1085: f4                    hlt                     # never reached
```

**What `__libc_start_main` does before and after `main()`:**
1. Initializes thread-local storage, `stdin`/`stdout`/`stderr`, and security guards.
2. Runs every function pointer listed in **`.init_array`** (this is where GCC `__attribute__((constructor))` functions and C++ global object constructors execute).
3. Calls `main(argc, argv, envp)`.
4. Takes `main()`'s return value, calls `atexit()` handlers and **`.fini_array`** destructors, flushes `stdout`, and terminates the process with the `exit_group` syscall.

---

## 5. Finally: `main()` Runs

```bash
$ objdump -d --disassemble=main hello
0000000000001149 <main>:
    1149: f3 0f 1e fa           endbr64
    114d: 55                    push   %rbp
    114e: 48 89 e5              mov    %rsp,%rbp
    1151: 48 8d 05 ac 0e 00 00  lea    0xeac(%rip),%rax   # 0x2004: "Hello, World!"
    1158: 48 89 c7              mov    %rax,%rdi          # arg 1 to puts
    115b: e8 f0 fe ff ff        call   1050 <puts@plt>    # printf -> puts
    1160: b8 00 00 00 00        mov    $0x0,%eax          # return 0
    1165: 5d                    pop    %rbp
    1166: c3                    ret
```

Now both `main()` and `puts()` sit on the stack, `puts()` writes `"Hello, World!\n"` to file descriptor `1` (`stdout`), and `main()` returns `0` cleanly.

---

## 6. Try It Yourself: Watch Code Run Before AND After `main()`

See [`examples/constructor_demo.c`](examples/constructor_demo.c):

```c
#include <stdio.h>
#include <stdlib.h>

__attribute__((constructor))
static void before_main(void)
{
    printf("1. constructor: runs before main()\n");
}

static void on_exit_hook(void)
{
    printf("3. atexit: runs after main() returns\n");
}

__attribute__((destructor))
static void after_main(void)
{
    printf("4. destructor: runs in .fini_array\n");
}

int main(void)
{
    atexit(on_exit_hook);
    printf("2. main(): finally my turn\n");
    return 0;
}
```

Compile and run:

```bash
$ gcc -Wall -Wextra examples/constructor_demo.c -o /tmp/constructor_demo && /tmp/constructor_demo
1. constructor: runs before main()
2. main(): finally my turn
3. atexit: runs after main() returns
4. destructor: runs in .fini_array
```

---

## 7. What the Reel Simplified on Purpose

| In the Reel (Beginner Version) | Full Technical Reality |
|---|---|
| "`_start` calls `main()`" | `_start` calls `__libc_start_main`, which runs `.init_array` constructors and then calls `main()`. |
| "Kernel copies code & data from `a.out`" | The kernel uses `mmap`-style demand paging to map `PT_LOAD` segments from the file into virtual memory. |
| "Your code calls `printf`" | GCC optimizes `printf("Hello, World!\n")` (no format specifiers) into `puts("Hello, World!")`. |
| "Stack tracks function calls" | The stack holds `argc`/`argv`/`envp`, return addresses, saved registers, and local variables for every active call frame. |

---

## 8. Interview Quick-Fire (8 Questions)

1. **Is `main()` really the entry point of a C binary on Linux?**  
   No. The ELF `e_entry` field points to `_start` (linked from `Scrt1.o` / `crt1.o`).
2. **Can a C program run code before `main()`?**  
   Yes — `__attribute__((constructor))` in C, global object constructors in C++, or shared library `.init_array` sections.
3. **Who loads `libc.so.6` into memory?**  
   The dynamic loader (`/lib64/ld-linux-x86-64.so.2`), requested by the ELF `PT_INTERP` header — *not* the kernel itself.
4. **Why does `_start` execute `and $0xfffffffffffffff0, %rsp`?**  
   The System V AMD64 ABI requires the stack pointer to be **16-byte aligned** before a `call` instruction (SSE/AVX instructions fault otherwise).
5. **What happens if you compile with `gcc -nostdlib` and return from `_start`?**  
   It segfaults — there is no `__libc_start_main` caller on the stack to catch the return and invoke `exit()`. You must execute the `exit`/`exit_group` syscall yourself.
6. **Why does `printf("Hello, World!\n")` become `puts` in `objdump`?**  
   Because there are no `%` format specifiers and it ends with `\n`, GCC replaces it with the simpler, faster `puts`.
7. **Does `.bss` take space inside the executable file on disk?**  
   No (`NOBITS`). The kernel allocates and zero-fills those bytes in memory when mapping the RW `PT_LOAD` segment (`MemSiz > FileSiz`).
8. **What happens right after `main()` executes `return 0;`?**  
   Control returns to `__libc_start_main`, which runs `atexit()` callbacks and `.fini_array` destructors, flushes stdio buffers, and calls `exit(0)`.
