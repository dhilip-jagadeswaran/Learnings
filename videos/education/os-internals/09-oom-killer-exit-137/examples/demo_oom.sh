#!/usr/bin/env bash
set -euo pipefail

# Ep 09 Live Demo: inspect Linux OOM score, cgroup v2 memory cap, and kernel OOM logs
echo "=== 1. Process OOM Badness Score (0..1000) ==="
cat /proc/self/oom_score
echo "oom_score_adj:" && cat /proc/self/oom_score_adj

echo ""
echo "=== 2. Cgroup v2 Memory Ceiling & OOM Counters (if present) ==="
for f in /sys/fs/cgroup/memory.max /sys/fs/cgroup/memory.events; do
    if [[ -r "$f" ]]; then
        echo "--- $f ---"
        cat "$f"
    fi
done

echo ""
echo "=== 3. Check Kernel Logs for OOM Kill Events (Exit 137 = 128 + SIGKILL) ==="
dmesg -T 2>/dev/null | grep -iE 'killed process|out of memory' | tail -n 5 || echo "(Run with sudo if dmesg requires root)"
