# 03 — Where `.hex` and `.bin` Really Come From (and Why Linux Executables Are Neither)

Short version:

| Artifact | What it is | Where you meet it |
|---|---|---|
| **ELF** (`a.out`, `hello`, `*.so`) | Binary executable/object format with headers, segments, symbols | Every normal Linux program |
| **`.exe`** | Windows PE executable (magic `MZ`) | Windows / DOS — *not* Linux |
| **`.hex`** | **Intel HEX** — *text* ASCII encoding of address/data bytes for flashing memories | Microcontrollers, bootloaders, EEPROM/flash programmers |
| **`.bin`** | Flat raw binary: just bytes, no headers or addresses | Firmware images, bootloaders, ROM dumps, `objcopy -O binary` |

On a normal Linux desktop/server workflow **you never produce a `.hex`**. The
`.hex` step belongs to embedded toolchains (AVR, PIC, 8051, some ARM MCU
workflows) where a programmer needs an address-tagged ASCII image to flash over
UART/USB/ISP.

---

## 1. `.exe` on Linux: a naming myth

When you compile:

```bash
gcc hello.c -o hello
```

GCC/ld writes an **ELF** file named `hello`. If you pass `-o hello.exe`, you get
an ELF file named `hello.exe` — Linux does not care about extensions. Executing
a file depends on:

1. the executable permission bit (`chmod +x`),
2. the kernel recognizing its **magic bytes** (`\x7fELF` for ELF; `#!` scripts
   are also supported via `binfmt_script`),
3. for dynamically linked ELF: the interpreter path in `PT_INTERP` existing.

If no `-o` is given, the driver calls the linker without an output name and GNU
`ld` uses the historical default **`a.out`** ("assembler output"). That name
predates ELF; it is just a filename now.

A Windows `.exe` starts with `4d 5a` (`MZ`). Linux would reject it unless Wine
or another loader is installed. That is why "apps are OS-specific" (compile +
link + ABI + binary format all target one platform).

---

## 2. `.hex`: Intel HEX format

Intel HEX is a **pure ASCII text** file. Each line is a record:

```
:LLAAAATT[DD...]CC
```

| Field | Width | Meaning |
|---|---|---|
| `:` | 1 char | Start code |
| `LL` | 2 hex digits | Byte count of data field (00–FF) |
| `AAAA` | 4 hex digits | 16-bit load address (offset) |
| `TT` | 2 hex digits | Record type: `00` data, `01` EOF, `02` extended segment address, `03` start segment address, `04` extended linear address, `05` start linear address |
| `DD…` | `2×LL` hex digits | Data bytes |
| `CC` | 2 hex digits | Checksum: two's complement of the sum of all previous bytes in the line |

Valid illustrative record: 4 data bytes `0C 94 2A 00` at address `0x0000`, type `00`:

```
sum = 04 + 00 + 00 + 00 + 0C + 94 + 2A + 00 = 0xCE
checksum = (-0xCE) & 0xFF = 0x32
:040000000C942A0032
```

A real AVR blink firmware looks like hundreds of such lines, with `:020000040000FA`
(extended linear address = 0) and a final `:00000001FF` (EOF). Every byte is
encoded as two ASCII characters, so `.hex` is roughly **2.2× larger** than the
raw bytes and is easily inspected/transmitted as text.

### How an ELF becomes a `.hex`

On embedded toolchains the compiler still emits an ELF (e.g. `avr-gcc` emits an
ELF with `e_machine = EM_AVR`). A binutils helper then **extracts loadable
sections and writes them as Intel HEX**:

```bash
avr-gcc -mmcu=atmega328p -Os -o blink.elf blink.c
avr-objcopy -O ihex blink.elf blink.hex        # Intel HEX for avrdude / bootloader
avr-objcopy -O binary blink.elf blink.bin      # raw bytes
avr-size -A blink.elf                          # check .text/.data sizes
avrdude -c usbasp -p m328p -U flash:w:blink.hex:i
```

For a generic ELF (e.g. an embedded ARM image or a bootloader stage):

```bash
objcopy -O ihex firmware.elf firmware.hex
objcopy -O binary firmware.elf firmware.bin
objdump -h firmware.elf
```

Notes and caveats:

- `objcopy -O ihex` only includes **allocated, loadable** sections (like `.text`,
  `.rodata`, `.data`). `.bss` has no file bytes — startup code zeroes it.
- The addresses in a `.hex` are **memory addresses in the target's flash** (or
  offsets from 0), not virtual addresses of a Linux process.
- Not every ELF can be turned into a sensible `.hex`: a desktop x86-64
  dynamically linked executable has no fixed physical memory map; flashing it
  to an MCU is meaningless.
- Other formats exist too: Motorola S-record (`.srec`/`.s19`), raw `.bin`,
  TI-TXT, UF2. They all answer the same need: "give a programmer the bytes and
  the addresses to burn into non-volatile memory".

---

## 3. An actual MCU flow vs the Linux flow

```
MICROCONTROLLER (e.g. AVR, bare-metal ARM)             LINUX USERLAND
──────────────────────────────────────────             ─────────────────────────
blink.c                                                hello.c
   │ avr-gcc (preprocess+compile)                         │ gcc -E
blink.i / blink.s                                      hello.i
   │ avr-gcc -c                                           │ gcc -S
blink.o  (ELF ET_REL, EM_AVR)                          hello.s
   │ avr-gcc / avr-ld -mmcu=…                             │ gcc -c
blink.elf (ELF, fixed flash addresses, _start=reset)   hello.o (ELF ET_REL, EM_X86_64)
   │ avr-objcopy -O ihex                                 │ gcc hello.o -o hello
blink.hex (Intel HEX ASCII)                            hello  (ELF PIE, dynamic, libc)
   │ programmer writes flash                             │ kernel execve + ld.so
MCU resets, fetches from flash address 0x0000          process runs, syscalls to kernel
(no OS, no dynamic linker, no MMU — often)             (ASLR, MMU, shared libraries)
```

Both paths share the first half — **preprocess → compile → assemble → link
ELF**. They differ in what happens after: flash a raw image onto a chip, or let
an OS loader map an ELF process.

---

## 4. What "bytes" means in this pipeline

There are three different "byte views" people mix up:

1. **File bytes of the ELF** — includes ELF headers, section tables, symbols,
   relocation tables, debug info. `./hello` is a container, and only the
   `PT_LOAD` parts are mapped.
2. **Machine-code bytes in `.text`** — the instruction stream the CPU actually
   fetches (`48 8d 3d …`, `e8 …`, `c3`). You see them in the second column of
   `objdump -d`.
3. **Data bytes** — e.g. the string `48 65 6c 6c 6f 2c 20 57 6f 72 6c 64 21 0a`
   in `.rodata`, bytes written to stdout, bytes stored on disk, bytes loaded
   into registers.

When the CPU runs the program, it does **not** read the ELF header or the symbol
table. Those were consumed by the kernel and dynamic linker. The CPU only
fetches bytes from executable memory at addresses pointed to by `RIP` (and the
runtime data those instructions reference).

```
hello (file on disk, bytes)
  ├─ ELF header, phdrs, .interp, .dynsym, .rela.*   → used by kernel + ld.so
  ├─ .text bytes                                    → mmap'd R E, fetched by CPU
  ├─ .rodata bytes ("Hello, World!\n")              → mmap'd R, read by puts
  ├─ .data/.bss                                     → mmap'd RW, zero/init by loader
  └─ .symtab, .debug_*, .comment                    → not loaded into memory
```

---

## 5. Commands worth remembering

```bash
# Inspect / convert firmware images
objcopy -O ihex   input.elf output.hex     # ELF → Intel HEX
objcopy -O binary input.elf output.bin     # ELF → flat binary
objcopy -I binary -O elf64-x86-64 data.bin data.o   # wrap a blob as an object
objdump -h input.elf                       # list sections (what gets extracted)
xxd output.hex | head                      # it is ASCII text
objcopy -O ihex hello hello.hex            # works on a Linux ELF, but useless for running
file hello.hex                             # ASCII text

# Real Linux "executable" checks
file ./hello
head -c 4 ./hello | xxd                    # 7f45 4c46  → .ELF
readelf -h ./hello | grep -E 'Type|Entry'
```

The `.hex` produced from a normal `hello` ELF by `objcopy -O ihex` is just a
text dump of its loadable segments — an interesting inspection trick, **not** a
way to "compile C for Linux". Linux runs the ELF.

---

## 6. Myth-busting summary

| Myth | Reality |
|---|---|
| "GCC creates a `.exe` then a `.hex` then runs it." | GCC driver runs `cpp` → `cc1` → `as` → `ld`. Output is an **ELF** executable. No `.hex` is involved. Intermediate `.i/.s/.o` are deleted unless `-save-temps`. |
| "`.hex` is the machine code Linux executes." | Intel HEX is text for embedded flash programmers. Linux executes mapped bytes of an ELF `.text`. |
| "A `.hex` is more optimized than an ELF." | They serve different purposes; the `.hex` is just an export of the linked firmware image. |
| "The CPU understands C or assembly." | The CPU decodes machine-code **bytes**. Assembly is a readable text notation encoded by the assembler. |
| "Compilation is one magic program." | It is a pipeline of independent tools, each with a clear artifact: `.i`, `.s`, `.o`, ELF. |
