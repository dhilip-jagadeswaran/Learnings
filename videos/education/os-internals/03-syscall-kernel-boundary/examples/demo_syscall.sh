#!/usr/bin/env bash
set -euo pipefail

# Ep 03 Live Demo: watch User Mode -> Kernel Mode (SYSCALL) crossings live with strace
if command -v strace >/dev/null 2>&1; then
    echo "=== 1. Syscall time & call counts for ls ==="
    strace -c ls /tmp >/dev/null
    echo ""
    echo "=== 2. Trace exact read/write/openat crossings ==="
    { strace -e trace=openat,read,write ls /tmp 2>&1 || true; } | head -n 12
else
    echo "Install strace (apt install strace) to inspect Ring 3 -> Ring 0 entry_SYSCALL_64 crossings."
    cat /proc/self/status | grep -E 'Vm|ctxt'
fi
