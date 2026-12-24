#!/usr/bin/env bash
set -euo pipefail

# Build demo if not already compiled
make -s

# Launch two independent processes from the SAME binary on disk
./demo &
PID1=$!
./demo &
PID2=$!

sleep 0.3
echo ""
echo "=== Active Processes (Same Binary, Two PIDs) ==="
ps -o pid,ppid,comm,rss -p "$PID1,$PID2"

if [[ -r "/proc/$PID1/maps" ]]; then
    echo ""
    echo "=== Selected /proc/$PID1/maps Regions (PID $PID1) ==="
    grep -E "demo|\[heap\]|\[stack\]" "/proc/$PID1/maps" || true
    echo ""
    echo "=== Selected /proc/$PID2/maps Regions (PID $PID2) ==="
    grep -E "demo|\[heap\]|\[stack\]" "/proc/$PID2/maps" || true
fi

echo ""
echo "Killing PID $PID1 only..."
kill "$PID1"
wait "$PID1" 2>/dev/null || true
sleep 0.2

echo "=== Surviving Process Check ==="
ps -o pid,ppid,comm,state -p "$PID2"
kill "$PID2"
wait "$PID2" 2>/dev/null || true
