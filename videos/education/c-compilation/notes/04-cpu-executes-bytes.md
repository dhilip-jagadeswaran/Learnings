# 04 — How the CPU Runs the Bytes (Fetch → Decode → Execute, Registers, Syscalls)

This note follows the `hello` program once the kernel has mapped it and jumped
to its entry point. Architecture: **x86-64**, AT&T syntax (GCC default), Intel
syntax where marked. Instruction byte encodings and addresses are representative.

---

## 1. The CPU's model in one paragraph

The CPU repeats one loop forever:

1. **Fetch** the instruction bytes at the address in `RIP`.
2. **Decode** the opcode/operands (this is where the raw bytes become an
   operation like "add", "load", "call").
3. **Execute** it using registers and memory (ALU, FPU, vector units, cache).
4. **Update `RIP`** to the next instruction (or a jump/call/return target), and
   go to 1.

Everything else — arithmetic, memory access, control flow, function calls,
system calls — is built from that loop. The CPU has no idea what a C function is;
`main`, `puts`, `printf` are just addresses chosen by compilers and linkers.

---

## 2. Before `main`: the hidden startup path

The ELF header's **entry point** (`e_entry`, e.g. `0x1060` for a PIE build) is
**not** `main`. It points at `_start` from `Scrt1.o` (or `crt1.o`). Simplified
x86-64 `_start`:

```asm
_start:
    xorl  %ebp, %ebp              # clear frame pointer (mark deepest stack frame)
    movq  %rdx, %r9               # rtld_fini (cleanup from dynamic linker)
    popq  %rsi                    # argc = first thing on stack
    movq  %rsp, %rdx              # argv = pointer to remaining stack slots
    andq  $-16, %rsp              # keep stack 16-byte aligned
    pushq %rax                    # padding / stack_end bookkeeping
    pushq %rsp
    xorl  %r8d, %r8d              # fini = NULL
    xorl  %ecx, %ecx              # init = NULL
    leaq  main(%rip), %rdi        # first argument: address of main
    call  *__libc_start_main@GOTPCREL(%rip)   # glibc does the rest
    hlt                           # never reached
```

`__libc_start_main(main, argc, argv, init, fini, rtld_fini, stack_end)`:

1. initializes libc (thread-local storage, stack canary, malloc, stdio, …),
2. runs initialization functions (`.init_array` / constructors),
3. calls `main(argc, argv, envp)`,
4. takes `main`'s return value and calls `exit()` — flushing stdio buffers,
   running `atexit` handlers, then **`exit_group` syscall (231)** to end the
   process.

So between typing `./hello` and the first instruction of `main`, the kernel and
glibc have already done a lot of work. (For a statically linked binary the same
logic runs, just linked directly into the file.)

For a PIE executable, the real runtime address of `main` is `load_bias + file_vaddr`.
`cat /proc/<pid>/maps` or GDB `starti` shows the randomized base (ASLR).

---

## 3. `main` as the CPU sees it

`objdump -d -M intel hello` (representative, `-O2`):

```
0000000000001149 <main>:
    1149:  f3 0f 1e fa              endbr64
    114d:  48 83 ec 08              sub    rsp, 0x8
    1151:  48 8d 3d ac 0e 00 00     lea    rdi, [rip+0xeac]        # 0x2004 → "Hello, World!\n"
    1158:  e8 03 ff ff ff           call   1060 <puts@plt>
    115d:  31 c0                    xor    eax, eax
    115f:  48 83 c4 08              add    rsp, 0x8
    1163:  c3                       ret
```

### Byte-by-byte decoding of the `lea`

`48 8d 3d ac 0e 00 00`

| Byte | Meaning |
|---|---|
| `48` | REX.W prefix: 64-bit operand size |
| `8d` | opcode `LEA` (load effective address) |
| `3d` | ModRM: `mod=00`, `reg=111` (`rdi`), `rm=101` → RIP-relative addressing with disp32 |
| `ac 0e 00 00` | 32-bit signed displacement `+0xEAC` (little-endian) |

Next instruction address = `0x1158`, so effective address = `0x1158 + 0xEAC = 0x2004` → the
string in `.rodata`. `RIP` itself is not modified by `lea`; `lea` only computes
the address into `rdi`.

### Byte-by-byte decoding of the `call`

`e8 03 ff ff ff`

| Byte | Meaning |
|---|---|
| `e8` | `CALL rel32` |
| `03 ff ff ff` | signed displacement `0xFFFFFF03` = `-0xFD` (253) |

Next instruction address = `0x115D`; target = `0x115D - 0xFD = 0x1060` → the
`puts@plt` stub. `CALL` pushes the return address (`0x115D`) onto the stack.

### What `puts@plt` does

```asm
0000000000001060 <puts@plt>:
    1060:  f3 0f 1e fa                    endbr64
    1064:  f2 ff 25 b5 2f 00 00           bnd jmp QWORD PTR [rip+0x2fb5]   # GOT entry at 0x4020
```

It is an **indirect jump** through the GOT. On first call (lazy binding) the
GOT slot points back into a resolver stub, which calls the dynamic linker
`ld.so` to find `puts` in `libc.so.6` and patch the GOT. With `BIND_NOW` /
full RELRO the slot is already filled when the program starts.

Then the CPU is executing glibc's `puts` implementation. It scans the string
for the newline (or uses `strlen`), copies it into the stdout buffer, and because
stdout is line-buffered on a terminal, flushes it.

---

## 4. Syscalls: the only way out of user mode

`write` on glibc eventually issues:

```asm
mov    eax, 1            # syscall number 1 = write   (b8 01 00 00 00)
mov    edi, 1            # fd 1 = stdout
mov    rsi, buf          # pointer to buffer
mov    edx, 14           # count = 14 bytes
syscall                  # 0f 05  → trap into kernel; return value in rax
```

On x86-64 Linux:

| Register | Role |
|---|---|
| `rax` | syscall number (in) / return value (out) |
| `rdi`, `rsi`, `rdx`, `r10`, `r8`, `r9` | arguments 1–6 |
| `rcx`, `r11` | clobbered by `syscall` (saved RIP / RFLAGS) |
| `syscall` instruction | transitions to ring 0; kernel handler `entry_SYSCALL_64` |

The kernel validates the pointers, copies the 14 bytes from the process's memory
into the tty/pipe buffer, and returns the number of bytes written (`14`) in `rax`.
Other common syscalls in a small C program:

| # | Name | Purpose |
|---|---|---|
| 0 | `read` | Read from a file descriptor |
| 1 | `write` | Write to a file descriptor |
| 2 | `open` | Open a path |
| 3 | `close` | Close a descriptor |
| 9 | `mmap` | Map memory (used by `ld.so` and `malloc`) |
| 12 | `brk` | Extend the heap segment |
| 59 | `execve` | Replace process image |
| 60 | `exit` | Exit thread |
| 231 | `exit_group` | Exit all threads |
| 318 | `getrandom` | Random bytes (used for stack canary / ASLR-like uses) |

(`strace ./hello` shows this from the outside: `execve("./hello", …)`,
`write(1, "Hello, World!\n", 14) = 14`, `exit_group(0)` — plus dynamic-loader
`mmap`/`openat` calls unless statically linked.)

The bytes that arrive at fd 1 for our string:

```
0x48 0x65 0x6c 0x6c 0x6f 0x2c 0x20 0x57 0x6f 0x72 0x6c 0x64 0x21 0x0a
  H    e    l    l    o    ,   (sp)  W    o    r    l    d    !   \n
```

The terminal emulator doesn't "run" those bytes; it renders them as glyphs
(ASCII `0x48` → `H`). That is the full journey: C text → assembly text → opcode
bytes → CPU execution → data bytes on a file descriptor → pixels on screen.

---

## 5. Registers and calling convention (SysV AMD64 ABI)

Why does the compiler put the string pointer in `rdi` before calling `puts`?
Because of the **System V AMD64 calling convention** that Linux userland uses:

| Register | Role |
|---|---|
| `rdi`, `rsi`, `rdx`, `rcx`, `r8`, `r9` | Integer/pointer arguments 1–6 |
| `xmm0`–`xmm7` | Floating-point arguments 1–8 |
| `rax` | Return value (integer/pointer); also variadic vector-register count |
| `rsp` | Stack pointer (16-byte aligned *before* a `call`; after `call` pushes 8 bytes, callee re-aligns) |
| `rbp` | Frame pointer (optional at `-O2`) |
| `r10`, `r11` | Scratch; `syscall` clobbers `rcx`/`r11` |
| `rbx`, `rbp`, `r12`–`r15` | Callee-saved: functions must restore them |
| `rip` | Instruction pointer |
| `rflags` | Condition flags (ZF, CF, SF, OF, …) set by compare/test/arithmetic |

`main` at `-O0` saves `rbp`, sets up a frame and uses `eax=0` before `printf`
because `printf` is variadic: the ABI requires `al` to hold the number of vector
registers used for arguments (0 here). `-O2` learns there are no float arguments
and replaces the call and stack traffic with the leaner `puts` version.

Other architectures differ in every detail — **AArch64** uses `x0`–`x7` for
arguments, `x8` for syscall numbers, `svc #0` for syscalls, fixed-width 4-byte
instructions. That is why a compiled binary is tied to both the **ISA** and the
**OS ABI**.

---

## 6. A tiny hand-trace (Intel syntax)

```
RIP        instruction                          effect
0x1149     endbr64                              no-op on CPUs without CET
0x114d     sub rsp, 8                           rsp -= 8 (16-byte stack alignment)
0x1151     lea rdi, [rip+0xeac]                 rdi = 0x2004  (".LC0")
0x1158     call 0x1060                          push 0x115d; RIP = 0x1060
0x1060     endbr64                              no-op
0x1064     bnd jmp [rip+0x2fb5]                 RIP = *(0x4020) → real puts in libc
  ...      puts(...)                            scans "\n", copies into stdout buffer
  ...      write(1, buf, 14)                    syscall (0f 05) → kernel → tty
0x115d     xor eax, eax                         eax = 0 (main's return value)
0x115f     add rsp, 8                           restore rsp
0x1163     ret                                  pop return address → back to __libc_start_main
  ...      exit_group(0)                        process ends
```

---

## 7. Optimization changes bytes, not meaning

Compile the same `hello.c` at different levels and compare:

```bash
gcc -O0 -c hello.c -o hello-O0.o
gcc -O2 -c hello.c -o hello-O2.o
objdump -d -M intel hello-O0.o | sed -n '/<main>:/,/^$/p'
objdump -d -M intel hello-O2.o | sed -n '/<main>:/,/^$/p'
size hello-O0.o hello-O2.o
```

What changes:

- `-O0`: stack frame, `printf@PLT`, `eax=0` for variadic call, ~36 bytes of code.
- `-O2`: no frame pointer, direct `puts@PLT`, ~28 bytes of code.
- `-O2` decides `printf` → `puts` because the format string is constant and
  ends with `\n` and has no format specifiers.
- Return value stays `0`, stdout bytes stay identical.

Decompile/observer tools (`objdump`, `gdb`, `strace`, `ltrace`, `perf`) all work
on these bytes and symbols. With `-g`, DWARF sections map instructions back to C
source lines.

---

## 8. Common CPU-level surprises for C learners

| Observation | Why |
|---|---|
| Compiler "removes" your unused variable | No observable effect → dead-code elimination |
| `printf` disappeared from symbols | Replaced by `puts`/`write` or optimized out |
| Uninitialized local has garbage | Stack memory is reused; C does not zero locals |
| Global variables are zero | `.bss` is zero-filled by the loader |
| String literal is read-only | It lives in `.rodata` mapped read-only |
| Same program behaves differently on ARM | Different ISA/ABI; must recompile |
| Buffer overflow into return address | Stack layout + no bounds checks; stack canary/ASLR/CET mitigate |

---

## 9. One-liner summary

```
hello.c ──cpp──▶ hello.i ──cc1──▶ hello.s ──as──▶ hello.o ──ld──▶ ELF
      ──execve──▶ kernel maps PT_LOAD ──▶ ld.so resolves libc ──▶ _start
      ──▶ __libc_start_main ──▶ main ──▶ lea/call bytes at RIP
      ──▶ puts ──▶ write syscall ──▶ 14 ASCII bytes on fd 1 ──▶ terminal
```
