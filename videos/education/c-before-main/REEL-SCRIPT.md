# Reel Script: What Runs Before main() — Kitchen Analogy V3 (`@thelinuxdev`)

LOCKED-HOOK: Your C program starts at main? Wrong: 3 things run first.
HOOK-KEYWORD: main
HOOK-PAYOFF: C,main
CTA-KEYWORD: MAIN
CAPTION-STYLE: learning-series

Part 2 (With Kitchen Analogy — V3, 50.1 s): calm -4% voice. The kitchen plays on top; under the captions a live memory panel shows the real thing at the same moment. V2 had the kitchen only.

| Scene | Kitchen | Memory panel |
|---|---|---|
| hook | main() steps aside for 3 unknown helpers | your C code, `int main(void)` marked; 3 "?" boxes land above it |
| empty | chef in an empty kitchen | the code shrinks into `a.out` on disk; memory says "Nothing here yet" |
| kernel | the room lights up, then stove and screen | "your program's space" opens in memory; code (TEXT) and data (DATA) drop in from `a.out`, the stack is made in place; on "kitchen" both borders flash and "= the kitchen" appears |
| loader | the missing `printf` tool arrives | the `printf` call turns red, "not in your code"; the C library drops in from disk and a line joins the call to it |
| _start | rings the bell: "your turn!" | "running" tag sits on `_start`, then moves to `main()` |
| main | cooks Hello, World! | `main()` lands on the stack, then `printf`; the tag moves to `printf`, and a green line carries the output up to the screen |
| recap | four helpers, one line each | the same picture, each part lit when its helper is named |
| end | comment and follow | 3-line summary worth a screenshot |

Colours: kernel blue, loader orange, _start green, main() white. A helper and what it puts in memory share one colour. Zone names TEXT, DATA and stack follow OS Internals 01. The heap is left out because the video does not need it.

Simplified on purpose: `_start` reaches `main()` through the C library (`__libc_start_main`); gcc usually turns this printf into `puts`; the kernel maps the file rather than copying all of it.

Render: `build_video.py --force-tts --tts-only`, then `render_v3.py ../../video/C-Before-Main-Analogy-V3.mp4 build/master.wav`.
