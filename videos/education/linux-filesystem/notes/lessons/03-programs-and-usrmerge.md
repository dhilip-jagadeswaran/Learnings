# Lesson 3 — Programs & UsrMerge (`/bin`, `/sbin`, `/lib`, `/usr`, `/opt`)

Beginners are often confused why Linux has `/bin`, `/sbin`, `/lib`, `/usr/bin`,
`/usr/sbin`, `/usr/lib`, and `/opt`. Once you know the history — and **UsrMerge**
— it becomes completely logical.

---

## 1. The Historical Split (Why 4 Folders Existed)

On early Unix machines with tiny disks, the root partition (`/`) had to stay
tiny so it could boot quickly, while larger programs lived on a second disk
mounted at `/usr`:

- **`/bin`** (*User Binaries*): Essential commands needed during single-user boot & recovery (`sh`, `ls`, `cp`, `cat`).
- **`/sbin`** (*System Binaries*): Essential admin & disk-repair tools (`fsck`, `mount`, `fdisk`, `ip`).
- **`/lib` & `/lib64`**: Shared `.so` libraries and kernel modules needed by `/bin` and `/sbin` *before* `/usr` mounted.
- **`/usr`** (*Unix System Resources*): Secondary read-mostly hierarchy holding all installed apps, libraries, and docs (`/usr/bin`, `/usr/sbin`, `/usr/lib`, `/usr/share`).

---

## 2. Why UsrMerge Became Safe (`initramfs`) + Modern Symlinks

Modern Linux boots via an initial RAM filesystem (**`initramfs`**) loaded by the
bootloader. Because `initramfs` mounts `/` (and `/usr` when separate) **before**
handing off to `systemd` (`PID 1`), the old early-boot reason for separate `/bin`
and `/sbin` vanished.

Many modern Linux distributions (including Ubuntu, Debian, Fedora, Arch, and openSUSE)
use **UsrMerge** — though the exact layout depends on the distribution. Run
`ls -l /` to inspect yours; on UsrMerge systems, top-level paths are symlinks:

```text
  /bin   -> usr/bin
  /sbin  -> usr/sbin
  /lib   -> usr/lib
  /lib64 -> usr/lib64   (on 64-bit architectures that use lib64)
```

---

## 3. `/usr/local`, `/opt` & `$PATH` Order

- **`/usr/local`** (`/usr/local/bin`, `/usr/local/lib`): Software you compile or install manually as an administrator (`make install`, custom scripts) so updates from your distro's package manager (`apt`/`dnf`) never overwrite it.
- **`/opt`** (*Optional*): Self-contained third-party or vendor bundles (e.g., `/opt/google/chrome`, vendor agents) that ship their own libraries in one folder, with configs/state in `/etc/opt` and `/var/opt`.
- **Inspect lookup order**: Run `echo $PATH` and `which -a python3` — directories earlier in `$PATH` (often `/usr/local/bin` before `/usr/bin`) win first.
