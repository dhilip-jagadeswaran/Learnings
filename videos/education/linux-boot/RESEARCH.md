# Linux Boot Reel: research brief (checked 2026-12-27)

## Goal
9:16 faceless motion-graphics Reel: UEFI firmware -> user logged in. NOT a "BIOS vs UEFI" video.
100K views is the target, not a promise. Account median is ~261 views (`videos/SWIPE-FILE.md`, `videos/NEXT-VIRAL-REEL-PLAN.md`).

## Competitor reels (downloaded, frames inspected; files in /tmp/opencode/boot/)
Instagram hides views for these, so likes are the only signal.

| Reel ID | Account | Likes | What it does | Weakness to beat |
|---|---|---|---|---|
| DZDk4ouNYVV | notheffley | 14,404 | Stick figure + memes/screenshots, question hook, 17 cuts | BIOS only, no mechanism |
| DfVWgqzgQVo | petergriffin.engineer | 2,409 | 3D isometric motherboard, stage pill bar, callout labels, "2.9 s since the press" counter, login screen teased in first 3 s, 21 cuts | Slow spoken hook ("Let's understand what..."), stops being Linux-specific |
| DgePokKOyvS | basicallyhowitworks | 159 | Dark 3D renders, huge 2-tone headline per beat, numbers | Generic PC, no story tension |
| DgeTUnNCWWK | linuxteckin | 61 | "Boot tower" floor metaphor, word karaoke | Small text, static, slow hook, logo on frame 0 |

Reference for long-form interest: ByteByteGo "How Does Linux Boot Process Work?" 1.16M YouTube views (4:44).

## Patterns to use
1. Show the payoff (login screen) in the first 1-2 s, then rewind to power off.
2. Persistent progress rail: UEFI -> Bootloader -> Kernel -> initramfs -> systemd -> Login.
3. One continuous world with a moving camera and one travelling "baton" (the handoff), not slide cards.
4. Real 3D depth, callout labels on real parts, big 2-tone headline, one number per beat.
5. Something changes every 1.5-2.5 s. Caption karaoke, readable with sound off.
6. A story problem, not a list: each stage cannot do the next job, so it hands over. Re-hook before each handoff closes.
7. End on the login screen + one save/send ask, looping into frame 0.

## Constraints
- 1080x1920, 30 fps, about 65 s (hard max 70 s; clarity over brevity, no skipped steps, no Secure Boot), BT.709 libx264, -14 LUFS (see `videos/VOICE.md`, `insta-viral-tech-reels` skill).
- Voice: Track A, `en-CA-LiamNeural` +0%.
- Style must differ from the last one used (S8, `videos/MASTER-VIDEO-STYLES.md`).
- Sends per reach and watch time are the ranking levers (`videos/VIRAL-REELS-PATTERNS.md`).
