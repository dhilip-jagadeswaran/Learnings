# Lesson 4 — Boot, Configs, Logs & Users (`/boot`, `/etc`, `/var`, `/home`, `/root`, `/srv`)

Follow a Linux machine from **power-on** to **serving live traffic** and each
of these six folders falls straight into place:

---

## 1. `/boot` — Before Linux Even Starts
- Holds the static files needed to boot the machine before `/` is fully mounted:
  - **`vmlinuz-*`**: The compressed Linux kernel image.
  - **`initramfs` / `initrd.img-*`**: Minimal initial RAM disk loaded into memory to mount the real `/` filesystem.
  - **`/boot/grub/` & `/boot/efi/`**: Bootloader menus and EFI executables.

## 2. `/etc` — Host-Specific Settings
- Stands for *Editable Text Configuration* (originally *et cetera*).
- Every service and OS setting on that specific machine lives here as readable text:
  - `/etc/fstab` (disk mount table), `/etc/hosts`, `/etc/passwd`, `/etc/nginx/nginx.conf`.
- Rule of thumb: **back up `/etc` before editing configs**.

## 3. `/var` — Variable Runtime Data (Grows Over Time)
- `/usr` is read-mostly; `/var` holds everything that changes and grows while the system runs:
  - `/var/log` (system & app logs — the #1 place to check when disk fills up!)
  - `/var/lib` (databases like Postgres/MySQL, Docker/container state)
  - `/var/cache` (package manager & app caches), `/var/spool` (print/mail queues)

## 4. `/srv` — Service Data
- Stands for **Service Data**: site-specific files served by your server protocols, such as `/srv/www` (web) or `/srv/ftp`, kept separate from `/home` and `/usr`.

## 5. `/home` vs. `/root` — Never Confuse These Two!
- **`/home/<username>`**: Personal workspace for regular users (`/home/alex`).
- **`/root`**: Private home folder for the superuser (`root` UID `0`). It sits at `/root`, **not** inside `/home`, so `root` can still log in and repair the system if `/home` sits on a damaged disk or fails to mount.
- **`/`** is the root of the filesystem; **`/root`** is the root user's home folder.

---

## 6. Boot Handoff & Backup Priority Cheat Rule
- **Boot sequence:** `UEFI/BIOS` → `/boot/efi` & `GRUB` → loads `vmlinuz` + `initramfs` → mounts `/` → `systemd` reads `/etc` → services write live state to `/run` and growing state to `/var` & `/srv`.
- **What to back up first:** **`/etc`** (configuration), **`/home`** (user data), **`/var/lib`** (databases/state), and **`/srv`** (served site assets). Keep `/var/log` trimmed with `logrotate` and treat `/var/cache` as rebuildable.
