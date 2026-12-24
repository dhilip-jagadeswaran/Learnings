#!/usr/bin/env bash
set -euo pipefail

# Ep 10 Live Demo: prove Linux runs ELF magic bytes regardless of filename extension (.exe)
cp /bin/true /tmp/looks_like_windows.exe
chmod +x /tmp/looks_like_windows.exe

echo "=== 1. First 16 ELF Magic Bytes (7f 45 4c 46 = .ELF) ==="
od -tx1 -N 16 /tmp/looks_like_windows.exe

echo ""
echo "=== 2. ELF Header + Dynamic Linker (PT_INTERP) ==="
readelf -h /tmp/looks_like_windows.exe | grep -E 'Class:|Type:|Machine:|Entry point'
readelf -l /tmp/looks_like_windows.exe | grep -A1 INTERP || true

echo ""
echo "=== 3. Linux executes it even with .exe suffix! ==="
/tmp/looks_like_windows.exe && echo "Exit 0: Linux ignores .exe extension!"
rm -f /tmp/looks_like_windows.exe
