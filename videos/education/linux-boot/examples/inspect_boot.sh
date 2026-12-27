#!/usr/bin/env bash
# Read-only tour of the six boot steps.
# Hide serials, UUIDs and MAC addresses before sharing the output.
echo "== 1. UEFI =="
[ -d /sys/firmware/efi ] && echo "booted with UEFI" || echo "booted without UEFI"
efibootmgr
echo "== 2. Bootloader =="
cat /proc/cmdline
echo "== 3. Kernel =="
uname -r
echo "== 4. initramfs =="
ls /boot/init*
echo "== 5. systemd =="
ps -p 1 -o comm=
systemd-analyze
echo "== 6. Login =="
systemctl is-active display-manager
