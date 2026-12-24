# Lesson 6 — The 0-Byte Kernel Files (`/dev`, `/proc`, `/sys`)

Not every path inside `/` occupies blocks on your SSD. Three special
directories are **virtual interfaces** managed directly by the Linux kernel.

---

## 1. `/dev` — Hardware Plugs (`devtmpfs`) & Major/Minor Routing
Linux exposes storage disks, terminals, keyboards, and pseudo-devices as files
inside `/dev`, routed to kernel drivers by **Major** (kernel driver ID) and **Minor**
(specific device/behavior inside that driver):

```bash
ls -l /dev/nvme0n1 /dev/null /dev/urandom
# brw-rw---- 1 root disk 259, 0  /dev/nvme0n1   ← 'b' Block device (NVMe driver 259, unit 0)
# crw-rw-rw- 1 root root   1, 3  /dev/null      ← 'c' Character stream (mem driver 1, minor 3)
# crw-rw-rw- 1 root root   1, 9  /dev/urandom   ← 'c' Character stream (same mem driver 1, minor 9)
```

- **Block (`b`)**: Fixed-size buffered blocks (NVMe, SATA, USB drives).
- **Character (`c`)**: Unbuffered raw byte streams (`/dev/tty`, `/dev/urandom`, `/dev/null`).

---

## 2. `/proc` — Process, Kernel Stats & Live Tuning (`procfs`)
Run `ls -lh /proc/cpuinfo` on a Linux machine:

```bash
-r--r--r-- 1 root root 0 Dec 21 20:30 /proc/cpuinfo
```

- Entries such as `/proc/cpuinfo` produce live text dynamically when opened/read, so a reported size of `0` doesn't mean empty *(though not every entry under `/proc` reports `0` bytes)*.
- Tools like `top`, `htop`, and `ps` read `/proc/<PID>/` directories directly through `procfs`.
- **Not all of `/proc` is read-only**: Subtrees under **`/proc/sys/`** (managed via `sysctl`) accept writes to tune live kernel networking/VM parameters in RAM without touching disk!

---

## 3. `/sys` — Structured Hardware & Driver Tree (`sysfs`)
- While `/proc` focuses on **processes and kernel stats**, `/sys` exposes a clean,
  one-value-per-file hierarchy of **hardware buses, block devices, network interfaces,
  and power/driver attributes** (e.g., `/sys/class/net/eth0/address`, `/sys/block/nvme0n1/size`).
- Like `/proc`, `/sys` stores **0 bytes on SSD**, and selected attributes can even configure hardware states (such as screen backlight or CPU governors).
