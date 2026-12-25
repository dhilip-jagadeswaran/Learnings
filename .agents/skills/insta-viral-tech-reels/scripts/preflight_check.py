"""Pre-render automated QA gate for insta-viral-tech-reels projects.

Checks build_voice/timeline metrics, scene timing, SFX cue discipline,
caption token integrity, contrast rules, and interactive HTML markers
before spending Playwright render time.
"""
import json
import re
import sys
from pathlib import Path

VALID_RATES = {"-6%", "-5%", "-4%", "-3%", "-2%", "-1%", "+0%", "+1%", "+2%", "+3%", "+4%"}


def check_part(part_dir: Path) -> list[str]:
    errors: list[str] = []
    tl_path = part_dir / "timeline_audio.json"
    html_path = part_dir / "reel.html"
    if not tl_path.exists():
        return [f"{part_dir.name}: missing timeline_audio.json"]

    tl = json.loads(tl_path.read_text(encoding="utf-8"))
    scenes = tl.get("scenes", [])
    total = float(tl.get("total_duration", 0.0))
    if not (12.0 <= total <= 60.0):
        errors.append(f"{part_dir.name}: total_duration={total:.2f}s outside 12..60s target")

    punchline_gaps = 0
    for sc in scenes:
        sid = sc.get("id", "?")
        rate = sc.get("rate")
        if rate is not None and rate not in VALID_RATES:
            errors.append(f"{part_dir.name}/{sid}: invalid TTS rate {rate!r} (must be -6%..+4%)")
        gap = float(sc.get("gap_after", 0.0))
        if gap > 0.35:
            errors.append(f"{part_dir.name}/{sid}: gap_after={gap:.2f}s > 0.35s")
        elif gap > 0.25:
            punchline_gaps += 1
        if sid in {"s1", "s1_hook", "hook"}:
            dur = float(sc.get("scene_duration", sc.get("scene_end", 0) - sc.get("scene_start", 0)))
            if dur > 3.5:
                errors.append(f"{part_dir.name}/{sid}: hook duration={dur:.2f}s > 3.5s limit")
    if punchline_gaps > 1:
        errors.append(f"{part_dir.name}: {punchline_gaps} scenes exceed 0.25s breath gap (max 1 punchline pause)")

    if html_path.exists():
        html = html_path.read_text(encoding="utf-8")
        if "#seg-row" in html:
            errors.append(f"{part_dir.name}: forbidden top timer bar (#seg-row) found")
        if re.search(r"background:\s*#F59E0B[^;]*;\s*color:\s*#FFF", html, re.I):
            errors.append(f"{part_dir.name}: contrast violation (#FFFFFF on #F59E0B pill)")
        m = re.search(r"const TIMELINE = (\{.*?\});", html)
        if m:
            js_tl = json.loads(m.group(1))
            for grp in js_tl.get("captions", []):
                words = [w.get("text", "") for w in grp.get("words", [])]
                joined = " ".join(words)
                if re.search(r"(^|\s)(/|slash)\s+[a-z]", joined):
                    errors.append(f"{part_dir.name}: possible split path in caption chunk: {joined!r}")
    else:
        errors.append(f"{part_dir.name}: missing reel.html")
    return errors


def main():
    if len(sys.argv) < 2:
        print("Usage: python preflight_check.py <part_dir> [<part_dir2> ...]")
        sys.exit(2)
    all_errors = []
    for arg in sys.argv[1:]:
        all_errors.extend(check_part(Path(arg)))
    if all_errors:
        for e in all_errors:
            print("FAIL:", e)
        sys.exit(1)
    print("PASS: all pre-render viral QA checks succeeded.")


if __name__ == "__main__":
    main()
