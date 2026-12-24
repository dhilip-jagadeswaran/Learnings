# 02 — ELF Internals for the C Compiler Pipeline

ELF (**Executable and Linkable Format**) is the file format Linux uses for
object files (`.o`), executables, shared libraries (`.so`), core dumps and
sometimes firmware/kernel images. Understanding three things — the **header**,
**sections vs segments**, and **symbols/relocations** — is enough to follow what
`as` produces and what `ld` and the kernel consume.

> Values below are representative (x86-64, GCC 13, binutils 2.42). Exact offsets
> and sizes differ between toolchains.

---

## 1. Magic bytes: how Linux recognises an ELF file

```bash
xxd -l 16 hello
# 00000000: 7f45 4c46 0201 0100 0000 0000 0000 0000  .ELF............
```

| Bytes | Meaning |
|---|---|
| `7f 45 4c 46` | Magic `\x7fELF` |
| `02` | `EI_CLASS` = 2 → 64-bit (`01` = 32-bit) |
| `01` | `EI_DATA` = 1 → little-endian (`02` = big-endian) |
| `01` | `EI_VERSION` = 1 |
| `00` | `EI_OSABI` = 0 → UNIX System V |
| rest of 16 bytes | padding |

When you `execve()` a file, the kernel checks these bytes (and the executable
bit). No extension is consulted — `chmod +x` + ELF magic is what matters.
Windows PE files start with `4d 5a` (`MZ`); that is where `.exe` comes from.

---

## 2. ELF header (`readelf -h`)

```
ELF Header:
  Magic:   7f 45 4c 46 02 01 01 00 00 00 00 00 00 00 00 00
  Class:                             ELF64
  Data:                              2's complement, little endian
  Version:                           1 (current)
  OS/ABI:                            UNIX - System V
  ABI Version:                       0
  Type:                              DYN (Position-Independent Executable file)
  Machine:                           Advanced Micro Devices X86-64
  Version:                           0x1
  Entry point address:               0x1060
  Start of program headers:          64 (bytes into file)
  Start of section headers:          14376 (bytes into file)
  Flags:                             0x0
  Size of this header:               64 (bytes)
  Size of program headers:           56 (bytes)
  Number of program headers:         13
  Size of section headers:           64 (bytes)
  Number of section headers:         31
```

Key fields:

| Field | `.o` (relocatable) | PIE executable | non-PIE executable | shared library |
|---|---|---|---|---|
| `e_type` | `ET_REL` (1) | `ET_DYN` (3) | `ET_EXEC` (2) | `ET_DYN` (3) |
| `e_machine` | `EM_X86_64` (62) | same | same | same |
| `e_entry` | `0` (no entry) | entry virtual address | e.g. `0x401040` | usually `0` or init |
| program headers | none | `PT_LOAD`, `PT_INTERP`, … | same | same |
| section headers | `.text`, `.data`, `.symtab`, `.rela.*` | plus `.plt`, `.got`, `.dynamic`, `.dynsym` | same | same |

`file` summarises all of this:

```bash
file hello.o   # ELF 64-bit LSB relocatable, x86-64, version 1 (SYSV), not stripped
file hello     # ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked,
               # interpreter /lib64/ld-linux-x86-64.so.2, ..., for GNU/Linux 3.2.0, not stripped
file libc.so.6 # ELF 64-bit LSB shared object, x86-64, ...
```

---

## 3. Sections vs segments — the two views of the same file

ELF gives two "maps" of the file:

- **Sections** (`.text`, `.rodata`, `.data`, `.bss`, `.symtab`, …) are the
  **linker's view**. The linker merges same-named sections from different `.o`
  files, resolves symbols and relocations, then lays out the result.
- **Segments** (`PT_LOAD`, `PT_INTERP`, `PT_DYNAMIC`, …) are the **kernel
  loader's view**. Segments group sections with the same permissions and page
  alignment so the kernel can `mmap()` them directly.

Sections not needed at runtime (`.symtab`, `.strtab`, `.debug_*`, `.comment`)
are **not** mapped by any `PT_LOAD` segment; they are optional metadata (and
removable with `strip`).

Typical PIE layout:

```
             Sections (linker view)                Program headers (loader view)
 File 0x000  ELF header, .interp, .note.*    ──▶  PT_LOAD  R    (read-only metadata)
            .dynsym .dynstr .rela.dyn
            .rela.plt .plt .text .rodata     ──▶  PT_LOAD  R E  (code + read-only data)
            .eh_frame .eh_frame_hdr
            .init_array .fini_array
            .dynamic .got .got.plt .data     ──▶  PT_LOAD  RW   (relocated writable data)
            .bss (no file bytes, only size)       (anon pages zero-filled)
```

### Common sections in an object / executable

| Section | Type | Flags | Contents |
|---|---|---|---|
| `.text` | PROGBITS | `AX` | Machine code |
| `.rodata` | PROGBITS | `A` | Read-only constants, string literals, jump tables |
| `.data` | PROGBITS | `WA` | Initialized writable globals/statics |
| `.bss` | NOBITS | `WA` | Zero-initialized writable globals; only a size in the ELF |
| `.plt` | PROGBITS | `AX` | Position-independent stubs for calls to shared-library functions |
| `.got` / `.got.plt` | PROGBITS | `WA` | Table of resolved addresses for those stubs |
| `.dynamic` | DYNAMIC | `WA` | Tags: `NEEDED`, `RPATH`, `INIT`, `FINI`, `SYMTAB`, … |
| `.dynsym` / `.dynstr` | DYNSYM/STRTAB | `A` | Imported/exported symbols and their names |
| `.interp` | PROGBITS | `A` | Path of the dynamic loader |
| `.rela.dyn` / `.rela.plt` | RELA | `IA` | Relocation tables for the runtime loader |
| `.symtab` / `.strtab` | SYMTAB/STRTAB | — | Full symbol table (linker/debugger; not loaded at runtime) |
| `.debug_*` | PROGBITS | — | DWARF debug info if compiled with `-g` |
| `.eh_frame` | PROGBITS | `A` | Stack-unwinding info |
| `.comment` | PROGBITS | `MS` | Compiler version string |
| `.note.GNU-stack` | PROGBITS | — | Declares whether the stack needs to be executable |

Flags: **A**lloc (occupied at runtime), **W**rite, e**X**ecute, **M**erge,
**S**trings, **I**nfo (not loaded).

---

## 4. Symbols: definitions and undefined imports

```bash
nm hello.o                # object file
nm -D hello               # dynamic symbols in a linked executable
readelf -sW hello.o       # full symbol table
```

In `hello.o`:

```
                 U puts
0000000000000000 T main
```

- `main` is a **global defined** symbol (`T` = text section).
- `puts` is **undefined** in this object; the call site contains a placeholder
  and a relocation telling the linker to fill it in.

After linking, `main` is still there (unless `strip`), and `puts` shows up as an
import resolved from `libc.so.6`:

```bash
objdump -T hello | grep -E 'puts|__libc_start_main'
# 0000000000000000      DF *UND*  0000000000000000 (GLIBC_2.2.5) puts
# 0000000000000000      DF *UND*  0000000000000000 (GLIBC_2.34)  __libc_start_main
```

Symbols also have **versions** (`@GLIBC_2.2.5`), which lets glibc keep backwards
compatibility. The special startup symbol `_start` lives in `Scrt1.o`, not in
your object file.

---

## 5. Relocations: "fill this in later"

A relocatable object has no final addresses. Every place where an address or
offset must be written is described by a relocation entry:

```bash
readelf -r hello.o | head -n 12
```

```
Relocation section '.rela.text' at offset 0x2a8 contains 2 entries:
  Offset          Info           Type           Sym. Value    Sym. Name + Addend
00000000000b  000400000002 R_X86_64_PC32     0000000000000000 .rodata - 4
000000000010  000500000004 R_X86_64_PLT32    0000000000000000 puts - 4

Relocation section '.rela.eh_frame' at offset 0x2d8 contains 1 entry:
  Offset          Info           Type           Sym. Value    Sym. Name + Addend
000000000020  000200000002 R_X86_64_PC32     0000000000000000 .text - 4
```

| Type | Used for |
|---|---|
| `R_X86_64_PC32` | 32-bit PC-relative reference (`lea .LC0(%rip)`) |
| `R_X86_64_PLT32` | 32-bit PC-relative call/jump to a function, through the PLT if imported |
| `R_X86_64_64` | Absolute 64-bit address (globals with `-fno-pic`, pointer tables) |
| `R_X86_64_RELATIVE` / `R_X86_64_GLOB_DAT` / `R_X86_64_JUMP_SLOT` | Runtime relocations in executables/shared libraries |

"Offset" is where in the section the 32/64-bit field lives; "Addend" is a
constant adjustment (usually `-4` because x86-64 PC-relative addresses are
relative to the *next* instruction).

At link time (for a PIE executable `hello`), still-unresolved imports become
**runtime relocations**:

```bash
readelf -r hello
# Relocation section '.rela.dyn' ...
#   R_X86_64_RELATIVE  ... (addresses inside the PIE image, e.g. init_array)
# Relocation section '.rela.plt' ...
#   R_X86_64_JUMP_SLOT  0000000000004020  puts@GLIBC_2.2.5 + 0
```

If the GOT slot is lazy, `puts@plt` initially jumps to a resolver stub in the
PLT; the dynamic linker looks up `puts` in `libc.so.6`, patches the GOT slot and
jumps to the real function. With full RELRO (`-z relro -z now`), `.rela.plt`
entries are resolved at load time and the GOT is made read-only.

---

## 6. Program headers: what the loader maps

```bash
readelf -lW hello | head -n 30
```

Representative output:

```
Elf file type is DYN (Position-Independent Executable file)
Entry point 0x1060
There are 13 program headers, starting at offset 64

  Type           Offset   VirtAddr           PhysAddr           FileSiz  MemSiz   Flg Align
  PHDR           0x000040 0x0000000000000040 0x0000000000000040 0x0002d8 0x0002d8 R   0x8
  INTERP         0x000318 0x0000000000000318 0x0000000000000318 0x00001b 0x00001b R   0x1
      [Requesting program interpreter: /lib64/ld-linux-x86-64.so.2]
  LOAD           0x000000 0x0000000000000000 0x0000000000000000 0x00056c 0x00056c R   0x1000
  LOAD           0x001000 0x0000000000001000 0x0000000000001000 0x00019d 0x00019d R E 0x1000
  LOAD           0x002000 0x0000000000002000 0x0000000000002000 0x0000f8 0x0000f8 R   0x1000
  LOAD           0x002db8 0x0000000000003db8 0x0000000000003db8 0x000248 0x000250 RW  0x1000
  DYNAMIC        0x002dd0 0x0000000000003dd0 ...
  NOTE           0x000338 ...
  GNU_PROPERTY   0x000320 ...
  GNU_EH_FRAME   0x002000 ...
  GNU_STACK      0x000000 0x0000000000000000 ... 0x000000 0x000000 RW  0x10
  GNU_RELRO      0x002db8 0x0000000000003db8 ... 0x000248 0x000248 R   0x1
```

- Each **`LOAD`** segment is mapped by the kernel; its `FileSiz` bytes are read
  from the file, and extra `MemSiz - FileSiz` bytes (e.g. `.bss`) are
  zero-filled anonymous memory (`p_memsz` > `p_filesz`).
- **`INTERP`** names the dynamic linker the kernel must start for dynamically
  linked executables.
- **`GNU_STACK`** with `RW` (no `E`) means the stack is non-executable (NX).
- **`GNU_RELRO`** marks memory that should become read-only after relocation.
- **`PT_PHDR`**, **`PT_NOTE`**, **`PT_GNU_PROPERTY`**, **`PT_GNU_EH_FRAME`** are
  supporting metadata.

Because the executable is PIE (`ET_DYN`), all virtual addresses are offsets from
a randomized base; the kernel picks the base, maps segments at `base + vaddr`,
and the actual runtime `main` address is `base + 0x1149` (in this example).

---

## 7. Dynamic section and imported libraries

```bash
readelf -dW hello | grep -E 'NEEDED|SONAME|FLAGS|RELRO|BIND_NOW'
# 0x0000000000000001 (NEEDED)             Shared library: [libc.so.6]
# 0x000000000000001e (FLAGS)              BIND_NOW
# 0x0000000000000006 (FLAGS_1)            Flags: PIE NOW
```

`NEEDED` tells the dynamic linker which shared libraries to load. `ldd hello`
prints the resolved paths (`linux-vdso.so.1`, `libc.so.6`,
`/lib64/ld-linux-x86-64.so.2`).

For static builds:

```bash
gcc -static hello.c -o hello-static
file hello-static    # ELF 64-bit LSB executable, x86-64, statically linked
```

There is then no `INTERP`, no `.dynamic`, no `NEEDED`; the kernel jumps directly
to `_start`, and `_start` calls the statically linked `__libc_start_main`.

---

## 8. Useful ELF inspection commands

| Command | Shows |
|---|---|
| `file hello` | One-line summary: class, type, machine, linkage |
| `readelf -h hello` | ELF header (type, machine, entry) |
| `readelf -lW hello` | Program headers / segments |
| `readelf -SW hello` | Section headers |
| `readelf -sW hello.o` | Symbol table |
| `readelf -r hello.o` | Relocations |
| `readelf -dW hello` | Dynamic tags (`NEEDED`, …) |
| `readelf -x .rodata hello` | Hex dump of a section |
| `objdump -d -M intel hello` | Disassembly with bytes |
| `objdump -s -j .rodata hello` | Contents of `.rodata` |
| `nm -C hello.o` | Symbols (demangled C++ names) |
| `size hello` | Text/data/bss sizes |
| `strings -a hello` | Printable strings (e.g. `Hello, World!`) |
| `ldd hello` | Shared library dependencies (runs loader — don't use on untrusted files) |
| `xxd hello | head` | Raw bytes of header |
| `strip hello` | Remove `.symtab`/debug symbols |
| `gdb hello` → `info files`, `starti` | Inspect at runtime |

### Where is the string literal?

```bash
objdump -s -j .rodata hello
#  Contents of section .rodata:
#   2000 01000200 00000000 48656c6c 6f2c2057  ........Hello, W
#   2010 6f726c64 210a0000                    orld!...
```

`48 65 6c 6c 6f 2c 20 57 6f 72 6c 64 21 0a` is exactly `"Hello, World!\n"` —
14 bytes sitting in a read-only, mapped segment of the executable.
