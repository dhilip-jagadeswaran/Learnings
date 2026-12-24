#!/usr/bin/env python3
"""Show Python's PID, PPID, and the real binary loaded in TEXT (/proc/<pid>/exe on Linux)."""
import os
import sys
import time

print(f"PID={os.getpid()}  PPID={os.getppid()}")
print(f"sys.executable (program in TEXT): {sys.executable}")
print(f"__file__ (script loaded as data): {os.path.abspath(__file__)}")

exe_link = f"/proc/{os.getpid()}/exe"
if os.path.exists(exe_link):
    print(f"/proc/{os.getpid()}/exe -> {os.path.realpath(exe_link)}")

time.sleep(1)
