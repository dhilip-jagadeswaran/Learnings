#!/usr/bin/env python3
"""Cross-platform (Linux/macOS/Windows) project scaffolder & intermediate cleaner, finish gate."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
SKILLS = BASE.parent / ".agents/skills"
GATE = "QA-GATE.json"


def scaffold(track: str, slug: str) -> None:
    proj = BASE / track / slug
    for sub in (
        "notes",
        "scripts",
        "scripts/_tmp/raw_capture",
        "scripts/_tmp/audio",
        "scripts/_tmp/frames",
        "scripts/_tmp/preview",
        "video",
    ):
        (proj / sub).mkdir(parents=True, exist_ok=True)
    dl = proj / "DRIVE-LINK.txt"
    if not dl.exists():
        dl.write_text(
            f"Project: {track}/{slug}\n"
            "Drive Folder: <pending gdrive upload>\n"
            "Account: thelinux.dev1804@gmail.com\n",
            encoding="utf-8",
        )
    print(f"Scaffolded {track}/{slug} at {proj}")


def _run(cmd: list) -> subprocess.CompletedProcess:
    return subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding="utf-8", errors="replace")


def _sha(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _field(text: str, name: str) -> str:
    m = re.search(rf"^{name}:[ \t]*(\S.*)$", text, re.M)
    return m.group(1).strip() if m else ""


def check_hook(script: str) -> list[str]:
    hook, keyword = _field(script, "LOCKED-HOOK"), _field(script, "HOOK-KEYWORD")
    if not hook or not keyword:
        return ["REEL-SCRIPT.md needs LOCKED-HOOK: and HOOK-KEYWORD: lines"]
    out = []
    lint = _run([sys.executable, SKILLS / "reel-hook-lab/scripts/hook_lint.py", "--text", hook, "--keyword", keyword,
                 "--payoff", _field(script, "HOOK-PAYOFF"), "--json"])
    rate = _run([sys.executable, SKILLS / "reel-hook-lab/scripts/hookscore.py", "--hook", hook, "--json"])
    for name, res, floor in (("hook_lint", lint, 85), ("hookscore", rate, 65)):
        try:
            data = json.loads(res.stdout)
            score = (data[0] if isinstance(data, list) else data)["score"]
        except (ValueError, LookupError):
            out.append(f"{name} did not run: {(res.stderr or res.stdout).strip()[-200:]}")
            continue
        if score < floor:
            out.append(f"{name} {score} < {floor}: {hook!r}")
    return out


def check_caption(captions: str, script: str) -> list[str]:
    m = re.search(r"^## [^\n]*caption[^\n]*\n(?:(?!## |```)[^\n]*\n)*```\w*\n(.*?)^```", captions, re.M | re.S | re.I)
    keyword = _field(script, "CTA-KEYWORD")
    if not m:
        return ["CAPTIONS-SEO.md needs a fenced caption under a '## ... Caption' heading"]
    if not keyword:
        return ["REEL-SCRIPT.md needs a CTA-KEYWORD: line"]
    res = _run([sys.executable, SKILLS / "instagram-viral-captions/scripts/caption_lint.py", "--text", m.group(1).strip(),
                "--keyword", keyword, "--style", _field(script, "CAPTION-STYLE") or "learning-series", "--strict"])
    return [] if res.returncode == 0 else ["caption_lint --strict failed:\n" + (res.stdout + res.stderr).strip()]


def check_render(proj: Path, mp4: Path) -> list[str]:
    out = []
    probe = _run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", mp4])
    info = json.loads(probe.stdout or "{}")
    streams = info.get("streams", [])
    want = {
        "video": {"codec_name": "h264", "width": 1080, "height": 1920, "pix_fmt": "yuv420p", "color_space": "bt709",
                  "color_range": "tv", "r_frame_rate": "30/1"},
        "audio": {"codec_name": "aac", "sample_rate": "48000", "channels": 2},
    }
    for kind, spec in want.items():
        stream = next((s for s in streams if s.get("codec_type") == kind), None)
        if stream is None:
            out.append(f"no readable {kind} stream in {mp4.name}")
            continue
        out += [f"{kind} {k} is {stream.get(k)}, want {v}" for k, v in spec.items() if stream.get(k) != v]
    if out:
        return out
    scan = _run(["ffmpeg", "-hide_banner", "-nostats", "-i", mp4, "-vf", "blackdetect=d=0.5",
                 "-af", "silencedetect=n=-50dB:d=1.5,ebur128=peak=true", "-progress", "pipe:1", "-f", "null", "-"])
    log = scan.stderr
    loud = re.findall(r"^\s+I:\s+(\S+) LUFS", log, re.M)
    peak = re.findall(r"^\s+Peak:\s+(\S+) dBFS", log, re.M)
    if scan.returncode or not loud or not peak:
        return [f"{mp4.name} does not decode cleanly: {log.strip()[-200:]}"]
    decoded = int((re.findall(r"^out_time_us=(\d+)", scan.stdout, re.M) or ["0"])[-1]) / 1e6
    if decoded < float(info["format"]["duration"]) - 0.5:
        out.append(f"file is cut off: only {decoded:.1f}s of {float(info['format']['duration']):.1f}s decodes")
    # "not <=" so a nan reading fails too
    if not abs(float(loud[-1]) + 14) <= 0.25:
        out.append(f"loudness {loud[-1]} LUFS, want -14.0 +/- 0.2")
    if not float(peak[-1]) <= -1.0:
        out.append(f"true peak {peak[-1]} dBFS, want <= -1.0")
    out += [f"black screen from {t}s" for t in re.findall(r"black_start:(\S+)", log)]
    out += [f"silence from {t}s" for t in re.findall(r"silence_start: (\S+)", log)]
    covers = [_run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", c]).stdout.strip()
              for c in (proj / "video").glob("*Cover*.png")]
    if "1080,1920" not in covers:
        out.append("no 1080x1920 *Cover*.png in video/")
    timelines = [p for p in (proj / "scripts").rglob("timeline_audio.json") if "node_modules" not in p.parts]
    for tl in timelines:
        res = _run([sys.executable, SKILLS / "insta-viral-tech-reels/scripts/preflight_check.py", tl.parent])
        if res.returncode:
            out.append((res.stdout + res.stderr).strip())
    if not timelines:
        print("SKIP  preflight_check.py (no timeline_audio.json; the finished MP4 was checked instead)")
    return out


def check(track: str, slug: str, video: str | None) -> None:
    """Finish gate: records a pass in QA-GATE.json, tied to the exact files checked."""
    proj = BASE / track / slug
    gate = proj / GATE
    gate.unlink(missing_ok=True)
    mp4s = [proj / "video" / video] if video else sorted((proj / "video").glob("*.mp4"))
    if len(mp4s) != 1 or not mp4s[0].is_file():
        raise SystemExit(f"NOT FINISHED: need exactly one MP4 in {proj / 'video'} "
                         f"(found {[p.name for p in mp4s if p.is_file()]}); pick one with --video <name>")
    files = {n: proj / n for n in ("REEL-SCRIPT.md", "CAPTIONS-SEO.md")}
    missing = [n for n, p in files.items() if not p.is_file()]
    if missing:
        raise SystemExit(f"NOT FINISHED: missing {', '.join(missing)}")
    files[f"video/{mp4s[0].name}"] = mp4s[0]
    hashes = {n: _sha(p) for n, p in files.items()}
    script = files["REEL-SCRIPT.md"].read_text(encoding="utf-8")
    captions = files["CAPTIONS-SEO.md"].read_text(encoding="utf-8")
    failed = False
    for name, errors in (("hook", check_hook(script)), ("caption", check_caption(captions, script)),
                         ("render", check_render(proj, mp4s[0]))):
        print(f"{'FAIL' if errors else 'PASS'}  {name}")
        for e in errors:
            print(f"      - {e}")
        failed = failed or bool(errors)
    if failed:
        raise SystemExit(f"NOT FINISHED: {track}/{slug}")
    gate.write_text(json.dumps({"passed": hashes}, indent=2) + "\n", encoding="utf-8")
    print(f"FINISH GATE PASSED: {track}/{slug} ({mp4s[0].name})")


def gate_problem(proj: Path) -> str:
    try:
        passed = json.loads((proj / GATE).read_text(encoding="utf-8"))["passed"]
    except (OSError, ValueError, LookupError):
        return "the finish gate has not passed"
    for name, digest in passed.items():
        path = proj / name
        if not path.is_file():
            if name.startswith("video/"):  # already moved to Drive
                continue
            return f"{name} is missing"
        if _sha(path) != digest:
            return f"{name} changed after the finish gate passed"
    return ""


def clean(track: str, slug: str, dry_run: bool = False, force: bool = False) -> None:
    proj = BASE / track / slug
    if not proj.is_dir():
        raise SystemExit(f"Video folder not found: {proj}")
    problem = gate_problem(proj)
    if problem and not (dry_run or force):
        raise SystemExit(f"Refusing to clean {track}/{slug}: {problem}. Run: video_tool.py check {slug} --track {track}")
    for rel in ("scripts/_tmp", "scripts/build", "build", "raw_capture", "video/build"):
        target = proj / rel
        if target.exists():
            if dry_run:
                print(f"[WhatIf] Would remove {target}")
            else:
                shutil.rmtree(target)
                print(f"Removed {target}")
    for f in list(proj.rglob("*.wav")) + list(proj.rglob("tts_*.mp3")):
        if dry_run:
            print(f"[WhatIf] Would remove {f}")
        else:
            f.unlink()
            print(f"Removed {f}")
    print(f"Cleanup complete for {track}/{slug}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["new", "check", "clean"])
    ap.add_argument("slug")
    ap.add_argument("--track", choices=["education", "viral"], default="education")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--video", help="check: MP4 name in video/ when there are several")
    ap.add_argument("--force", action="store_true", help="clean without a passed gate; only when the user asks for it")
    args = ap.parse_args()
    if args.action == "new":
        scaffold(args.track, args.slug)
    elif args.action == "check":
        check(args.track, args.slug, args.video)
    else:
        clean(args.track, args.slug, dry_run=args.dry_run, force=args.force)
