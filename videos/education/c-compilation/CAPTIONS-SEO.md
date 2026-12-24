# Instagram Caption & SEO Pack — How C Becomes Bytes (`@thelinux.dev`)

Copy-paste clean for Instagram: no Markdown backticks in the caption body,
keywords placed in the first two lines, a clear save/share trigger, and the
comment CTA **`"BYTES"`** matching the on-screen end card.

---

## 1. Reel Caption (primary)

```text
Your CPU has never seen a line of C. Here's how gcc builds a.out.

When you write hello.c and run gcc, that C compilation pipeline converts one text file five times — and your processor only ever runs raw bytes.

Here's every stage, in plain English:

- Preprocessor (cpp): expands include and define directives, pastes headers in. hello.i is 800+ lines — still C.
- Compiler (cc1): turns C into x86-64 assembly. hello.s is one instruction per line: load, call, return.
- Assembler (as): encodes each instruction into machine-code bytes. hello.o is an ELF object — real bytes, but calls like puts are unresolved.
- Linker (ld): adds startup code and the C library, patches those calls, writes a.out — a complete ELF executable.
- Kernel + loader: execve maps the ELF into memory, ld.so loads libc, then jumps to _start.
- CPU loop: fetch, decode, execute. Inside libc, a write syscall prints 14 bytes to stdout: "Hello, World!"

Save the 3-line rule:
1. gcc is a driver: cpp -> cc1 -> as -> ld.
2. Every stage is inspectable: gcc -save-temps hello.c keeps all of them.
3. Linux runs ELF — not .exe (Windows PE), and .hex is Intel HEX firmware for microcontrollers.

Watch the code run inside the processor, then try it yourself:

gcc -save-temps hello.c && ./a.out

📤 Send this to someone learning C or wondering why gcc creates a.out.
💬 Comment "BYTES" for the C-to-Bytes notes, cheatsheet, Makefile & multi-file C examples, and follow @thelinux.dev for Linux internals in plain English.

#cprogramming #gcc #linuxinternals #learnlinux #linux
```

---

## 2. Short Caption (alt / Threads / cross-post)

```text
gcc hello.c really runs four tools: preprocessor → compiler → assembler → linker. One file changes shape .c → .i → .s → .o → a.out, then the CPU fetches the bytes and runs them.

.hex? That's Intel HEX for microcontrollers. Linux runs ELF.

Run: gcc -save-temps hello.c && ./a.out

📤 Send this to a friend learning C.
💬 Comment "BYTES" for the full notes & scripts.
📌 Follow @thelinux.dev.
```

---

## 3. Pinned Comment

```text
Try it on any Linux box: gcc -save-temps hello.c && ./a.out — then open hello.i, hello.s and hello.o. Want the full notes + scripts? Comment "BYTES" and I'll send them. ⚡
```

*(Note: 0 hashtags in the Pinned Comment so total tags across caption + comments stays strictly at 5.)*

---

## 4. Hashtags (5 max — Instagram's 2026 cap across caption + comments)

```text
#cprogramming #gcc #linuxinternals #learnlinux #linux
```

**3 Instagram Topics:** `C Programming`, `Linux`, `Software Engineering`

Instagram now allows a maximum of 5 hashtags per post (Help Center, 2026; more than 5 can block publishing), and its head says hashtags help classification/search rather than reach. Do not add tags to the caption or comments beyond these 5, and never write `#include` / `#define` in a caption - Instagram turns them into hashtags and they count toward the cap.

---

## 5. Alt Text

**Reel alt text:**
```text
Dark fuchsia-and-cyan tech explainer @thelinux.dev showing how gcc turns hello.c into hello.i, hello.s, hello.o and an a.out ELF executable, then a 3D CPU workbench where fetch-decode-execute runs bytes and a write syscall prints Hello, World!
```

**Cover alt text (`Hello-C-Compilation-Cover.png`):**
```text
Cover image: "How C becomes bytes your CPU runs" in bold white and lime text on a dark fuchsia grid, with a pipeline of hello.c → hello.i → hello.s → hello.o → a.out · ELF labels, a 3D isometric CPU chip glowing fuchsia and cyan, and @thelinux.dev with a Comment "BYTES" button.
```

---

## 6. SEO Keyword Placement (where each term lives)

| Keyword | In caption | On screen | In cover alt text |
|---|---|---|---|
| what gcc does / gcc hello.c | lines 1–2 | hook, pipeline, scene terminals | — |
| preprocessor / #include | stage 1 | scene 3 | — |
| compiler / assembly | stage 2 | scene 4 | — |
| assembler / machine code | stage 3 | scene 5 | — |
| linker / ELF executable | stage 4 | scene 6 | pipeline labels |
| a.out / ET_DYN | stage 4 | scene 6 | a.out · ELF |
| CPU fetch decode execute | stage 6 | scene 8 | "what your CPU runs" |
| .hex Intel HEX microcontroller | rule 3 | scene 9 | — |
| .exe Windows PE | rule 3 | scene 9 | — |
| gcc -save-temps | rule 2 | end card CLI bar | gcc -save-temps hello.c |

---

## 7. Title / Hook Testing Variants

| Slot | Variant A (shipped) | Variant B | Variant C |
|---|---|---|---|
| Headline (hook) | Your CPU has never seen a single line of C. | You've run gcc. You've never seen what it outputs. | A CPU can't read C. Here's how it reads bytes. |
| First caption line | Your CPU has never seen a single line of C. Here's what gcc hello.c actually does. 👇 | gcc isn't one program. It's four programs in a row. | One file, five shapes, one CPU loop. |
| Cover title | How C becomes bytes your CPU runs | From C to bytes | What gcc actually does |

---

## 8. Posting Notes

* **Format:** 1080×1920 MP4 (H.264, AAC, +faststart) — upload directly; keep "Also share to Feed" off if you want the Reels tab only, or on for the 4:5 feed crop (keep title text above y≈1100 so the crop stays readable).
* **Cover frame:** upload `Hello-C-Compilation-Cover.png` as the cover (Profile grid → Edit cover).
* **Safe zones:** captions sit at `y ≈ 1270–1462`, inside Instagram's UI-free band on Reels.
* **First 3 seconds:** hook headline + 3D chip + red ✕ badge; first words "Your processor only understands numbers." — no intro, no logo animation.
* **CTA timing:** end card appears at 58.08 s; `Follow @thelinux.dev →` and `Comment "BYTES"` stay for the final 9.9 s (hold ≈1.5 s after the last spoken word).
* **Reply hook:** after someone comments "BYTES", reply with the 3-line rule plus `gcc -save-temps hello.c` so the comment section becomes a mini-lesson.
