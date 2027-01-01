# Reel Script: Windows crashed, USB can't reinstall it (`@thelinuxdev`)

LOCKED-HOOK: Windows crashed, and your USB can't reinstall it? 3 Linux commands.
HOOK-KEYWORD: Linux
HOOK-PAYOFF: USB,Windows
CTA-KEYWORD: wipefs
CAPTION-STYLE: learning-series

**Story:** Windows crashed on the SSD. A Windows USB was plugged in to install it again, but the PC kept loading the broken Windows. The SSD went into a Linux laptop, three commands wiped it, and the same USB then installed Windows cleanly.

**Voice:** `en-US-AndrewNeural`, `+4%`. The spoken lines and caption timing live in `scripts/render/build_video.py` (`LINES`).

| Scene | Voice | On screen |
|---|---|---|
| 1 Hook | Windows crashed, and your USB can't reinstall it? | Blue screen, Windows USB ignored |
| 2 Move the SSD | The PC kept loading the broken SSD. So I pulled it out, plugged it into my Linux laptop, and it showed up. | SSD slides into the Linux laptop |
| 3 Wipe | Three simple commands: lsblk finds the disk, umount releases it, and wipefs erases the broken Windows boot. | The three commands run, back-up warning |
| 4 Reinstall | I put the SSD back, and the same USB installed Windows cleanly. | Windows setup finishes |
| 5 Follow | Back up first, because wiping erases all data. Commands are pinned below. Follow the Linux dev. | The three commands, follow button |

**Safety:** back up first. `wipefs` is not data recovery. Confirm the disk by size and model. Power off both machines before moving the SSD, and check that it fits the slot.
