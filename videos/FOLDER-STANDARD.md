# Universal Video Project Folder Standard (`@thelinux.dev`)

Every Reel/video under `videos/` belongs to one of two tracks (`education/` or `viral/`). Completed `.mp4` videos live on Google Drive (`thelinux.dev1804@gmail.com` -> `thelinuxdev-videos/`), never in Git.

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

1. **Production:** Put all generated intermediates inside `scripts/_tmp/` (`raw_capture/`, `audio/`, `frames/`, `preview/`). Create the folders with `python3 videos/video_tool.py new <slug> --track <education|viral>`.
2. **Finish gate:** run `python3 videos/video_tool.py check <slug> --track <education|viral>` (add `--video <name>.mp4` if there are several). It checks the hook, caption and rendered MP4 and writes `QA-GATE.json` only when all pass. The video is not finished until it prints `FINISH GATE PASSED`.
3. **Completion & Drive Archival:**
   - Upload `video/*.mp4` + Cover PNG into `thelinuxdev-videos/<track>/<slug>/` on Google Drive (`thelinux.dev1804@gmail.com`).
   - Before any Drive upload run `gws drive about get --params '{"fields":"user(emailAddress)"}'`. If it is not `thelinux.dev1804@gmail.com`, do not upload: leave the MP4 in `video/` and tell the user it is ready for upload from the other laptop.
   - Verify exact unique Drive file IDs: `gws drive files list --params '{"q":"name = \"<file>.mp4\" and trashed = false","fields":"files(id,name,size,parents)"}'`.
   - Write `DRIVE-LINK.txt` at the project root AND inside `video/DRIVE-LINK.txt`.
   - Delete local `.mp4` **only after** Drive ID verification succeeds. Keep Cover PNG locally.
4. **Final Sign-Off ("No More Changes"):**
   - Delete `scripts/_tmp/` (and any stray `*.wav`, `tts_*.mp3`, frame dumps) via `python3 videos/video_tool.py clean <slug> --track <education|viral>` (`--dry-run` lists first). It refuses if the gate has not passed or a checked file changed since. `--force` skips that and is for the user only.
5. **GitHub Sync:**
   - Commit & push lightweight artifacts (`REEL-SCRIPT.md`, `CAPTIONS-SEO.md`, `STYLE-AND-RENDER-SPEC.md`, `DRIVE-LINK.txt`, `notes/`, `cheatsheet.md`, Cover PNGs, and Education `scripts/` source). Never commit `.mp4`, `.wav`, or `_tmp/`.
   - Skills live in two places: common ones in `.agents/skills/`, video ones in `videos/.agents/skills/`. The public repo keeps both in one flat folder. Sync with `rsync -a --delete --exclude __pycache__ --exclude node_modules .agents/skills/ videos/.agents/skills/ ../dhilip-skills/skills/` (both sources in one command, or `--delete` removes half), then push `dhilip-skills`.

On Windows use `python` instead of `python3`, or `videos\video_tool.ps1` with the same arguments.
