#!/usr/bin/env python3
"""Fetch YouTube metadata, playlists, transcripts, and screenshots as JSON."""

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"
TIMEOUT_SEC = 15  # Network timeout for oEmbed/RSS requests


def fail(msg: str, code: int = 1) -> None:
    print(json.dumps({"error": msg}), file=sys.stderr)
    sys.exit(code)


def extract_playlist_id(target: str) -> str | None:
    if re.fullmatch(r"(PL|UU|LL|FL|OL)[A-Za-z0-9_-]{10,}", target):
        return target
    parsed = urllib.parse.urlparse(target)
    qs = urllib.parse.parse_qs(parsed.query)
    if "list" in qs and qs["list"]:
        return qs["list"][0]
    return None


def fetch_url(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
            return resp.read()
    except urllib.error.HTTPError as e:
        fail(f"HTTP {e.code} fetching {url}: {e.reason}", 1)
    except urllib.error.URLError as e:
        fail(f"Network error fetching {url}: {e.reason}", 1)


def cmd_meta(url: str, full: bool) -> None:
    if full:
        if not shutil.which("yt-dlp"):
            fail("yt-dlp is not installed (needed for --full). Install with: pipx install yt-dlp", 3)
        res = subprocess.run(
            ["yt-dlp", "--dump-single-json", "--skip-download", "--no-warnings", url],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            fail(res.stderr.strip() or "yt-dlp failed", 1)
        data = json.loads(res.stdout)
        print(json.dumps({
            "source": "yt-dlp",
            "id": data.get("id"),
            "title": data.get("title"),
            "channel": data.get("channel") or data.get("uploader"),
            "duration_sec": data.get("duration"),
            "upload_date": data.get("upload_date"),
            "view_count": data.get("view_count"),
            "webpage_url": data.get("webpage_url"),
            "chapters": data.get("chapters") or [],
            "description": data.get("description"),
        }, indent=2))
        return

    oembed_url = "https://www.youtube.com/oembed?" + urllib.parse.urlencode({
        "url": url,
        "format": "json",
    })
    raw = fetch_url(oembed_url)
    try:
        data = json.loads(raw.decode("utf-8"))
    except json.JSONDecodeError as e:
        fail(f"Invalid JSON from oEmbed: {e}", 1)
    print(json.dumps({
        "source": "oembed",
        "title": data.get("title"),
        "author_name": data.get("author_name"),
        "author_url": data.get("author_url"),
        "thumbnail_url": data.get("thumbnail_url"),
        "url": url,
    }, indent=2))


def cmd_playlist(target: str) -> None:
    plist_id = extract_playlist_id(target)
    if not plist_id:
        fail(f"Could not extract a YouTube playlist ID from: {target}", 2)

    if shutil.which("yt-dlp"):
        url = f"https://www.youtube.com/playlist?list={plist_id}"
        res = subprocess.run(
            ["yt-dlp", "--flat-playlist", "--dump-single-json", "--no-warnings", url],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            fail(res.stderr.strip() or "yt-dlp playlist fetch failed", 1)
        data = json.loads(res.stdout)
        entries = [
            {
                "index": i + 1,
                "id": e.get("id"),
                "title": e.get("title"),
                "duration_sec": e.get("duration"),
                "url": f"https://www.youtube.com/watch?v={e.get('id')}" if e.get("id") else e.get("url"),
            }
            for i, e in enumerate(data.get("entries") or [])
        ]
        print(json.dumps({
            "source": "yt-dlp",
            "playlist_id": plist_id,
            "title": data.get("title"),
            "count": len(entries),
            "entries": entries,
        }, indent=2))
        return

    rss_url = f"https://www.youtube.com/feeds/videos.xml?playlist_id={plist_id}"
    raw = fetch_url(rss_url)
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as e:
        fail(f"Failed to parse playlist RSS XML: {e}", 1)

    ns = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
    title_el = root.find("atom:title", ns)
    entries = []
    for i, entry in enumerate(root.findall("atom:entry", ns)):
        vid_el = entry.find("yt:videoId", ns)
        t_el = entry.find("atom:title", ns)
        pub_el = entry.find("atom:published", ns)
        vid = vid_el.text if vid_el is not None else None
        entries.append({
            "index": i + 1,
            "id": vid,
            "title": t_el.text if t_el is not None else None,
            "published": pub_el.text if pub_el is not None else None,
            "url": f"https://www.youtube.com/watch?v={vid}" if vid else None,
        })
    print(json.dumps({
        "source": "rss",
        "note": "RSS returns at most 15 items; install yt-dlp for full playlists.",
        "playlist_id": plist_id,
        "title": title_el.text if title_el is not None else None,
        "count": len(entries),
        "entries": entries,
    }, indent=2))


def clean_vtt(vtt_text: str, with_timestamps: bool = False) -> str:
    lines = []
    seen = set()
    cur_ts = ""
    for raw in vtt_text.splitlines():
        line = raw.strip()
        if not line or line.startswith(("WEBVTT", "Kind:", "Language:")):
            continue
        if "-->" in line:
            cur_ts = line.split("-->")[0].strip().split(".")[0]
            continue
        line = re.sub(r"<[^>]+>", "", line)
        if line and line not in seen:
            seen.add(line)
            lines.append(f"[{cur_ts}] {line}" if (with_timestamps and cur_ts) else line)
    return "\n".join(lines)


def cmd_transcript(url: str, lang: str, timestamps: bool) -> None:
    if not shutil.which("yt-dlp"):
        fail("yt-dlp is not installed (needed for transcripts). Install with: pipx install yt-dlp", 3)
    with tempfile.TemporaryDirectory() as tmpdir:
        out_tpl = str(Path(tmpdir) / "%(id)s.%(ext)s")
        res = subprocess.run(
            [
                "yt-dlp",
                "--skip-download",
                "--write-subs",
                "--write-auto-subs",
                "--sub-lang", lang,
                "--sub-format", "vtt",
                "-o", out_tpl,
                "--no-warnings",
                url,
            ],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            fail(res.stderr.strip() or "yt-dlp transcript fetch failed", 1)
        vtts = list(Path(tmpdir).glob("*.vtt"))
        if not vtts:
            fail(f"No '{lang}' subtitles or auto-captions available for {url}", 1)
        text = clean_vtt(vtts[0].read_text(encoding="utf-8", errors="replace"), with_timestamps=timestamps)
        print(json.dumps({
            "source": "yt-dlp",
            "url": url,
            "lang": lang,
            "transcript": text,
        }, indent=2))


def download_video(url: str, out_dir: str) -> str:
    # Video-only 1080p: frames need no audio, and the audio stream is what stalls downloads.
    if not shutil.which("yt-dlp"):
        fail("yt-dlp is not installed. Install with: pipx install yt-dlp", 3)
    dl = subprocess.run(
        [
            "yt-dlp",
            "-f", "bestvideo[height<=1080][ext=mp4]/bestvideo[height<=1080]/best[height<=1080]",
            "-o", str(Path(out_dir) / "video.%(ext)s"),
            "--no-warnings",
            url,
        ],
        capture_output=True,
        text=True,
    )
    if dl.returncode != 0:
        fail(dl.stderr.strip() or "yt-dlp video download failed", 1)
    videos = [p for p in Path(out_dir).glob("video.*") if not p.name.endswith(".part")]
    if not videos:
        fail("Downloaded video file not found", 1)
    return str(videos[0])


def cmd_download(url: str, out_dir: str) -> None:
    Path(out_dir).mkdir(parents=True, exist_ok=True)
    print(json.dumps({"url": url, "video": download_video(url, out_dir)}, indent=2))


def cmd_screenshots(url: str, out_dir: str, timestamps: str | None, scene_threshold: float, max_frames: int, interval: int | None = None, video: str | None = None) -> None:
    if not shutil.which("ffmpeg"):
        fail("ffmpeg is not installed. Install with: sudo apt install ffmpeg", 3)
    if video and not Path(video).is_file():
        fail(f"--video file not found: {video}", 2)

    dest = Path(out_dir)
    dest.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmpdir:
        vpath = video or download_video(url, tmpdir)

        saved = []
        if timestamps:
            for ts in [t.strip() for t in timestamps.split(",") if t.strip()]:
                safe_ts = ts.replace(":", "-")
                out_png = dest / f"frame_{safe_ts}.png"
                ff = subprocess.run(
                    ["ffmpeg", "-y", "-ss", ts, "-i", vpath, "-frames:v", "1", "-q:v", "2", str(out_png)],
                    capture_output=True,
                    text=True,
                )
                if ff.returncode == 0 and out_png.exists():
                    saved.append({"timestamp": ts, "path": str(out_png)})
        elif interval:
            pattern = str(dest / "int_%03d.png")
            ff = subprocess.run(
                [
                    "ffmpeg", "-y", "-i", vpath,
                    "-vf", f"fps=1/{interval}",
                    "-frames:v", str(max_frames),
                    pattern,
                ],
                capture_output=True,
                text=True,
            )
            if ff.returncode != 0:
                fail(ff.stderr.strip() or "ffmpeg interval extraction failed", 1)
            for idx, p in enumerate(sorted(dest.glob("int_*.png"))):
                sec = idx * interval
                ts = f"{sec // 60:02d}:{sec % 60:02d}"
                saved.append({"timestamp": ts, "path": str(p)})
        else:
            pattern = str(dest / "scene_%03d.png")
            ff = subprocess.run(
                [
                    "ffmpeg", "-y", "-i", vpath,
                    "-vf", f"select='gt(scene,{scene_threshold})'",
                    "-vsync", "vfr",
                    "-frames:v", str(max_frames),
                    pattern,
                ],
                capture_output=True,
                text=True,
            )
            if ff.returncode != 0:
                fail(ff.stderr.strip() or "ffmpeg scene extraction failed", 1)
            for p in sorted(dest.glob("scene_*.png")):
                saved.append({"path": str(p)})

        print(json.dumps({
            "source": "yt-dlp+ffmpeg",
            "url": url,
            "count": len(saved),
            "frames": saved,
        }, indent=2))


REQUIRED_SECTIONS = ["tl;dr", "gotchas", "practice"]
REQUIRED_HEADER = ["**video:**", "**channel:**", "**duration:**", "**topics:**"]


def png_height(path: Path) -> int:
    with open(path, "rb") as f:
        head = f.read(24)
    return int.from_bytes(head[20:24], "big") if head[:8] == b"\x89PNG\r\n\x1a\n" else 0


def cmd_check(notes_dir: str) -> None:
    root = Path(notes_dir)
    md_path = root / "notes.md"
    if not md_path.is_file():
        fail(f"notes.md not found in {notes_dir}", 2)
    md = md_path.read_text(encoding="utf-8")
    lower = md.lower()
    head = lower.split("\n## ", 1)[0]  # header = everything before the first section
    problems, warnings = [], []
    problems += [f"missing header field: {h}" for h in REQUIRED_HEADER if h not in head]
    if not re.search(r"\*\*video:\*\* \[[^\]]+\]\(https://(www\.youtube\.com/watch\?v=|youtu\.be/)[\w-]+[^)]*\)", head):
        problems.append("header Video must be a link: - **Video:** [Title](https://www.youtube.com/watch?v=ID)")
    problems += [f"missing section: {s}" for s in REQUIRED_SECTIONS if not re.search(rf"^#+ .*{re.escape(s)}", lower, re.M)]
    refs = set(re.findall(r"!\[[^\]]*\]\(\./(images/[^)\s]+)\)", md))
    problems += [f"image referenced but missing: {r}" for r in sorted(refs) if not (root / r).is_file()]
    images = sorted((root / "images").glob("*.png")) if (root / "images").is_dir() else []
    problems += [f"image not referenced (orphan): images/{p.name}" for p in images if f"images/{p.name}" not in refs]
    warnings += [f"low-res image ({png_height(p)}p, want 1080p): images/{p.name}" for p in images if 0 < png_height(p) < 1080]
    pdf = root / "notes.pdf"
    if pdf.exists():
        newest = max([md_path.stat().st_mtime] + [p.stat().st_mtime for p in images])
        if pdf.stat().st_mtime < newest:
            problems.append("notes.pdf is older than notes.md or an image: rebuild it")
    print(json.dumps({"dir": str(root), "images": len(images), "problems": problems, "warnings": warnings}, indent=2))
    if problems:
        sys.exit(1)


def cmd_pdf(notes_dir: str) -> None:
    chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
    if not chrome:
        fail("google-chrome/chromium is not installed", 3)
    try:
        import markdown
    except ImportError:
        fail("python markdown is not installed. Install with: pip install markdown", 3)
    root = Path(notes_dir).resolve()
    body = markdown.markdown((root / "notes.md").read_text(encoding="utf-8"), extensions=["tables", "fenced_code"])
    css = ("body{font-family:sans-serif;max-width:900px;margin:auto;line-height:1.5}"
           "img{max-width:100%}pre{background:#f4f4f4;padding:8px;overflow-x:auto}"
           "table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px}")
    html_path = root / ".notes_print.html"  # inside the folder so ./images resolves
    html_path.write_text(f"<html><head><meta charset='utf-8'><style>{css}</style></head><body>{body}</body></html>", encoding="utf-8")
    try:
        run = subprocess.run(
            [chrome, "--headless", "--no-pdf-header-footer", f"--print-to-pdf={root / 'notes.pdf'}", html_path.as_uri()],
            capture_output=True, text=True,
        )
    finally:
        html_path.unlink(missing_ok=True)
    if run.returncode != 0 or not (root / "notes.pdf").exists():
        fail(run.stderr.strip() or "chrome PDF print failed", 1)
    print(json.dumps({"pdf": str(root / "notes.pdf")}, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser(description="YouTube metadata, playlist, transcript, and screenshot helper.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_meta = sub.add_parser("meta", help="Fetch video metadata")
    p_meta.add_argument("url", help="YouTube video URL")
    p_meta.add_argument("--full", action="store_true", help="Use yt-dlp for full metadata & chapters")

    p_pl = sub.add_parser("playlist", help="Fetch playlist entries")
    p_pl.add_argument("target", help="YouTube playlist URL or ID")

    p_tr = sub.add_parser("transcript", help="Fetch video subtitles/transcript (requires yt-dlp)")
    p_tr.add_argument("url", help="YouTube video URL")
    p_tr.add_argument("--lang", default="en", help="Subtitle language code (default: en)")
    p_tr.add_argument("--timestamps", action="store_true", help="Include [HH:MM:SS] timestamps")

    p_sc = sub.add_parser("screenshots", help="Extract screenshots from video (requires yt-dlp + ffmpeg)")
    p_sc.add_argument("url", help="YouTube video URL")
    p_sc.add_argument("--out-dir", required=True, help="Directory to save PNG screenshots")
    p_sc.add_argument("--timestamps", help="Comma-separated timestamps (e.g. 00:45,03:10)")
    p_sc.add_argument("--interval", type=int, help="Extract one frame every N seconds")
    p_sc.add_argument("--scene-threshold", type=float, default=0.35, help="Scene detection threshold (default: 0.35)")
    p_sc.add_argument("--max-frames", type=int, default=12, help="Max frames for scene/interval mode (default: 12)")
    p_sc.add_argument("--video", help="Local video file from `download` (skips re-downloading)")

    p_dl = sub.add_parser("download", help="Download the video once (1080p, video-only) for repeated frame extraction")
    p_dl.add_argument("url", help="YouTube video URL")
    p_dl.add_argument("--out-dir", required=True, help="Scratch directory for video.mp4")

    p_ck = sub.add_parser("check", help="Check a notes folder: sections, image refs/orphans, resolution, stale PDF")
    p_ck.add_argument("notes_dir", help="Folder containing notes.md and images/")

    p_pdf = sub.add_parser("pdf", help="Build notes.pdf from notes.md (paths with spaces are fine)")
    p_pdf.add_argument("notes_dir", help="Folder containing notes.md and images/")

    args = parser.parse_args()
    if args.cmd == "meta":
        cmd_meta(args.url, args.full)
    elif args.cmd == "playlist":
        cmd_playlist(args.target)
    elif args.cmd == "transcript":
        cmd_transcript(args.url, args.lang, args.timestamps)
    elif args.cmd == "screenshots":
        cmd_screenshots(args.url, args.out_dir, args.timestamps, args.scene_threshold, args.max_frames, args.interval, args.video)
    elif args.cmd == "download":
        cmd_download(args.url, args.out_dir)
    elif args.cmd == "check":
        cmd_check(args.notes_dir)
    elif args.cmd == "pdf":
        cmd_pdf(args.notes_dir)


if __name__ == "__main__":
    main()
