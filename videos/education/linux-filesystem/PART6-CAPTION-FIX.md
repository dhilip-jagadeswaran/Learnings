# Part 6 Reel Caption - Fix (Kernel Interfaces, 5-tag cap)

**Problem:** the published caption carries 20+ hashtags. Since Dec 2025 Instagram allows max 5 tags per post (caption + comments together) - more can block publishing or editing. Hashtags are classifiers, not a reach lever, so trimming loses nothing.
**Action:** edit the caption on the published Reel (three dots -> Edit caption) and replace the hashtag block with the 5 tags below. Keep the first line and CTA unchanged.

## Ready-to-paste caption

```text
Some Linux paths aren't files on your SSD at all. 👇

Inside Linux, three entire root directories use 0 disk blocks - they are live interfaces straight into the running kernel.

Welcome to Part 6 (Series Finale):
→ /dev (devtmpfs): hardware & pseudo-device nodes routed by Major (driver) & Minor (unit) → /dev/null (1:3) & /dev/urandom (1:9) share Major Driver 1
→ /proc (procfs): ps & top inspect /proc PID folders; /proc/cpuinfo streams live text even at 0 bytes reported, while /proc/sys (sysctl) tunes kernel flags in RAM
→ /sys (sysfs): structured one-value-per-file hierarchy for hardware buses, drivers & block sizes

Save the 3-line rule:
1. /dev = device drivers.
2. /proc = live process stats + sysctl.
3. /sys = structured hardware tree.

Inspect safely read-only with ls -l /dev and cat /proc/cpuinfo.

💬 Comment "LINUX" - I'll send you the complete Linux File System folder (6 deep-dive guides, FHS 3.0 cheatsheet & clickable browser simulator).
⭐ Follow @thelinux.dev for the next series.

#linux #linuxkernel #procfs #sysfs #learnlinux
```

## Why these 5 tags
- `#procfs` `#sysfs` - T1 exact topic (the Reel is literally about them).
- `#linuxkernel` - T1/T2 intent of the series finale.
- `#linux` - one broad category tag.
- `#learnlinux` - T2 audience intent.
Dropped: `#devops #backenddeveloper #operatingsystems #ubuntu #terminal #tech...` - generic, wrong intent, or already implied.

## Bonus: share/save CTA line (optional, add above the keyword CTA)
```text
Send this to the friend who thinks /proc is a normal folder. Save it for the next time a tool shows weird numbers.
```
