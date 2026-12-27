#!/usr/bin/env python3
"""caption_lint.py - deterministic pre-publish lint for Instagram Reel captions.

Checks a caption against the platform limits and the @thelinux.dev caption
system: character budget, first-fold hook, CTA keyword, handle, hashtag count
and hygiene, markdown artifacts, and shouting/emoji noise.

Usage:
    python caption_lint.py caption.txt
    python caption_lint.py --text "caption text ..." --keyword BYTES --term gcc
    python caption_lint.py caption.txt --json
    python caption_lint.py --selftest

Exit codes:
    0  no errors (warnings allowed unless --strict)
    1  at least one error (or a warning with --strict)
    2  usage / file error
"""

from __future__ import annotations

import argparse
import json
import re
import sys

# ---------------------------------------------------------------------------
# Platform + policy constants (keep in sync with references/hashtag-system.md)
# ---------------------------------------------------------------------------

CAPTION_HARD_LIMIT = 2200        # Instagram caption character limit
HASHTAG_PLATFORM_MAX = 30        # Instagram hashtags per post (historic cap)
DEFAULT_MAX_HASHTAGS = 5         # @thelinux.dev policy: 5 focused tags
DEFAULT_MIN_HASHTAGS = 3         # fewer than 3 = under-tagged
DEFAULT_FOLD = 125               # characters visible before "... more" in feed
DEFAULT_HANDLE = "@thelinux.dev"

# Engagement-bait or generic hype tags we never use. They add no topical
# signal and can make the account look like a spam farm.
HYGIENE_BLOCKLIST = {
    "followforfollow", "followforfollowback", "follow4follow", "f4f",
    "likeforlike", "like4like", "l4l", "followme", "followalways",
    "followback", "followtrain", "teamfollowback", "instafollow",
    "likeback", "liketeam", "gainwithme", "fyp", "foryou", "foryoupage",
    "viral", "viralvideos", "explorepage", "exploremore", "trending",
    "instagood", "instadaily", "photooftheday", "reelsinstagram",
    "reelitfeelit", "reelsvideo", "instalike", "comment4comment",
}

HASHTAG_RE = re.compile(r"(?<![\w&/#])#([A-Za-z0-9_]+)")
EMOJI_RE = re.compile(
    "["
    "\U0001F000-\U0001FAFF"
    "\U00002600-\U000027BF"
    "\U0001F1E6-\U0001F1FF"
    "\U00002190-\U000021FF"
    "\U00002B00-\U00002BFF"
    "\U0000FE0F"
    "\U0000200D"
    "]"
)
FOLD_BREAK_RE = re.compile(r"[\n\r]")


def _is_emoji(ch: str) -> bool:
    return bool(EMOJI_RE.fullmatch(ch))


def extract_hashtags(text: str) -> list[str]:
    return [m.group(1) for m in HASHTAG_RE.finditer(text)]


def split_inline_hashtags(text: str) -> tuple[list[str], list[str]]:
    """Return (tag_block, inline_tags).

    Instagram turns every #token into a hashtag link, including code directives
    such as #include. A dedicated tag-only line (whether at the very bottom or
    immediately above a short sign-off like 'Follow @handle for more.') is a
    tag block; every #token inside prose lines is "inline" and still counts
    toward the caption's hashtag total.
    """
    lines = text.splitlines()
    block_lines: set[int] = set()
    for idx in range(len(lines) - 1, -1, -1):
        ln = lines[idx].strip()
        if not ln:
            continue
        rest = HASHTAG_RE.sub("", ln)
        if HASHTAG_RE.search(ln) and not re.sub(r"[\s,]+", "", rest):
            block_lines.add(idx)
            break
        # Allow one trailing sign-off line (e.g. "Follow @handle for more.")
        # below a dedicated hashtag block line.
        if idx == len(lines) - 1 or all(not lines[j].strip() for j in range(idx + 1, len(lines))):
            continue
        break
    if not block_lines and lines:
        # Check second-to-last non-empty line if last non-empty line is a follow/CTA sign-off.
        non_empty = [i for i, l in enumerate(lines) if l.strip()]
        if len(non_empty) >= 2:
            last_ln = lines[non_empty[-1]].strip().lower()
            if "follow" in last_ln or "@" in last_ln:
                cand = non_empty[-2]
                ln = lines[cand].strip()
                rest = HASHTAG_RE.sub("", ln)
                if HASHTAG_RE.search(ln) and not re.sub(r"[\s,]+", "", rest):
                    block_lines.add(cand)
    tags_all = [(m.group(1), m.start()) for m in HASHTAG_RE.finditer(text)]
    if not block_lines:
        return [], [t for t, _ in tags_all]
    line_ranges: list[tuple[int, int]] = []
    pos = 0
    for idx, ln in enumerate(lines):
        end = pos + len(ln)
        if idx in block_lines:
            line_ranges.append((pos, end))
        pos = end + 1
    block: list[str] = []
    inline: list[str] = []
    for tag, mpos in tags_all:
        if any(a <= mpos <= b for a, b in line_ranges):
            block.append(tag)
        else:
            inline.append(tag)
    return block, inline


def count_emoji(text: str) -> int:
    return sum(1 for ch in text if EMOJI_RE.fullmatch(ch) and ch not in ("\u200d", "\ufe0f"))


def lint_caption(
    text: str,
    *,
    keyword: str | None = None,
    terms: list[str] | None = None,
    handle: str | None = DEFAULT_HANDLE,
    max_hashtags: int = DEFAULT_MAX_HASHTAGS,
    min_hashtags: int = DEFAULT_MIN_HASHTAGS,
    fold: int = DEFAULT_FOLD,
    style: str = "learning-series",
    strict: bool = False,
) -> dict:
    """Lint a caption and return a structured report."""
    errors: list[tuple[str, str]] = []
    warnings: list[tuple[str, str]] = []
    info: dict = {}

    text = (text or "").strip()
    if not text:
        errors.append(("EMPTY", "Caption is empty."))
        return _report(text, errors, warnings, info, strict)

    # -- Basic shape --------------------------------------------------------
    lines = text.splitlines()
    first_line = lines[0].strip()
    first_block = FOLD_BREAK_RE.split(text, maxsplit=1)[0].strip()
    fold_text = text[:fold]
    hashtags = extract_hashtags(text)
    tag_block, inline_tags = split_inline_hashtags(text)
    info.update(
        {
            "characters": len(text),
            "character_limit": CAPTION_HARD_LIMIT,
            "first_line_chars": len(first_line),
            "first_block_chars": len(first_block),
            "fold_chars": fold,
            "fold_preview": fold_text + ("..." if len(text) > fold else ""),
            "lines": len(lines),
            "words": len(text.split()),
            "hashtag_count": len(hashtags),
            "hashtags": hashtags,
            "tag_block": tag_block,
            "inline_hashtags": inline_tags,
            "emoji_count": count_emoji(text),
        }
    )

    # -- Platform hard limits ----------------------------------------------
    if len(text) > CAPTION_HARD_LIMIT:
        errors.append(
            (
                "CAPTION_TOO_LONG",
                f"{len(text)} characters exceeds the {CAPTION_HARD_LIMIT}-character Instagram caption limit by {len(text) - CAPTION_HARD_LIMIT}.",
            )
        )
    elif len(text) > int(CAPTION_HARD_LIMIT * 0.9):
        warnings.append(
            (
                "CAPTION_NEAR_LIMIT",
                f"{len(text)} characters is within 10% of the {CAPTION_HARD_LIMIT}-character limit; trim before publishing.",
            )
        )

    if len(hashtags) > HASHTAG_PLATFORM_MAX:
        errors.append(
            (
                "HASHTAG_PLATFORM_MAX",
                f"{len(hashtags)} hashtags exceeds Instagram's {HASHTAG_PLATFORM_MAX}-hashtag ceiling.",
            )
        )

    # -- First fold / hook --------------------------------------------------
    if len(first_line) > fold:
        warnings.append(
            (
                "FIRST_LINE_OVER_FOLD",
                f"First line is {len(first_line)} chars; only ~{fold} show before '... more'. Put the hook and primary term inside the first {fold} chars.",
            )
        )
    if len(first_block) > fold and len(first_line) <= fold:
        warnings.append(
            (
                "FIRST_BLOCK_OVER_FOLD",
                f"The opening paragraph is {len(first_block)} chars and will be cut at '... more' (fold ~{fold}).",
            )
        )
    if len(first_line.split()) > 14:
        warnings.append(
            (
                "LONG_FIRST_LINE",
                f"First line has {len(first_line.split())} words; short hooks (<= 12-14 words) are easier to read at a glance.",
            )
        )
    # Shouting: all-caps words in the first line.
    alpha_words = [w for w in re.findall(r"[A-Za-z]{2,}", first_line)]
    caps_words = [w for w in alpha_words if w.isupper()]
    if len(alpha_words) >= 4 and len(caps_words) / len(alpha_words) > 0.5:
        warnings.append(
            (
                "SHOUTING_FIRST_LINE",
                "Most words in the first line are ALL CAPS; use one emphasis word instead of shouting.",
            )
        )

    # -- Search terms (Instagram search / keywords) -------------------------
    for term in terms or []:
        t = term.strip()
        if not t:
            continue
        if t.lower() not in text.lower():
            warnings.append(
                ("TERM_MISSING", f"Search term '{t}' does not appear in the caption.")
            )
        elif t.lower() not in fold_text.lower():
            warnings.append(
                (
                    "TERM_NOT_IN_FOLD",
                    f"Search term '{t}' appears only after the first {fold} chars; if it is the main topic, name it in the hook.",
                )
            )

    # -- CTA keyword + handle ----------------------------------------------
    lower = text.lower()
    if keyword:
        kw = keyword.strip()
        kw_re = re.compile(r"(?<!\w)" + re.escape(kw) + r"(?!\w)")
        kw_matches = list(kw_re.finditer(text))
        if not kw_matches:
            hint = ""
            if kw.lower() in lower:
                hint = " (found only in different letter case; the CTA keyword is case-sensitive)"
            errors.append(
                (
                    "CTA_KEYWORD_MISSING",
                    f"CTA keyword \"{kw}\" is not in the caption{hint}. The caption, on-screen end card and auto-DM trigger must match exactly.",
                )
            )
        else:
            # At least one occurrence must sit in a line that also says "comment".
            asked = any(
                "comment" in (text.splitlines()[text.count("\n", 0, m.start())].lower())
                for m in kw_matches
            )
            if not asked:
                warnings.append(
                    (
                        "CTA_VERB_MISSING",
                        f"Keyword \"{kw}\" is present but no line pairs it with 'comment'; write: Comment \"{kw}\" ...",
                    )
                )
        if len(kw_matches) > 5:
            warnings.append(
                (
                    "KEYWORD_STUFFING",
                    f"CTA keyword \"{kw}\" repeats more than 5 times; keep the ask visible but not spammy.",
                )
            )
    elif style == "learning-series":
        if "comment" in lower and not re.search(r"comment\s+[\"'\u201c\u201d']?[A-Z0-9_-]{3,}", text, re.I):
            warnings.append(
                (
                    "CTA_KEYWORD_UNCHECKED",
                    "Caption asks for a comment but no keyword was verified. Pass --keyword <KEYWORD> to lint it.",
                )
            )

    if handle:
        if handle.lower() not in lower:
            warnings.append(
                ("HANDLE_MISSING", f"Handle {handle} is not in the caption; include it with the follow ask.")
            )
        if "follow" not in lower:
            warnings.append(
                ("FOLLOW_ASK_MISSING", f"No 'follow' ask next to {handle}; the end card promises it.")
            )

    # -- Hashtags -----------------------------------------------------------
    n = len(hashtags)
    if inline_tags:
        warnings.append(
            (
                "INLINE_HASH_TOKEN",
                "Inline #tokens render as clickable hashtags and count toward the total: "
                + ", ".join("#" + t for t in inline_tags)
                + ". Write code directives as 'include directive' / 'define macro' instead.",
            )
        )
    if n == 0:
        if style != "copy-paste-utility":
            warnings.append(
                ("NO_HASHTAGS", "No hashtags found; add the 3-5 tag set from the kit (topic + niche + brand).")
            )
    else:
        if n > max_hashtags:
            errors.append(
                (
                    "HASHTAG_POLICY_MAX",
                    f"{n} hashtags exceeds the @thelinux.dev policy of {max_hashtags} focused tags (platform ceiling {HASHTAG_PLATFORM_MAX}).",
                )
            )
        if n < min_hashtags and style != "copy-paste-utility":
            warnings.append(
                ("HASHTAG_POLICY_MIN", f"Only {n} hashtags; use at least {min_hashtags} (topic + niche + brand).")
            )
        # Duplicates (case-insensitive)
        seen: dict[str, int] = {}
        for tag in hashtags:
            key = tag.lower()
            seen[key] = seen.get(key, 0) + 1
        dupes = sorted(k for k, v in seen.items() if v > 1)
        if dupes:
            errors.append(
                ("HASHTAG_DUPLICATE", "Duplicate hashtags: " + ", ".join("#" + d for d in dupes))
            )
        # Hygiene blocklist
        low = [t.lower() for t in hashtags]
        bad = sorted({t for t in low if t in HYGIENE_BLOCKLIST})
        if bad:
            errors.append(
                (
                    "HASHTAG_HYGIENE",
                    "Engagement-bait / generic hype tags are not allowed: " + ", ".join("#" + b for b in bad),
                )
            )
        # Formatting
        if any(t != t.lower() for t in low) and len(set(t for t in hashtags if t != t.lower())) > 0:
            # mixed case is readable for acronyms like #CProgramming; only flag if odd
            pass
        long_tags = [t for t in hashtags if len(t) > 30]
        if long_tags:
            warnings.append(
                ("HASHTAG_TOO_LONG", "Hashtags longer than 30 chars are hard to read: " + ", ".join("#" + t for t in long_tags))
            )
        # Hashtags should sit at the end (after the CTA) so they never delay the ask.
        if n and "comment" in lower:
            last_tag_pos = max(m.start() for m in HASHTAG_RE.finditer(text))
            last_comment_pos = lower.rfind("comment")
            if last_tag_pos < last_comment_pos:
                warnings.append(
                    ("HASHTAGS_BEFORE_CTA", "Hashtags appear before the CTA; move them to the end of the caption.")
                )
        # A wall of tags in one line without spacing / unrelated count
        if n > max_hashtags:
            pass  # already reported as HASHTAG_POLICY_MAX

    # -- Markdown artifacts ---------------------------------------------------
    md_hits = []
    if "`" in text:
        md_hits.append("backticks")
    if re.search(r"\*\*[^*\n]+\*\*", text):
        md_hits.append("**bold**")
    if re.search(r"\[[^\]\n]+\]\([^)\n]+\)", text):
        md_hits.append("[link](url)")
    if md_hits:
        warnings.append(
            (
                "MARKDOWN_NOT_RENDERED",
                "Instagram captions render plain text; remove markdown: " + ", ".join(md_hits) + ".",
            )
        )

    # -- Emoji noise ----------------------------------------------------------
    if info["emoji_count"] > 6:
        warnings.append(
            ("EMOJI_OVERLOAD", f"{info['emoji_count']} emoji found; keep at most 2-3 punctuation emoji (CTA arrow/bullet/bolt).")
        )
    first_line_emoji = count_emoji(first_line)
    if first_line_emoji > 2:
        warnings.append(
            ("EMOJI_FIRST_LINE", f"{first_line_emoji} emoji in the first line; use at most 1-2.")
        )

    # -- Structure: scannability ---------------------------------------------
    bullet_lines = [ln for ln in lines if re.match(r"^\s*(?:->|[\u2192\u2022\-\*\d]+[\.\)]?|\(?\d+\))\s+", ln)]
    if style == "learning-series" and len(lines) >= 4 and len(bullet_lines) < 3:
        warnings.append(
            (
                "MISSING_TAKEAWAYS",
                "No numbered/bulleted takeaways found; the brand skeleton includes a 3-line saveable rule.",
            )
        )
    elif style == "viral-tool" and len(text) > 1300:
        warnings.append(
            (
                "VIRAL_TOO_WORDY",
                "Viral tool captions should stay tight and scannable (<= 1,300 chars).",
            )
        )
    elif style == "copy-paste-utility" and len(text) > 1200:
        warnings.append(
            (
                "UTILITY_TOO_WORDY",
                "Copy-paste utility captions work best tight and scannable (<= 1,200 chars).",
            )
        )

    return _report(text, errors, warnings, info, strict)


def _report(text, errors, warnings, info, strict) -> dict:
    score = max(0, 100 - 20 * len(errors) - 5 * len(warnings))
    return {
        "ok": len(errors) == 0 and (not strict or len(warnings) == 0),
        "errors": [{"code": c, "message": m} for c, m in errors],
        "warnings": [{"code": c, "message": m} for c, m in warnings],
        "info": info,
        "score": score,
        "strict": strict,
    }


def _print_human(rep: dict, source: str) -> None:
    info = rep["info"]
    print(f"Caption lint: {source}")
    if info:
        print(f"  chars: {info.get('characters', 0)}/{info.get('character_limit', CAPTION_HARD_LIMIT)}"
              f" | words: {info.get('words', 0)} | lines: {info.get('lines', 0)}")
        print(f"  first line: {info.get('first_line_chars', 0)} chars"
              f" | fold preview: {info.get('fold_chars', DEFAULT_FOLD)} chars")
        print(f"  hashtags: {info.get('hashtag_count', 0)}"
              f" | emoji: {info.get('emoji_count', 0)}")
        if info.get("hashtags"):
            print("  tags: " + " ".join("#" + t for t in info["hashtags"]))
    print("")
    for e in rep["errors"]:
        print(f"  [ERROR] {e['code']}: {e['message']}")
    for w in rep["warnings"]:
        print(f"  [WARN]  {w['code']}: {w['message']}")
    if not rep["errors"] and not rep["warnings"]:
        print("  All checks passed.")
    verdict = "PASS" if rep["ok"] else "FAIL"
    print("")
    print(f"  {verdict} - {len(rep['errors'])} error(s), {len(rep['warnings'])} warning(s), score {rep['score']}/100")


def _selftest() -> int:
    """Small built-in test suite; exits 0 when every assertion passes."""
    import copy

    good = (
        "Your CPU has never seen a single line of C. Here's what gcc hello.c actually does. \U0001F447\n\n"
        "gcc is a driver: cpp -> cc1 -> as -> ld.\n\n"
        "1. Preprocessor expands include and define directives.\n"
        "2. Compiler emits assembly; assembler emits an ELF object.\n"
        "3. Linker produces a.out; the kernel loads it and the CPU runs bytes.\n\n"
        "Try it: gcc -save-temps hello.c && ./a.out\n\n"
        "Comment \"BYTES\" and follow @thelinux.dev for more Linux internals.\n\n"
        "#linux #cprogramming #gcc #elf #linuxinternals"
    )
    r = copy.deepcopy(lint_caption(good, keyword="BYTES", terms=["gcc", "C"]))
    assert r["ok"], r
    assert r["info"]["hashtag_count"] == 5
    assert r["info"]["characters"] <= CAPTION_HARD_LIMIT

    # Too many hashtags -> error
    r = lint_caption(good + " #one #two #three", keyword="BYTES")
    assert not r["ok"]
    assert any(e["code"] == "HASHTAG_POLICY_MAX" for e in r["errors"])

    # Missing CTA keyword -> error
    r = lint_caption(good.replace("Comment \"BYTES\"", "Comment below"), keyword="BYTES")
    assert any(e["code"] == "CTA_KEYWORD_MISSING" for e in r["errors"])

    # Bait hashtag -> error
    r = lint_caption(good.replace("#linuxinternals", "#fyp"), keyword="BYTES")
    assert any(e["code"] == "HASHTAG_HYGIENE" for e in r["errors"])

    # Duplicate hashtag -> error
    r = lint_caption(good + " #linux", keyword="BYTES")
    assert any(e["code"] == "HASHTAG_DUPLICATE" for e in r["errors"])

    # Over 2200 chars -> error
    r = lint_caption(good + " " + ("word " * 600), keyword="BYTES")
    assert any(e["code"] == "CAPTION_TOO_LONG" for e in r["errors"])

    # Long first line -> warning
    long_hook = "This first line is deliberately far too long to fit inside the one hundred and twenty five character fold " * 2
    r = lint_caption(long_hook + "\n\n" + good, keyword="BYTES")
    assert any(w["code"] == "FIRST_LINE_OVER_FOLD" for w in r["warnings"])

    # Markdown warning
    r = lint_caption(good.replace("gcc is a driver", "`gcc` is a driver"), keyword="BYTES")
    assert any(w["code"] == "MARKDOWN_NOT_RENDERED" for w in r["warnings"])

    # Strict mode turns warnings into a fail
    r = lint_caption(good.replace("@thelinux.dev", "thelinux.dev"), keyword="BYTES", strict=True)
    assert not r["ok"]

    # Code directive (#include) is counted as a hashtag and flagged as inline
    r = lint_caption(good.replace("include and define directives", "#include and #define directives"), keyword="BYTES")
    assert r["info"]["hashtag_count"] == 7, r["info"]
    assert any(w["code"] == "INLINE_HASH_TOKEN" for w in r["warnings"])

    # Standalone hashtag line above a 'Follow @handle' line is a tag block, not inline
    utility = (
        "Google's AI coding agent, right inside VS Code, in one command.\n\n"
        "1. Open a new terminal\n"
        "2. Paste the command\n\n"
        "#vscode #ai #coding\n\n"
        "Follow @thelinux.dev for more."
    )
    ru = lint_caption(utility, style="copy-paste-utility", strict=True)
    assert ru["ok"], ru

    # JSON serialisable
    json.dumps(lint_caption(good, keyword="BYTES"))

    print("selftest: 12/12 assertions passed")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        description="Lint an Instagram caption against platform limits and the @thelinux.dev caption system.",
    )
    p.add_argument("file", nargs="?", help="Path to a UTF-8 caption text file (optional if --text/--selftest).")
    p.add_argument("--text", help="Caption text passed inline.")
    p.add_argument("--keyword", help="CTA keyword that must appear (e.g. BYTES).")
    p.add_argument("--term", action="append", default=[], help="Search term that should appear (repeatable).")
    p.add_argument("--handle", default=DEFAULT_HANDLE, help=f"Handle expected in the CTA (default {DEFAULT_HANDLE}).")
    p.add_argument("--max-hashtags", type=int, default=DEFAULT_MAX_HASHTAGS, help=f"Policy hashtag ceiling (default {DEFAULT_MAX_HASHTAGS}).")
    p.add_argument("--min-hashtags", type=int, default=DEFAULT_MIN_HASHTAGS, help=f"Policy hashtag floor (default {DEFAULT_MIN_HASHTAGS}).")
    p.add_argument("--fold", type=int, default=DEFAULT_FOLD, help=f"Visible characters before '... more' (default {DEFAULT_FOLD}).")
    p.add_argument("--style", choices=("learning-series", "viral-tool", "copy-paste-utility"), default="learning-series", help="Caption track: numbered learning notes, punchy viral tool launch, or copy-paste utility cheatsheet.")
    p.add_argument("--json", action="store_true", help="Print the report as JSON.")
    p.add_argument("--strict", action="store_true", help="Treat warnings as failures.")
    p.add_argument("--selftest", action="store_true", help="Run built-in assertions and exit.")
    p.add_argument("--encoding", default="utf-8", help="File encoding (default utf-8).")
    args = p.parse_args(argv)

    if args.selftest:
        return _selftest()

    if args.text is not None and args.file:
        p.error("pass either a file or --text, not both")
    if args.text is None and not args.file:
        p.error("provide a caption file or --text (or use --selftest)")
    if args.text is not None:
        text, source = args.text, "<inline>"
    else:
        try:
            with open(args.file, "r", encoding=args.encoding) as fh:
                text = fh.read()
        except OSError as exc:
            print(f"error: cannot read {args.file}: {exc}", file=sys.stderr)
            return 2
        except UnicodeDecodeError as exc:
            print(f"error: cannot decode {args.file} as {args.encoding}: {exc}. Try --encoding cp1252.", file=sys.stderr)
            return 2
        source = args.file

    rep = lint_caption(
        text,
        keyword=args.keyword,
        terms=args.term,
        handle=args.handle,
        max_hashtags=args.max_hashtags,
        min_hashtags=args.min_hashtags,
        fold=args.fold,
        style=args.style,
        strict=args.strict,
    )

    if args.json:
        print(json.dumps(rep, indent=2, ensure_ascii=True))
    else:
        try:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
        _print_human(rep, source)
    return 0 if rep["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
