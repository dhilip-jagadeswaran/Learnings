#!/usr/bin/env bash
set -euo pipefail

# Ep 02 Live Demo: compare low vs high voluntary/non-voluntary context switches on Linux
echo "=== 1. Inspect live system-wide context switches/sec (vmstat cs column) ==="
vmstat 1 3

echo ""
echo "=== 2. Busy CPU vs sleeping loop thread under task_struct ==="
python3 - <<'PY' &
import time
t0 = time.time()
while time.time() - t0 < 2.0:
    time.sleep(0.01)  # triggers voluntary context switches
PY
PID_SLEEP=$!

python3 - <<'PY' &
import time
t0 = time.time()
x = 0
while time.time() - t0 < 2.0:
    x += 1            # preempted by scheduler timer -> involuntary switches
PY
PID_CPU=$!

if command -v pidstat >/dev/null 2>&1; then
    pidstat -w -p "$PID_SLEEP,$PID_CPU" 1 1 || true
else
    grep -E 'voluntary_ctxt_switches|nonvoluntary_ctxt_switches' "/proc/$PID_SLEEP/status" "/proc/$PID_CPU/status"
fi
wait "$PID_SLEEP" "$PID_CPU" 2>/dev/null || true
