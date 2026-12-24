# QA REPORT — The Pocket Agent (OpenCode + OpenTunnel)

**Deliverable:** `video/OpenCode-Pocket-Agent-Reel.mp4`
**Cover:** `video/OpenCode-Pocket-Agent-Cover.png` (1080×1920)
**Built:** 2026-12-24 · @thelinux.dev · S8 Editorial Motion / Split Comparison

## Verdict

| Gate | Target | Measured | Result |
|---|---|---|---|
| Container / duration (2× supersampled, CRF 15) | Reel | 56.583625 s · 14,156,634 bytes · 2,001,516 bps | ✅ |
| Resolution / fps | 1080×1920 · 30 | 1080×1920 · 30/1 CFR · 1,697 frames | ✅ |
| Frame pacing | CFR | 1,696 intervals of 0.03333 s · max dev 0.000003 s | ✅ |
| Video codec | H.264 High | H.264 High · yuv420p · 1,800,952 bps | ✅ |
| Colour | BT.709 | range tv · space bt709 · primaries bt709 · transfer bt709 | ✅ |
| Audio codec | AAC 48 kHz stereo | AAC-LC · 48000 Hz · 2 ch stereo · 191,983 bps | ✅ |
| Loudness (stereo) | −14.0 ± 0.2 LUFS | **−14.0 LUFS** · TP **−1.5 dBTP** · LRA 2.2 | ✅ |
| Loudness (mono fold) | sane | −17.0 LUFS · TP −1.5 dBTP · LRA 2.2 | ✅ |
| True peak | ≤ −1.0 dBTP | −1.5 dBTP | ✅ |
| Hook | ≤ 3.5 s | **2.514 s** | ✅ |
| Hook lint | strong | **87/100 STRONG** — “1 command: can your phone steer OpenCode?” | ✅ |
| Scene starts vs half-beat grid | on grid | all 9 scenes: 0.000 s delta (hook lead-in +0.030 s by design) | ✅ |
| Decode check | clean | `ffmpeg -f null -` clean | ✅ |
| Caption lint | pass | **100/100** · 819/2200 chars · 5 hashtags · first line 77 chars · `ig-caption` READY (8/8) | ✅ |

## Structure (effective scene ranges)

| Scene | Time | Scene duration |
|---|---|---|
| 01 hook | 0.03–2.54 | 2.51 s |
| 02 what | 2.75–13.97 | 11.21 s |
| 03 features | 14.27–18.90 | 4.63 s |
| 04 connect | 19.28–23.73 | 4.45 s |
| 05 pivot | 24.04–28.29 | 4.26 s |
| 06 pair | 28.29–39.09 | 10.79 s |
| 07 secure | 39.31–43.66 | 4.35 s |
| 08 steer | 44.07–52.58 | 8.52 s |
| 09 cta | 52.83–56.58 | 3.75 s |

- 12 spoken lines · 34 caption phrases · 148 spoken words.
- Voice: Edge-TTS `en-US-AndrewNeural` at −2%, +1 dB boost; sign-off says “@thelinux.dev”.
- Music: Mixkit “Ramp It Up” (Ahjay Stelino), 119.82 BPM, excerpt from 18.027 s; half-beat grid 0.25037 s.
- Music mix: −20.0 dB under speech, −15.0 dB in gaps (voice well above the bed).
- 37 CC0 SFX cues across 33 unique files.
- Midpoint music-only hold: 0.52 s.
- First frame is a readable poster (question headline + terminal card at t=0) for muted autoplay.
- Loop bridge: the end card echoes “Your PC stays home.”

## Hook (first 2.5 s)

**“1 command: can your phone steer OpenCode?”** (7 words)

| Time | Beat |
|---|---|
| 0.00 s | `CAN YOUR PHONE STEER OpenCode?` + terminal card + handle on screen |
| 0.0–1.0 s | Headline wipes in with punch-in scale; terminal card slow push |
| ~0.6 s | Spoken “1 command” |
| ~1.0 s | Spoken “can your phone”; sub-line “1 command. Your PC stays home.” rises; phone card springs in |
| ~1.6 s | Yellow marker sweeps under *OpenCode?*; spoken “OpenCode?” |
| 2.54 s | Cut to `02 WHAT IS IT` with brief white flash |

The question is deliberately answered late: the steering payoff arrives at 44.1–52.6 s.

## Viral-pattern scorecard (`VIRAL-REELS-PATTERNS.md` §J)

| Check | Result |
|---|---|
| Hook ≤ 12 words, on screen at 0.0 s, keyword inside | ✅ 7 words; headline at frame 0; “OpenCode” in the hook |
| Hook length ≤ 3.5 s | ✅ 2.514 s |
| Open loop → payoff | ✅ question opened at 0 s, answered by the steering demo at 44.1–52.6 s |
| “Who would DM this?” answer written | ✅ in `CAPTIONS-SEO.md` |
| One idea per ~8 s; visual change every 2–4 s | ✅ 9 scenes / 56.6 s, staged reveals inside each, slow pushes on images |
| Runtime 45–75 s | ✅ 56.6 s |
| Original visuals, no watermark/border, not text-majority | ✅ own motion design + official product captures |
| Voiceover + word-synced burned-in captions | ✅ |
| Loop ending or clean CTA hold | ✅ loop echo + 3-step end card hold |
| 3-line rule on end card | ✅ 01 install · 02 pair · 03 scan |
| Caption: hook + keyword in first 125 chars, ≤ 5 tags, CTA deliverable real | ✅ 100/100 lint, READY on `ig-caption`; real commands |
| Cover 5 words, grid-safe; alt text written | ✅ question cover, no DM-keyword pill |
| Trial-Reel the hook if uncertain | ⚠️ not run (needs the account) |
| Log sends/saves/watch time afterwards | ⚠️ after publishing |

## Checks run

- `ffprobe` stream/format audit → `checks/ffprobe_final.txt`, `checks/ffprobe_final.json`
- EBU R128 on the final MP4 (stereo + mono) → `checks/ebur128_stereo.txt`, `checks/ebur128_mono.txt`
- CFR frame-interval check → `checks/cfr_check.txt`
- Caption lint → `checks/caption_lint.txt` (100/100), `checks/caption_lint_ig.txt` (READY)
- Hook lint → `checks/hook_lint.txt` (87/100 STRONG)
- Cue audit + beat grid → `checks/cue_audit.txt` (all scene starts 0.000 s delta)
- Contact sheet + key frames → `checks/contact_sheet_final.jpg`, `checks/final_t_*.png`
- Fact-check table → `REEL-SCRIPT.md`

## Honest limits / notes

- This is an explainer, not a live pairing capture. The on-screen QR points to `opencode.ai/mobile` and is labelled as such; a real pairing QR is a one-time secret.
- Product visuals are OpenCode's official press media (real product captures). OpenCode brand assets belong to Anomaly; the reel does not imply endorsement.
- The phone is a remote: the PC must stay on and online. This is stated in the voiceover and on screen.
- Music and SFX are real licensed/CC0 assets, not code-synthesised.
- Every scene start lands on the half-beat grid (0.000 s delta after the 0.030 s lead-in), measured in `checks/cue_audit.txt`.
- The voiceover is a neural TTS voice (Edge-TTS). Disclose it if the platform's AI-media policy requires it.
- `volta install @opencode/cli` is the Volta equivalent of the documented `npm install -g @opencode/cli`.
- “Viral” cannot be guaranteed from the edit alone; the 3-second skip rate and send/save behaviour are measured only after posting or in a Trial Reel.
- Trial Reels were not run and no account analytics exist yet.
