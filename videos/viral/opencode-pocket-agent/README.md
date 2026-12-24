# OpenCode Pocket Agent — project notes

An independent @thelinux.dev explainer about **OpenCode** and **OpenTunnel**:
what OpenCode is, and how OpenCode Mobile lets you steer a session from your
phone while the agent keeps running on your PC.

- **Video:** `video/OpenCode-Pocket-Agent-Reel.mp4` · 56.6 s · 1080×1920 · 30 fps
- **Cover:** `video/OpenCode-Pocket-Agent-Cover.png`
- **Script:** `REEL-SCRIPT.md`
- **Caption:** `caption.txt` / `CAPTIONS-SEO.md`
- **Companion notes:** `deliverables/OPENCODE/` (pairing checklist, security notes, sources)
- **Build:** `video/build_video.py` (TTS → timeline → music/SFX mix → HTML frames → FFmpeg)
- **Renderer:** `video/index.html`, `video/styles.css`, `video/app.js`

## Rebuild

```powershell
cd video
python build_video.py --validate-only   # audio + timeline checks
python build_video.py                  # full render
python build_video.py --preview 5,30,50 # preview frames
```

Requires Python 3, `edge-tts`, `numpy`, `playwright` (Edge channel), FFmpeg.

## Honest limits
- The Reel is an explainer, not a live pairing capture; the QR on screen points to
  `opencode.ai/mobile` and is labelled as such (pairing QRs are one-time secrets).
- The phone is a remote: the PC must stay on and online.
- Not affiliated with Anomaly/OpenCode; product visuals are official press media
  used to write about the product.
