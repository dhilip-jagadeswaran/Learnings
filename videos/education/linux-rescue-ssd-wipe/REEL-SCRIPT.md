# Reel Script — "BSOD Even On Installer USB? 3 Linux Commands Fixed It (0 Adapters)" (`@thelinux.dev` · ~28s)

- **Status:** `READY FOR RENDER`
- **Visual Theme:** **Cinema Hardware Teardown** (`#09090B` Matte Studio Carbon · `#FAFAFA` Titanium White · `#D4FF00` Volt Lime · `#FF2E54` Signal Crimson · `#121216` Anodized Panels · `Franklin Gothic Heavy` + `Franklin Gothic Demi` + `Cascadia Mono` — zero CAD grid, zero emerald/cyan repetition)
- **Voice & Pacing:** `en-US-AndrewNeural`, `rate="+4%"` (`SCENE_PAD = 0.0 s`, `LEAD_IN = 0.02 s`, `TAIL = 0.14 s`, inter-scene gaps `0.15–0.16 s`), target **`27–29.5 s`**
- **Core Story:** An SSD had a crashed Windows install. Even after plugging in a bootable Windows Installer USB to erase and flash a fresh OS, the PC still kept loading the crashed Windows SSD and showing a Blue Screen (BSOD). Instead of buying a USB-to-SSD enclosure and waiting days for shipping, remove the SSD, plug it straight into a spare matching internal slot inside a **Linux laptop**, run **just 3 simple Linux commands** (`lsblk`, `sudo umount`, `sudo wipefs --all`), and put it back for a clean Windows flash.
- **Safety Gate:** Works ONLY when laptop bay key/interface & size match (`M.2 NVMe M-key` vs `M.2 SATA B+M` vs `2.5" SATA`; `2280`/`2242`), both machines are powered completely off (no hot-plug), `/dev/nvmeXn1` vs `/dev/sdX` is confirmed via `SIZE + MODEL + TRAN + empty MOUNTPOINTS`, and critical data is already backed up (`wipefs` is **NOT** data recovery; corrupted EFI/partition metadata only, not physically dead NAND).
- **Keywords:** `lsblk`, `umount`, `wipefs` *(full commands pinned in first comment — no Comment-to-DM keyword)*

---

## 1. Hook Variants (`reel-hook-lab/scripts/hook_lint.py`)

| Variant | Intent | Text (`<= 12w`, `<= 125c`) | Score | Exact `hook_lint.py` Invocation |
|---|---|---|---|---|
| **A (Primary)** | Negation + 3 Commands + BSOD | `Not 1 USB adapter: 3 Linux commands fixed BSOD?` | **95/100** (`9w/47c`) | `python hook_lint.py --text "Not 1 USB adapter: 3 Linux commands fixed BSOD?" --keyword Linux --payoff "USB,BSOD"` |
| **B (Trial Arm B)** | Broken USB Boot Paradox | `Not 1 USB adapter: 3 Linux commands saved this BSOD—why?` | **100/100** | `python hook_lint.py --text "Not 1 USB adapter: 3 Linux commands saved this BSOD—why?" --keyword Linux --payoff "BSOD,USB"` |
| **C (Backup)** | Wait Time + Adapter Contrast | `BSOD even on USB? 3 Linux commands, 0 adapters—not magic.` | **95/100** | `python hook_lint.py --text "BSOD even on USB? 3 Linux commands, 0 adapters—not magic." --keyword Linux --payoff "BSOD,USB"` |

---

## 2. Timed `~27s` 5-Scene Storyboard (`insta-viral-tech-reels`)

| SCENE | DURATION & MOTION GRAPHICS (`<= 1.5s` continuous motion) | VOICE & CC0 SFX (`en-US-AndrewNeural +2%`) |
|---|---|---|
| **01 · `hook`** | `0.00–3.45s` (`<= 3.5s`): Studio 3D `bsod_pc.png` monitor (`:( CRITICAL_PROCESS_DIED`) + volumetric carbon dust particles; 3D USB Installer probes & bounces off as the PC keeps loading the crashed Windows SSD (`1.1s` mute-first flip to `3 LINUX COMMANDS · 0 ADAPTERS`). | **L1:** *"Crashed Windows kept boot-looping, even with my installer U S B. Linux saved it."* · SFX: BSOD glitch, impact punch, riser |
| **02 · `connect`** | `3.35–9.20s`: Struck-out `USB Adapter Cost & Wait ❌` → real `nvme_ssd.png` transparent cutout glides in 3D from crashed rig straight into open `laptop_bay.png` M.2 slot, locks concentric with Volt Lime `#D4FF00` flash ring & live `$ lsblk` listing. | **L2:** *"Zero adapter wait time: I pulled the S S D, plugged it inside my Linux laptop, and listed it."* · SFX: whoosh + swipe (`5.3s`) + click-lock (`6.9s`) |
| **03 · `wipe`** | `9.20–17.30s`: 3D tilted Cinema Terminal runs **just 3 commands** sequentially (`1. lsblk -o NAME,SIZE,MODEL,TRAN,MOUNTPOINTS` → `2. sudo umount /dev/nvme1n1p*` → `3. sudo wipefs --all /dev/nvme1n1`), bright Volt Lime laser sweep clears corrupted Windows boot partitions (`100% CLEAN ✓`) over scrolling Crimson `⚠️ NOT RECOVERY · BACK UP FIRST` hazard tape. | **L3:** *"Just three simple commands: L S B L K checks the disk, unmount releases it, and wipe F S erases the broken boot."* · SFX: typing (`9.5s`, `12.6s`, `14.5s`), riser + confirm (`15.6s`) |
| **04 · `fresh`** | `17.30–21.80s`: Matching 3D `win_setup.png` monitor turns smoothly into frame with glossy light sweep; `INSTALLER FLASHED CLEANLY · 0 USB ADAPTERS` badge flips in (`Drive 0 Unallocated`). | **L4:** *"Back in the P C, Windows flashed cleanly—saving adapter cost and wait time."* · SFX: swoosh (`17.2s`) + soft boot bell (`20.1s`) |
| **05 · `cta`** | `21.80–27.50s`: 3-Command Quick Card Pack pops staggered in 3D (`01 lsblk · 02 umount · 03 wipefs --all`), glowing Volt Lime `Follow @thelinux.dev →` + bobbing `All 3 commands pinned in COMMENTS ↓`; seamless audio/verbal bridge loops into Frame 0 (`"and fix that..."` → `"Windows crashed..."`). | **L5:** *"Back up first: wiping erases all data. Commands pinned below, follow at the linux dot dev, and fix that..."* · SFX: 3 pops + confirm ding |

---

## 3. TTS Speak/Show Map (`build_video.py` Schema)

```python
VOICE_DEFAULT = "en-US-AndrewNeural"
RATE = "+2%"
LEAD_IN = 0.05
TAIL = 0.16
SCENE_PAD = 0.00
SCENE_LEAD = 0.12

LINES = [
    dict(id="L1",
         speech="Crashed Windows kept boot-looping, even with my installer U S B. Linux saved it.",
         caps=["Crashed", "Windows", "kept", "boot-looping,", "even", "with", "my", "installer", "USB.|3", "Linux", "saved", "it."]),
    dict(id="L2",
         speech="Zero adapter wait time: I pulled the S S D, plugged it inside my Linux laptop, and listed it.",
         caps=["Zero", "adapter", "wait", "time:", "I", "pulled", "the", "SSD,|3", "plugged", "it", "inside", "my", "Linux", "laptop,", "and", "listed", "it."]),
    dict(id="L3",
         speech="Just three simple commands: L S B L K checks the disk, unmount releases it, and wipe F S erases the broken boot.",
         caps=["Just", "3", "simple", "commands:", "lsblk|5", "checks", "the", "disk,", "umount|6", "releases", "it,", "and", "wipefs|6", "erases", "the", "broken", "boot."]),
    dict(id="L4",
         speech="Back in the P C, Windows flashed cleanly—saving adapter cost and wait time.",
         caps=["Back", "in", "the", "PC,|2", "Windows", "flashed", "cleanly—", "saving", "adapter", "cost", "and", "wait", "time."]),
    dict(id="L5",
         speech="Back up first: wiping erases all data. Commands pinned below, follow at the linux dot dev, and fix that",
         caps=["Back", "up", "first:", "wiping", "erases", "all", "data.", "Commands", "pinned", "below,", "follow", "@thelinux.dev|4", "and", "fix", "that..."]),
]
```
