# Series plan

Each episode starts from a moment people know. The Linux idea comes second. The facts still need checking before each script.

## Start here: Inside Linux, Files

Five episodes. Everyone has files, and most of these moments also happen on Windows and Mac, so it reaches more than Linux users.

| # | The moment | What it teaches | Shape | Keyword |
|---|---|---|---|---|
| **1** | Move a 50 GB folder on the same drive: about one second. Copy it: can take minutes. Same files. | A name and its data are separate | Race | MOVE |
| **2** | You deleted a huge file. The disk is still full. | A file stays while a program has it open | Mystery | DELETE |
| **3** | You plug in a USB drive. Windows gives it a letter. Linux doesn't. So where is it? | One tree, mounting | Journey | MOUNT |
| **4** | This file is 0 bytes, but it is full of text. | `/proc`: the kernel writes it as you read | Cut open | PROC |
| **5** | The disk has free space, but Linux says it is full. | Inodes run out | Disaster | INODE |

## Next: Inside Linux, OS

These use our finished OS scripts, with new openings.

| Our script | The moment |
|---|---|
| 07 Scheduler | CPU at 100%. The mouse still moves. |
| 09 Out of memory | You open one more tab, and another app disappears. |
| 05 Pipes and shared memory | Copy in one app, paste in another. But apps can't see each other's memory. |
| 02 Context switch | One CPU core does one thing at a time. So how does music play while you type? |
| 03 System calls | An app crashes. Your PC doesn't. |
| 10 ELF and ABI | Same laptop, same CPU. A Windows app still won't open on Linux. |
| 06 Threads | A video keeps playing while the rest is still loading. |
| 08 Race conditions | One seat left. Two people press Buy. |
| 01 Program and process | One app on your disk. Open it twice, and you have two. |
| 04 Fork | Linux can copy a running app almost at once. How? |

## Later: Inside Linux, Commands

| Moment | Command |
|---|---|
| You press Ctrl+C. Who really stops the program? | signals |
| It's your PC, and it still says "Permission denied". | `chmod`, users |
| You type `ls`. How does Linux find it? | `$PATH` |
| Two commands, one line. Which one runs first? | pipes |

## Rules for a series

- Every episode must work alone. Most viewers start in the middle.
- The number is a small tag, not the opening line.
- End on a question that the next episode answers. Only promise an episode that has a script.
- Have 3 episodes ready before posting the first, then post on fixed days (2 episodes + 1 notes carousel per week).
- Look at the numbers after 3 episodes, but **decide after 6** (with 7 days on episode 6) — three is too few. Use OS Ep 1 ("CPU at 100%. The mouse still moves.") as the 6th test episode.
- Linked reels reportedly stopped on 28 October 2026; use a pinned comment and consistent series name instead.
- One notes PDF per episode. The last one gives the whole set.
