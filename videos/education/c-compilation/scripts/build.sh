#!/usr/bin/env bash
# build.sh — walk every stage of the Linux C compilation pipeline visibly.
#
# Usage:  ./build.sh [source.c] [output-dir]
# Example: ./build.sh ../examples/hello.c ../build-demo
#
# Requires: gcc, binutils (as, ld, objdump, readelf, nm, objcopy, size, strings),
#           xxd (or hexdump). Tested on Debian/Ubuntu/Fedora/Arch with GCC 12–14.

set -euo pipefail

SRC="${1:-hello.c}"
BASE="$(basename "$SRC" .c)"
OUT="${2:-${BASE}-pipeline}"

if ! command -v gcc >/dev/null 2>&1; then
  echo "error: gcc not found (install build-essential / gcc + binutils)" >&2
  exit 1
fi
if [ ! -f "$SRC" ]; then
  echo "error: source file '$SRC' not found" >&2
  exit 1
fi

mkdir -p "$OUT"
SRC_ABS="$(cd "$(dirname "$SRC")" && pwd)/$(basename "$SRC")"
OUT_ABS="$(cd "$OUT" && pwd)"

hr()  { printf '\n\033[1;35m%s\033[0m\n' "════════════════════════════════════════════════════════════════"; }
step(){ printf '\n\033[1;36m▶ %s\033[0m\n' "$*"; }
sub() { printf '\033[0;33m$ %s\033[0m\n' "$*"; }
have(){ command -v "$1" >/dev/null 2>&1; }
show_hex() {
  if have xxd; then xxd "$@"
  elif have hexdump; then hexdump -C "$@"
  else od -An -tx1 -v "$@"
  fi
}

banner() {
  cat <<EOF

  C → BYTES — Linux compilation pipeline demo (@thelinux.dev)
  ----------------------------------------------------------
  source : $SRC_ABS
  workdir: $OUT_ABS
  gcc    : $(gcc --version | head -n 1)
  arch   : $(gcc -dumpmachine)

EOF
}
banner

# ────────────────────────────────────────────────────────────────
hr; step "0. SOURCE — hello.c"
sub "cat $SRC"
cat "$SRC"

# ────────────────────────────────────────────────────────────────
hr; step "1. PREPROCESS — cpp expands #include, macros, conditionals"
sub "gcc -E $SRC -o $OUT/$BASE.i"
gcc -E "$SRC" -o "$OUT/$BASE.i"
echo "→ lines:  source=$(wc -l < "$SRC")   preprocessed=$(wc -l < "$OUT/$BASE.i")"
echo "→ header line markers (first 5):"
grep -m 5 -E '^# [0-9]+ "' "$OUT/$BASE.i" || true
echo "→ tail of $BASE.i (our code survives unchanged):"
tail -n 8 "$OUT/$BASE.i"
echo "→ predefined macros:"
gcc -E -dM "$SRC" | grep -E '__x86_64__|__linux__|__STDC_VERSION__' | sort || true

# ────────────────────────────────────────────────────────────────
hr; step "2. COMPILE — cc1 translates C into target assembly (.s)"
sub "gcc -S $OUT/$BASE.i -o $OUT/$BASE.s"
gcc -S "$OUT/$BASE.i" -o "$OUT/$BASE.s"
echo "→ $BASE.s ($(wc -l < "$OUT/$BASE.s") lines, AT&T syntax, -O0 default):"
cat "$OUT/$BASE.s"

echo
step "2b. same at -O2 (printf → puts, no frame pointer)"
sub "gcc -S -O2 $OUT/$BASE.i -o $OUT/$BASE.O2.s"
gcc -S -O2 "$OUT/$BASE.i" -o "$OUT/$BASE.O2.s"
sed -n '/^main:/,/^\.LFB0:/p; /^main:/,/\.size[[:space:]]*main/p' "$OUT/$BASE.O2.s" | head -n 40

# ────────────────────────────────────────────────────────────────
hr; step "3. ASSEMBLE — as encodes instructions into bytes (.o)"
sub "gcc -c $OUT/$BASE.s -o $OUT/$BASE.o"
gcc -c "$OUT/$BASE.s" -o "$OUT/$BASE.o"
file "$OUT/$BASE.o"
echo
sub "readelf -h $BASE.o (key fields)"
readelf -hW "$OUT/$BASE.o" | grep -E 'Class:|Data:|Type:|Machine:|Number of sections:'
echo
sub "nm $BASE.o  (T = defined, U = undefined → resolved by linker)"
nm "$OUT/$BASE.o"
echo
sub "readelf -r $BASE.o  (placeholders the linker must fix)"
readelf -rW "$OUT/$BASE.o" | head -n 16
echo
sub "objdump -dr -M intel $BASE.o  (raw bytes + relocations)"
objdump -dr -M intel "$OUT/$BASE.o" | sed -n '/<main>:/,/^$/p'
echo
sub "size $BASE.o"
size "$OUT/$BASE.o"

# ────────────────────────────────────────────────────────────────
hr; step "4. LINK — ld merges crt*.o + hello.o + libc → ELF executable"
sub "gcc $OUT/$BASE.o -o $OUT/$BASE"
gcc "$OUT/$BASE.o" -o "$OUT/$BASE"
file "$OUT/$BASE"
echo
sub "readelf -h $BASE (key fields)"
readelf -hW "$OUT/$BASE" | grep -E 'Type:|Machine:|Entry point address:'
echo
sub "readelf -lW $BASE (LOAD / INTERP segments)"
readelf -lW "$OUT/$BASE" | grep -E 'Type|INTERP|LOAD|GNU_STACK|GNU_RELRO' | head -n 12
echo
sub "readelf -dW $BASE | grep NEEDED"
readelf -dW "$OUT/$BASE" | grep -E 'NEEDED|FLAGS' || true
echo
sub "objdump -d -M intel $BASE  (main after linking: placeholders filled)"
objdump -d -M intel "$OUT/$BASE" | sed -n '/<main>:/,/^$/p'
echo
sub "objdump -d -j .plt -M intel $BASE  (PLT stubs for libc imports)"
objdump -d -j .plt -M intel "$OUT/$BASE" | head -n 14
echo
sub "size $BASE"
size "$OUT/$BASE"
echo
sub "ELF magic + first bytes: xxd -l 32 $BASE"
show_hex -l 32 "$OUT/$BASE"
echo
sub "string literal in .rodata:"
objdump -s -j .rodata "$OUT/$BASE" | tail -n +5 | head -n 6

# ────────────────────────────────────────────────────────────────
hr; step "5. RUN — kernel maps ELF, ld.so links libc, CPU executes bytes"
sub "./$BASE"
"$OUT_ABS/$BASE"
echo "→ exit code: $?"
echo
sub "expected output bytes:"
printf 'Hello, World!\n' | show_hex
echo
sub "program header segments map the ELF into memory:"
cat /proc/self/maps >/dev/null 2>&1 && echo "(see 'readelf -lW' above — three/four PT_LOAD segments: R, R E, RW)"

# ────────────────────────────────────────────────────────────────
hr; step "6. FOR COMPLETENESS — .hex / .bin are exports, not Linux executables"
sub "objcopy -O ihex $BASE $BASE.hex"
if have objcopy; then
  objcopy -O ihex "$OUT/$BASE" "$OUT/$BASE.hex"
  file "$OUT/$BASE.hex"
  head -n 4 "$OUT/$BASE.hex"
fi
sub "objcopy -O binary $BASE $BASE.bin"
objcopy -O binary "$OUT/$BASE" "$OUT/$BASE.bin"
ls -lh "$OUT/$BASE.bin" "$OUT/$BASE" 2>/dev/null || true
echo
echo "  .hex = Intel HEX ASCII → used by microcontrollers/bootloaders"
echo "  .bin = raw bytes         → used for firmware/ROM images"
echo "  ELF  = what Linux kernel + dynamic loader actually run"
echo
echo "  MCU example (not Linux userland):"
echo "    avr-gcc -mmcu=atmega328p -Os blink.c -o blink.elf"
echo "    avr-objcopy -O ihex blink.elf blink.hex   # flash with avrdude"

hr
printf '\033[1;32mDone.\033[0m Artifacts in %s:\n' "$OUT_ABS"
ls -1sh "$OUT"
echo
echo "One-shot keep-everything equivalent:  gcc -save-temps $SRC -o $BASE && ./$BASE"
