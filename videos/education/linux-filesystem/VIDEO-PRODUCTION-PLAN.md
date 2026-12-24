# Linux File System — 6-Part Video Production Plan (`@thelinux.dev`)

All **6 episodes** are designed as **60–75 second deep-dive teaching Reels**,
clear for beginners while covering real kernel internals (`vfsmount` jumps,
directory-as-inode, `df -i`, `initramfs`, UsrMerge, sticky bits, orphan inodes,
major/minor driver routing, and `sysctl`), unified under `@thelinux.dev`'s dark
obsidian (`#070B14`) aesthetic.

---

## 1. Series Blueprint (100% of FHS 3.0 + Kernel Virtual FS)

| Part | Title & Core Concept Taught | Target Length | Visual Style Family | Output Files (`videos/`) |
|---|---|---|---|---|
| **Part 1** | **Why No `C:\` Drive? (`/`, VFS, `vfsmount`, `/etc/fstab`)** | ~62–72s | **Spatial Split + Path-Walk Tree** | `Part-01-VFS-And-Mounting.mp4`<br>`Part-01-Cover.png` |
| **Part 2** | **Dentries, Directory-Inodes, Links, `open_fd` & `df -i`** | ~62–72s | **Bento Inspector + Pointer Map** | `Part-02-Dentries-And-Inodes.mp4`<br>`Part-02-Cover.png` |
| **Part 3** | **Programs, `initramfs`, UsrMerge, `/usr/local` & `/opt`** | ~60–70s | **Layered OS Stack + Symlink Morph** | `Part-03-Programs-And-UsrMerge.mp4`<br>`Part-03-Cover.png` |
| **Part 4** | **Boot Chain, Configs, `/var`, `/srv`, `/home` vs `/root`** | ~60–70s | **Boot-to-Runtime Stepper Trace** | `Part-04-Boot-Configs-Logs-Users.mp4`<br>`Part-04-Cover.png` |
| **Part 5** | **`/tmp` Sticky Bit, `/var/tmp`, `/run` (`tmpfs`) & `fsck` Orphans** | ~62–72s | **RAM vs Disk Gauge + Recovery Trace** | `Part-05-Volatile-RAM-And-Recovery.mp4`<br>`Part-05-Cover.png` |
| **Part 6** | **Kernel Interfaces (`/dev` Drivers, `/proc`, `sysctl`, `/sys`)** | ~62–73s | **Live Terminal + Driver/Kernel Panels** | `Part-06-Virtual-Kernel-Filesystems.mp4`<br>`Part-06-Cover.png` |

---

## 2. Production Standards Across Every Episode

- **Video Format**: `1080×1920` (9:16), `30 fps`, `H.264 High@L4.1`, `yuv420p` (`tv`, `bt709`), `-movflags +faststart`.
- **Instagram Safe Zones**:
  - Primary visual stage: `x: 76–964`, `y: 225–1225`, vertically centered (`justify-content: center`).
  - Word-synced karaoke captions: `y: 1265–1420` (merged identifiers like `/mnt/usb/notes.txt`, `/etc/fstab`, `ls -li`, `df -i`, `echo $PATH`, `/proc/cpuinfo`, `@thelinux.dev` never split mid-token).
  - Covers (`1080×1920` PNG): Centered inside the `1080×1080` (`y: 430–1490`) IG grid crop.
- **Broadcast Audio Balancing**:
  - Neural voiceover (`en-US-AndrewMultilingualNeural`, `rate="+0%"`), `85 Hz` high-pass, `+2 dB @ 3 kHz` clarity EQ, gentle compression.
  - `120 BPM` low-passed dark-tech synth bed with RMS-driven vocal sidechain ducking (`~0.145` during speech, `~0.34` in pauses) + frame-aligned SFX.
  - Two-pass EBU R128 master normalization to **`-14.0 LUFS`**, **`-1.0 dBTP`**.
