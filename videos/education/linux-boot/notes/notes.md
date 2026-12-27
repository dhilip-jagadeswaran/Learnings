# The big picture

Your PC does not know where Linux is. No single program can do the whole job, so the boot is a relay race: each runner knows just enough to start the next one.

| Step | Who runs | What it loads | Who is next |
|---|---|---|---|
| 1 | UEFI firmware, from a chip on the motherboard | The boot file from a small partition | Bootloader |
| 2 | Bootloader, usually GRUB | Linux kernel and initramfs, into memory | Kernel |
| 3 | Linux kernel | The initramfs as a temporary file system | initramfs `/init` |
| 4 | initramfs | The driver for your disk, then your real disk | systemd |
| 5 | systemd | Background services, including the login screen | Login screen |
| 6 | Login screen | Your session | Your desktop |

## Why not just one program?

- **UEFI** must work before any operating system exists, so it stays simple. It can read the small boot partition, but usually not your Linux disk format.
- **The bootloader** knows where the kernel is, but it does not run your computer.
- **The kernel** runs your computer, but may not yet have the driver for your disk.
- **initramfs** reaches the disk, then gets out of the way.
- **systemd** runs from your real disk and starts everything else.

## Where the pieces live

| Place | What is there |
|---|---|
| Motherboard chip | UEFI firmware and its boot list |
| EFI System Partition, usually `/boot/efi` | Boot files ending in `.efi` |
| `/boot` | Kernel (`vmlinuz`), initramfs, GRUB settings |
| Your Linux partition (`/`) | systemd, services, programs, your files |
| Memory (RAM) | The kernel, and the initramfs while it is needed |

## UEFI or BIOS?

These notes describe **UEFI**, used by modern PCs. Older PCs use **BIOS**, which reads the first sector of a disk instead of a boot file on a partition. Check yours: if the folder `/sys/firmware/efi` exists, you booted with UEFI.

> Every command in these notes only reads. None of them changes your system. Output differs between distros and PCs, and the sample output shown is an example.

# Step 1. UEFI: wake the hardware, find something to start

| Gets | Does | Hands over |
|---|---|---|
| Power | Checks hardware, reads the boot list | The boot file it opened |

> **In plain words:** UEFI is the startup program built into your motherboard. It is the receptionist who switches the lights on, checks the rooms, and reads the note that says who to call first.

## What happens

1. You press power. The processor starts running UEFI firmware stored on a chip.
2. The firmware prepares the basic hardware: processor, memory, disk, keyboard and screen. This check is often called POST.
3. It reads the **boot list** (boot order), saved on the motherboard.
4. It opens the **boot file** named by the first usable entry. The file sits on the **EFI System Partition**, a small partition formatted as FAT.
5. If no entry works, it can try a standard fallback file, `\EFI\BOOT\BOOTX64.EFI`, which is how a USB installer starts.

On many distros the entry points to `shimx64.efi`, a tiny helper that then starts GRUB.

## See it yourself

```bash
ls /sys/firmware/efi      # folder exists = booted with UEFI
efibootmgr                # the boot list and its order
findmnt /boot/efi         # the EFI System Partition (some distros use /efi)
sudo ls /boot/efi/EFI     # one folder per installed system
```

Example output of `efibootmgr`:

```text
BootCurrent: 0000
BootOrder: 0000,0001,0002
Boot0000* ubuntu
Boot0001* USB drive
Boot0002* Network
```

`BootCurrent` is the entry used this time. `BootOrder` is the order UEFI tries.

## If it breaks

| What you see | Likely reason | First thing to try |
|---|---|---|
| "No boot device" | Boot entry missing, or disk not detected | Open the firmware setup; check the disk is listed |
| Another system starts instead of Linux | Boot order changed | Open the boot menu (often F12, F11, F9 or Esc) and pick Linux |
| Nothing on screen at all | Hardware or firmware problem | Linux has not started yet; check power, memory, screen |

# Step 2. Bootloader (GRUB): load Linux into memory

| Gets | Does | Hands over |
|---|---|---|
| Control from UEFI | Loads kernel and initramfs | A running kernel with its settings |

> **In plain words:** the bootloader is the person who carries Linux from the shelf (disk) to the desk (memory). It carries two boxes: the kernel and the initramfs.

## What happens

1. The boot file starts **GRUB**, the bootloader used by many Linux PCs.
2. GRUB reads its menu from `grub.cfg`.
3. You may see a menu. It is often hidden when Linux is the only system.
4. GRUB loads the **kernel** (`vmlinuz`) and the **initramfs** into memory.
5. It gives the kernel a line of settings, the **kernel command line**, then starts it.

## The kernel command line

| Part | Meaning |
|---|---|
| `root=...` | Where your real Linux disk is |
| `ro` | Mount it read-only at first; it becomes writable later |
| `quiet` | Hide most startup messages |
| `splash` | Show a logo instead of text |

## See it yourself

```bash
cat /proc/cmdline                              # what this kernel was given
ls -lh /boot                                   # kernels and initramfs files
sudo grep "^menuentry" /boot/grub/grub.cfg     # menu entries (Fedora: /boot/grub2/)
```

Example:

```text
BOOT_IMAGE=/vmlinuz root=UUID=xxxx-xxxx ro quiet splash
```

GRUB settings are in `/etc/default/grub`. `grub.cfg` is generated from them, so do not edit `grub.cfg` by hand.

## If it breaks

| What you see | Likely reason | First thing to try |
|---|---|---|
| `grub>` prompt | GRUB did not find its menu file | Note any error; boot a live USB to repair |
| `grub rescue>` prompt | GRUB cannot read its own files | Check the disk; repair from a live USB |
| Linux fails after an update | New kernel problem | "Advanced options" and pick the older kernel |

To show a hidden GRUB menu on Ubuntu, press Esc during startup.

**Good to know:** a bootloader is optional. UEFI can start a kernel directly (the EFI stub), and some distros use `systemd-boot` instead of GRUB.

# Step 3. Kernel: take control

| Gets | Does | Hands over |
|---|---|---|
| Memory, initramfs, command line | Sets up the machine | The first program, `/init` |

> **In plain words:** the kernel is the manager of the whole machine. From now on, every program asks the kernel for memory, processor time and hardware.

## What happens

1. The kernel unpacks itself (on normal PCs).
2. It sets up memory, the task scheduler and interrupts (signals from hardware).
3. It starts the drivers that are **built in**.
4. It unpacks the initramfs into memory as a temporary file system.
5. It starts `/init` from there. That is the first program, with process number 1.

## Built-in drivers and modules

A **driver** is code that talks to one kind of hardware.

| Type | Where it is | When it is ready |
|---|---|---|
| Built in | Inside the kernel file | Immediately |
| Module | A separate file in `/lib/modules/` | After it is loaded |

Modules keep the kernel small: only the drivers your machine needs are loaded.

## See it yourself

```bash
uname -r                     # kernel version
modinfo -F filename nvme     # where the NVMe disk driver is, or (builtin)
lsmod | head                 # modules loaded now
sudo dmesg | less            # kernel messages from this boot
journalctl -k -b             # the same, from the system log
```

Example lines from the kernel log:

```text
Linux version 6.x ...
Command line: BOOT_IMAGE=/vmlinuz root=UUID=xxxx ro quiet splash
Unpacking initramfs...
Run /init as init process
```

## If it breaks

| What you see | Likely reason | First thing to try |
|---|---|---|
| `Kernel panic ... Unable to mount root fs` | initramfs missing or wrong `root=` | Boot the older kernel from GRUB |
| Screen freezes on the logo | Messages are hidden | See the messages, as below |

To see hidden messages for **one boot only**: in the GRUB menu press `e`, delete `quiet splash`, then press Ctrl+X.

# Step 4. initramfs: the trap, and the spare key

| Gets | Does | Hands over |
|---|---|---|
| Control from the kernel | Finds and opens your real disk | The real system's first program |

> **The trap:** to read your disk, the kernel needs the right driver, and that driver can be stored on that very disk. It is car keys locked inside the car. **The spare key** is the initramfs, already in memory because the bootloader put it there.

## What is inside

A compressed bundle of files: a start script or program called `/init`, the drivers needed early, and small tools.

## What happens

1. `udev` notices the hardware and loads the matching drivers.
2. If the disk is encrypted, you are asked for the passphrase and it is unlocked.
3. If the disk uses LVM, its volumes are switched on.
4. The real disk is **mounted** (made ready to use).
5. It **switches over**: the real disk becomes `/`, the temporary files are removed, and the real first program takes over with the same process number 1.

## Which tool builds it

| Tool | Used by | List its contents |
|---|---|---|
| initramfs-tools | Debian, many Ubuntu installs | `lsinitramfs` |
| dracut | Fedora, newer Ubuntu | `lsinitrd` |
| mkinitcpio | Arch | `lsinitcpio` |

## See it yourself

```bash
ls -lh /boot/init*                                            # the files
sudo lsinitramfs /boot/initrd.img-$(uname -r) | grep nvme     # initramfs-tools
sudo lsinitrd | grep nvme                                     # dracut
lsblk -f                                                      # disks and mount points
```

## If it breaks

| What you see | Likely reason | First thing to try |
|---|---|---|
| `(initramfs)` prompt | Real disk not found | Run `cat /proc/cmdline` and `ls /dev/disk/by-uuid`, compare |
| Emergency shell (dracut) | Same | Same check |
| Passphrase rejected | Wrong keyboard layout or Caps Lock | Check both and type again |

**Good to know:** most distros use an initramfs. A custom kernel with everything built in can start without one.

# Step 5. systemd: start everything else

| Gets | Does | Hands over |
|---|---|---|
| The real disk, process number 1 | Starts services | A login screen |

> **In plain words:** systemd is the shift manager. It knows who has to start, who must wait for whom, and who can start at the same time.

## What happens

1. systemd reads **unit files**, which describe what can be started.
2. It aims for a **target**, a named group of units.
3. It mounts the other disks listed in `/etc/fstab`.
4. It starts services. Independent ones start **side by side**.
5. One of them is the login screen.

## Words systemd uses

| Word | Meaning | Example |
|---|---|---|
| `.service` | A background program | network, Bluetooth, printing |
| `.mount` | A disk or folder to mount | your home partition |
| `.target` | A group of units | `graphical.target` (desktop), `multi-user.target` (server) |

Some services, such as sound, start in your own user session after you log in.

## See it yourself

```bash
ps -p 1 -o comm=                                   # the first program
systemctl get-default                              # the target it boots to
systemctl list-units --type=service --state=running
systemctl --failed                                 # what did not start
systemd-analyze                                    # how long boot took
systemd-analyze blame                              # time each unit took
systemd-analyze critical-chain                     # what the boot waited for
```

Example output of `systemd-analyze`:

```text
Startup finished in 8.1s (firmware) + 2.3s (loader) + 3.9s (kernel) + 6.2s (userspace) = 20.5s
```

A slow line in `blame` does not always delay the boot, because other things run at the same time. `critical-chain` shows what was really waited for.

## If it breaks

| What you see | Likely reason | First thing to try |
|---|---|---|
| "You are in emergency mode" | A disk in `/etc/fstab` did not mount | `journalctl -xb` |
| "A start job is running..." | Waiting for a disk, network or service | Wait for the time limit, then read `journalctl -b` |
| A feature is missing after boot | Its service failed | `systemctl --failed`, then `systemctl status NAME` |

# Step 6. Login, then your desktop

| Gets | Does | Hands over |
|---|---|---|
| Your name and password | Checks them, opens a session | Your desktop |

> **In plain words:** the login screen only collects your answer. A separate part of Linux, **PAM**, decides if it is right.

## What happens

1. A **display manager** shows the login screen: GDM (GNOME), SDDM (KDE) or LightDM. A server shows a text login.
2. You type your password.
3. PAM checks it. For local users the stored value is a **hash** in `/etc/shadow`, readable only by root. It is compared, never decrypted.
4. A **session** is opened for you.
5. Your own `systemd --user` starts the desktop and your user services.

## See it yourself

```bash
systemctl status display-manager            # the login screen service
loginctl list-sessions                      # who is logged in
echo $XDG_SESSION_TYPE                      # wayland, x11 or tty
systemctl --user list-units --type=service  # your own services
```

## If it breaks

| What you see | Likely reason | First thing to try |
|---|---|---|
| Black screen instead of login | Display manager or graphics driver | Ctrl+Alt+F3, log in, `journalctl -b -u display-manager` |
| Login screen keeps coming back | Full disk, or wrong file ownership at home | `df -h` and `ls -ld ~` |
| "Authentication failure" | Wrong password or keyboard layout | Check layout and Caps Lock |

# Where did it stop?

Read the screen, find the row, and open that step.

| What you see | It stopped at | Go to |
|---|---|---|
| Nothing at all, or a hardware beep | Firmware | Step 1 |
| "No boot device" | Firmware could not find a boot file | Step 1 |
| `grub>` or `grub rescue>` | Bootloader | Step 2 |
| Kernel panic | Kernel | Step 3 |
| `(initramfs)` or a dracut shell | Disk not found or not unlocked | Step 4 |
| Emergency mode, or a long "start job" | Services or disks | Step 5 |
| Black screen or login loop | Login and desktop | Step 6 |

## Read the logs

```bash
journalctl -b            # everything from this boot
journalctl -b -1         # the boot before this one, if logs are kept
journalctl -b -p err     # errors only
sudo dmesg --level=err   # kernel errors only
```

## One script for all six steps

`examples/inspect_boot.sh` in this reel's folder runs the same checks:

```bash
[ -d /sys/firmware/efi ] && echo "UEFI"; efibootmgr    # 1. firmware
cat /proc/cmdline                                      # 2. bootloader
uname -r                                               # 3. kernel
ls /boot/init*                                         # 4. initramfs
ps -p 1 -o comm=; systemd-analyze                      # 5. systemd
systemctl is-active display-manager                    # 6. login
```

> Command output can show serial numbers, disk IDs and network addresses. Hide them before you share it.

# Check yourself

| Question | Answer |
|---|---|
| Does UEFI know where your Linux disk is? | No. It opens a boot file named in its boot list. |
| What two things does GRUB load? | The kernel and the initramfs. |
| Why is initramfs needed? | The disk driver may be on the disk that needs that driver. |
| What runs as process number 1 in the end? | systemd, on most major distros. |
| Who checks your password? | PAM. |
| Is a bootloader always required? | No. UEFI can start a kernel directly. |
| Which command shows boot time? | `systemd-analyze` |
| Which shows what failed to start? | `systemctl --failed` |

## Words used here

| Word | Meaning |
|---|---|
| Firmware | Software stored on a motherboard chip |
| Partition | One section of a disk |
| Bootloader | A program that loads an operating system |
| Kernel | The core of the operating system |
| Driver | Code that talks to hardware |
| initramfs | Temporary files in memory used to reach the real disk |
| Mount | Make a disk's files ready to use |
| Service | A program running in the background |
| Session | Your logged-in workspace |

## Read more

- `man 7 bootup`
- `man 7 systemd.special`
- https://docs.kernel.org/admin-guide/efi-stub.html
- https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html
