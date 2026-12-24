# Examples

| File | Purpose |
|---|---|
| `hello.c` | The 5-line program used across the notes and the Reel (`printf("Hello, World!\n");`) |
| `multi-file/main.c` + `greet.c` + `greet.h` | Two translation units → shows why **separate compilation + linking** exists |

## Build

```bash
# Single file, every intermediate visible
../scripts/build.sh hello.c ../build-demo

# Or with make
make -f ../scripts/Makefile hello all inspect run

# Or the quick way
gcc -save-temps hello.c -o hello && ./hello
```

## Multi-file example

```bash
# compile each .c to its own object (only declarations from greet.h are needed)
gcc -c main.c -o main.o
gcc -c greet.c -o greet.o

# symbol tables: main.o needs greet, greet.o provides it, both need puts
nm main.o
nm greet.o

# link both objects with libc → single executable
gcc main.o greet.o -o multi
./multi            # Hello, Linux!
```

Why this matters:

- Each `.c` file is compiled **independently** into one `.o` (one *translation unit*).
- `greet.h` is only pasted into both `.i` files (declaration); the implementation
  exists once in `greet.o`.
- The linker resolves `greet` in `main.o` against `T greet` in `greet.o`, and
  `puts` in both against `libc.so.6`.
- Duplicate definitions (`multiple definition of 'greet'`) and missing ones
  (`undefined reference to 'greet'`) are **link-time** errors, not compile errors.
