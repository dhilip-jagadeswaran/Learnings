# C Compilation on Linux — One-Page Cheatsheet

## Pipeline

```
 hello.c ──cpp(-E)──▶ hello.i ──cc1(-S)──▶ hello.s ──as(-c)──▶ hello.o ──ld──▶ a.out (ELF)
           expand              C → asm            asm → bytes        link crt*.o + libc
           includes            (text)             (ELF ET_REL)       (ELF ET_DYN PIE or ET_EXEC)
```

| Step | Command | Output | Inspect |
|---|---|---|---|
| Preprocess | `gcc -E hello.c -o hello.i` | `.i` (C text, headers pasted, macros expanded) | `wc -l hello.i`, `tail hello.i` |
| Compile | `gcc -S hello.i -o hello.s` | `.s` (x86-64 assembly, AT&T) | `cat hello.s` |
| Assemble | `gcc -c hello.s -o hello.o` | `.o` (ELF relocatable + relocations) | `file`, `nm`, `objdump -dr`, `readelf -r` |
| Link | `gcc hello.o -o hello` | ELF executable (default name `a.out`) | `file`, `readelf -hl`, `objdump -d`, `ldd`, `size` |
| Load/Run | `./hello` | process → stdout bytes | `strace ./hello` |
| Hex export (MCU) | `objcopy -O ihex file.elf file.hex` | Intel HEX ASCII | `head file.hex` |
| Raw binary | `objcopy -O binary file.elf file.bin` | flat bytes | `xxd file.bin | head` |

**Keep intermediates:** `gcc -save-temps hello.c -o hello` → leaves `hello.i hello.s hello.o`.
**See every tool call:** `gcc -v hello.c -o hello`.

## What the driver runs

1. **cpp** — preprocessor: `#include`, `#define`, `#if*`, strip comments, `#line` markers.
2. **cc1** — compiler: C → GIMPLE → optimization → RTL → target assembly (`.s`).
3. **as** — GNU assembler: encodes instructions to machine-code bytes, creates ELF relocatable `.o`.
4. **collect2 / ld** — linker: merges sections, resolves symbols, applies relocations, adds `crt1.o`/`Scrt1.o` (entry `_start`), `crti.o`, `crtbegin.o`, `crtend.o`, `crtn.o`, and `libc.so.6`; writes ELF (PIE by default).

## Optimizations change bytes

- `-O0 hello.c`: `push rbp; mov rbp,rsp; lea rax,[rip+.LC0]; mov rdi,rax; mov eax,0; call printf@PLT; …`
- `-O2 hello.c`: `sub rsp,8; lea rdi,[rip+.LC0]; call puts@PLT; xor eax,eax; add rsp,8; ret`
  (`printf("…\n")` with no format specifiers → `puts`)

## ELF quick facts

- Magic: `7f 45 4c 46` = `\x7fELF`; byte 4 = class (`02` 64-bit), byte 5 = endianness (`01` little).
- `e_type`: `ET_REL` (1) object, `ET_EXEC` (2) fixed-address executable, `ET_DYN` (3) PIE executable or shared library.
- `e_machine`: `EM_X86_64` = 62; `EM_AARCH64` = 183; `EM_AVR` = 83.
- `file hello` → `ELF 64-bit LSB pie executable, x86-64, dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2`.
- **Sections** (linker view): `.text` (AX code), `.rodata` (A constants), `.data` (WA initialized), `.bss` (WA zero-init, no file bytes), `.symtab`, `.rela.text`.
- **Segments** (kernel view): `PT_LOAD` (mapped R / RX / RW), `PT_INTERP` (ld.so path), `PT_DYNAMIC`, `PT_GNU_STACK` (non-exec stack), `PT_GNU_RELRO`.
- **Symbols:** `nm hello.o` → `0000000000000000 T main`, `U puts`.
- **Relocations:** `readelf -r hello.o` → `R_X86_64_PC32 .rodata-0x4`, `R_X86_64_PLT32 puts-0x4`.
- **PLT/GOT:** `call puts@plt` → `jmp *GOT(rip)`; dynamic linker fills GOT with the real `libc` address (lazily or at startup with `BIND_NOW`).
- **Startup chain:** kernel entry `e_entry` → `_start` (crt) → `__libc_start_main(main, argc, argv, …)` → `main` → `exit()`.

## Bytes of `main` (`-O2`, representative)

| Bytes | Instruction |
|---|---|
| `f3 0f 1e fa` | `endbr64` |
| `48 83 ec 08` | `sub rsp, 8` |
| `48 8d 3d ac 0e 00 00` | `lea rdi, [rip+0xeac]` → `"Hello, World!\n"` |
| `e8 03 ff ff ff` | `call puts@plt` |
| `31 c0` | `xor eax, eax` |
| `48 83 c4 08` | `add rsp, 8` |
| `c3` | `ret` |

Decode `48 8d 3d ac 0e 00 00`: `48` REX.W · `8d` LEA · `3d` ModRM (RIP-relative, reg=`rdi`) · `ac 0e 00 00` disp32.
Decode `e8 03 ff ff ff`: `e8` CALL rel32 · operand `-0xFD` → `0x115D − 0xFD = 0x1060` (`puts@plt`).

## The output bytes

```
"Hello, World!\n"  =  48 65 6c 6c 6f 2c 20 57 6f 72 6c 64 21 0a   (14 bytes)
```

`write(1, buf, 14)` syscall on x86-64: `rax=1`, `rdi=1`, `rsi=buf`, `rdx=14`, instruction `syscall` (`0f 05`).

## `.hex` vs `.bin` vs ELF

| File | Kind | Purpose |
|---|---|---|
| `a.out` / `hello` | ELF binary | Linux executes it (kernel + ld.so) |
| `hello.exe` | still ELF if built here | Linux ignores extensions; Windows PE starts with `4d 5a` (`MZ`) |
| `hello.hex` | Intel HEX **text** | Flash programming on MCUs (AVR, PIC, 8051…), bootloaders |
| `hello.bin` | raw bytes | ROM/flash/bootloader images, no headers/addresses |

Intel HEX record: `:LLAAAATT[DD…]CC` — length, 16-bit address, type (`00` data, `01` EOF, `02/04` extended address, `03/05` start address), data, checksum (two's complement of byte sum).

```bash
# Embedded flow (example)
avr-gcc -mmcu=atmega328p -Os blink.c -o blink.elf
avr-objcopy -O ihex blink.elf blink.hex
# Linux flow (example)
gcc -save-temps hello.c -o hello && ./hello
```

## ABI / registers (SysV AMD64)

- Args: `rdi, rsi, rdx, rcx, r8, r9`; FP args: `xmm0–xmm7`; return: `rax`/`xmm0`.
- Callee-saved: `rbx, rbp, r12–r15`; stack pointer `rsp` 16-byte aligned before `call`.
- Syscall: number in `rax`, args in `rdi, rsi, rdx, r10, r8, r9`, `syscall` (`0f 05`), clobbers `rcx`, `r11`.
- Variadic calls (`printf`): `al` = number of vector registers used.

## Handy flags

`-E -S -c -o` · `-save-temps` · `-v` · `-O0/-O1/-O2/-O3/-Os` · `-g` · `-Wall -Wextra` · `-fPIE -pie` / `-no-pie` · `-static` · `-shared -fPIC` · `-masm=intel` · `-m32` (multilib) · `-march=native` · `-nostdlib` · `-Wl,--verbose` · `-###` (dry run).

## Inspection toolkit

`file` · `readelf -h -l -S -s -r -d` · `objdump -d -M intel` · `objdump -s -j .rodata` · `nm` · `size` · `strings` · `ldd` · `xxd` · `hexdump -C` · `strace` · `ltrace` · `gdb` (`starti`, `info registers`, `x/i $rip`, `si`).
