# Lesson 1 — Why Linux Has No `C:\` Drive (VFS & Mounting)

## The Beginner Shock

On Windows, every physical partition gets its own letter and its own separate folder tree:

```text
  C:\Users\alex         ← SSD Partition 1
  D:\Movies             ← SSD Partition 2
  E:\Backup             ← USB Stick
```

Linux refuses to do that. Whether you have 1 NVMe drive, 4 cloud disks, and a USB
stick plugged in, **every single path starts from `/` (pronounced "slash" or "root")**.

---

## How Does One Tree Hold Multiple Disks? (VFS)

Inside the Linux kernel sits a translation layer called **VFS (Virtual File System)**.

When a program calls `open()`, `read()`, or `write()`, it never talks directly to
an `ext4` SSD driver or a USB FAT32 driver. It talks to **VFS**, and VFS routes
each path to whichever filesystem driver owns that branch of `/`:

```text
  Your App: open("/mnt/usb/notes.txt")
        │
        ▼
  ┌─────────────────────────────────────────┐
  │   VFS (Virtual File System in Kernel)   │
  └──────┬─────────────────────┬────────────┘
         │ /                   │ /mnt/usb
         ▼                     ▼
   ext4 (Main SSD)      vfat (USB Stick)
```

That is why one unified interface works across local SSDs, RAM disks (`tmpfs`),
network shares (`nfs`), and kernel virtual files (`/proc`).

---

## Mounting: Plugging a Disk Into a Folder

When you plug in a second SSD or USB drive (`/dev/sdb1`), Linux does **not**
invent `D:\`. Instead, you attach (**mount**) that disk onto an existing folder:

```bash
sudo mount /dev/sdb1 /mnt/usb
```

### What Happens Under the Hood (`vfsmount` Path Walk & Mount Shadowing)
1. `/mnt/usb` is just a normal directory inode on your main `ext4` disk.
2. When a program opens `/mnt/usb/notes.txt`, the kernel walks component by component (`/` → `mnt` → `usb`). When it hits `usb`'s mount point (`vfsmount` in the mount table), VFS **jumps directly to `/dev/sdb1`'s root inode** and resolves `notes.txt` there.
3. **Mount shadowing**: If `/mnt/usb` already had files inside it *before* mounting, they are **not deleted** — they are temporarily **hidden (shadowed)** until you run `sudo umount /mnt/usb`.
4. **Persistence & busy mounts**: Manual `mount` commands vanish on reboot unless recorded in **`/etc/fstab`** (or a `systemd.mount` unit). Trying `umount` while a shell or process has its working directory (`cwd`) or an open file inside `/mnt/usb` fails with `target is busy` (`lsof +f -- /mnt/usb`).

---

## Try Checking Your Own Mounts

```bash
findmnt     # Shows the exact tree of mounted filesystems on your machine
cat /etc/fstab  # Persistent mount definitions applied at boot
df -hT      # Shows disk usage AND filesystem type (ext4, xfs, tmpfs, proc)
```
