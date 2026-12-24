#!/usr/bin/env python3
"""Ep 06 Live Demo: show OS threads created via clone() under 1 parent PID via ps -L."""
import os
import subprocess
import threading
import time

stop = threading.Event()
def worker():
    stop.wait(5)

threads = [threading.Thread(target=worker, daemon=True) for _ in range(4)]
for t in threads:
    t.start()

pid = os.getpid()
print(f"Main PID={pid} spawned 4 threads (shared HEAP, separate stacks):")
out = subprocess.check_output(["ps", "-o", "pid,spid,nlwp,comm", "-L", "-p", str(pid)], text=True)
print(out)
stop.set()
for t in threads:
    t.join()
