# Instagram Caption, Hooks & Pinned Comment — Linux SSD Rescue (`@thelinuxdev`)

---

## 1. Hook

`Windows crashed, and your USB can't reinstall it? 3 Linux commands.` (hook_lint 88, hookscore 93.8)

---

## 2. Reel Caption (Primary — Strictly Validated)

```text
Windows crashed, and your USB can't reinstall it? 3 Linux commands.

lsblk, umount, wipefs. Here's how they fixed my PC.

Windows crashed on my SSD. I plugged in a Windows USB to install it again, but the PC ignored the USB and kept loading the broken Windows. Blue screen, every time.

So I put the SSD in my Linux laptop and ran:

1. lsblk: find the right disk by size and model
2. umount: release its partitions
3. wipefs --all: erase the broken Windows boot

Then I put the SSD back in the PC, and the same USB installed Windows cleanly.

Back up first. This is not data recovery, and you lose access to everything on that disk. Check the disk name twice, and power off both machines before moving the SSD.

Send this to a friend stuck on a blue screen, and save it for the day you need it.

The full lsblk, umount and wipefs commands are in the pinned comment. Follow @thelinuxdev for more Linux fixes.

#Linux #LinuxCommands #LearnLinux #SSD #Windows11
```

---

## 3. Pinned Comment (Exact 3 Simple Commands Executed · 0 Hashtags)

```text
The 3 commands (back up first, wiping is not data recovery):

1. Find the SSD by size and model:
lsblk -o NAME,SIZE,MODEL,TRAN,MOUNTPOINTS

2. Release its partitions:
sudo umount /dev/nvme1n1p*

3. Erase the broken Windows boot:
sudo wipefs --all /dev/nvme1n1

Change nvme1n1 to YOUR disk name. The wrong name wipes the wrong disk. For a SATA SSD it looks like /dev/sdb, and its partitions like /dev/sdb1. If umount says "not mounted", that's fine.

Power off both machines before moving the SSD, and check that it fits your laptop's slot.

What's the worst blue screen loop you've had?
```

---

## 4. Hashtags (5 Max) & 3 IG Topics

```text
#Linux #LinuxCommands #LearnLinux #SSD #Windows11
```

- **3 Instagram Topics:** `Linux`, `Tech Support`, `Computers & Technology`

---

## 5. Alt Text (Matches Final Visuals)

**Reel alt text:**
```text
Reel by @thelinuxdev: a PC shows a Windows blue screen and ignores the Windows USB. The SSD is moved into an open Linux laptop, three commands (lsblk, umount, wipefs) erase the broken Windows boot with a back-up-first warning, and the same USB then installs Windows cleanly.
```

**Cover alt text (`Linux-SSD-Rescue-Cover.png`):**
```text
Square-safe 1:1 Reel cover on matte carbon reading "BROKEN WINDOWS? ZERO ADAPTERS." over real studio hardware cutouts of a Windows Blue Screen monitor, opened Linux laptop M.2 slot, and floating NVMe SSD labeled "nvme1n1 CLEAN", with @thelinuxdev and "COMMANDS BELOW".
```
