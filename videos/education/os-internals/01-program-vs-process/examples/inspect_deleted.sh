#!/usr/bin/env bash
set -euo pipefail

# Original @thelinux.dev proof: unlink a running Linux binary and inspect /proc/$!/exe (deleted)
make -s
cp demo /tmp/live_demo
/tmp/live_demo &
PID1=$!
sleep 0.2

echo "=== 1. Deleting /tmp/live_demo from disk while running ==="
rm /tmp/live_demo
ls -l /tmp/live_demo 2>&1 || true

echo "=== 2. Process is STILL alive in kernel task_struct ==="
ps -o pid,ppid,comm,state -p "$PID1"

if [[ -e "/proc/$PID1/exe" ]]; then
    echo "=== 3. Kernel procfs proves pathname was unlinked ==="
    ls -l "/proc/$PID1/exe"
    grep -E "live_demo|\[heap\]|\[stack\]" "/proc/$PID1/maps" || true
fi

echo "=== 4. Kill PID $PID1 -> inode & blocks finally freed ==="
kill "$PID1"
wait "$PID1" 2>/dev/null || true
