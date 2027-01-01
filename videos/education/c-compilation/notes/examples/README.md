# Examples

| File | Purpose |
|---|---|
| `hello.c` | The 5-line program used across the notes and the Reel (`printf("Hello, World!\n");`) |
| `multi-file/main.c` + `greet.c` + `greet.h` | Two translation units → shows why **separate compilation + linking** exists |

## Build

```bash
# Single file, every intermediate visible (from notes/examples/)
../../scripts/build.sh hello.c ../build-demo

# Or with make
make -f ../../scripts/Makefile SRC=hello.c all inspect run

# Or the quick way
gcc -save-temps hello.c -o hello && ./hello
```

## Multi-file example

```bash
# Same Makefile, multi translation units (from notes/examples/)
make -f ../../scripts/Makefile multi run-multi

# Or by hand: each .c → its own .o, then link
gcc -c multi-file/main.c -o multi-file/main.o
gcc -c multi-file/greet.c -o multi-file/greet.o
nm multi-file/main.o
nm multi-file/greet.o
gcc multi-file/main.o multi-file/greet.o -o multi-file/multi
./multi-file/multi    # Hello, Linux!
```

Why this matters:

- Each `.c` file is compiled **independently** into one `.o` (one *translation unit*).
- `greet.h` is only pasted into both `.i` files (declaration); the implementation
  exists once in `greet.o`.
- The linker resolves `greet` in `main.o` against `T greet` in `greet.o`, and
  `puts` in both against `libc.so.6`.
- Duplicate definitions (`multiple definition of 'greet'`) and missing ones
  (`undefined reference to 'greet'`) are **link-time** errors, not compile errors.
