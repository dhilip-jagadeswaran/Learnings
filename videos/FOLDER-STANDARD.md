# Universal Video Project Folder Standard (`@thelinux.dev`)

Every Reel/video under `C:\Dhilip\Learnings\videos\` belongs to one of two tracks (`education/` or `viral/`). Completed `.mp4` videos live on Google Drive (`thelinux.dev1804@gmail.com` -> `thelinuxdev-videos/`), never in Git.

## Track Comparison

| Track | Path | Keep in Git / Local | Upload to Google Drive |
|---|---|---|---|
| **Education** | `videos/education/<slug>/` | `REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, `cheatsheet.md`, `DRIVE-LINK.txt`, **all `notes/`** (Markdown, diagrams, PDFs, examples), **all `scripts/` source** (`.py/.html/.css/.js`), Cover PNG (`video/*-Cover*.png`) | `thelinuxdev-videos/education/<slug>/` -> `.mp4` + Cover PNG |
| **Viral** | `videos/viral/<slug>/` | `REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, `STYLE-AND-RENDER-SPEC.md`, `DRIVE-LINK.txt`, Cover PNG (`video/*-Cover*.png`), `deliverables/` (if any) — *build scripts stay local only, not required in uploads* | `thelinuxdev-videos/viral/<slug>/` -> `.mp4` + Cover PNG |

## Folder Trees

```text
# EDUCATION (full learning pack + source scripts + notes/PDFs)
videos/education/<slug>/
├── REEL-SCRIPT.md          # Locked script, fact-check table, hook scores
├── CAPTIONS-SEO.md         # Copy-paste caption, pinned comment, alt text, DM reply
├── cheatsheet.md           # Follower cheatsheet / quick reference
├── DRIVE-LINK.txt          # Exact Drive folder + MP4 + Cover URLs
├── notes/                  # Shareable follower notes, PDFs, diagrams, examples
├── scripts/                # Renderer source code (.py, .html, .css, .js)
│   └── _tmp/               # ALL intermediates (gitignored; wipe when DONE)
└── video/                  # Cover PNG kept; .mp4 replaced with DRIVE-LINK.txt

# VIRAL (lightweight style spec + captions + cover + Drive link)
videos/viral/<slug>/
├── REEL-SCRIPT.md          # Locked script + hook scores
├── CAPTIONS-SEO.md         # Viral caption, pinned comment, alt text
├── STYLE-AND-RENDER-SPEC.md # Exact style ID, palette, voice, BGM, SFX, render settings
├── DRIVE-LINK.txt          # Exact Drive folder + MP4 + Cover URLs
├── deliverables/           # Optional DM/open-resource pack
└── video/                  # Cover PNG kept; .mp4 replaced with DRIVE-LINK.txt
```

## End-to-End Lifecycle

1. **Production:** Put all generated intermediates inside `scripts/_tmp/` (`raw_capture/`, `audio/`, `frames/`, `preview/`).
2. **Completion & Drive Archival:**
   - Upload `video/*.mp4` + Cover PNG into `thelinuxdev-videos/<track>/<slug>/` on Google Drive (`thelinux.dev1804@gmail.com`).
   - Verify exact unique Drive file IDs (`gdrive readonly ls --json`).
   - Write `DRIVE-LINK.txt` at the project root AND inside `video/DRIVE-LINK.txt`.
   - Delete local `.mp4` **only after** Drive ID verification succeeds. Keep Cover PNG locally.
3. **Final Sign-Off ("No More Changes"):**
   - Delete `scripts/_tmp/` (and any stray `*.wav`, `tts_*.mp3`, frame dumps) via `.\video_tool.ps1 -Action clean -Slug <slug>`.
4. **GitHub Sync:**
   - Commit & push lightweight artifacts (`REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, `STYLE-AND-RENDER-SPEC.md`, `DRIVE-LINK.txt`, `notes/`, `cheatsheet.md`, Cover PNGs, and Education `scripts/` source). Never commit `.mp4`, `.wav`, or `_tmp/`.
   - Sync any updated skills across `C:\Dhilip\.agents\skills`, `C:\Dhilip\Learnings\.agents\skills`, and `C:\Dhilip\dhilip-skills\skills`, then push `dhilip-skills`.
