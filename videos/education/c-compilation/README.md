# How C Becomes Bytes — Linux Compilation Pipeline (GCC → ELF → CPU)

A study folder + runnable demo scripts + a 60–70 second teaching Reel
(`@thelinux.dev`) that explains **what `gcc hello.c` actually does on Linux**:
how a `.c` file becomes `.i` → `.s` → `.o` → an ELF executable, where `.hex`
really comes from, what the bytes look like, and how the CPU runs them.

> **One-line mental model**
> `gcc` is a *driver*. It runs **cpp** (preprocess), **cc1** (compile), **as**
> (assemble) and **ld** (link). The kernel then `execve()`s the ELF, maps it
> into memory, and the CPU fetches machine-code **bytes** and executes them.
> Linux runs **ELF**, not `.exe`; `.hex` is firmware for microcontrollers.

---

## The pipeline at a glance (x86-64 Linux, GCC + glibc)

| # | Stage | Tool | Command | Artifact | What it is |
|---|---|---|---|---|---|
| 0 | Source | you | — | `hello.c` | C text |
| 1 | Preprocess | `cpp` (cc1 `-E`) | `gcc -E hello.c -o hello.i` | **`hello.i`** | Still C: headers pasted in, macros expanded, comments stripped |
| 2 | Compile | `cc1` | `gcc -S hello.i -o hello.s` | **`hello.s`** | Human-readable x86-64 assembly (AT&T syntax) |
| 3 | Assemble | `as` | `gcc -c hello.s -o hello.o` | **`hello.o`** | ELF `ET_REL` object: machine-code bytes + symbols + relocations |
| 4 | Link | `ld` / `collect2` | `gcc hello.o -o hello` | **`hello`** (`a.out`) | ELF executable (PIE `ET_DYN`) + interpreter + libc imports |
| 5 | Load | Linux kernel | `./hello` (`execve`) | process image | Kernel maps `PT_LOAD` segments, ASLR, sets stack, jumps to entry |
| 6 | Run | dynamic loader + CPU | — | stdout bytes | `_start` → `__libc_start_main` → `main` → `puts` → `write(1, …, 14)` |

Keep every intermediate file in one shot:

```bash
gcc -save-temps hello.c -o hello   # leaves hello.i, hello.s, hello.o behind
```

---

## Folder map

```
c-compilation/
├── README.md                          ← you are here
├── cheatsheet.md                      ← one-page commands + ELF/CPU reference
├── REEL-SCRIPTS.md                    ← exact narration + timings for the Reel
├── STYLE-BLUEPRINT.md                 ← visual style (S9 Byte Conveyor) spec
├── VIDEO-PRODUCTION-PLAN.md           ← technical video spec & audio chain
├── CAPTIONS-SEO.md                    ← caption, hashtags, alt text, CTA
├── notes/
│   ├── 01-how-gcc-builds-a-program.md ← stage-by-stage with real outputs
│   ├── 02-elf-internals.md            ← ELF header, sections, segments, symbols, PLT/GOT
│   ├── 03-why-hex-and-bin.md          ← .hex vs .bin vs ELF, objcopy, embedded
│   └── 04-cpu-executes-bytes.md       ← fetch-decode-execute, registers, syscall trace
├── examples/
│   ├── hello.c                        ← the program used everywhere in the notes
│   ├── multi-file/                    ← main.c + greet.c + greet.h (why linkers exist)
│   └── README.md
├── scripts/
│   ├── build.sh                       ← Linux/macOS demo: run & inspect every stage
│   └── Makefile                       ← `make all`, `make inspect`, `make clean`
└── video/
    ├── index.html                     ← deterministic 1080×1920 animation (window.renderAt)
    ├── build_video.py                 ← TTS + music + Playwright frames + ffmpeg master
    ├── Hello-C-Compilation-Explainer.mp4
    ├── Hello-C-Compilation-Cover.png
    └── build/                         ← generated audio, timeline, frames (temp)
```

> The example outputs in the notes come from an **x86-64 Linux + GCC 13 + glibc**
> toolchain. Addresses, offsets, section sizes and file sizes are *illustrative*
> — they change with compiler version, distro defaults, flags and optimization
> level. The concepts do not.

---

## Run the demo on Linux

```bash
cd examples
chmod +x ../scripts/build.sh
../scripts/build.sh hello.c
```

`build.sh` walks every stage, prints the generated `.i/.s/.o`, shows ELF headers,
symbols, relocations and disassembly bytes, then renders the header bytes with
`xxd` and runs the binary. Requires `gcc`, `binutils` (`as`, `ld`, `objdump`,
`readelf`, `nm`, `objcopy`, `size`) and `xxd` or `hexdump`.

```bash
# Alternative: make
cd examples
make -f ../scripts/Makefile hello all inspect
```

On an MCU toolchain (AVR example, **not** normal Linux userland):

```bash
avr-gcc -mmcu=atmega328p -Os hello_avr.c -o hello.elf
avr-objcopy -O ihex hello.elf hello.hex     # Intel HEX firmware image
avr-objcopy -O binary hello.elf hello.bin   # raw bytes
```

---

## The 68-second Reel

| File | What |
|---|---|
| `video/Hello-C-Compilation-Explainer.mp4` | 1080×1920, 30 fps, H.264 High, AAC 48 kHz, `-14.0 LUFS / -1.0 dBTP`, **68.00 s** |
| `video/Hello-C-Compilation-Cover.png` | 1080×1920 cover (IG-safe title inside centre 1080×1080) |

**Style:** S9 — *Byte Conveyor Pipeline* (fuchsia `#E879F9` + cyan `#22D3EE` on
`#08050F`). Chosen so it does not repeat the previous episode's style (S6 Sky
Terminal); see `MASTER-VIDEO-STYLES.md` rotation log.

**Voice:** `en-US-AndrewNeural` at natural `rate="+0%"` (167 words, 11 lines,
~152 wpm). The whole script is voiced in **one continuous TTS pass** — not one
clip per sentence — so pauses and intonation flow like a person explaining
instead of resetting at every line. A short, quiet room ambience is mixed
under the voice.

**Docs:** `REEL-SCRIPTS.md` (word-level timings), `STYLE-BLUEPRINT.md`,
`VIDEO-PRODUCTION-PLAN.md`, `CAPTIONS-SEO.md`.

Rebuild everything from scratch (needs Python 3 + `edge-tts`, `playwright`,
`imageio-ffmpeg`, `numpy`; Edge/Chrome installed):

```powershell
python video/build_video.py              # reuse cached voice, re-render + encode
python video/build_video.py --force-tts  # regenerate narration + timings first
```

Useful flags: `--force-tts` (re-synthesize voice lines), `--frames-only`,
`--encode-only`, `--preview "12.5,55.3"` (stills at those seconds),
`--keep-frames` (keep the JPEG frames), `--no-cover`.

---

## Key takeaways

1. **Every stage is inspectable.** `.i`, `.s`, `.o` are normal files; add
   `-save-temps` (or compile with `-E`, `-S`, `-c` one at a time) and look at them.
2. **The CPU only executes bytes.** Assembly is a readable notation; the
   assembler encodes it to opcodes that are architecture-specific
   (x86-64 bytes will not run on ARM64 without recompiling).
3. **Linux runs ELF, not `.exe`.** The kernel recognises `\x7fELF` at the start of
   the file; the `.exe`/`.hex` names come from Windows and embedded firmware.
4. **Hex files are for microcontrollers.** `objcopy -O ihex` turns an ELF (e.g.
   `avr-gcc` output) into Intel HEX ASCII for flashing an MCU bootloader. On
   desktop Linux you run the ELF directly.
