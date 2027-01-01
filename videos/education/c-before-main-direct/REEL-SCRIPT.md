# Reel Script: What Runs Before main() — Direct Technical (`@thelinuxdev`)

LOCKED-HOOK: Your C program starts at main? Wrong: 3 things run first.
HOOK-KEYWORD: main
HOOK-PAYOFF: C,main
CTA-KEYWORD: MAIN
CAPTION-STYLE: learning-series

Part 2 (Direct / No Analogy), V3, 53 s, voice `en-US-AndrewNeural` at -4%.

## Voice lines

1. Your C program starts at main? Wrong: three things run first.
2. This is a.out, your program. For now, it is just a file on the disk.
3. So first comes the kernel, the core of Linux. It gives your program its own space in memory. Your code and data go in.
4. But your code uses printf, and you never wrote printf. It lives in the C library. So the loader brings it in.
5. Next comes _start, a tiny helper added when you compile. It tells main: your turn.
6. Now main runs. It calls printf. And Hello World appears on the screen.
7. Then main returns zero. That is the exit code: success. The program ends.
8. So, what runs before main? The kernel gives space. The loader brings the C library. _start calls main.
9. Comment main for the notes, and follow the Linux dev.

## Picture

One memory board stays on screen from line 3 to line 7 and fills up piece by piece: code, data, stack, C library, then the "running now" marker. Look and motion helpers are copied from Part 1 (`c-compilation`).

## Facts behind it

`execve` -> kernel maps the ELF and sets up the stack -> `ld-linux` maps `libc.so.6` and connects the call -> `_start` (from `Scrt1.o`) -> `__libc_start_main` -> `main()` -> `write(1, "Hello, World!\n", 14)` -> `exit_group(0)`. Checked on Ubuntu x86-64 with `gcc`, `readelf`, `strace`. gcc turns this printf into `puts`; the video keeps `printf` for beginners.

Render: `build_video.py --force-tts --tts-only`, then `render_v3.py ../../video/C-Before-Main-Direct-V3.mp4 build/master.wav`.
