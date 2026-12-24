# Linux File System (FHS 3.0) — Complete Cheatsheet

## 1. Complete Root Directory Map (`/`)

| Folder | Role | Real Examples | Storage Backing |
|---|---|---|---|
| **`/`** | Root of the entire VFS tree | Anchor of every path | Disk (`ext4`/`xfs`/`btrfs`) |
| **`/boot`** | Bootloader & Linux kernel loaded before `/` mounts | `vmlinuz-*`, `initramfs`, `/boot/grub` | Disk (often own partition) |
| **`/bin`**, **`/sbin`** | Essential user & admin commands *(symlinked to `/usr/*` in UsrMerge)* | `sh`, `ls`, `mount`, `fsck` | Disk (symlink → `/usr`) |
| **`/lib`**, **`/lib64`** | Essential shared C/kernel libraries *(symlinked to `/usr/lib*`)* | `libc.so.6`, kernel modules | Disk (symlink → `/usr`) |
| **`/usr`** | Secondary hierarchy: shared user apps, libs & `/usr/local` | `/usr/bin/python3`, `/usr/local/bin` | Disk (read-mostly) |
| **`/opt`** | Self-contained third-party / vendor packages | `/opt/google/chrome` | Disk |
| **`/etc`** | Host-specific editable text configuration files | `/etc/fstab`, `/etc/hosts`, `nginx.conf` | Disk |
| **`/var`** | Variable runtime files that grow over time | `/var/log`, `/var/lib`, `/var/tmp` | Disk |
| **`/srv`** | Site-specific data served by system services | `/srv/www`, `/srv/ftp` | Disk |
| **`/home/<user>`** | Personal files & workspaces for regular users | `/home/alex/projects` | Disk |
| **`/root`** | Superuser (`root`) private home *(separate so `/home` failure won't lock root out)* | `/root/.ssh` | Disk |
| **`/mnt`**, **`/media`** | Mount points (`mnt` = manual admin, `media` = auto USB/removable) | `/mnt/backup`, `/media/usb` | Attach point |
| **`/tmp`** | Shared scratch space (`1777` sticky bit); `/var/tmp` survives reboots longer | App temp files, sockets | Disk or `tmpfs` (RAM) |
| **`/run`** | Early-boot volatile runtime state *(replaced `/var/run` in FHS 3.0)* | `.pid` files, `/run/lock`, systemd | **`tmpfs` (RAM)** |
| **`/lost+found`** | Orphaned inode fragments salvaged after crash recovery (`fsck`) | `#128441` recovered blocks | Per native partition |
| **`/dev`** | Hardware devices via `(major, minor)` driver IDs | `/dev/nvme0n1` (`259,0`), `/dev/null` (`1,3`) | Virtual (`devtmpfs`) |
| **`/proc`** | Live process, kernel & `/proc/sys` (`sysctl`) interface | `/proc/cpuinfo`, `/proc/<PID>/` | Virtual (`procfs`) |
| **`/sys`** | Structured kernel device, driver & power tree | `/sys/class/net`, `/sys/block` | Virtual (`sysfs`) |

---

## 2. Dentry vs. Inode + Hard Links vs. Symlinks

```text
  Directory (/home/alex)          Inode Table               Disk Blocks
  ┌───────────────────────┐      ┌──────────────────┐      ┌───────────────┐
  │ dentry: "app.py"  ────┼─────►│ Inode #48291     │─────►│ 0x1A, 0x1B    │
  │ dentry: "bak.py"  ────┼──┐   │ nlink = 2        │      └───────────────┘
  └───────────────────────┘  │   │ open_fd = 1      │
                             └──►│ (NO filename!)   │
                                 └──────────────────┘
```

- **Hard link (`ln a b`)**: Second dentry → **same inode `#`** (same disk only; data stays alive while `nlink > 0` or `open_fd > 0`).
- **Symlink (`ln -s a b`)**: **New inode** storing a target path string (crosses disks, links directories, breaks if target moves).

---

## 3. Essential Commands

```bash
ls -l /                       # See UsrMerge symlinks (bin -> usr/bin, lib -> usr/lib)
ls -li                        # Show inode numbers + hard-link counts
stat file.txt                 # Inspect full inode metadata
findmnt                       # Visualize the entire mounted VFS tree
df -hT && df -i               # Free space + filesystem type + free inode slots
echo $PATH                    # Inspect binary lookup order (/usr/local/bin vs /usr/bin)
ls -lh /proc/cpuinfo          # Confirm 0-byte virtual kernel file generating live text
ls -l /dev/nvme0n1 /dev/null  # Block (b) vs Char (c) + major, minor driver numbers
lsof +L1                      # Find deleted files still held open by processes
```
