# REEL-SCRIPT: How Linux wakes up, power button to desktop

**Series / Part:** `Linux Boot`
**CTA Keyword:** `BOOT`
**Analogy:** Car keys locked inside the car: the disk driver can sit on the very disk the kernel needs to read. `initramfs` is the spare key, already in memory.

## Version 2 (current, 94.48 s, video/Linux-Boot-V2.mp4)

The sections below describe version 1 (77.33 s, video/Linux-Boot-V1.mp4). Changed in version 2: hook, teaser, initramfs story, slower body voice (-6%), longer pauses, text-mode PC boot menu (Linux, USB drive, Network). Also: a "What is UEFI" line, and the ask is now Comment "BOOT" for the notes, then send.

| Line | Start | Spoken (as captioned) |
|---|---|---|
| L01 | 0.03 | Stop! Your PC can't find Linux. |
| L02 | 2.27 | So who gets you to this login screen? |
| L03 | 4.14 | Six steps, and one of them is a trap. You press power. |
| L03b | 8.25 | First comes UEFI, the startup program built into your motherboard. |
| L04 | 12.55 | It checks the basics: CPU, memory and disk. |
| L05 | 16.27 | Then it reads its boot list, to see what to start. |
| L06 | 19.28 | The list points to a boot file, on a small partition. |
| L07 | 22.85 | That file starts the bootloader. A small program whose job is to load Linux. |
| L08 | 27.44 | On many Linux PCs, that's GRUB. |
| L11 | 30.07 | GRUB loads the kernel into memory, plus a small box: initramfs. |
| L13 | 35.24 | Now the kernel takes control of memory, CPU and drivers. |
| L14 | 39.23 | Now the trap: to read your disk, it needs the right driver. |
| L15 | 43.17 | A driver is code that talks to hardware, and this one can be stored on that very disk. |
| L15b | 48.10 | It's like car keys, locked inside the car. |
| L16 | 51.22 | Remember that small box, initramfs? It's the spare key: a temporary file system in memory, with that driver inside. |
| L17 | 59.75 | The kernel uses it to open your real disk, then switches over to it. |
| L18 | 64.00 | So who starts everything else? |
| L19 | 65.91 | Usually, a manager program called systemd. |
| L19b | 69.26 | It starts your services: programs that run in the background, like network and sound. |
| L19c | 74.35 | Many start side by side. |
| L20 | 76.39 | One of them brings up your login screen. |
| L21 | 79.17 | You type your password, Linux checks it, and your desktop opens. |
| L22b | 83.68 | So remember the order: UEFI, GRUB, kernel, initramfs, systemd, login. |
| L23 | 90.59 | Comment “BOOT” for the detailed notes, and send this to a friend. |

- **Track:** education (`videos/education/linux-boot/`)
- **Level:** basic to mid. Calm, talking to "you".
- **Current cut (V3):** `video/Linux-Boot-V3.mp4`, **94.47 s**, -14.0 LUFS. V1 (77 s) felt too fast; do not shorten by cutting explanation.
- **Voice:** `en-CA-LiamNeural`. Hook `+8%`, `+6Hz`; L03 `+2%`; body `-6%`; last line `+0%`.
- **Timeline:** `scripts/timeline.json`. Times are real TTS word boundaries. Regenerate with `scripts/make_timeline.py`.
- **Voice engine:** may change. A new engine needs a new timeline and a fresh check of `U E F I`, `init RAM F S`, `system D`.
- **Ask:** `Comment "BOOT"` for the notes, then send; follow button on the end card.

## 1. Full spoken script

> Stop! Your PC can't find Linux on its own. [pause 0.16]
> So who gets you to this login screen? [pause 0.32]
> Let's go back. You press power. [pause 0.40]
> First, UEFI checks the basics: CPU, memory and disk. [pause 0.32]
> Then it reads its boot list, to see what to start. [pause 0.32]
> The list points to a boot file, on a small partition. [pause 0.32]
> That file starts the bootloader. A small program whose job is to load Linux. [pause 0.30]
> On many Linux PCs, that's GRUB. [pause 0.32]
> GRUB loads the kernel into memory, plus a small box: initramfs. [pause 0.45]
> Now the kernel takes control of memory, CPU and drivers. [pause 0.30]
> But it can't always read your main disk yet. [pause 0.30]
> The driver it needs can be on that same disk, like car keys locked inside the car. [pause 0.36]
> Luckily, that box, initramfs, already has the driver. [pause 0.32]
> So your real disk gets mounted, and replaces that temporary box. [pause 0.50]
> So who starts everything else? [pause 0.30]
> Usually, a manager program called systemd. [pause 0.45]
> It starts your services: programs that run in the background, like network and sound. [pause 0.42]
> Many start side by side. [pause 0.42]
> One of them brings up your login screen. [pause 0.36]
> You type your password, Linux checks it, and your desktop opens. [pause 0.55]
> So remember the order: UEFI, GRUB, kernel, initramfs, systemd, login. [pause 0.45]
> Send this to a friend who's learning Linux, and follow @thelinux.dev [tail 0.80]

**Cut from the first version** (89.73 s to 77.33 s):

- "It can show a menu, often hidden." and its menu screen
- "Remember that box." (the headline still says it)
- "Now GRUB hands over, and" (now "Now the kernel takes control...")
- "so now the kernel can reach your disk"
- "If it matches, your desktop opens." (merged into the password line, the headline still says it)
- The job of each step in the recap (the chart shows the jobs, the voice says only the order)

**Added:** what systemd is, what a service is, and two examples.

## 2. Hooks

**Trial Reel A (primary):** "Stop! Your PC can't find Linux on its own." (spoken 2.5 s), then "So who gets you to this login screen?"
**Trial Reel B:** "Why can't Linux read your disk when it starts?"
**Frame-0 headline:** "Your PC can't / **find Linux**"

**Gate miss, user-approved hook:** A scores 100 on `hookscore` but 68 to 72 on `hook_lint` (gate 85). Backup that passes both gates: "1 button: your PC can't start Linux yet."

| Hook | hook_lint | hookscore | Note |
|---|---|---|---|
| Stop! Your PC can't find Linux on its own. | 68 (72*) | 100 | **A, chosen** |
| What if the driver for your disk is on your disk? | 56 | 37.8 | earlier A |
| Why can't Linux read your disk when it starts? | 77 | 81.4 | **B**. A question, but "can't" is broader than "can't always" |
| 1 button: your PC can't start Linux yet. | 91* | 84.4 | passes both gates, backup |
| 1 box you never see can open your Linux disk. | 83 | 84.4 | |
| 6 steps, not 1, wake your dead Linux PC. | 79 | 84.4 | "dead" = powered off |
| 1 Linux puzzle: the disk driver can be on the disk. | 81 | 50.6 | |
| Linux can't read a disk with no driver. So? | 81 | 48.0 | |
| Your Linux kernel may not read your disk yet. | 72 | 62.2 | |
| No disk driver, no Linux login: where is it? | 79 | 59.6 | |
| Linux needs a disk driver: but where is it? | 79 | 40.8 | |
| Your Linux kernel starts: can it read your disk? | 75 | 35.4 | |

`hook_lint.py --keyword Linux --payoff "driver,disk,login,box"`; *scored with `--payoff "start,PC,button"`. Frame-0 headline "Your PC can't find Linux" alone: 73 (77*) / 77.8.

## 3. Story arc

| Time | Beat | Line | Open question |
|---|---|---|---|
| 0.03 | Hook (stop + claim) | L01 | Why can't it? |
| 2.64 | Stakes + big question | L02 | Who gets you to this login screen? |
| 4.51 | Rewind | L03 | What happens after the button? |
| 6.61 | Peak: firmware checks | L04 | What does it start? |
| 11.34 | Boot list | L05 | Where is that file? |
| 14.19 | Boot file | L06 | What is in the file? |
| 17.30 | Bootloader | L07 | Which one? |
| 21.66 | GRUB | L08 | What does it load? |
| 24.09 | Two things loaded, loop opened | L11 | What is the box for? |
| 28.82 | Kernel in charge | L13 | Is it done now? |
| 32.60 | Head fake | L14 | No: why not? |
| 34.96 | Head fake deepens | L15 | Keys in the car, how to get them? |
| 39.52 | Twist reveal (closes box + disk puzzle) | L16 | Does the disk open? |
| 43.76 | Peak: real disk takes over | L17 | What runs next? |
| 47.76 | Next loop | L18 | Who starts everything else? |
| 49.57 | Answer: the manager | L19 | What does it manage? |
| 52.79 | What a service is | L19b | Which ones? |
| 57.72 | Peak: services light up | L19c | Where is the login screen? |
| 59.69 | Login screen is a service | L20 | Who are you? |
| 62.03 | Payoff, big question closed | L21 | none |
| 66.23 | Recap, flow chart lights up | L22b | Can I remember the order? |
| 72.94 | Send + follow, loops to frame 0 | L23 | back to L01 |

## 4. Per-line table

Headline: the **bold** line is highlighted. Caption tokens equal the spoken text unless shown.

| # | Station | Start | Spoken | Caption text if different | Headline | Callouts | Visual action | SFX |
|---|---|---|---|---|---|---|---|---|
| L01 | `open` | 0.03 | Stop, your PC can't find Linux on its own! | Stop! Your PC can't find Linux on its own. | Your PC can't / **find Linux** |  | Frame 0: your PC asks "Where is Linux?". On "Stop" the screen flashes red, the stamp slams, the camera pushes in. The penguin hops on "Linux" | punch on "Stop" |
| L02 | `open` | 2.64 | So who gets you to this login screen? |  | same |  | Login screen dissolves in | quick whoosh |
| L03 | `rewind` | 4.51 | Let's go back, you press power. | Let's go back. You press power. | Press / **power** |  | Rewind to power button, press | reverse whoosh, button click |
| L04 | `uefi` | 6.61 | First, U E F I checks the basics, CPU, memory and disk. | First, UEFI checks the basics: CPU, memory and disk. | UEFI checks / **the basics** | 1. check: CPU, memory, disk | CPU, then memory, then disk tick green | three soft beeps |
| L05 | `uefi` | 11.34 | Then it reads its boot list, to see what to start. |  | Reads its / **boot list** | 2. boot list | List card slides out, one entry highlights | paper flick |
| L06 | `esp` | 14.19 | The list points to a boot file, on a small partition. |  | Opens the / **boot file** | 3. open; boot partition | Small partition opens, file lifts | drawer slide |
| L07 | `grub` | 17.30 | That file starts the bootloader, a small program whose job is to load Linux. | That file starts the bootloader. A small program whose job is to load Linux. | Bootloader: / **GRUB** | bootloader: its job, load Linux | File becomes the loader | thunk |
| L08 | `grub` | 21.66 | On many Linux PCs, that's grub. | On many Linux PCs, that's GRUB. | same | GRUB: on many Linux PCs | GRUB name plate on the loader | soft ding |
| L11 | `grub` | 24.09 | grub loads the kernel into memory, plus a small box, init RAM F S. | GRUB loads the kernel into memory, plus a small box: initramfs. | GRUB loads / **two things**, then Remember / **this box** | kernel: the core of Linux | Kernel flies to memory, then the box | two whooshes |
| L13 | `kernel` | 28.82 | Now the kernel takes control of memory, CPU and drivers. |  | Kernel / **takes control** |  | Kernel core powers up; memory, CPU and drivers tiles light | power-up |
| L14 | `kernel` | 32.60 | But it can't always read your main disk yet. |  | Can it read / **the disk?** |  | Main disk locked, "can't read yet?" | low impact |
| L15 | `initramfs` | 34.96 | The driver it needs can be on that same disk, like car keys locked inside the car. |  | Keys locked / **in the car** | same disk; driver = keys, disk = car | Driver tile inside the locked disk | key jingle |
| L16 | `initramfs` | 39.52 | Luckily, that box, init RAM F S, already has the driver. | Luckily, that box, initramfs, already has the driver. | initramfs / **has the driver** | the box: initramfs, on most distros | Lid opens, driver flies to the locked disk | box open, chime |
| L17 | `switchroot` | 43.76 | So your real disk gets mounted, and replaces that temporary box. |  | Real disk / **mounted** | mounted: ready to use | Lock breaks, real disk replaces the box | unlock click, slide |
| L18 | `systemd` | 47.76 | So who starts everything else? |  | Who starts / **the rest?** |  | "?" on top, six grey service blocks wait below | rising tick |
| L19 | `systemd` | 49.57 | Usually, a manager program called system D. | Usually, a manager program called systemd. | The manager: / **systemd** | systemd: on most distros | "?" turns into "manager", then "systemd" | chime |
| L19b | `systemd` | 52.79 | It starts your services, programs that run in the background, like network and sound. | It starts your services: programs that run in the background, like network and sound. | systemd starts / **your services** | service: a background program | network, then sound, light up on their words | one pluck each |
| L19c | `systemd` | 57.72 | Many start side by side. |  | same | side by side: many in parallel | bluetooth, printing and logs light up | three quick plucks |
| L20 | `systemd` | 59.69 | One of them brings up your login screen. |  | same, then Login screen / **appears** | login screen: one of those services | The login block lights up blue, camera moves to the real login screen | confirmation ding |
| L21 | `login` | 62.03 | You type your password, Linux checks it, and your desktop opens. |  | same, then If it matches, / **desktop opens** | desktop: you are in | Dots type, "password matches", desktop opens | typing, success chime |
| L22b | `recap` | 66.23 | So remember the order, U E F I, grub, kernel, init RAM F S, system D, login. | So remember the order: UEFI, GRUB, kernel, initramfs, systemd, login. | chart: Linux boot / **in 6 steps** |  | Full-height chart; six dim boxes light up one per word, each showing its job | one tick per box |
| L23 | `login` | 72.94 | Send this to a friend who's learning Linux, and follow the linux dot dev. | Send this to a friend who's learning Linux, and follow @thelinux.dev | Send this / **to a friend** | Follow @thelinux.dev | Chart headline turns into the ask, then follow card, fold back to the frame-0 screen | pop |

## 5. Beat storyboard

Picture cues from the timeline (the engine adds camera moves and motion between them). Captions change about every second.

0.03 "Stop" flash and stamp · 2.64 login screen dissolves in · 4.51 off station · 4.51 rewind station · 5.35 power station · 6.61 uefi station · 7.94 1. check · 11.54 2. boot list · 14.19 esp station · 14.21 3. open · 15.98 boot partition · 17.30 grub station · 18.19 bootloader · 23.36 GRUB · 24.29 into memory · 24.79 kernel · 26.57 box · 27.14 initramfs · 28.82 kernel station · 30.22 memory · 30.81 CPU · 31.65 drivers · 32.76 main disk · 34.96 initramfs station · 35.02 same disk · 37.38 car keys · 37.94 driver = keys · 40.31 the box · 42.54 driver · 43.76 switchroot station · 44.85 mounted · 45.62 takes over · 47.76 systemd station · 50.35 manager · 51.57 systemd · 53.29 services · 54.07 service · 56.07 network · 56.75 sound · 57.72 side by side · 59.69 one of them · 61.08 login screen · 61.08 login station · 62.55 password · 63.67 check · 64.66 desktop · 66.23 recap station · 67.55 chart: UEFI · 68.65 chart: GRUB · 69.25 chart: kernel · 69.80 chart: initramfs · 71.07 chart: systemd · 71.95 chart: login · 74.93 SEND · 77.33 end

**Named cues more than 2.5 s apart** (check these for a static picture): 0.03 to 2.64, 7.94 to 11.54, 11.54 to 14.19, 18.19 to 23.36, 47.76 to 50.35, 71.95 to 74.93.

## 6. Seconds per step

| Step | Start | Seconds | Why it happens / hands over |
|---|---|---|---|
| hook | 0.00 | 4.51 | make the claim, ask the question |
| power button | 4.51 | 2.10 | power wakes the firmware |
| UEFI checks hardware | 6.61 | 4.73 | the basics must work before anything can load |
| reads boot list | 11.34 | 2.85 | it must know what to start |
| opens boot file | 14.19 | 3.11 | the list points to that file |
| bootloader: GRUB | 17.30 | 6.79 | UEFI started it; its job is to load Linux |
| loads kernel + initramfs | 24.09 | 4.73 | both must be in memory before Linux can run |
| kernel takes control | 28.82 | 3.78 | the kernel runs the machine |
| disk not readable yet | 32.60 | 6.92 | its driver may be on that same disk |
| initramfs driver | 39.52 | 4.24 | the box in memory already has it |
| real disk mounted | 43.76 | 4.00 | the temporary box is no longer needed |
| who starts the rest | 47.76 | 5.03 | something must start everything else: systemd |
| services | 52.79 | 6.90 | background programs, many side by side |
| login service | 59.69 | 2.34 | one of those services draws it |
| password and desktop | 62.03 | 4.20 | Linux checks who you are, then opens the desktop |
| recap | 66.23 | 6.71 | make the order memorable |
| send ask | 72.94 | 4.39 | send and follow, loop to frame 0 |
| **Total** |  | **77.33** |  |

## 7. Fact check (safe wording from `FACTS.md`)

| Line(s) | Claim on screen or spoken | FACTS.md | Status |
|---|---|---|---|
| L01 | Your PC can't find Linux on its own | claims 2, 4, 10 | CAVEAT: hook simplification. The firmware follows its boot list to a boot file, it does not search for Linux |
| L04 | UEFI firmware checks the basics: CPU, memory, disk | §1 row 1, claim 1 | CAVEAT: basics only, no "all devices" or safety claim; Linux detects the rest later |
| L05 | It reads its boot list | claim 2 | VERIFIED |
| L06 | It opens the boot file on a small boot partition | claim 4 | VERIFIED |
| L07-L08 | A bootloader loads Linux; on many Linux PCs it is GRUB | claims 10-12 | VERIFIED, "many": systemd-boot and EFI stub exist |
| L11 | GRUB loads the kernel and initramfs into memory | claim 10 | VERIFIED |
| L13 | The kernel takes control of memory, CPU and drivers | claim 14 | VERIFIED |
| L14-L16 | It can't always read the main disk; initramfs has the driver | §1 row 5, claims 15, 16 | VERIFIED, hedged "can't always", "can be"; "on most distros" on screen while the box opens |
| L17 | The real disk is mounted and replaces the temporary box | claim 19 | VERIFIED |
| L19 | A manager program called systemd starts everything else | claim 20 | CAVEAT: "usually" spoken, "on most distros" on screen; other inits exist |
| L19b-L20 | It starts services (background programs), many side by side; one brings up the login screen | claims 21, 22 | VERIFIED, "many", not "all at once". The six blocks are examples |
| L21 | Linux checks the password, then the desktop opens | claims 22-26 | VERIFIED, we do not say systemd checks it |
| L22b | Recap order (spoken) and the job of each step (chart) | claims above | CAVEAT: a summary drops the hedges ("many Linux PCs", "usually", "on most distros"); they are said earlier and the chart says "typical Linux PC" |

## 8. Style

**S4, Lifecycle Stepper Pipeline** (numbered chain, camera push per stage). Last used was S8. Engine owns the palette. Logged in `videos/MASTER-VIDEO-STYLES.md`.

## 9. LINES (speech, caps, gap_after)

`caps` = `None` means split `speech`. `word|n` = one caption token covering n spoken words, `~` = a space inside one token. `gap_after` is the real pause in seconds. Copied from `scripts/make_timeline.py`.

```python
LINES = [
    # the comma keeps the pause after "Stop" at 0.24 s; "Stop." or "Stop!" leaves about 0.9 s
    ("L01", "open", "Stop, your PC can't find Linux on its own!", "Stop! Your PC can't find Linux on its own.", 0.16),
    ("L02", "open", "So who gets you to this login screen?", None, 0.32),
    ("L03", "rewind", "Let's go back, you press power.", "Let's go back. You press power.", 0.40),
    ("L04", "uefi", "First, U E F I checks the basics, CPU, memory and disk.",
     "First, UEFI|4 checks the basics: CPU, memory and disk.", 0.32),
    ("L05", "uefi", "Then it reads its boot list, to see what to start.", None, 0.32),
    ("L06", "esp", "The list points to a boot file, on a small partition.", None, 0.32),
    ("L07", "grub", "That file starts the bootloader, a small program whose job is to load Linux.",
     "That file starts the bootloader. A small program whose job is to load Linux.", 0.30),
    ("L08", "grub", "On many Linux PCs, that's grub.", "On many Linux PCs, that's GRUB.", 0.32),
    ("L11", "grub", "grub loads the kernel into memory, plus a small box, init RAM F S.",
     "GRUB loads the kernel into memory, plus a small box: initramfs.|4", 0.45),
    ("L13", "kernel", "Now the kernel takes control of memory, CPU and drivers.", None, 0.30),
    ("L14", "kernel", "But it can't always read your main disk yet.", None, 0.30),
    ("L15", "initramfs", "The driver it needs can be on that same disk, like car keys locked inside the car.", None, 0.36),
    ("L16", "initramfs", "Luckily, that box, init RAM F S, already has the driver.",
     "Luckily, that box, initramfs,|4 already has the driver.", 0.32),
    ("L17", "switchroot", "So your real disk gets mounted, and replaces that temporary box.", None, 0.5),
    ("L18", "systemd", "So who starts everything else?", None, 0.30),
    ("L19", "systemd", "Usually, a manager program called system D.", "Usually, a manager program called systemd.|2", 0.45),
    ("L19b", "systemd", "It starts your services, programs that run in the background, like network and sound.",
     "It starts your services: programs that run in the background, like network and sound.", 0.42),
    ("L19c", "systemd", "Many start side by side.", None, 0.42),
    ("L20", "systemd", "One of them brings up your login screen.", None, 0.36),
    ("L21", "login", "You type your password, Linux checks it, and your desktop opens.", None, 0.55),
    ("L22b", "recap", "So remember the order, U E F I, grub, kernel, init RAM F S, system D, login.",
     "So remember the order: UEFI,|4 GRUB, kernel, initramfs,|4 systemd,|2 login.", 0.45),
    ("L23", "login", "Send this to a friend who's learning Linux, and follow the linux dot dev.",
     "Send this to a friend who's learning Linux, and follow @thelinux.dev|4", 0.0),
]  # + 0.80 s tail
```

## 10. Lint results

- `hook_lint.py`: **misses the 85 gate**, see section 2 (user-approved hook).
- `hookscore.py`: passes the 65 gate, see section 2.
- `detect.py` on the spoken lines: **37.0 FLAGGED** (gate 70). Cause is SPECIFICITY: it counts digits and names, and the voice has almost none. Slop, em dashes and invisible characters are clean.
- `beats.py`: loop OK (last line repeats "Linux"). Four lines run past 4 s; the picture changes inside each of them.
- `render.py --check`: passes (every step has a headline, the full recap chart holds 2.49 s).
- Transcript check (faster-whisper on the final mix): every line is heard as written.
- Pause after "Stop": 0.24 s (first cut: 1.01 s). Mix: -14.0 LUFS.
