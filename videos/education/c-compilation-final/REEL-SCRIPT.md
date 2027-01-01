# Reel Script: How C Becomes a.out — Final Mix V1 (`@thelinuxdev`)

LOCKED-HOOK: Your CPU reads C code? Wrong: 4 helpers translate it first.
HOOK-KEYWORD: CPU
HOOK-PAYOFF: C,CPU
CTA-KEYWORD: BYTES
CAPTION-STYLE: learning-series

**Status: drafting.** Part 1 of the C program series (pairs directly with `c-before-main-final`, Part 2). Kitchen = the idea. 3D build board = what really happens.

Verified live on Ubuntu with `gcc (Ubuntu 15.2.0-16ubuntu1) 15.2.0` (`videos/education/c-compilation/notes/examples/`):
- `hello.c`: 7 lines, 84 bytes
- `hello.i` (`gcc -E`, `cpp`): 845 lines, 21,439 bytes
- `hello.s` (`gcc -S`, `cc1`): 45 lines, 661 bytes (`leaq .LC0(%rip), %rax`, `movq %rax, %rdi`, `call puts@PLT`, `ret`)
- `hello.o` (`gcc -c`, `as`): 1,496 bytes (`e8 00 00 00 00` blank relocation hole for `puts`)
- `hello` / `a.out` (`gcc`, `ld`): 15,952 bytes, entry point `0x1060` (`_start`)

| Words | Star | What happens |
|---|---|---|
| Your CPU reads C code? Wrong: 4 helpers translate it first. | hook | CPU steps aside on "Wrong", 4 unknown helpers arrive |
| Think of hello.c as a handwritten recipe. Your CPU only reads bytes. | kitchen | warm desk/kitchen counter; `hello.c` recipe card sits ready |
| So first comes the preprocessor. It copies in borrowed pages from stdio.h. Now 7 lines become 845. | kitchen -> board | cyan prep helper pastes borrowed pages; `hello.i` swells `7 -> 845` lines |
| Next comes the compiler. It rewrites your C into simple steps the chip understands, called assembly. | kitchen -> board | amber translator writes `mov`, `call`, `ret` into `hello.s` |
| Then the assembler stamps those steps into raw machine bytes. It builds hello.o, with a blank hole where printf should go. | kitchen -> board | pink number stamper stamps real hex bytes (`e8 00 00 00 00`) with a red dashed hole |
| Last comes the linker. It plugs in the C library and snaps on _start. Out comes a.out, ready for Part 2. | kitchen -> board | lime bookbinder snaps in `C library` + `_start`; `a.out` pops out on disk, handing off to Part 2 |
| So, how does C become bytes? Copy headers. Write assembly. Stamp bytes. Link libraries. | both | all 4 helpers and their board blocks light up in turn |
| Comment "BYTES" for the cheat sheet, and follow @thelinuxdev | end | Comment "BYTES", Follow @thelinuxdev |

Colours (matching Part 2): `cpp` cyan `#22D3EE`, `cc1` amber `#FBBF24`, `as` pink `#E879F9`, `ld` / `a.out` lime `#A3E635`, captions pink (off-white highlight in the assembler scene, where pink belongs to `as`), red `#FB7185` only for "Wrong" and the blank hole.

Simplified on purpose: gcc optimizes `printf("Hello, World!\n")` into `puts`; the assembler leaves a relocation entry (`R_X86_64_PLT32`) rather than literally a `?`, shown as `00 00 00 00` / `?` for beginners; `gcc` calls `collect2` / `ld` behind the scenes.

Render, from `scripts/render`: `build_audio.py --force-tts`, then `render_v3.py ../../video/C-Compilation-Final-V1.mp4 build/master.wav`, then `render_v3.py --cover ../../video/C-Compilation-Final-Cover.png`.
