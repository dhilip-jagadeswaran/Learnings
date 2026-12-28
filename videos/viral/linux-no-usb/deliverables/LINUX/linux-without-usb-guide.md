# Install Linux without a USB stick

The app from the reel is called **hop**. It is a free, open source (MIT) Windows app by Arjun Ingole that puts Linux next to Windows, with no USB stick.

- Download: https://github.com/Arjun-Ingole/hop/releases/latest/download/hop.exe
- Code: https://github.com/Arjun-Ingole/hop
- Official docs: https://arjun-ingole.github.io/hop/guides/

Only download it from these links. This guide was checked against the official docs on 28 December 2026 (hop v0.3.9). We did not make hop, and we have not tested it ourselves.

**Short version:** back up, save your BitLocker key, open hop, pick a Linux, drag the bar, click Install, restart, and follow the steps hop gives you. It takes about half an hour. **The one rule: never choose "Erase disk".**

## 1. Before you start

- **Back up your files** to another drive or the cloud. Changing a disk always carries some risk.
- **Save your BitLocker recovery key** somewhere that is not this PC: https://account.microsoft.com/devices/recoverykey
- **Plug in the charger.** Losing power during a disk change can stop Windows starting.
- Do not try it on a work or college PC without permission.

**Your PC needs:**

| Item | Needed |
|---|---|
| Windows | 10 (version 1803 or newer) or 11 |
| Processor | Intel or AMD, not ARM |
| Startup type | UEFI, with a GPT disk |
| Space for Linux | At least 25 GB (Omarchy needs 33 GB). 60 to 120 GB is comfortable |
| Extra space | About 8 GB for the installer and 8 GB for the download |

hop checks your PC first and tells you if something does not fit.

## 2. Which Linux should you pick?

New to Linux? **Ubuntu** or **Linux Mint** are easy places to start. Both work with Secure Boot on.

| Secure Boot | Systems |
|---|---|
| Can stay on | Ubuntu, Linux Mint, Fedora, Debian, Zorin OS, elementary OS, Ultramarine |
| Must be off | Arch, CachyOS, Kali, NixOS, Omarchy, Pop!_OS |

**Turning Secure Boot off (only if your Linux needs it):** save your BitLocker recovery key first. Pick the system in hop, click **Turn off Secure Boot**, then **Restart to BIOS**. Find Secure Boot under Security or Boot, set it to Disabled, save and exit, then open hop again in Windows.

**BitLocker and Ubuntu:** hop pauses BitLocker for you. Some people report that Ubuntu's installer still asks for BitLocker to be off. If yours does, use the **Manual installation** steps that hop lists.

**When BitLocker must be off:** Omarchy and hop's optional shrink tool need BitLocker or Device encryption fully off, not only paused. Wait for decryption to finish. Arch, CachyOS and NixOS also need internet during installation.

## 3. Install it

1. Open `hop.exe`. There is nothing to install. Click **Yes** when Windows asks for administrator access; hop needs it to change your disk.
2. Windows may show a SmartScreen warning because the app is not code-signed yet. If you used the official link above, click **More info**, then **Run anyway**.
3. Pick your Linux.
4. Drag the bar to choose how much space Linux gets.
5. Click **Install**, read the checks and the summary, then click **Start**. hop downloads Linux from its official source and checks the file.
6. On the Ready screen, click **Copy steps** and save them somewhere you can see during the installation, such as your phone. Click **Restart now**. If Windows starts instead, open hop again and follow what it says.
7. Follow the saved steps for your exact system. Read every disk change before you confirm it. **To keep Windows, never choose "Erase disk", "Use entire disk", "Full disk install" or anything similar, and do not format Windows or other existing partitions.**

## 4. After the install

- **Switch systems:** your PC will usually start Linux first, with a menu to pick Windows. You can also tap your boot menu key as the PC turns on.
- **Remove the installer:** open hop in Windows and click **Remove the installer**. Linux stays. This usually frees about 8 GB. If hop keeps that partition as a drive called **SHARED**, do not delete it yourself.
- **Clock wrong in Windows?** In Linux, run `timedatectl set-local-rtc 1`

| PC maker | Boot menu key |
|---|---|
| Acer, Dell, Lenovo, Gigabyte, Toshiba, Razer | F12 |
| HP | F9 |
| ASUS | F8 |
| MSI | F11 |

## 5. If something goes wrong

| Problem | Try this |
|---|---|
| PC goes straight back to Windows | Nothing is broken. Restart, tap the boot menu key, pick the entry ending in **(hop)** |
| Windows will not free up space | Use **Make room** in hop |
| Windows asks for a BitLocker key | Type the recovery key you saved |
| Windows is missing from the Linux menu | Use the boot menu key, then run `sudo update-grub` in Linux (Ubuntu, Mint, Debian family). Some also need `GRUB_DISABLE_OS_PROBER=false` in `/etc/default/grub` first |
| Screen goes black | Restart and pick the entry with "safe graphics" or "basic graphics" in its name |
| Anything else | https://arjun-ingole.github.io/hop/guides/fix-a-problem/ |

## 6. Undo it

- **Linux not installed yet:** open hop, click **Undo changes**, choose **Linux isn't installed yet**, then **Remove**.
- **Linux already installed:** open hop and use the **Remove** link at the bottom left. Read the list before you confirm: **it deletes every Linux partition on that disk and all files on them**, including any other Linux you have. Back up first.

Questions? Reply to the DM. @thelinux.dev

The app footage in our reel comes from the hop project, Copyright (c) 2026 Arjun Ingole, used under the MIT License: https://github.com/Arjun-Ingole/hop/blob/HEAD/LICENSE

Linux logos belong to their own projects.
