# Linux boot, one page: power button to desktop

`UEFI -> Bootloader -> Kernel -> initramfs -> systemd -> Login`

Each stage does one job, then hands over. All commands below only read. UEFI systems; output varies by distro.

| Stage | What happens | Inspect it with |
|---|---|---|
| 1. UEFI firmware | Wakes the hardware, reads the boot list in NVRAM | `efibootmgr` · `ls /sys/firmware/efi` (exists = UEFI boot) |
| 2. EFI System Partition | Small FAT partition holding `.efi` programs | `findmnt /boot/efi` (or `/efi`) · `ls /boot/efi/EFI` |
| 3. Bootloader (GRUB / systemd-boot) | Loads kernel + initramfs + command line | `cat /proc/cmdline` · `ls -lh /boot` · `bootctl status` (if installed) |
| 4. Kernel | Memory, scheduler, drivers; runs `/init` | `uname -r` · `sudo dmesg \| less` · `journalctl -k -b` |
| 5. initramfs | Temporary system in RAM: drivers, unlock LUKS, start LVM, mount root | `lsinitramfs /boot/initrd.img-$(uname -r)` (Debian/Ubuntu) · `lsinitrd` (dracut) · `lsblk -f` |
| 6. switch_root | Real root replaces the RAM root; still PID 1 | `journalctl -k -b \| grep 'Run /init'` · `ps -p 1 -o comm=` |
| 7. systemd (PID 1) | Starts units in parallel toward the default target | `ps -p 1 -o comm=` · `systemctl get-default` · `systemd-analyze` · `systemd-analyze critical-chain` |
| 8. Login screen | GDM (graphical) or getty (console) | `systemctl status display-manager` · `systemctl list-units 'getty@*'` |
| 9. Password | PAM checks it (`/etc/shadow`, SSSD, LDAP...) | `ls /etc/pam.d` · `grep -E '^(passwd\|shadow):' /etc/nsswitch.conf` |
| 10. Your session | logind opens it; your own `systemd --user` starts the desktop | `loginctl list-sessions` · `systemctl --user list-units` |

Good to know
- A bootloader is optional: the kernel's EFI stub lets UEFI start it directly.
- LUKS and LVM are optional. So is the initramfs on some custom kernels.
- `systemd-analyze blame` lists slow units, not necessarily what delayed your boot.
- `efibootmgr`, `lsblk -f` and boot logs contain serials, UUIDs and MAC addresses. Redact before sharing.

Read more: `man 7 bootup` · https://docs.kernel.org/admin-guide/efi-stub.html · https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html
