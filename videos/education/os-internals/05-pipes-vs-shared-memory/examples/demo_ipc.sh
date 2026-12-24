#!/usr/bin/env bash
set -euo pipefail

# Ep 05 Live Demo: pipe vs /dev/shm inspection
echo "=== 1. Anonymous pipe backed by kernel pipe_inode_info (fs/pipe.c) ==="
printf "hello-from-pipe\n" | cat

echo ""
echo "=== 2. POSIX shared memory lives as tmpfs objects in /dev/shm ==="
ls -lh /dev/shm 2>/dev/null || true

echo ""
echo "=== 3. Inspect System V shared memory segments & size limits ==="
ipcs -m 2>/dev/null || true
