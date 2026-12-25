#!/usr/bin/env python3
"""Validate linux-rescue-ssd-wipe hooks and caption cleanly against @thelinux.dev skills."""
from pathlib import Path
import re
import subprocess
import tempfile

BASE = Path(__file__).resolve().parent
cap_md = (BASE / "CAPTIONS-SEO.md").read_text(encoding="utf-8")
m = re.search(r"## 2\. Reel Caption.*?```text\s*(.*?)\s*```", cap_md, re.S)
if not m:
    raise SystemExit("ERROR: Could not extract Reel Caption from CAPTIONS-SEO.md")

cap_txt = Path(tempfile.gettempdir()) / "rescue_caption_check.txt"
cap_txt.write_text(m.group(1).strip() + "\n", encoding="utf-8")

LEARN_ROOT = next(p for p in Path(__file__).resolve().parents if (p / ".agents").is_dir())
cap_lint = LEARN_ROOT / ".agents" / "skills" / "instagram-viral-captions" / "scripts" / "caption_lint.py"
hook_lint = LEARN_ROOT / ".agents" / "skills" / "reel-hook-lab" / "scripts" / "hook_lint.py"

r1 = subprocess.run([
    "python", str(cap_lint), str(cap_txt),
    "--term", "Linux", "--term", "wipefs", "--strict"
])
r2 = subprocess.run([
    "python", str(hook_lint),
    "--text", m.group(1).splitlines()[0].strip(),
    "--keyword", "Linux", "--payoff", "USB,BSOD"
])
raise SystemExit(1 if (r1.returncode or r2.returncode) else 0)
