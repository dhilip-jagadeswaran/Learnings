# Reel Script: How C Becomes a.out — Print Shop V2 (`@thelinuxdev`)

LOCKED-HOOK: Your CPU reads C code? Wrong: 4 helpers translate it first.
HOOK-KEYWORD: CPU
HOOK-PAYOFF: C,CPU
CTA-KEYWORD: BYTES
CAPTION-STYLE: learning-series

**Status: drafting V2.** Part 1 of the C program series (pairs directly with `c-before-main-final`, Part 2).
- **Part 1 (Print Shop):** turns your `hello.c` draft into a sealed recipe book (`a.out`).
- **Part 2 (Kitchen):** opens `a.out` on Linux so `main()` (the chef) can cook it.

Verified live on Ubuntu with `gcc (Ubuntu 15.2.0-16ubuntu1) 15.2.0` (`videos/education/c-compilation/notes/examples/`):
- `hello.c`: 7 lines, 84 bytes
- `hello.i` (`gcc -E`, `cpp`): 845 lines, 21,439 bytes
- `hello.s` (`gcc -S`, `cc1`): 45 lines, 661 bytes (`leaq .LC0(%rip), %rax`, `movq %rax, %rdi`, `call puts@PLT`, `ret`)
- `hello.o` (`gcc -c`, `as`): 1,496 bytes (`e8 00 00 00 00` blank relocation hole for `puts`)
- `hello` / `a.out` (`gcc`, `ld`): 15,952 bytes, entry point `0x1060` (`_start`)

| Words | Star | What happens |
|---|---|---|
| Your CPU reads C code? Wrong: 4 helpers translate it first. | hook | CPU steps aside on "Wrong", 4 print-shop helpers arrive |
| Your hello.c file enters a print shop. Only raw bytes leave. | print shop | warm drafting lamp over conveyor rollers; `hello.c` rough draft rides the belt |
| First, the preprocessor pastes borrowed pages from stdio.h. 7 lines become 845. | shop -> board | cyan copy-desk helper pastes pages; `hello.i` counts `7 -> 845` lines |
| Next, the compiler typesets your C into simple press steps called assembly. | shop -> board | amber typesetter writes `lea`, `mov`, `call puts`, `ret` into `hello.s` |
| Then the assembler inks those steps into raw bytes inside hello.o, leaving a blank slot for printf. | shop -> board | pink press operator inks hex bytes (`f3 0f 1e fa...`) with red dashed slot `?? ?? ?? ??` |
| Last, the linker binds in the C library and clips on _start. Out rolls a.out, sealed for the kitchen in Part 2. | shop -> board | lime bookbinder snaps in `C library` + `_start`; sealed `a.out` book labeled `TO: KITCHEN` rolls out |
| So, how does C become a book of bytes? Paste headers. Typeset steps. Ink bytes. Bind libraries. | both | all 4 shop helpers and their 3D board stations light up together |
| Comment "BYTES" for the cheat sheet, and follow @thelinuxdev | end | bookbinder waves, Comment "BYTES", Follow @thelinuxdev |

Colours (matching Part 2): `cpp` cyan `#22D3EE`, `cc1` amber `#FBBF24`, `as` pink `#E879F9`, `ld` / `a.out` lime `#A3E635`, captions pink (off-white highlight in the assembler scene, where pink belongs to `as`), red `#FB7185` only for "Wrong" and the blank slot. White chef hat is reserved exclusively for `main()` in Part 2.

Simplified on purpose: gcc optimizes `printf("Hello, World!\n")` into `puts`; the assembler leaves a relocation entry (`R_X86_64_PLT32`) rather than literally a `?`, shown as `?? ?? ?? ??` for beginners; `gcc` invokes `collect2` / `ld` behind the scenes.

Render, from `scripts/render`: `build_audio.py --force-tts`, then `render_v3.py ../../video/C-Compilation-Final-V2.mp4 build/master.wav`, then `render_v3.py --cover ../../video/C-Compilation-Final-Cover-V2.png`.
