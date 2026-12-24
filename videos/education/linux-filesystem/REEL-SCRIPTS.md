# Linux File System — Deep-Dive Audited Reel Scripts (`60–75s`)

Six faceless Instagram Reels (`@thelinux.dev`) engineered to teach beginners real
Linux kernel and filesystem mechanics cleanly at a **natural speaking pace**
(`rate="+0%"`, `~60–75s` each). Every episode pairs a clear mental model with
the exact under-the-hood mechanism, real terminal commands, and accurate caveats.

| Part | Topic | Style | Deep Kernel Concept Taught |
|---|---|---|---|
| 1 | `/`, VFS, `vfsmount` hop, `/etc/fstab` | Spatial split + path-walk tree | Path traversal jumping across filesystems + shadowing + mount persistence |
| 2 | Directory-as-inode, `nlink`, `open_fd`, `df -i` | Bento inspector + pointer map | Why directories are inodes, cross-FS hard link limits & inode exhaustion |
| 3 | `/bin`, `/sbin`, `initramfs`, UsrMerge, `/usr/local`, `/opt` | Layered stack + symlink morph | How `initramfs` unlocked UsrMerge + `$PATH` precedence |
| 4 | Boot chain, `/etc`, `/var`, `/srv`, `/home`, `/root` | Boot-to-runtime lifecycle trace | Exact boot handoff, why `/root` isn't in `/home`, & backup rules |
| 5 | `/tmp`, `/var/tmp`, `/run` (`tmpfs`), `lost+found` | RAM/disk split + sticky-bit/fsck | Sticky bit (`1777`), early-boot `tmpfs`, & orphan inodes |
| 6 | `/dev`, `/proc`, `/sys`, `sysctl` | Terminal + kernel driver panels | Major/minor shared drivers (`1,3` vs `1,9`), live `procfs`, & `sysctl` tuning |

---

## Part 1 — One tree, many filesystems (`~62–72s`)
- **Hook:** "Where's the C drive in Linux? There isn't one."
- **Script:**
  > In Linux, every path starts at one root directory: `/`, pronounced "slash." Different disks keep their own filesystems, and the kernel's Virtual File System, or VFS, sits above them with one unified interface. When you mount a disk, VFS attaches that filesystem onto an existing directory. So when a program opens `/mnt/usb/notes.txt`, the kernel walks slash, then `mnt`, then `usb`, hits the mount point, and jumps straight onto the USB disk's root inode. Any old files already inside `/mnt/usb` stay hidden, not deleted, until you unmount it. And manual mounts disappear on reboot unless saved in `/etc/fstab`. Try `findmnt` to inspect your live mount tree. Next: how filenames actually point to files.

## Part 2 — A name is not the file (`~62–72s`)
- **Hook:** "Your filename isn't stored inside your file."
- **Script:**
  > A directory is itself an inode whose table connects a name like `photo.png` to an inode number. That inode is the file's real identity record: permissions, owner, size, link count, and pointers to disk blocks, with no filename inside. A hard link adds another name to the same inode number, so it must stay on the same filesystem because each partition keeps its own inode table. A symbolic link is a separate inode storing a path string, so it can cross disks, though it breaks if the target moves. On one filesystem, renaming swaps directory entries without copying data. If you delete a name while a program keeps the file open, the blocks stay alive until closed and link count hits zero. And tiny files can exhaust inodes — `df -i` catches that even when gigabytes look free. Check inode numbers with `ls -li`. Next: why `/bin` and `/usr/bin` both exist.

## Part 3 — Why both `/bin` and `/usr/bin`? (`~60–70s`)
- **Hook:** "Why does Linux have `/bin`, `/sbin`, `/usr/bin`, and `/opt`?"
- **Script:**
  > Classic Unix kept root partitions tiny so systems could boot quickly: essential user commands lived in `/bin`, repair tools in `/sbin`, and libraries in `/lib`, ready before a separate `/usr` disk mounted. Modern Linux boots via an initial RAM filesystem called `initramfs` that mounts `/usr` early too, making that split unnecessary. Many distributions now use UsrMerge, turning `/bin`, `/sbin`, and `/lib` into symlinks under `/usr` while keeping legacy paths working. Meanwhile, `/usr/local` stores software an admin compiles or installs manually so package updates never overwrite it, and `/opt` holds self-contained third-party bundles in one folder. Run `ls -l /` and `echo $PATH` to inspect your system, since exact layouts depend on your distribution. Next: boot to live services.

## Part 4 — From power-on to live services (`~60–70s`)
- **Hook:** "Follow a Linux machine from power-on to live traffic."
- **Script:**
  > First, `/boot` commonly holds the Linux kernel image, `initramfs`, and bootloader files needed before the root filesystem mounts. Once started, `systemd` and services read host-wide configuration from `/etc`, including `/etc/fstab` and network settings. Data that changes as programs run goes under `/var`, such as growing logs in `/var/log`, databases in `/var/lib`, and caches. `/srv` is a conventional folder for site data served by your services, though real setups vary. Regular users get workspaces under `/home`, while the superuser's home is `/root` — kept outside `/home` so an admin can still recover the machine if `/home` fails to mount. Never confuse top root `/` with `/root`. For backups, prioritize `/etc`, `/home`, `/var/lib`, and `/srv`. Next: temporary and recovery folders.

## Part 5 — Scratch, live RAM & crash recovery (`~62–72s`)
- **Hook:** "`/tmp`, `/run`, and `lost+found` solve three completely different problems."
- **Script:**
  > `/tmp` is shared temporary scratch space. Its sticky bit permission (`1777`) stops users from deleting each other's temp files in a shared folder; cleanup rules vary, while `/var/tmp` generally keeps temporary files across reboots. `/run` holds live volatile runtime data such as process IDs and service sockets in memory via `tmpfs`. It replaced `/var/run` because `/var` can sit on a separate disk not mounted during early boot. Finally, `lost+found` exists on filesystems like `ext4` to hold orphaned inodes after damage or unclean shutdown: when `fsck` finds valid data blocks whose directory name disappeared, it may link them here by inode number. Recovery is never guaranteed, and `lost+found` is not a backup. Next: virtual kernel interfaces.

## Part 6 — Three windows into the kernel (`~62–73s`)
- **Hook:** "Some Linux paths aren't files on your SSD — they're live interfaces into the kernel."
- **Script:**
  > `/dev` exposes hardware and pseudo-devices as nodes through `devtmpfs`. A major number picks the kernel driver, and a minor number selects the specific unit — for instance, `/dev/null` and `/dev/urandom` share major driver `1` with different minors, while block devices buffer disk sectors. `/proc` exposes live processes and kernel state via `procfs`; tools like `ps` and `top` read `/proc` process folders, and `/proc/cpuinfo` streams live text on read even when `ls -lh` reports zero bytes. Subtrees like `/proc/sys` even let `sysctl` tune running kernel settings in memory. Finally, `/sys` exposes structured buses, drivers, and device attributes through `sysfs`. Inspect them read-only with `ls -l /dev` and `cat /proc/cpuinfo`. Follow `@thelinux.dev` and comment `"LINUX"` for the complete 6-part guide and simulator.
