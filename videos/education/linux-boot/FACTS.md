# Linux boot Reel: fact check (UEFI firmware to logged-in user)

Checked 2026-12-27. Status words: **VERIFIED** (primary source or run on this machine), **CAVEAT** (true with a qualifier), **UNVERIFIED** (keep off screen).

Test machine: Ubuntu 26.04.1, kernel 7.0.0-48, systemd 259, x86-64 laptop, UEFI, Secure Boot **disabled**, shim + GRUB, initramfs-tools, LUKS + LVM + ext4, GDM. Raw redacted output: `scripts/_tmp/real-boot.txt`.

## 1. The chain

| # | What runs | Loads | Hands over to | Why it cannot do the next job |
|---|---|---|---|---|
| 0 | Power/reset. A security processor (AMD PSP, Intel ME) may run first, then the x86 cores start at the reset vector | First firmware code from flash | UEFI firmware | Hardware only starts executing; RAM and devices are not ready |
| 1 | **UEFI firmware** from flash: hardware init (POST) | UEFI drivers for what it needs to boot | UEFI boot manager | Init code alone does not know which OS to start |
| 2 | **UEFI boot manager** reads `BootOrder` and `Boot####` from NVRAM | The EFI program named by the entry, from the **EFI System Partition** (FAT). No usable entry: removable/fallback path `\EFI\BOOT\BOOTX64.EFI` | shim | Firmware is only required to read FAT and run EFI programs. It knows nothing about your Linux root |
| 3 | **shim** (Secure Boot first stage) | `grubx64.efi` | GRUB | shim only verifies and starts the next program; no menu, no kernel choice |
| 4 | **GRUB** | `grub.cfg`, then `vmlinuz` + `initramfs` into RAM, plus the kernel command line (`root=...`) | Kernel entry point | A loader is not an OS: no processes, no drivers for running the system |
| 5 | **Kernel image**: decompresses itself, then `start_kernel()`: memory, scheduler, interrupts, built-in drivers; unpacks initramfs into a RAM filesystem | Built-in drivers only | Runs `/init` from initramfs as **PID 1** | The driver or unlock step needed for the real disk may not be built in (here NVMe and dm-crypt are modules), and asking for a passphrase is userspace work |
| 6 | **initramfs `/init`** (a shell script with initramfs-tools; systemd with dracut) | udev handles device events, `modprobe` loads modules; `cryptsetup` unlocks LUKS; `lvm` activates volumes | Mounts real root, then `run-init` / `switch_root` | It is a small temporary system in RAM; the real services live on the disk |
| 7 | **switch_root** | Moves `/dev`, `/proc`, `/sys`, `/run` to the new root, deletes initramfs files, **execs** the real init | **systemd**, still PID 1 | Its only job is the swap |
| 8 | **systemd** (PID 1) | Unit files; aims at `default.target` (here `graphical.target`, which pulls in `multi-user.target`) and starts independent units **in parallel** | `gdm.service` (graphical) or `getty` + `agetty` (text console) | PID 1 manages services; it does not draw a login screen or check passwords |
| 9 | **GDM** greeter, or **agetty** which runs `/bin/login` | The login UI. The greeter is itself a logind session | **PAM** | The UI only collects the answer; PAM decides |
| 10 | **PAM** stack (a library inside the login program, not a daemon) | `pam_unix` checks the hash from `/etc/shadow`; or SSSD/LDAP and others | Session setup: `pam_systemd` | Authentication proves who you are; it does not create a tracked session by itself |
| 11 | **pam_systemd + systemd-logind** | Session scope, `/run/user/UID`, and `user@UID.service` | **user systemd** (`systemd --user`) | logind tracks sessions; it does not run your apps |
| 12 | **user systemd + desktop session** | GNOME Shell and user services (`graphical-session.target`) | You: logged in | Done |

Notes: systemd-boot can replace GRUB (UEFI only, reads entries from ESP/XBOOTLDR). With the **EFI stub** the firmware can start the kernel directly, with no separate bootloader.

## 2. Claim table

| # | Claim | Source | Status | Safe on-screen wording |
|---|---|---|---|---|
| 1 | Firmware may not be the first code on the chip | [coreboot: AMD 17h](https://doc.coreboot.org/soc/amd/family17h.html): PSP runs, then releases x86 from reset | CAVEAT (verified for AMD 17h; do not generalise the steps) | "Power on. Firmware wakes the hardware." Never "the very first instruction is BIOS" |
| 2 | UEFI boot manager follows boot order stored in NVRAM | [UEFI 2.11 §3](https://uefi.org/specs/UEFI/2.11/03_Boot_Manager.html); `efibootmgr` | VERIFIED | "UEFI reads its boot list" |
| 3 | Fallback path `\EFI\BOOT\BOOTX64.EFI` | same §3 | VERIFIED | usually not needed on screen |
| 4 | ESP is a FAT partition | [UEFI 2.11 §13](https://uefi.org/specs/UEFI/2.11/13_Protocols_Media_Access.html); `lsblk` shows `vfat /boot/efi` | VERIFIED | "a small FAT partition: the ESP" |
| 5 | With Secure Boot on, images are checked against allowed (`db`) and revoked (`dbx`) signatures | [UEFI 2.11 §32](https://uefi.org/specs/UEFI/2.11/32_Secure_Boot_and_Driver_Signing.html) | VERIFIED | "Secure Boot checks signatures" |
| 6 | shim tries the firmware load, then validates against its own certificate | [shim README](https://github.com/rhboot/shim) | VERIFIED | "shim vouches for GRUB" |
| 7 | shim can be in the path with Secure Boot off | this machine: boot entry runs `shimx64.efi`, `mokutil` says disabled | VERIFIED (this machine) | - |
| 8 | With Secure Boot + shim, GRUB verifies the kernel | [GRUB manual: shim](https://www.gnu.org/software/grub/manual/grub/html_node/UEFI-secure-boot-and-shim.html) | VERIFIED | "each step checks the next" only up to the kernel |
| 9 | Locally built initramfs is normally not covered by that signature; a UKI can cover kernel + initrd together | [systemd-stub(7)](https://man7.org/linux/man-pages/man7/systemd-stub.7.html) covers the UKI half | CAVEAT: first half is inference | Never "Secure Boot verifies everything" |
| 10 | GRUB `linux` loads the kernel and command line, `initrd` loads the initramfs | [linux](https://www.gnu.org/software/grub/manual/grub/html_node/linux.html), [initrd](https://www.gnu.org/software/grub/manual/grub/html_node/initrd.html) | VERIFIED | "GRUB loads vmlinuz + initramfs into RAM" |
| 11 | systemd-boot is UEFI-only and reads entries from ESP / XBOOTLDR | [systemd-boot(7)](https://man7.org/linux/man-pages/man7/systemd-boot.7.html) | VERIFIED | "GRUB (or systemd-boot)" |
| 12 | EFI stub boots the kernel with no conventional bootloader | [EFI stub](https://docs.kernel.org/admin-guide/efi-stub.html) | VERIFIED | "a bootloader is optional" |
| 13 | The x86 kernel image has a decompressor that unpacks the real kernel | [misc.c](https://github.com/torvalds/linux/blob/master/arch/x86/boot/compressed/misc.c) | VERIFIED (x86; arm64 has no self-decompressor) | "the kernel unpacks itself" |
| 14 | `start_kernel` sets up memory, then the scheduler; drivers come after | [main.c](https://github.com/torvalds/linux/blob/master/init/main.c) | VERIFIED | "memory, scheduler, drivers" |
| 15 | initramfs is a cpio archive unpacked into rootfs; `/init` runs as PID 1 | [ramfs/rootfs/initramfs](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html); log `Run /init as init process` | VERIFIED | "a mini system in RAM" |
| 16 | Kernel can boot without that `/init` and mount root itself | same page | VERIFIED | "most distros use an initramfs", not "Linux cannot boot without it" |
| 17 | udev receives device events | [udev(7)](https://man7.org/linux/man-pages/man7/udev.7.html) | VERIFIED | "udev finds devices, loads drivers" |
| 18 | cryptsetup unlocks LUKS into a device-mapper device; LVM then gives logical volumes | [cryptsetup(8)](https://man7.org/linux/man-pages/man8/cryptsetup.8.html), [lvm(8)](https://man7.org/linux/man-pages/man8/lvm.8.html); `lsblk` | VERIFIED. LUKS/LVM are optional | "if your disk is encrypted: unlock" |
| 19 | switch_root moves the API mounts, removes old files, starts new init | [switch_root(8)](https://man7.org/linux/man-pages/man8/switch_root.8.html) | VERIFIED. initramfs-tools uses `run-init`; systemd initrds do their own switch-root ([bootup(7)](https://man7.org/linux/man-pages/man7/bootup.7.html)) | "swap the RAM root for the real root" |
| 20 | systemd is PID 1 and manages userspace; other inits exist | [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html) | CAVEAT | "on most major distros: systemd" |
| 21 | Targets group units; units start in parallel unless ordered | [bootup(7)](https://man7.org/linux/man-pages/man7/bootup.7.html), [systemd.special(7)](https://man7.org/linux/man-pages/man7/systemd.special.7.html) | VERIFIED | "starts services in parallel" (not "all at once") |
| 22 | GDM provides graphical login and authenticates via PAM | [GDM README](https://gitlab.gnome.org/GNOME/gdm); this machine: `/etc/pam.d/gdm-password`, `gdm-password:session` in journal | VERIFIED. GNOME only; KDE etc. differ | "the display manager (GDM here)" |
| 23 | agetty prompts for a name and runs `/bin/login` | [agetty(8)](https://man7.org/linux/man-pages/man8/agetty.8.html) | VERIFIED | "no desktop? getty" |
| 24 | PAM is a set of libraries | [pam(8)](https://man7.org/linux/man-pages/man8/pam.8.html) | VERIFIED | "PAM checks it" |
| 25 | `pam_unix` uses passwd/shadow; password is stored as a hash | [pam_unix(8)](https://man7.org/linux/man-pages/man8/pam_unix.8.html), [shadow(5)](https://man7.org/linux/man-pages/man5/shadow.5.html) | VERIFIED. Backends: `pam_sss`, LDAP etc. ([nsswitch.conf(5)](https://man7.org/linux/man-pages/man5/nsswitch.conf.5.html)) | "PAM compares hashes, e.g. from /etc/shadow". Never "decrypts your password" |
| 26 | pam_systemd registers the session, creates `/run/user/UID`, starts `user@.service` | [pam_systemd(8)](https://man7.org/linux/man-pages/man8/pam_systemd.8.html), [logind](https://man7.org/linux/man-pages/man8/systemd-logind.service.8.html), [user@.service(5)](https://man7.org/linux/man-pages/man5/user@.service.5.html) | VERIFIED | "logind opens your session, your own systemd starts" |
| 27 | Ubuntu 25.10+ default initramfs tool is dracut (systemd inside); upgraded machines can still use initramfs-tools | [26.04 release notes](https://documentation.ubuntu.com/release-notes/26.04/summary-for-lts-users/index.html) | VERIFIED; this machine uses initramfs-tools | do not name a tool on screen |

uefi.org returns 403 to scripted fetches. Claims 2-5 were read from search-result excerpts of those pages, not full page text. Open them in a browser before quoting a section number on screen. The `ExitBootServices()` handover ([§7](https://uefi.org/specs/UEFI/2.11/07_Services_Boot_Services.html)) and PI phase names SEC/PEI/DXE/BDS were not read: **UNVERIFIED**, keep off screen.

## 3. Oversimplifications commenters will attack

1. "BIOS loads GRUB" on a UEFI video. Say "UEFI firmware". No MBR boot sector in this chain.
2. "GRUB is required." systemd-boot and EFI stub exist.
3. "initramfs holds all drivers" or "is required". It holds what early boot needs; a custom kernel can skip it.
4. "The kernel mounts your encrypted disk." Userspace `cryptsetup` sets it up; the kernel does the crypto.
5. "`switch_root` starts a new process." It execs, so PID stays 1.
6. "Targets are runlevels that run one after another." They are grouping units; much runs in parallel.
7. "Login screen appears after boot finishes." Here `gdm.service` started at 22.5 s, `graphical.target` was reached at 27.3 s.
8. "systemd checks your password." PAM does.
9. "Password is compared with the one in `/etc/passwd`." Hash in `/etc/shadow`, or a network backend.
10. "Secure Boot encrypts the disk / stops all malware / is Microsoft only." It checks signatures; LUKS encrypts.
11. "`systemd-analyze blame` shows what slows boot." Here `apt-daily-upgrade` shows 47 s while userspace boot is 14.6 s. The man page warns the list can mislead.
12. "`initrd.img` is an initrd ramdisk." It is an initramfs archive with a legacy name.

## 4. Real numbers from this machine (one boot, not a benchmark)

`systemd-analyze`: **19.9 s firmware + 5.2 s loader + 12.7 s kernel + 14.6 s userspace = 52.4 s**.

- "kernel 12.7 s" **includes the initramfs** (no separate initrd figure here).
- Kernel clock: `/init` at **0.87 s**, NVMe detected **1.29 s**, root mounted **12.60 s**. The 11 s gap is most likely the LUKS passphrase prompt (**inference**: LUKS root + cryptroot in initramfs; confirm with the owner).
- `gdm.service` 22.5 s, greeter session 22.6 s, `graphical.target` 27.3 s (kernel clock).
- After the password was accepted: PAM session open 41.68 s, desktop `graphical-session.target` 45.90 s = **about 4.2 s**.
- GRUB menu is hidden with `GRUB_TIMEOUT=0`; why the loader still takes 5.2 s was not investigated.
- `journalctl -o short-monotonic` shows kernel lines at 13.6 s+: that is when journald read them. Use source timestamps (or `dmesg`).

Safe on-screen: "One real laptop: 52 seconds from firmware to services up (includes unlocking the disk)". Do not imply it is typical. Do not show raw `blame` / `critical-chain` / `efibootmgr` output: it carries device identifiers and work-software names.

## 5. Voice split (speak vs show)

| Show | Speak |
|---|---|
| UEFI | U E F I |
| NVRAM | N V RAM |
| ESP | E S P, or "the EFI partition" |
| GRUB | grub |
| `vmlinuz` | "v m Linux, zee" (test the clip), or just "the kernel" |
| initramfs | "init RAM F S" |
| LUKS | "lucks" |
| udev | "you-dev" |
| PID 1 | "P I D one" |
| `switch_root` | "switch root" |
| PAM | "pam" |
| `/etc/shadow` | "the shadow file" |
| GDM, systemd | "G D M", "system D" |
| x86-64 | "x eighty six, sixty four" |

Suggested rail: `UEFI -> Bootloader -> Kernel -> initramfs -> systemd -> Login`.
