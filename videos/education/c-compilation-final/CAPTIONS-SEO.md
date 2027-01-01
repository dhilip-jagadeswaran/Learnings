# Instagram Caption & SEO Pack — How C Becomes a.out (Final Mix) (`@thelinuxdev`)

## 1. Reel Caption (primary)

```text
Your CPU reads C code? Wrong: 4 helpers translate it first.

Think of hello.c as a handwritten recipe. Your CPU cannot read English or C, only raw bytes. When you run gcc, 4 helpers turn your code into a runnable file:

1. Preprocessor (gcc -E): copies in borrowed pages from stdio.h. On Ubuntu with gcc 15.2, 7 lines become 845 lines in hello.i.
2. Compiler (gcc -S): rewrites your C into simple assembly steps the chip understands, saved in hello.s.
3. Assembler (gcc -c): stamps those steps into raw machine bytes in hello.o, leaving a blank hole where printf (optimized to puts) should go.
4. Linker (gcc): plugs in the C library and snaps on _start. Out comes a.out (15,952 bytes), ready to run on Linux.

For your next interview, remember 4 lines:
Copy headers. Write assembly. Stamp bytes. Link libraries.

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
