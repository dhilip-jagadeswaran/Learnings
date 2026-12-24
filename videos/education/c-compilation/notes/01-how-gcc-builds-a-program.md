# 01 — How GCC Builds a Program on Linux (`.c` → `.i` → `.s` → `.o` → ELF → run)

> Toolchain used for every sample output below: **x86-64 Linux, GCC 13, GNU
> binutils 2.42, glibc 2.39** (Ubuntu 24.04-like). Values such as addresses,
> offsets and sizes are **representative** — they vary with compiler version,
> distro hardening flags and optimization level. The stages never change.

Program under test (`examples/hello.c`):

```c
#include <stdio.h>

int main(void)
{
    printf("Hello, World!\n");
    return 0;
}
```

## 0. What `gcc` really is: a driver

`gcc` is not one monolithic compiler. It is a **driver program** that runs a
fixed sequence of separate tools, passing temporary files between them. Ask it
to narrate itself:

```bash
gcc -v hello.c -o hello
```

Trimmed output (paths shortened):

```
 /usr/lib/gcc/x86_64-linux-gnu/13/cc1 -quiet -imultiarch x86_64-linux-gnu hello.c \
      -quiet -dumpdir a- -dumpbase hello.c -dumpbase-ext .c -mtune=generic \
      -march=x86-64 -O0 -pie -fPIE -o /tmp/ccVh7Q2A.s
 as -v --64 -o /tmp/ccF1xk9L.o /tmp/ccVh7Q2A.s
 /usr/lib/gcc/x86_64-linux-gnu/13/collect2 -plugin ... -pie -o hello \
      ... crt1.o crti.o crtbegin.o /tmp/ccF1xk9L.o crtend.o crtn.o -lc ...
```

Reading that:

1. **`cc1` does preprocess + compile in one executable.** When invoked by the
   driver for a `.c` file it runs the preprocessor *and* code generator,
   producing `.s` directly. The classic four commands below simply stop the
   driver after each stage so you can see the intermediate file.
2. **`as`** turns `.s` into `.o`.
3. **`collect2`** is a wrapper around **`ld`**. It links the object with startup
   files (`crt1.o`, `crti.o`, `crtbegin.o`, `crtend.o`, `crtn.o`) and `libc`.
4. Temporary files like `/tmp/ccVh7Q2A.s` are deleted afterwards. The flag
   **`-save-temps`** keeps them in the current directory.

The logical four stages:

```
 hello.c ──cpp──▶ hello.i ──cc1──▶ hello.s ──as──▶ hello.o ──ld──▶ a.out / hello
           preprocess          compile          assemble         link
```

---

## 1. Preprocessing (`.c` → `.i`)

```bash
gcc -E hello.c -o hello.i
```

`cpp` (the preprocessor) performs pure text transformations:

- **`#include <stdio.h>`** — pastes the *entire* contents of
  `/usr/include/stdio.h` (and the headers it includes) into the file at that point.
  That is why the tiny program explodes to roughly **700–900 lines**.
- **`#define` macros** — object-like and function-like macros are expanded.
- **Conditional compilation** — `#if`, `#ifdef`, `#ifndef`, `#else` branches are kept or dropped.
- **Comments** — `/* … */` and `// …` are replaced by a single space.
- **Line markers** — lines beginning with `#` such as `# 1 "hello.c"` or
  `# 1 "/usr/include/stdio.h" 1 3 4` record the original filename/line so
  compilers and debuggers can report errors at the right place.

The output is **still C source code** (declarations, `typedef`s, `extern`
prototypes, attributes, and *our* `main`). It contains **no glibc function
implementations**; it only contains declarations telling the compiler what
`printf` looks like. The actual code lives in the shared library and is attached
later by the linker.

```bash
wc -l hello.c hello.i          # 7  hello.c   /  ~800 hello.i
head -n 20 hello.i
tail -n 12 hello.i
```

The tail still contains our program verbatim:

```c
int main(void)
{
    printf("Hello, World!\n");
    return 0;
}
```

Useful preprocessor flags:

| Flag | Effect |
|---|---|
| `gcc -E hello.c` | Print to stdout |
| `gcc -E -dM hello.c` | List every predefined macro (`__x86_64__`, `__linux__`, `__STDC_VERSION__` …) |
| `gcc -E -P hello.c` | Omit `#` line markers |
| `gcc -E -DDEBUG=1 hello.c` | Define a macro from the command line |
| `gcc -E -nostdinc -I./include hello.c` | Do not search system include dirs |

```bash
gcc -E -dM hello.c | grep -E '__x86_64__|__linux__|__STDC_VERSION__'
# #define __STDC_VERSION__ 201710L
# #define __linux__ 1
# #define __x86_64__ 1
```

---

## 2. Compilation proper (`.i` → `.s`)

```bash
gcc -S hello.i -o hello.s
# or, letting the driver preprocess first:
gcc -S hello.c -o hello.s
```

`cc1` parses the C, builds an AST, lowers it through GIMPLE/SSA, optimizes
(level set by `-O0`/`-O2`/`-Os`), and emits assembly for the target
architecture. By default GCC emits **AT&T syntax** (source, destination order);
`-masm=intel` switches to Intel syntax.

At **`-O2`** the compiler is smart: `printf("Hello, World!\n")` has no format
specifiers and ends with a newline, so GCC transforms it into a call to `puts`.
On x86-64 with PIE and CET enabled (`endbr64`) the result looks like this:

```asm
	.file	"hello.c"
	.section	.rodata
.LC0:
	.string	"Hello, World!"
	.text
	.globl	main
	.type	main, @function
main:
.LFB0:
	.cfi_startproc
	endbr64
	subq	$8, %rsp
	.cfi_def_cfa_offset 16
	leaq	.LC0(%rip), %rdi
	call	puts@PLT
	xorl	%eax, %eax
	addq	$8, %rsp
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE0:
	.size	main, .-main
	.ident	"GCC: (Ubuntu 13.3.0-6ubuntu2~24.04) 13.3.0"
	.section	.note.GNU-stack,"",@progbits
```

At the default **`-O0`** nothing is optimized — reads and writes go through the
stack, and `printf` stays `printf`:

```asm
main:
.LFB0:
	.cfi_startproc
	endbr64
	pushq	%rbp
	.cfi_def_cfa_offset 16
	.cfi_offset 6, -16
	movq	%rsp, %rbp
	.cfi_def_cfa_register 6
	leaq	.LC0(%rip), %rax
	movq	%rax, %rdi
	movl	$0, %eax
	call	printf@PLT
	movl	$0, %eax
	popq	%rbp
	.cfi_def_cfa 7, 8
	ret
	.cfi_endproc
```

Lines worth understanding:

| Line | Meaning |
|---|---|
| `.section .rodata` / `.LC0: .string …` | Put the 14-byte message in read-only data, give it a local label |
| `.globl main` / `.type main, @function` | Export `main` to the linker as a function symbol |
| `endbr64` | Landing pad for Intel CET indirect-branch tracking (distros compile with `-fcf-protection`) |
| `pushq %rbp` / `movq %rsp, %rbp` … `popq %rbp` | Frame-pointer prologue/epilogue at `-O0` |
| `leaq .LC0(%rip), %rdi` | **RIP-relative** load: address of the string → first SysV AMD64 argument register (`rdi`) |
| `call puts@PLT` / `printf@PLT` | Call through the **PLT** — the target address is still unknown and will be filled by the linker/symbol resolver |
| `xorl %eax, %eax` / `movl $0, %eax` | Return value `0` in `eax`; for variadic calls like `printf`, `al` must hold the number of vector registers used (0 here) |
| `.cfi_*` | Unwind/debug directives (not instructions) |
| `.note.GNU-stack` | Marks the stack non-executable |

**Key point:** `.s` is still *text*. It names symbols but contains no final
addresses and no executable file format — just instructions for `as`.

Useful flags: `-O0/-O1/-O2/-O3/-Os/-Og`, `-g` (debug info), `-Wall -Wextra`,
`-fPIC/-fPIE`, `-march=native`, `-masm=intel`, `-S -fverbose-asm`.

---

## 3. Assembling (`.s` → `.o`)

```bash
gcc -c hello.s -o hello.o
# or directly from C (driver runs cc1 + as):
gcc -c hello.c -o hello.o
```

`as` (GNU assembler, binutils) is an **encoder**. It:

- translates each mnemonic/operand into **machine-code bytes** for the target ISA,
- packs strings into `.rodata` and initialised variables into `.data`,
- creates an **ELF relocatable object** (`ET_REL`, `EM_X86_64`),
- keeps a **symbol table** (what is defined here, what is still missing),
- emits **relocation entries** for every placeholder address (jumps/calls/data
  references) the linker must patch later,
- notes bookkeeping sections (`.comment`, `.note.GNU-stack`, `.eh_frame`).

```bash
file hello.o
# hello.o: ELF 64-bit LSB relocatable, x86-64, version 1 (SYSV), not stripped

readelf -h hello.o | grep -E 'Class|Data|Type|Machine|Number of section'
#   Class:                             ELF64
#   Data:                              2's complement, little endian
#   Type:                              REL (Relocatable file)
#   Machine:                           Advanced Micro Devices X86-64
```

### Disassembly shows the actual bytes

```bash
objdump -dr -M intel hello.o
```

(representative output for the `-O2` object)

```
0000000000000000 <main>:
   0:	f3 0f 1e fa          	endbr64
   4:	48 83 ec 08          	sub    rsp,0x8
   8:	48 8d 3d 00 00 00 00 	lea    rdi,[rip+0x0]        # f <main+0xf>
			b: R_X86_64_PC32	.rodata-0x4
   f:	e8 00 00 00 00       	call   14 <main+0x14>
			10: R_X86_64_PLT32	puts-0x4
  14:	31 c0                	xor    eax,eax
  16:	48 83 c4 08          	add    rsp,0x8
  1a:	c3                   	ret
```

- Column 2 is the **raw byte sequence**. For example `48 8d 3d 00 00 00 00`:
  `48` = REX.W (64-bit), `8d` = `lea`, `3d` = ModRM (`rdi`, RIP-relative), then
  four zero bytes = displacement placeholder.
- `e8 00 00 00 00` = `call rel32` with a placeholder relative offset.
- The `R_X86_64_*` lines are **relocations** — records saying "when you know the
  final layout, write the address/distance here". Because the object is not
  loaded at a fixed address yet, those fields are zero.

`nm hello.o`:

```
0000000000000000 T main
                 U puts
```

`T` = defined in `.text`; `U` = undefined, must be supplied by another object
or library at link time.

`size hello.o`:

```
   text	   data	    bss	    dec	    hex	filename
    0x1b	    0x0	    0x0	     27	     1b	hello.o
```

### Sections in the object

```bash
readelf -SW hello.o      # simplified
```

| Section | Type | Flags | Holds |
|---|---|---|---|
| `.text` | PROGBITS | AX | Machine-code bytes (executable, allocated) |
| `.rodata` | PROGBITS | A | `"Hello, World!\n"` — read-only data |
| `.data` | PROGBITS | WA | Initialised *mutable* globals/statics (empty here) |
| `.bss` | NOBITS | WA | Zero-initialised globals — occupies **no file bytes**, only a size |
| `.symtab` / `.strtab` | — | — | Symbol table + names (`main`, `puts`, …) |
| `.rela.text` | RELA | I | Relocations for `.text` |
| `.eh_frame` | PROGBITS | A | Unwind info used by exceptions/debuggers |
| `.comment` | PROGBITS | MS | GCC version string |
| `.note.GNU-stack` | PROGBITS | — | Stack should not be executable |

A `.o` is **not runnable**: it has unresolved symbols (`puts`), relocations with
zero placeholders, and no entry point / program headers for the kernel.

---

## 4. Linking (`.o` → ELF executable)

```bash
gcc hello.o -o hello       # or rely on the default output name: a.out
```

`gcc` invokes `collect2`, which runs GNU `ld`. For our tiny program the linker
combines:

| Input | Role |
|---|---|
| `hello.o` | our `main` |
| `crt1.o` / `Scrt1.o` | C runtime startup: defines `_start`, the real ELF **entry point** |
| `crti.o`, `crtn.o`, `crtbegin.o`, `crtend.o` | `.init`/`.fini` prologue/epilogue, frame registration |
| `-lc` → `libc.so.6` | `puts`/`printf`, `__libc_start_main`, dynamic loader glue |

The linker:

1. **Merges** sections of the same kind from all inputs (`.text` + `.text`, etc.).
2. **Resolves symbols** — finds `puts` in `libc.so.6` and records it in the
   dynamic symbol table; records `_start` as the entry point.
3. **Applies relocations** — patches the `lea` displacement to point at
   `.rodata` and the `call` displacement to point at a PLT stub.
4. **Builds the dynamic linking structures** — `.dynamic`, `.dynsym`,
   `.dynstr`, `.rela.plt`/`.rela.dyn`, `.plt`, `.got`, `.interp`.
5. **Lays out segments** and writes the **ELF executable** (`ET_DYN` when PIE is
   enabled — the default on modern distros; `ET_EXEC` with `-no-pie`).

```bash
file hello
# hello: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked,
#        interpreter /lib64/ld-linux-x86-64.so.2, BuildID[sha1]=…, for GNU/Linux 3.2.0, not stripped

readelf -h hello | grep -E 'Type|Machine|Entry'
#   Type:                              DYN (Position-Independent Executable file)
#   Machine:                           Advanced Micro Devices X86-64
#   Entry point address:               0x1060        # typical value; varies

readelf -l hello | grep -E 'LOAD|INTERP|DYNAMIC'
#   INTERP         0x000318 0x0000000000000318 … Requesting program interpreter: /lib64/ld-linux-x86-64.so.2
#   LOAD           0x000000 0x0000000000000000 … R      0x1000
#   LOAD           0x001000 0x0000000000001000 … R E    0x1000
#   LOAD           0x002000 0x0000000000002000 … RW     0x1000
#   LOAD           0x002e10 …       RW     0x1000

readelf -d hello | grep NEEDED
# 0x0000000000000001 (NEEDED)  Shared library: [libc.so.6]
```

Notes:

- **`.exe` does not exist here.** ELF executables normally have no extension.
  Linux identifies files by their **magic bytes** (`7f 45 4c 46` = `\x7fELF`),
  not by a name suffix. You *can* rename `hello` to `hello.exe`; it is still ELF
  and still runs, but nothing on Linux requires it.
- **`a.out`** is the historical default output filename (from "assembler
  output"). GNU `ld` still defaults to `a.out` when no `-o` is given.
- **PIE** (`ET_DYN`) means the executable is position-independent and loaded at
  a randomized base address by ASLR. `-no-pie` produces `ET_EXEC` with fixed
  virtual addresses (e.g. entry `0x401040`).
- **`-static`** links `libc.a` directly, removing the interpreter and `NEEDED`
  imports — a much larger, self-contained binary.
- **Stripping**: `strip hello` removes `.symtab`/debug symbols (not dynamic
  imports) to shrink the file.

### What linking did to `main`

```bash
objdump -d -M intel hello | sed -n '/<main>:/,/^$/p'
```

```
0000000000001149 <main>:                       # address varies with build
    1149:	f3 0f 1e fa          	endbr64
    114d:	48 83 ec 08          	sub    rsp,0x8
    1151:	48 8d 3d ac 0e 00 00 	lea    rdi,[rip+0xeac]        # 2004 <_IO_stdin_used+0x4>
    1158:	e8 03 ff ff ff       	call   1060 <puts@plt>
    115d:	31 c0                	xor    eax,eax
    115f:	48 83 c4 08          	add    rsp,0x8
    1163:	c3                   	ret
```

The `lea` now points to the real `.rodata` offset and the `call` targets the
PLT stub `puts@plt` — the linker filled in both placeholders. Inspect the stub:

```bash
objdump -d -j .plt -M intel hello
# 0000000000001060 <puts@plt>:
#     1060:	f3 0f 1e fa          	endbr64
#     1064:	f2 ff 25 b5 2f 00 00 	bnd jmp QWORD PTR [rip+0x2fb5]   # GOT slot for puts
```

`puts@plt` is an indirect jump through the GOT. With lazy binding the first
call enters the dynamic linker to resolve `puts` in `libc.so.6` and patches the
GOT; with full RELRO / `-z now` (common distro default) the GOT is already
resolved at startup.

`size hello`:

```
   text	   data	    bss	    dec	    hex	filename
   0x1a0	   0x110	     0x8	    696	    2b8	hello
```

Only ~1.6 KB of code/data plus ELF metadata — the rest of the program (`puts`,
`__libc_start_main`, …) lives in the shared `libc.so.6`.

---

## 5. Loading: what the kernel does when you type `./hello`

The shell `fork()`s and `execve("hello", …)`. The kernel reads the first bytes
`7f 45 4c 46` and hands the file to the **ELF binary handler** (`fs/binfmt_elf.c`):

1. Validates the ELF header and program headers.
2. Creates a new virtual address space. For each **`PT_LOAD` segment** it maps
   the file-backed pages at the specified permissions (`R`, `R E`, `RW`), and
   allocates anonymous pages for `.bss` (file size < memory size).
3. **PIE/ASLR:** adds a randomized load bias to the base address.
4. Sets up the initial **stack**: `argc`, `argv[]` pointers, `envp[]` pointers,
   auxiliary vector (`AT_ENTRY`, `AT_PHDR`, `AT_BASE`, random bytes …).
5. Sees `PT_INTERP` → loads the **dynamic linker** `/lib64/ld-linux-x86-64.so.2`
   and transfers control to *its* entry point.
6. `ld.so` loads `libc.so.6` (and dependencies), applies relative relocations,
   resolves imported symbols (eagerly or lazily), then jumps to the executable's
   **entry point** (`_start` from `Scrt1.o`).

For a `-static` binary there is no interpreter: the kernel jumps straight to
the executable's `_start`.

```
execve("./hello")
   │
   ▼
kernel: binfmt_elf → mmap PT_LOAD segments → build stack → load ld.so
   │
   ▼
ld.so: map libc.so.6 → resolve puts → jump to _start  (ELF entry point)
   │
   ▼
_start (crt1.o): set up args → call __libc_start_main(main, argc, argv, …)
   │
   ▼
__libc_start_main: init libc → call main → main returns 0 → exit(0)
   │
   ▼
main: lea .LC0(%rip),%rdi → call puts@plt → puts("Hello, World!\n")
   │
   ▼
stdio buffers line → write(1, "Hello, World!\n", 14)  ← syscall instruction
   │
   ▼
kernel: sys_write → tty driver → terminal renders 14 ASCII bytes
```

---

## 6. The bytes and the CPU

The CPU knows nothing about C, variables, or files. It only has registers, memory
and an instruction decoder. The instruction pointer (`RIP` on x86-64) walks
through the bytes in `.text`:

| Bytes | Instruction |
|---|---|
| `f3 0f 1e fa` | `endbr64` |
| `48 83 ec 08` | `sub rsp, 8` |
| `48 8d 3d ac 0e 00 00` | `lea rdi, [rip+0xeac]` |
| `e8 03 ff ff ff` | `call puts@plt` |
| `31 c0` | `xor eax, eax` |
| `48 83 c4 08` | `add rsp, 8` |
| `c3` | `ret` |

`puts` eventually executes a **system call**: on x86-64, syscall number `1`
(`write`) goes into `rax`, `rdi` = fd `1`, `rsi` = pointer to the string, `rdx` =
`14`, then the `syscall` instruction traps into the kernel. The kernel copies
the bytes from user memory to the terminal:

```
48 65 6c 6c 6f 2c 20 57 6f 72 6c 64 21 0a
 H  e  l  l  o  ,     W  o  r  l  d  ! \n
```

See `04-cpu-executes-bytes.md` for a deeper fetch/decode/execute + register
trace, and `02-elf-internals.md` for ELF structure, and `03-why-hex-and-bin.md`
for where `.hex` and `.bin` actually come in.

---

## 7. Clean-room cheat: reproduce all stages without GCC's driver

Once you have the files from `-save-temps`, each step can be run by hand:

```bash
cpp hello.c -o hello.i        # or: gcc -E hello.c -o hello.i
cc1 hello.i -o hello.s        # cc1 normally needs GCC's internal flags; use gcc -S instead
as hello.s -o hello.o         # builds the ELF relocatable object
ld hello.o -o hello -lc ...   # painful by hand due to crt*.o; gcc/collect2 does it for you
# practical equivalent:
gcc -S hello.i -o hello.s
as hello.s -o hello.o
gcc hello.o -o hello
```

That is why the normal workflow is simply:

```bash
gcc -save-temps hello.c -o hello     # one command, all intermediates kept
./hello
```
