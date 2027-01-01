# Instagram Caption & SEO Pack — How C Becomes a.out (Print Shop V2) (`@thelinuxdev`)

## 1. Reel Caption (primary)

```text
Your CPU reads C code? Wrong: 4 helpers translate it first.

Think of a print shop turning your rough hello.c draft into a sealed recipe book for the kitchen in Part 2. Your CPU only reads raw bytes, so gcc sends your file through 4 stations:

1. Preprocessor (gcc -E): pastes borrowed pages from stdio.h. On Ubuntu with gcc 15.2, 7 lines become 845 lines in hello.i.
2. Compiler (gcc -S): typesets your C into simple assembly steps the chip understands, saved in hello.s.
3. Assembler (gcc -c): inks those steps into raw machine bytes inside hello.o, leaving a blank slot where printf (optimized to puts) should go.
4. Linker (gcc): binds in the C library and clips on _start. Out rolls a.out (15,952 bytes), sealed for Linux to run.

For your next interview, remember 4 lines:
Paste headers. Typeset steps. Ink bytes. Bind libraries.

Save this before your next C or Linux interview, and send it to a friend learning C.

Follow @thelinuxdev and comment "BYTES" for the cheat sheet.

#cprogramming #linuxinternals #gcc #codinginterview #learnlinux
```

## 2. Pinned Comment

```text
Run gcc -E hello.c -o hello.i on Linux and check wc -l hello.i to watch 7 lines turn into 845. Want the cheat sheet? Comment "BYTES" and I will send it.
```

## 3. Hashtags (5 max)

```text
#cprogramming #linuxinternals #gcc #codinginterview #learnlinux
```
