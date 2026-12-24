# Linux SSD Rescue Without a USB Adapter — 3-Command Safety Guide (`@thelinux.dev`)

## When This Works (Hardware Compatibility Gate)

- Your SSD has a crashed Windows install that keeps booting into a **Blue Screen (BSOD)** — even with a bootable Windows Installer USB plugged in to erase and flash a fresh OS.
- Your Linux laptop has a **compatible spare internal drive bay**: match **interface & key** (`M.2 NVMe PCIe M-key` vs `M.2 SATA B-key/B+M` vs `2.5" SATA`) and physical length (`2280` vs `2242`/`2230`).
- **Power off completely:** Shut down and unplug both machines before touching internal connectors — **never hot-plug** an internal M.2 or SATA drive, and disable Fast Startup.
- **Software vs hardware failures:** `wipefs` fixes corrupted partition/EFI boot metadata; it cannot fix physically failing NAND flash (check `sudo smartctl -a /dev/nvme1n1` if errors persist).

## Just 3 Simple Commands (⚠️ Double-Check Disk Name!)

| Step | Command | Purpose |
|---|---|---|
| **1. List & Verify** | `lsblk -o NAME,SIZE,MODEL,TRAN,MOUNTPOINTS` | Confirm `/dev/nvme1n1` (NVMe) or `/dev/sdX` (SATA) by **SIZE + MODEL + TRAN**; verify `MOUNTPOINTS` has **no** `/`, `/boot`, or `/home`. |
| **2. Unmount Partitions** | `sudo umount /dev/nvme1n1p*` | Releases any desktop auto-mounted partitions (`p*` for NVMe, `sdX*` for SATA) before wiping. |
| **3. Wipe Boot Signatures** | `sudo wipefs --all /dev/nvme1n1` | Cleanly removes corrupted partition table & boot signatures cleanly (run `wipefs --all /dev/nvme1n1p*` first if desktop holds partition metadata; optional `sudo sgdisk --zap-all /dev/nvme1n1` for backup GPT headers). |

> **From Part 1 & Part 6 (`linux-filesystem` series):** Linux has no `C:\` or `D:\` drive letters — it exposes raw disks as `/dev/nvme1n1` / `/dev/sdX` nodes and attaches partitions onto folders (`MOUNTPOINTS`). That's why `lsblk` checks `MOUNTPOINTS` and `sudo umount` detaches them before `wipefs --all` clears the raw block device.

> **Warning — NOT Data Recovery:** `wipefs --all` makes existing partitions and files immediately inaccessible. Always back up important files first. After wiping, shut down Linux, reinstall the clean SSD into your target PC, and boot the Windows Installer USB for a fresh flash — saving USB-to-SSD adapter cost and shipping wait time.
