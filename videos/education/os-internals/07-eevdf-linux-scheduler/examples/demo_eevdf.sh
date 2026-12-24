#!/usr/bin/env bash
set -euo pipefail

# Ep 07 Live Demo: verify Linux 6.6+ EEVDF scheduler presence & latency attributes
echo "=== Kernel Version ==="
uname -r

echo ""
echo "=== Running Scheduler Policy Defaults ==="
chrt -p $$

if [[ -r /sys/kernel/debug/sched/features ]]; then
    echo ""
    echo "=== EEVDF Feature Flags (debugfs) ==="
    tr ' ' '\n' < /sys/kernel/debug/sched/features | grep -iE 'EEVDF|DELAY_ZERO|RUN_TO_PARITY' || true
else
    echo ""
    echo "Note: /sys/kernel/debug/sched/features requires root / mounted debugfs on Linux 6.6+."
fi
