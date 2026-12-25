#!/usr/bin/env python3
from pathlib import Path
import re, subprocess, tempfile

base = Path(__file__).resolve().parent
cap_md = (base / "CAPTIONS-SEO.md").read_text(encoding="utf-8")
m = re.search(r"## 1\. Reel Post Caption\s*```text\s*(.*?)\s*```", cap_md, re.S)
if not m:
    raise SystemExit("Caption block not found")
tf = Path(tempfile.gettempdir()) / "te_caption.txt"
tf.write_text(m.group(1).strip() + "\n", encoding="utf-8")

LEARN_ROOT = next(p for p in Path(__file__).resolve().parents if (p / ".agents").is_dir())
cap_lint = LEARN_ROOT / ".agents" / "skills" / "instagram-viral-captions" / "scripts" / "caption_lint.py"
hook_lint = LEARN_ROOT / ".agents" / "skills" / "reel-hook-lab" / "scripts" / "hook_lint.py"

r1 = subprocess.run(["python", str(cap_lint), str(tf), "--keyword", "AI", "--term", "GPT-2", "--term", "Temperature", "--strict"])
r2 = subprocess.run(["python", str(hook_lint), "--text", m.group(1).splitlines()[0].strip(), "--keyword", "AI", "--payoff", "50,000,scores,word"])
raise SystemExit(1 if (r1.returncode or r2.returncode) else 0)
