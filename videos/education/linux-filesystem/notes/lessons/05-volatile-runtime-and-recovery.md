# Lesson 5 — Volatile Runtime & Crash Recovery (`/tmp`, `/run`, `/lost+found`)

Three folders in `/` handle **temporary scratch files**, **early-boot RAM
state**, and **disk crash recovery**.

---

## 1. `/tmp` vs. `/var/tmp` & the Sticky Bit (`1777`)
- **`/tmp`**: Shared scratch workspace for programs and users (`1777` / `drwxrwxrwt`). The **sticky bit (`t`)** lets anyone create temp files while blocking User A from deleting or renaming User B's files. Cleanup rules vary by distro, and `/tmp` isn't always stored in RAM.
- **`/var/tmp`**: Temporary files meant to **survive across reboots** longer than `/tmp` (per FHS 3.0, `/var/tmp` must not be cleared on boot).

---

## 2. `/run` — Early-Boot Runtime State (FHS 3.0)
- **Why was `/run` created?**
  Historically, services stored `.pid` files and Unix sockets in `/var/run` and `/var/lock`.
  The problem: at early boot, `/var` might live on a separate disk that isn't mounted yet!
- **How `/run` solves it**:
  FHS 3.0 introduced `/run`, mounted directly in **RAM (`tmpfs`)** from the very first moment of boot.
  - Holds running daemon PIDs, systemd state (`/run/systemd`), D-Bus sockets, and `/run/lock`.
  - `/var/run` on modern Linux is just a **symlink** to `/run`.
  - Clears completely on every power-off because it lives in RAM.

---

## 3. `/lost+found` — Orphan Inodes & `fsck` Recovery
- Native filesystems that provide it (such as `ext2`, `ext3`, and `ext4`) create a `lost+found` folder at the partition's root.
- **What is an orphaned inode?** After disk damage or an unclean shutdown, data blocks and an inode (`#128441`) can still exist on disk even though the directory entry (`dentry`) naming it was lost. When `fsck` runs, it **may** reattach recovered orphaned fragments here named by inode number.
- **Caveat:** `lost+found` is not a backup, and recovery is never guaranteed.
