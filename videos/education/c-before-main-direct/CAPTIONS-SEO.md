# Instagram Caption & SEO Pack — What Runs Before main() (Direct) (`@thelinuxdev`)

## 1. Reel Caption (primary)

```text
Your C program starts at main? Wrong: 3 things run first.

If an interviewer asks what runs before main() on Linux, here is the order.

1. The kernel, the core of Linux, gives your program its own space in memory. Your code and data go in.
2. The loader brings in the C library (libc.so.6). Your code uses printf, but printf is not inside your file.
3. _start, a tiny helper added when you compile, runs next. It gets main() called.

Then main() runs, Hello World appears, and main() returns 0. That is the exit code: success.

Short answer: The kernel gives space. The loader brings the C library. _start calls main.

See it on any Linux machine:
readelf -h a.out
strace ./a.out

Save this before your next C or Linux interview, and send it to a friend who is preparing too.

Follow @thelinuxdev and comment "MAIN" for the notes.

#cprogramming #linuxinternals #codinginterview #learnlinux #linux
```

## 2. Pinned Comment

```text
Try readelf -h a.out on Linux: the entry point address is _start, not main. Between the two, _start calls __libc_start_main in the C library, and that calls main(). Want the notes? Comment "MAIN" and I will send them.
```

## 3. Hashtags (5 max)

```text
#cprogramming #linuxinternals #codinginterview #learnlinux #linux
```
