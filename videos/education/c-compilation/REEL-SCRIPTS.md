# How C Becomes Bytes — Reel Script & Frame-Accurate Beat Sheet

Single teaching Reel for **`@thelinux.dev`**: *What `gcc hello.c` actually does —
`.c → .i → .s → .o → ELF → CPU bytes → "Hello, World!"`.*

| Field | Value |
|---|---|
| Output | `video/Hello-C-Compilation-Explainer.mp4` (1080×1920, 30 fps) |
| Runtime | **67.70 s** (60–70 s beginner-paced deep dive) |
| Narration | 11 lines · **153 words** · `en-US-AndrewNeural` · `rate="-3%"` · **one continuous TTS pass** + `0.28 s` inter-scene breathing pads |
| Pace | Clear, relaxed teaching cadence (~136 wpm net with scene breathers) |
| Style | **S9 — Byte Conveyor Pipeline** (see `STYLE-BLUEPRINT.md`) |
| Audio | **−14.06 LUFS / −1.49 dBTP** final MP4; voice + room ambience + 120 BPM ducked synth bed + cue-locked SFX |
| CTA | `Follow @thelinux.dev` · Comment `"BYTES"` |

> **How the voice is made to sound human, not "AI":**
> 1. **One continuous TTS pass.** The whole script is voiced as a single stream
>    instead of 11 separately-synthesized sentences, so intonation and pauses
>    flow across sentences like a person explaining — no reset at each line and
>    no fixed, identical gaps between lines.
> 2. **Voice choice by measurement.** Four voices were rendered and compared;
>    `en-US-AndrewNeural` was chosen for the warmest, most dynamic delivery
>    (pitch movement σ ≈ 4.5 semitones vs ≈ 3.2 for the previous voice) and
>    its natural 152 wpm pace at `+0%` (no artificial time-stretch).
> 3. **Natural rate.** `rate="+0%"` — the earlier `-3%` slow-down was one
>    source of the "dragging AI" feel.
> 4. **A touch of room.** A short, dark, low-level ambience (RT60 ≈ 0.26 s,
>    −22 dB wet) keeps the voice from sounding like a dry synthetic file.
> 5. **Word-boundary timing.** Captions and every visual beat still use the
>    real word timestamps (167/167 boundaries matched), so nothing drifts.
>
> Spelled acronyms are kept in the TTS text (`G C C`, `hello dot S`,
> `E L F`, `lib C`, `a dot out`) so every letter is clear; on-screen captions
> show the clean spellings (`gcc`, `hello.s`, `ELF`, `libc`, `a.out`).

---

## 1. Scene Map

| # | Scene | Time (s) | Narration line(s) | Headline | Core idea |
|---|---|---|---|---|---|
| 1 | `hook` | 0.00 – 7.64 | L1, L2 | *Your CPU has never seen a single line of C.* | Frame `0.00s` instant hook; CPUs run numbers; watch `hello.c` become bytes |
| 2 | `pipeline` | 7.64 – 14.73 | L3 | *gcc is just a driver.* | `gcc` runs `cpp → cc1 → as → ld` |
| 3 | `preprocess` | 14.73 – 21.57 | L4 | *cpp pastes in headers.* | `#include`/`#define` expand → `hello.i` is still C |
| 4 | `compile` | 21.57 – 29.64 | L5 | *C becomes assembly.* | `cc1` → `hello.s`, one instruction per line |
| 5 | `assemble` | 29.64 – 36.54 | L6 | *as encodes the bytes.* | each instruction → machine-code bytes; `hello.o` has unresolved calls |
| 6 | `link` | 36.54 – 42.10 | L7 | *ld builds the ELF.* | add startup + libc, resolve calls → `a.out` |
| 7 | `load` | 42.10 – 48.74 | L8 | *The kernel maps the ELF.* | `execve`, `mmap PT_LOAD`, ASLR, `ld.so` loads libc → entry `_start` |
| 8 | `execute` | 48.74 – 58.24 | L9 | *Code runs in a CPU loop.* | fetch → decode → execute; write syscall prints 14 bytes |
| 9 | `end` | 58.24 – 67.70 | L10, L11 | *Linux runs ELF.* | `.hex` is Intel HEX for MCUs; 3 takeaways; CTA |

---

## 2. Final Voiceover Script (exact TTS text, voiced as one pass)

Joined with single spaces into one utterance (`RATE="-3%"`), placed with `LEAD_IN = 0.22 s`, `SCENE_PAD = 0.28 s` clean breathing pauses spliced between scene transitions, `SCENE_LEAD = 0.34 s`, and `TAIL = 0.65 s`.

**L1 — Hook, line 1 (`0.22 – 4.20 s`)**
> Your processor only understands numbers. It has never seen C.
`caption: Your processor only understands numbers. It has never seen C.`

**L2 — Hook, line 2 (`4.56 – 7.32 s`)**
> Watch hello dot C become bytes your processor can run.
`caption: Watch hello.c become bytes your processor can run.`

**L3 — Pipeline (`7.98 – 14.42 s`)**
> G C C is a driver that runs four tools: preprocessor, compiler, assembler, linker.
`caption: gcc is a driver that runs four tools: preprocessor, compiler, assembler, linker.`

**L4 — Preprocessor (`15.07 – 21.26 s`)**
> The preprocessor expands hash include and macros, pasting headers in. hello dot I is still C.
`caption: The preprocessor expands #include and macros, pasting headers in. hello.i is still C.`

**L5 — Compiler (`21.91 – 29.32 s`)**
> The compiler translates C into assembly, hello dot S: one instruction per line, load, call, return.
`caption: The compiler translates C into assembly, hello.s one instruction per line: load, call, return.`

**L6 — Assembler (`29.98 – 36.23 s`)**
> The assembler turns instructions into machine code bytes: hello dot O, an E L F with unresolved calls.
`caption: The assembler turns instructions into machine code bytes: hello.o an ELF with unresolved calls.`

**L7 — Linker (`36.88 – 41.79 s`)**
> The linker adds startup code and lib C, resolves calls, and writes a dot out.
`caption: The linker adds startup code and libc, resolves calls, and writes a.out`

**L8 — Loader (`42.44 – 48.42 s`)**
> At runtime, the kernel maps the E L F. The dynamic loader loads lib C, then jumps in.
`caption: At runtime, the kernel maps the ELF The dynamic loader loads libc, then jumps in.`

**L9 — Execute (`49.08 – 57.93 s`)**
> Inside your CPU, instructions loop: fetch, decode, execute. Then write syscall prints fourteen bytes: Hello, World!
`caption: Inside your CPU, instructions loop: fetch, decode, execute. Then write syscall prints fourteen bytes: Hello, World!`

**L10 — Myth-buster (`58.58 – 63.91 s`)**
> Dot hex? That's Intel HEX, for microcontrollers. Linux runs E L F.
`caption: .hex? That's Intel HEX, for microcontrollers. Linux runs ELF`

**L11 — CTA (`64.24 – 67.04 s`)**
> Comment bytes, and follow at thelinux dot dev.
`caption: Comment BYTES, and follow @thelinux.dev`

**Total:** 153 words (`153/153` matched) · placed at `LEAD_IN = 0.22 s` · last word ends `67.04 s` · hold to `67.70 s`.

---

## 3. Line & Word Timing

All times are **absolute seconds**. Caption tokens highlight 0.03 s before the
word onset; spoken word onsets are shown below (token start first):

| Line | Audio (s) | Tokens (token start) |
|---|---|---|
| L1 | 0.38 – 4.24 | `Your@0.35 processor@0.57 only@1.20 understands@1.50 numbers.@2.01` · *pause 0.33* · `It@2.91 has@3.10 never@3.25 seen@3.55 C.@3.85` |
| L2 | 4.59 – 7.27 | `Watch@4.56 hello.c@4.78 become@5.47 bytes@5.84 your@6.12 processor@6.22 can@6.78 run.@6.95` |
| L3 | 7.63 – 13.88 | `gcc@7.60 is@8.47 a@8.60 driver@8.66 that@9.07 runs@9.30 four@9.54 tools:@9.79 preprocessor,@10.57 compiler,@11.71 assembler,@12.65 linker.@13.49` |
| L4 | 14.24 – 20.24 | `The@14.21 preprocessor@14.41 expands@15.19 #include@15.65 and@16.41 macros,@16.50 pasting@17.39 headers@17.81 in.@18.18 hello.i@18.76 is@19.45 still@19.56 C.@19.84` |
| L5 | 20.61 – 27.83 | `The@20.57 compiler@20.79 translates@21.26 C@21.91 into@22.11 assembly:@22.35 hello.s@23.25 One@24.46 instruction@24.71 per@25.20 line:@25.35 load,@26.10 call,@26.66 return.@27.36` |
| L6 | 28.19 – 34.97 | `The@28.16 assembler@28.38 turns@28.89 each@29.26 instruction@29.45 into@29.99 machine@30.20 code@30.61 bytes:@30.93 hello.o@31.62 an@32.62 ELF@32.74 object@33.38 with@33.86 unresolved@33.99 calls.@34.52` |
| L7 | 35.33 – 40.54 | `The@35.30 linker@35.50 adds@35.84 startup@36.06 code@36.51 and@36.88 the@36.98 C@37.05 library,@37.27 resolves@38.19 those@38.59 calls,@38.80 and@39.54 writes@39.69 a.out@39.94` |
| L8 | 40.91 – 47.82 | `At@40.88 runtime,@41.09 the@41.81 kernel@41.94 maps@42.29 the@42.60 ELF@42.73 into@43.41 memory.@43.56` · *pause 0.33* · `The@44.35 dynamic@44.55 linker@45.06 loads@45.36 libc@45.66 then@46.51 jumps@46.65 to@46.92 the@47.01 entry@47.14 point.@47.42` |
| L9 | 48.18 – 57.95 | `Inside@48.15 the@48.60 processor,@48.69 every@49.70 instruction@49.89 repeats@50.42 the@50.80 same@50.90 loop:@51.24 fetch,@51.91 decode,@52.59 execute.@53.45` · *sentence pause* · `Then@54.30 a@54.52 write@54.58 syscall@54.89 prints@55.36 fourteen@55.65 bytes:@56.15 Hello,@56.84 World!@57.55` |
| L10 | 58.32 – 63.48 | `.hex?@58.29 That's@59.27 Intel@59.55 HEX,@59.92 for@60.67 microcontrollers.@60.80` · *pause* · `Linux@62.14 runs@62.56 ELF@62.81` |
| L11 | 63.80 – 66.52 | `BYTES,@63.77 and@64.70 follow@64.83 at@65.33 thelinux.dev@65.42` |

---

## 4. Visual Beat Sheet & Word-Level Cues

### Scene 1 · `hook` (0.00 – 7.39)
* **Headline:** "Your CPU has never seen a single line of C." — words drop in
  one by one with glitch bars; the magenta underline under `never` ignites at
  **2.95 s** (0.3 s before "never" @ 3.25 s).
* **Visuals:** rotated `hello.c` card (left) · 3D x86-64 chip on a PCB package
  (right, fuchsia/cyan light, scanning die) · red ✕ badge pops at
  **1.78 s** right after "understands" (1.50 s) · orbiting spark particles ·
  shell bar starts typing `gcc hello.c -o hello` at **4.97 s** ("Watch" @ 4.56).
* **Spoken cues:** `numbers.` 2.01 · `It` 2.91 · `never` 3.25 · `C.` 3.85 ·
  `hello.c` 4.78 · `bytes` 5.84 · `run.` 6.95.

### Scene 2 · `pipeline` (7.39 – 14.00)
* **Headline:** "gcc is just a driver." + subline "It runs four separate tools,
  handing a file from one to the next."
* **Visuals:** 5 conveyor rows (`hello.c → hello.i → hello.s → hello.o → a.out`),
  tool pills on the left rail light as each tool is named; a glowing file
  packet travels down the rail; the `a.out` row turns lime.
* **Spoken cues:** `gcc` 7.63 · `driver` 8.69 · `four` 9.57 · `tools:` 9.82 ·
  `preprocessor` **10.60** · `compiler` **11.74** · `assembler` **12.68** ·
  `linker` **13.52**.

### Scene 3 · `preprocess` (14.00 – 20.36)
* **Headline:** "cpp pastes in headers."
* **Visuals:** `hello.c` card (left, "5 LINES") · tilted 3D `hello.i` deck
  (right) with a scrolling 812-line wall (`812 lines` counter rolls 5 → 812) and
  cyan `STILL C` badge · header chips fly from source into the deck at
  **15.43 s** · three pills appear at `preprocessor` + 0.3 s = 14.74 s, stepped
  0.58 s: `#include → paste the file` (14.74), `#define → expand macros` (15.32),
  `// → strip comments` (15.90) · terminal `gcc -E hello.c -o hello.i`.
* **Spoken cues:** `preprocessor` 14.44 · `#include` (spoken "hash") **15.68** ·
  `macros` 16.53 · `pasting` 17.42 · `in.` 18.21 · `hello.i` 18.79 · `C.` 19.87.

### Scene 4 · `compile` (20.36 – 27.95)
* **Headline:** "C becomes assembly."
* **Visuals:** `hello.i` card (left) → fuchsia `cc1` arrow (20.78) → tilted
  `hello.s` card (right) whose 10 assembly lines reveal from **21.18 s**,
  0.135 s apart; the `call puts@PLT` row + amber `-O2` note ignite at
  **23.26 s** ("hello.s" @ 23.28); terminal `gcc -S hello.i -o hello.s`.
* **Spoken cues:** `compiler` 20.82 · `translates` 21.29 · `assembly:` 22.38 ·
  `hello.s` **23.28** · `instruction` 24.74 · `load,` 26.13 · `call,` 26.69 ·
  `return.` 27.39.

### Scene 5 · `assemble` (27.95 – 35.09)
* **Headline:** "as encodes the bytes."
* **Visuals:** `hello.o` window (`ELF64`, `ET_REL`, `x86-64`,
  "machine code + symbols + relocations") with a 3-column table **ASSEMBLY →
  MACHINE-CODE BYTES → LINKER NOTE**; rows flip in every 0.17 s from 28.45;
  relocation rows (`R_X86_64_PC32 → .rodata`, `R_X86_64_PLT32 → puts`) and the
  `.rela.text · patches` chip glow at **33.94 s**; section chips below; terminal
  `gcc -c hello.s -o hello.o`.
* **Spoken cues:** `assembler` 28.41 · `instruction` 29.48 · `bytes:` 30.96 ·
  `hello.o` 31.65 · `ELF` 32.77 · `object` 33.41 · `unresolved` **34.02** ·
  `calls.` 34.55.

### Scene 6 · `link` (35.09 – 40.66)
* **Headline:** "ld builds the ELF."
* **Visuals:** three input cards (`hello.o` fuchsia, `crt*.o` amber "startup ·
  defines _start", `libc.so.6` cyan "puts · printf · write") pulse at
  **35.53 / 36.09 / 38.22** (linker / startup / resolves); wires converge into
  the `ld` junction from **39.30**; the lime `a.out` manifest materialises at
  **39.38** and its rows type in every 0.18 s:
  `Type ET_DYN position-independent executable`, `Entry 0x1060 → _start (from crt*.o)`,
  `Interp /lib64/ld-linux-x86-64.so.2`, `NEEDED libc.so.6`,
  `call e8 03 ff ff ff → puts@plt ✓ patched`; the `a.out` row glows at "a.out"
  (**39.97**); terminal `gcc hello.o -o a.out`.
* **Spoken cues:** `linker` 35.53 · `startup` 36.09 · `library,` 37.30 ·
  `resolves` 38.22 · `writes` 39.72 · `a.out` 39.97.

### Scene 7 · `load` (40.66 – 47.94)
* **Headline:** "The kernel maps the ELF."
* **Visuals:** three-step pill rail (`01 execve → binfmt_elf`,
  `02 mmap PT_LOAD + ASLR`, `03 ld.so → entry _start`); `ASLR · load base
  randomized` chip; isometric 3D memory board. Slabs rise in narration order:
  `[stack]` → `.text`/`.rodata`/`.data/.bss` → `ELF header` → `libc.so.6` at
  "dynamic linker" → `_start <entry>` at "entry" → amber `RIP ← 0x1060 · _start`
  chip. Dotted cyan path `libc.so.6 → _start`; legend; terminal `./a.out` with
  status chip updating per step.
* **Spoken cues:** `kernel` **41.97** · `maps` 42.32 · `memory.` 43.59 ·
  `dynamic` **44.58** · `libc` 45.69 · `jumps` **46.68** · `entry` 47.17.

### Scene 8 · `execute` (47.94 – 58.08) — *"code running inside the processor"*
* **Headline:** "Code runs in a CPU loop." + loop rail `01 FETCH → 02 DECODE →
  03 EXECUTE` with live `CLK` square wave.
* **CPU workbench:**
  * **FETCH · L1 I-cache:** `RIP 0x1148` + 4 `.text` lines (`lea`, `call puts@plt`,
    `xor`, `ret`); rows cycle until decode; active row glows cyan; a byte packet
    flies from the row into the instruction register.
  * **DECODE → EXECUTE:** instruction bytes split into fields — `48` REX.W,
    `8d` LEA, `3d` ModRM, `ac 0e 00 00` disp; then `e8` CALL rel32 +
    `03 ff ff ff`; then `0f 05` SYSCALL in libc. EXECUTE panel shows LEA
    (`RDI ← .LC0 "Hello, World!"`), CALL (`call puts@plt`), SYSCALL
    (`write(1, buf, 14)`).
  * **REGISTERS · LIVE:** `RIP`, `RSP`, `RDI`, `RSI`, `RDX`, `RAX` update with
    magenta hot outlines.
  * **Terminal `stdout · fd 1`:** types `Hello, World!` in lime; the 14 bytes
    `48 65 6c 6c 6f 2c 20 57 6f 72 6c 64 21 0a` appear in cyan; spark bursts.
* **Phase timings (absolute):**

  | Event | Time (s) | Trigger |
  |---|---|---|
  | Scene opens / FETCH cycle | 47.94 | "Inside the processor…" (48.18) |
  | DECODE starts (`48 8d 3d ac 0e 00 00`) | **52.62** | `decode` @ 52.62 |
  | EXECUTE starts (LEA, RDI ← .LC0) | **53.48** | `execute.` @ 53.48 |
  | CALL `puts@plt` (`e8 03 ff ff ff`) | **53.95** | mid-pause (42% from execute → write) |
  | SYSCALL (`0f 05`, write) | **54.71** | `write` @ 54.61 / `syscall` @ 54.92 |
  | Terminal typing starts | **55.39** | `prints` @ 55.39 |
  | Typing completes | **56.74** | 0.17 s before "Hello," |
  | Byte row starts appearing | **56.77** | `tHello − 0.10`, byte every 0.04 s |
  | Spark burst peaks | **56.87** | `Hello,` @ 56.87 · second peak 56.57 |
  | Last byte lands | ≈ **57.51** | as "World!" is spoken (57.58) |

### Scene 9 · `end` (58.08 – 68.00)
* **Headline:** "Linux runs ELF." + amber subline
  ".hex? That's Intel HEX — for microcontroller firmware."
* **Myth rows** appear at 58.41 / 58.58 / 58.75:
  `.hex` → `→ MCU only` badge at **58.32** (as ".hex?" is spoken);
  `.bin` → `→ ROM / flash` at **59.64**; `.exe` → `→ ELF instead` at
  **62.84** (as "ELF" is spoken @ 62.84).
* **3 things to remember** at 59.14 / 59.36 / 59.58:
  `01 gcc is a driver — cpp → cc1 → as → ld`;
  `02 Every stage is inspectable — gcc -save-temps hello.c`;
  `03 CPU executes bytes — Linux loads ELF, the kernel maps it`.
* **CLI verification bar** at **60.14**: `$ gcc -save-temps hello.c && ./a.out`
  → `Hello, World!` · `✓ it runs`.
* **CTA pill** at **63.73**: `Follow @thelinux.dev →`; subline
  `Comment "BYTES" and save this for your next build` at **64.82** ("follow").
* **L10** `58.32 – 63.48` · **L11** `63.80 – 66.52`; end card holds to **68.00**.

---

## 5. Caption Rules Used

* Token-level karaoke: past tokens fade to 55% white, the active token sits in
  a fuchsia→violet gradient chip, future tokens are bright white.
* Identifiers are never split: `hello.c`, `hello.i`, `hello.s`, `hello.o`,
  `a.out`, `#include`, `gcc`, `ELF`, `libc`, `@thelinux.dev` are single tokens
  (TTS reads them as 2–3 words; the `token|spoken_words` syntax in `LINES`
  recombines them, and timings map onto real word boundaries).
* Long lines (> 88 characters: **L5, L6, L8, L9**) switch to the compact style
  (`.long`: 41 px, tighter chip padding); all others use 47 px. Caption block is
  vertically centred in `y: 1246–1486` (measured text 1270–1462).
* With natural pauses, each caption stays up to 0.40 s after its last word and
  clears 0.07 s before the next line appears.

---

## 6. Accuracy Notes for the Description / Pinned Comment

* Example outputs (addresses like `0x1148`, `0x1060`, 812 preprocessed lines,
  `ET_DYN`, `/lib64/ld-linux-x86-64.so.2`) are **representative** for
  **x86-64 Linux + GCC 13 + glibc 2.39** with default PIE and `-O0`. Exact
  offsets, sizes and line counts vary by compiler version, distro and flags.
* `printf("Hello, World!\n")` with no format specifiers is transformed by GCC
  into a `puts("Hello, World!")` call — the `call puts@PLT` row and the `-O2`
  note on screen refer to this classic optimization; the `hello.s` listing
  itself is the standard unoptimized frame.
* `.hex` is **not** a Linux executable format: Intel HEX is ASCII firmware
  produced by `objcopy -O ihex` for microcontroller bootloaders. Linux runs
  ELF; `.exe` is the Windows PE naming convention.
