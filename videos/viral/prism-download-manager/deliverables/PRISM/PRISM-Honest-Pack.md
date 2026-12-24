# Prism Honest Pack — when 15× is real (and when it isn't)

A one-page, fact-checked DM pack for **Prism Download Manager**: a free, open-source (MIT) download manager built with Rust + Tauri for Windows, macOS and Linux. No ads, no accounts.
Facts checked **2026-12-23** · latest release **v1.4.3** (published 2026-12-22).

---

## The 60-second version: why "15×" is real on some servers only

1. **Some servers cap each connection.** Prism's own test server allows only **4 MiB/s per connection**.
2. **One connection is stuck at that cap.** curl: 1 GiB in **256.06 s = 4.0 MiB/s**.
3. **Parallel HTTP range requests go around a per-connection cap.** Prism asks for different byte ranges at the same time. 16 connections × 4 MiB/s = ~64 MiB/s theoretical → measured **60.9 MiB/s (16.82 s)**, about **15× faster than curl**.
4. **If the cap isn't per connection, parallelism wins nothing.** On a real ~200 Mbit/s line: curl 25.9, aria2c 25.2, Prism 25.1 MiB/s. Segmentation cannot beat your line rate. The 15× exists only when the *server* throttles each connection.
5. **It is a tie with aria2c, not a win.** aria2c `-x16 -s16`: 16.79 s (61.0 MiB/s) in the same test.

> Prism's own headline: **"Fast where it matters. Honest everywhere."**

---

## Honest benchmark card

Prism's own `docs/benchmarks.md`, dated **2026-10-15**. Files were SHA-256 verified.

| Scenario | Tool | Time | Speed |
|---|---|---|---|
| **A** — 1 GiB, test server caps each connection at 4 MiB/s | Prism, 16 conns | 16.82 s | 60.9 MiB/s |
| | aria2c `-x16 -s16` | 16.79 s | 61.0 MiB/s |
| | curl | 256.06 s | 4.0 MiB/s |
| **B** — 2 GiB, unthrottled localhost | Prism, 8 conns | 1.99 s | 1029.1 MiB/s |
| | curl | 3.05 s | 671.5 MiB/s |
| | aria2c `-x8 -s8` | 6.33 s | 323.5 MiB/s |
| **E** — real internet, Debian 13.7 netinst, 756 MiB, cdimage.debian.org, line ≈ 200 Mbit/s | curl | 29.17 s | 25.9 MiB/s |
| | aria2c | 30.00 s | 25.2 MiB/s |
| | Prism, 16 conns | 30.07 s | 25.1 MiB/s |

**Caveats, read before quoting:** this is the project's published benchmark, not an independent study. Scenario B is localhost with no throttling — a ceiling test, not an internet result. Scenario A's 15× comes from a server that caps each connection at 4 MiB/s (16 × 4 ≈ 64 MiB/s theoretical, 60.9 measured). On the real-world mirror (E), all three tools land at your line rate.
**Never say "15× faster than IDM/aria2c". The honest claim: ~15× faster than curl on a per-connection-throttled test server (project benchmark), and a tie with aria2c.**

Source: https://github.com/FortoGraphy/prism-download-manager/blob/main/docs/benchmarks.md (checked 2026-12-23)

---

## Install safety checklist

- [ ] Get Prism **only** from GitHub Releases: https://github.com/FortoGraphy/prism-download-manager/releases/latest → v1.4.3 (2026-12-22).
- [ ] Download `SHA256SUMS.txt` from the **same release** and compare your file's hash to its line.
- [ ] Verify before running:

Windows (PowerShell, in your Downloads folder):
```powershell
Get-FileHash .\Prism_1.4.3_x64-setup.exe -Algorithm SHA256
```
Expected for `Prism_1.4.3_x64-setup.exe` (v1.4.3), matches `SHA256SUMS.txt`:
`05066045f990009efaabbc8445c180cac3cd75a69cf46054cb6485cf2a98dc01`

macOS: `shasum -a 256 ~/Downloads/<file>.dmg` → compare with that file's line in `SHA256SUMS.txt`.
Linux: `sha256sum ~/Downloads/<asset-file>` → compare with that file's line in `SHA256SUMS.txt`.

- [ ] **Windows SmartScreen:** the installer is **unsigned** (no paid code-signing certificate), so "Windows protected your PC" may appear → click **More info → Run anyway** — only after the hash matches.
- [ ] **macOS:** the `.dmg` is **not notarized**. Right-click the app → **Open**, or clear the quarantine flag with `xattr` (full steps in `install-safety.md`).
- [ ] **Hash mismatch?** Don't run it. Delete the file and re-download from Releases.
- [ ] Other v1.4.3 assets: `.msi`, portable zip, `.deb`, `.rpm`, AppImage, macOS `.dmg` — each has its own line in `SHA256SUMS.txt`.

Full step-by-step per OS: `install-safety.md` in this folder.

---

## Resume notes & settings tip

- **Crash/pause safe.** Before resuming, Prism checks the server's **ETag + Last-Modified**, then continues from the **exact byte**.
- **Connections setting:** start with **16** on throttled mirrors. Up to **32** when the server allows it. Lower it if the server returns **503** on extra connections — Prism auto-settles (per benchmark C in the docs).
- On the public demo, the details pane showed **16 connections**; the setting allows up to **32**.
- **Server without HTTP Range support?** No byte-range resume or splitting — treat it like a plain browser download and let it finish in one go (details in `resume-notes.md`).

---

## When to use what

| Situation | Use |
|---|---|
| Server throttles each connection (small per-connection cap) | **Prism** (16–32 conns) or aria2c — the benchmark is a tie |
| Big file you want to pause/crash safely and resume | **Prism** — ETag + Last-Modified check, exact-byte resume |
| Video/MP3 from supported sites, or GGUF from Hugging Face → LM Studio | **Prism** — yt-dlp-powered downloads, model downloads |
| Torrent or magnet link | **Prism** — built in |
| Script, one-liner, CI job, or a server that rejects extra connections | **curl** — reliable single stream, no 503 risk |
| Already-scripted aria2c in a pipeline | **aria2c** — same result on capped servers |
| One quick login-gated click or tiny file | **Browser** — no install needed |

**Also in Prism:** browser extension for Chromium-based browsers and Firefox 140+; video/MP3 via yt-dlp (repo blurb says 1,000+ sites, README says 1,800+); torrents/magnets; Hugging Face GGUF → LM Studio; MCP server + CLI (`prism-native-host`); Prism Send (beta, LocalSend-compatible).

---

## Links

- Site: https://prismdl.site/
- Interactive demo: https://prismdl.site/demo/
- Releases: https://github.com/FortoGraphy/prism-download-manager/releases/latest
- Benchmark source: https://github.com/FortoGraphy/prism-download-manager/blob/main/docs/benchmarks.md
- Install guide: https://github.com/FortoGraphy/prism-download-manager/blob/main/docs/guide/installation.md
- Repository: https://github.com/FortoGraphy/prism-download-manager

*Also in this pack: `benchmark-card.md` (screenshot-ready), `install-safety.md`, `resume-notes.md`. Facts checked 2026-12-23.*
