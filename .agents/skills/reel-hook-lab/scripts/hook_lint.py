#!/usr/bin/env python3
"""hook_lint.py - deterministic scorer for Reel hook lines (first 3 seconds).

Scores a hook 0-100 from cheap, explainable checks:
  length (on-screen words / chars), keyword presence, specificity
  (numbers, proper nouns, commands), curiosity signals (question, colon,
  contrast, negation), cliche penalty, and payoff match.

Usage:
    python hook_lint.py --text "Your CPU has never seen a line of C." --keyword C
    python hook_lint.py --file hooks.txt --keyword gcc --payoff "compiler, ELF"
    python hook_lint.py --file hooks.txt --json
    python hook_lint.py --selftest

A hooks file contains one hook per non-empty line (optionally 'A: text').
Exit code 0 always unless a usage error (2).
"""

from __future__ import annotations

import argparse
import json
import re
import sys

CLICHES = [
    "in this video", "in today's video", "hey guys", "what's up guys",
    "welcome back", "let's dive in", "let's get started", "you won't believe",
    "mind blowing", "game changer", "secret nobody", "top 10", "must watch",
    "smash that", "like and subscribe", "without further ado",
]

SPECIFIC_RE = re.compile(r"\b(\d+|/\w|\.\w+|\w+\.\w+|\w+\(\)|\w+_\w+|\w+-\w+)\b")


def _words(text: str) -> list[str]:
    return [w for w in re.findall(r"[A-Za-z0-9_./#'\-$]+", text) if w]


def score_hook(text: str, keyword: str | None = None, payoff: list[str] | None = None) -> dict:
    text = (text or "").strip()
    low = text.lower()
    words = _words(text)
    nwords = len(words)
    checks: list[tuple[str, str, int]] = []  # (code, message, delta)

    score = 50

    # Length: short hooks win. <= 12 words ideal.
    if nwords == 0:
        checks.append(("EMPTY", "Hook is empty.", -50))
        return {"hook": text, "score": 0, "verdict": "FAIL", "checks": [{"code": c, "message": m, "delta": d} for c, m, d in checks]}
    if nwords <= 8:
        score += 8
        checks.append(("LENGTH_GOOD", f"{nwords} words - tight.", +8))
    elif nwords <= 12:
        score += 3
        checks.append(("LENGTH_OK", f"{nwords} words - acceptable, could tighten.", +3))
    else:
        score -= 8
        checks.append(("LENGTH_LONG", f"{nwords} words - over 12; the first line will be cut or skipped.", -8))
    if len(text) > 125:
        score -= 6
        checks.append(("OVER_FOLD", f"{len(text)} chars - over the ~125-char fold.", -6))

    # Keyword: the topic must be named.
    if keyword:
        if keyword.lower() in low:
            score += 10
            checks.append(("KEYWORD", f"Keyword '{keyword}' present.", +10))
        else:
            score -= 10
            checks.append(("KEYWORD_MISSING", f"Keyword '{keyword}' missing - the hook does not name its topic.", -10))

    # Specificity: numbers, paths, commands, dotted names.
    specs = sorted(set(SPECIFIC_RE.findall(text)))
    if specs:
        score += min(10, 4 * len(specs))
        checks.append(("SPECIFIC", "Concrete tokens: " + ", ".join(specs[:5]), min(10, 4 * len(specs))))
    else:
        checks.append(("GENERIC", "No numbers, commands, paths or exact names - add one.", 0))

    # Curiosity signals.
    if "?" in text:
        score += 5
        checks.append(("QUESTION", "Question hook - opens a loop.", +5))
    if ":" in text or "-" in text or "—" in text:
        score += 3
        checks.append(("CONTRAST", "Contrast/setup punctuation (':' or dash).", +3))
    if re.search(r"\b(never|not|isn't|aren't|doesn't|can't|wrong|myth|nobody)\b", low):
        score += 5
        checks.append(("NEGATION", "Misconception/negation turn.", +5))
    if re.search(r"\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b", low):
        score += 3
        checks.append(("NUMBER", "Number in the hook.", +3))

    # Cliche penalty.
    hits = [c for c in CLICHES if c in low]
    if hits:
        score -= 10 * len(hits)
        checks.append(("CLICHE", "Cliches: " + ", ".join(hits), -10 * len(hits)))

    # Payoff match.
    if payoff:
        found = [t for t in payoff if t and t.lower() in low]
        if found:
            score += min(8, 4 * len(found))
            checks.append(("PAYOFF", "Payoff terms in hook: " + ", ".join(found), min(8, 4 * len(found))))
        else:
            checks.append(("PAYOFF_UNLINKED", "None of the payoff terms appear - the hook may promise something else.", 0))

    # Shouting.
    caps = [w for w in words if len(w) >= 3 and w.isupper() and w.isalpha()]
    if len(caps) >= 3:
        score -= 5
        checks.append(("SHOUTING", "Many ALL-CAPS words: " + ", ".join(caps[:5]), -5))

    score = max(0, min(100, score))
    verdict = "STRONG" if score >= 80 else "OK" if score >= 60 else "WEAK"
    return {
        "hook": text,
        "score": score,
        "verdict": verdict,
        "words": nwords,
        "chars": len(text),
        "checks": [{"code": c, "message": m, "delta": d} for c, m, d in checks],
    }


def parse_hooks(path: str) -> list[str]:
    hooks = []
    with open(path, encoding="utf-8-sig") as fh:
        for line in fh:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            m = re.match(r"^[A-Za-z0-9]{1,3}\s*[:.)-]\s*(.+)$", line)
            hooks.append(m.group(1).strip() if m else line)
    return hooks


def render(rep: dict) -> str:
    lines = [f"[{rep['verdict']:>6}] {rep['score']:>3}/100  {rep['words']}w/{rep['chars']}c  {rep['hook']}"]
    for c in rep["checks"]:
        if c["delta"]:
            lines.append(f"          {c['code']:<16} {c['message']}")
    return "\n".join(lines)


def _selftest() -> int:
    good = score_hook("Your CPU has never seen a line of C.", keyword="C")
    bad = score_hook("Hey guys welcome back to another video about some cool stuff!", keyword="Linux")
    vague = score_hook("The secret nobody tells you about the kernel", keyword="kernel")
    assert good["score"] > bad["score"], (good["score"], bad["score"])
    assert good["score"] >= 60
    assert any(c["code"] == "CLICHE" for c in bad["checks"])
    assert vague["score"] < 80
    assert score_hook("")["score"] == 0
    json.dumps(good)
    print("selftest: 6/6 assertions passed")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="Score Reel hook lines 0-100.")
    p.add_argument("--text", help="One hook inline.")
    p.add_argument("--file", help="File with one hook per line.")
    p.add_argument("--keyword", help="Topic keyword the hook should name.")
    p.add_argument("--payoff", help="Comma-separated terms the video delivers.")
    p.add_argument("--json", action="store_true")
    p.add_argument("--selftest", action="store_true")
    args = p.parse_args(argv)

    if args.selftest:
        return _selftest()
    payoff = [t.strip() for t in (args.payoff or "").split(",") if t.strip()] or None

    if args.text and args.file:
        p.error("pass --text or --file, not both")
    if not args.text and not args.file:
        p.error("pass --text or --file (or --selftest)")

    hooks = [args.text] if args.text else parse_hooks(args.file)
    reps = [score_hook(h, keyword=args.keyword, payoff=payoff) for h in hooks]

    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    if args.json:
        print(json.dumps(reps, indent=2, ensure_ascii=True))
    else:
        for r in reps:
            print(render(r))
            print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
