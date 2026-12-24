# Next Viral Reel Blueprint — `@thelinux.dev` (`lsof +L1` 100% Disk Illusion)

Built directly from the 30-Reel niche outlier study ([SWIPE-FILE.md](SWIPE-FILE.md)) and scored cleanly across `ig-reel` (`hookscore.py`, `beats.py`), `ig-human` (`detect.py`), `ig-caption` (`caption.py`), `hook_lint.py`, and `caption_lint.py --strict`.

---

## 1. Evidence From Live `@thelinux.dev` + 8-Account Niche Benchmark

- **`@thelinux.dev` Baseline (11 Reels):** `182, 188, 197, 240, 244, 261, 261, 289, 291, 294, 685` -> **Median: `261` views**. Your current breakout is **BSOD / `wipefs` (`685` views, `2.62x`)**.
- **Top Outlier Archetypes in [SWIPE-FILE.md](SWIPE-FILE.md):**
  1. **Live Terminal Crisis (`vaishnavi.becomingher` `745K` `25.2x` on red 100% `htop`, `202K` `6.84x` on 96% `df -h` alert):** Frame 0 shows a screaming red/100% server metric with zero buildup.
  2. **Instant Terminal Fix (`simpleton.io` `1.7M` `25.8x`, `86.1K` shares; `294K` `4.5x` `"Old phone, home server"`):** Dark glowing terminal fixing a relatable pain in 1–2 real commands.
  3. **Familiar Dev UI Shortcut (`rammcodes_` `4.8M` `413.8x`, `1.2M` `103.5x`):** Concrete dev pain in Frame 0 (`"Share your Localhost..."`).
  4. **What Failed (`0.2x–0.5x`):** Static diagrams, slow typing reveals, insider hardware names in Frame 0 (`"Kali's image Pi-Tail"` got `22.7K` vs `"Old phone, home server"` `294K`).

---

## 2. Scored Hooks (`hookscore.py` >= 80 STRONG & `hook_lint.py` >= 86 STRONG)

- **Primary Spoken Hook (`2.5s`, `7` words):** `Stop deleting logs when Linux hits 100%?` (`hookscore.py` **`83.2 STRONG`** · `hook_lint.py` **`88/100`**)
- **Trial Reel Arm B / Caption Fold Hook (`7` words):** `Stop deleting logs: Linux hits 100% full?` (`hookscore.py` **`83.2 STRONG`** · `hook_lint.py` **`91/100`**)
- **Trial Reel Arm C (`9` words):** `You deleted 80 GB: why Linux stays 100% full?` (`hookscore.py` **`80.8 STRONG`** · `hook_lint.py` **`86/100`**)

### Frame-0 Safe Card (`1080×1920` Inside `y: 230–1440`, Right `230px` Clear)
- **Eyebrow:** `LINUX 100% DISK FIX`
- **Headline (`5` words, up at Frame 0):** `DELETED 80 GB. STILL 100%?`
- **Frame-0 Live Visual:** Split dark terminal showing `rm -rf /var/log/nginx/*.log` -> `df -h /` blinking red **`100% USED · 0 AVAIL`**!

---

## 3. Timed 24-Second Beat Sheet (`beats.py` `24.0s / 24.0s`, `detect.py 81.0 PASS`)

| Time | Visual Change (`<= 3.5s` per visual state) | Spoken Line |
|---|---|---|
| `0:00.0–0:02.5` | Red blinking `df -h / -> 100% FULL` over `DELETED 80 GB. STILL 100%?` (`2.5s` hook) | `Stop deleting logs when Linux hits 100%?` |
| `0:02.5–0:04.0` | Live terminal runs `rm -f /var/log/app/access.log` | `You erase 80 gigabytes.` |
| `0:04.0–0:05.5` | `df -h` refreshes and still flashes `100% Used · 0 Free` | `df still reads zero.` |
| `0:05.5–0:06.9` | SSD icon lights green (`HARDWARE OK`) | `Your disk isn't broken.` |
| `0:06.9–0:10.0` | *Visual split 1:* File node marked `DELETED (unlinked)` with red lock line | `Linux keeps deleted blocks locked` |
| `0:10.0–0:13.1` | *Visual split 2:* Live `nginx` worker badge holding FD `#7 -> 82.4 GB` in RAM | `whenever a live nginx or Java process holds them open in memory.` |
| `0:13.1–0:15.3` | Highlighted terminal command pops in: `sudo lsof +L1` | `Run sudo lsof plus L 1.` |
| `0:15.3–0:18.2` | `lsof +L1` table highlights `(deleted)` row with `PID 4182` | `You catch that exact PID in 1 second.` |
| `0:18.2–0:19.3` | `sudo systemctl reload nginx` runs cleanly | `Restart it once.` |
| `0:19.3–0:21.1` | `df -h` bar drops smoothly from `100%` red to **`18%` green (`82G Avail`)** | `Instantly 82 gigabytes come back.` |
| `0:21.1–0:24.0` | Compact card (`1. lsof +L1` · `2. reload PID` · `@thelinux.dev`) — echoes `"Linux"` loop word | `Save this Linux fix, and follow @thelinux.dev.` |

*(Note: when compiling TTS in `build_video.py`, spell `df` -> `"D F"`, `lsof +L1` -> `"L S O F plus L 1"`, `PID` -> `"P I D"`, `nginx` -> `"engine x"`, `@thelinux.dev` -> `"at the linux dot dev"` in `speech` while keeping clean terminal tokens in `caps`!)*

---

## 4. Verified Caption (`caption_lint.py 100/100`, `caption.py READY`, `detect.py 75.5 PASS`)

```text
Stop deleting logs: Linux lsof frees 82 GB when df -h hits 100%?

You run rm on 80 GB of old files. df -h still reads zero. Why? Whenever an app keeps a deleted file open, Linux refuses to free those disk blocks until that PID stops holding them.

Two commands fix it fast:
1. Run sudo lsof +L1 to spot unlinked files still held in RAM.
2. Restart that single service cleanly (you don't need to reboot your whole server at 2 AM), then watch df -h drop.

Save this Linux fix! You'll find the safe copy-truncate command pinned in comments, so follow @thelinux.dev.

#Linux #DevOps #SysAdmin #LinuxCommands #SRE
```

### Pinned First Comment (`0` Hashtags + Question to Pull Early Replies)

```text
Commands from the video (check PID first before restarting in prod):

1. Find deleted files still held open in RAM (+L1 = link count < 1):
sudo lsof +L1

2. Safest zero-restart fallback when a log file is still actively written:
sudo truncate -s 0 /proc/<PID>/fd/<FD>

Notice: don't blindly kill a database PID without draining connections first!

Have you ever caught a dead 50+ GB log eating your disk on a weekend? Comment your worst alert story below, and follow @thelinux.dev for more Linux internals!
```
