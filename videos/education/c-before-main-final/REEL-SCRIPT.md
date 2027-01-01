# Reel Script: What Runs Before main() — Final Mix V1 (`@thelinuxdev`)

LOCKED-HOOK: Your C program starts at main? Wrong: 3 things run first.
HOOK-KEYWORD: main
HOOK-PAYOFF: C,main
CTA-KEYWORD: MAIN
CAPTION-STYLE: learning-series

**Status: rendered.** `video/C-Before-Main-Final-V1.mp4`, 50.07 s, 1080x1920, 30 fps. Cover: `video/C-Before-Main-Final-Cover.png`.

Part 2, final mix. Kitchen = the idea. 3D memory board = what really happens. Voice: kitchen V3, word for word.

| Words | Star | What happens |
|---|---|---|
| Your C program starts at main? Wrong: 3 things run first. | hook | the chef steps aside, 3 unknown helpers arrive |
| Think of main as a chef ... empty kitchen | kitchen | cold, dark room; `a.out` waits dimly on disk |
| So first comes the kernel, the core of Linux. It gives ... | kitchen | the kernel takes the lamp cord and pulls it on "gives" |
| ... its own space in memory. Your code, data, stack | board | the light falls and opens the space; code and data come from `a.out`, the stack is made in place |
| Now we have a kitchen | kitchen | the kernel leaves, stove and screen arrive |
| But your code uses printf, and you never wrote printf | board | a red hole in `printf(?)` |
| So the loader brings it in | kitchen | the loader walks in with a toolbox |
| from the C library | board | the toolbox swings round the caption, becomes the C library, `printf` connects |
| Now we have the tools | kitchen | the tool hangs on the wall |
| Next comes _start | kitchen | he rings the bell; "running now" falls to the board |
| a tiny helper added when you compile | board | `_start` lights up, "added by gcc" |
| It tells main: your turn | kitchen | bell and speech bubble |
| Now main runs | kitchen, board at the end of "runs" | the chef cooks, then the marker moves to `main()` |
| It calls printf | board | the marker moves to `printf`; both calls are on the stack |
| and Hello World appears on the screen | kitchen | the output rises from `printf` to the kitchen screen |
| So, what runs before main? ... | both | each helper lights up together with its part of memory |
| Comment main ... follow | end | Comment "MAIN", Follow @thelinuxdev |

Colours: kernel cyan, loader and C library pink `#E879F9` (same as the direct video), `_start` amber, `main()` lime, captions pink (off-white highlight in the loader scene, where pink belongs to the loader), red only for "Wrong" and the missing printf.

Simplified on purpose: `_start` reaches `main()` through the C library (`__libc_start_main`); gcc usually turns this printf into `puts`; the kernel maps the file rather than copying all of it.

Render, from `scripts/render`: `render_v3.py ../../video/C-Before-Main-Final-V1.mp4 build/master.wav`, then `render_v3.py --cover ../../video/C-Before-Main-Final-Cover.png`.
