# Linux File System (FHS 3.0) — Complete Deep-Dive Guide

Everything in Linux lives under a single inverted tree starting at **`/`** (root)
— no `C:\`, `D:\`, or separate drive letters. This folder covers **100% of the
modern Linux Filesystem Hierarchy Standard (FHS 3.0 + UsrMerge + kernel virtual
filesystems)** in a clean, beginner-friendly 6-part structure.

---

## Core Mental Models

1. **One Unified Tree (`/`) + VFS**: The kernel's **Virtual File System (VFS)** hides disks (`ext4`, `xfs`), USBs (`/mnt`, `/media`), RAM (`tmpfs`), and kernel interfaces behind one `/` tree.
2. **Phonebook + Passport (`Dentry` + `Inode`)**: Directories map names to **inode numbers**. Filenames do **not** live inside files.
3. **Every Folder Has One Clear Job**: Boot (`/boot`), Programs (`/bin`, `/sbin`, `/lib`, `/usr`, `/opt`), Settings (`/etc`), Data (`/var`, `/srv`, `/home`, `/root`), Volatile & Recovery (`/tmp`, `/run`, `/lost+found`), and 0-Byte Kernel Interfaces (`/dev`, `/proc`, `/sys`).

---

## Folder Structure

```text
linux-filesystem/
├── README.md                                  ← You are here
├── cheatsheet.md                              ← Complete FHS 3.0 + UsrMerge 1-page reference
├── REEL-SCRIPTS.md                            ← 6 under-1-minute Reel scripts & 6 visual styles
├── lessons/
│   ├── 01-no-c-drive-vfs-and-mounting.md      ← Part 1: /, VFS, /mnt, /media & mount shadowing
│   ├── 02-dentries-and-inodes.md              ← Part 2: Dentries, inodes, open_fd, hard vs symlinks
│   ├── 03-programs-and-usrmerge.md            ← Part 3: /bin, /sbin, /lib, /usr (UsrMerge) & /opt
│   ├── 04-boot-configs-logs-and-users.md      ← Part 4: /boot, /etc, /var, /home, /root & /srv
│   ├── 05-volatile-runtime-and-recovery.md    ← Part 5: /tmp, /run (tmpfs) & /lost+found (fsck)
│   └── 06-virtual-kernel-filesystems.md       ← Part 6: /dev (major/minor), /proc & /sys
└── diagrams/
    └── linux-filesystem-interactive.html      ← Clickable FHS + Inode + Kernel simulator
```
