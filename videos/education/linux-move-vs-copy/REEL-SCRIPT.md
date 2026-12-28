# Files 1: Move takes a second, copy takes minutes

**Status: draft. Waiting for the creator to approve the look and the script.** Look stills: `scripts/look/look.jpg`.

- **One idea:** Moving a file changes its label. The data stays where it is.
- **Story shape:** Race
- **Length:** about 60 s
- **Keyword:** MOVE gives the notes

## First line: 3 versions

| | Line | What clashes |
|---|---|---|
| **A (pick)** | Move a fifty gig folder, and it takes one second. Copy the same folder, and it takes minutes. | Same files, very different time |
| B | Your computer can move fifty gigs in one second. It just never touches the files. | Moved, but not touched |
| C | You have never really moved a file. | Something everyone thinks they do |

## Script

| Seconds | Job | Voice | Picture | Question left open |
|---|---|---|---|---|
| 0 to 6 | The moment | Move a fifty gig folder, and it takes one second. Copy the same folder, and it takes minutes. | Evening desk. Two bars race on the laptop. Move jumps to Done, Copy crawls | Why? |
| 6 to 9 | The question | Same files. So what did your computer skip? | Camera flies into the screen | What was skipped? |
| 9 to 18 | First real answer | Think of your disk as a huge warehouse. Your video sits here, in boxes. Copying means making every box again. | The aisle. Gold boxes. The robot carries copies one by one | Then how can a move be so fast? |
| 18 to 21 | But... | But when you move it, nobody touches the boxes. | The robot stops. Silence. The gold boxes stay still | So what moves? |
| 21 to 31 | The turn | A folder isn't a place. It's just a list of names, and each name points to a file. | Big turn to the two boards, Downloads and Videos. A label with a line of light to its shelf | So what is a move? |
| 31 to 40 | How it works | So Linux takes the label off this list, and puts it on that one. Same boxes, same shelf. It's called a rename. | The label flies from one board to the other. The light still points to the same shelf | Is it always fast? |
| 40 to 49 | One more surprise | Now move it to a USB drive. Suddenly, it's slow. That's another warehouse. The boxes really have to travel. | The doors open on a second warehouse. The robot starts loading | none |
| 49 to 54 | The answer | Same disk, only the label moves. New disk, everything moves. | Both warehouses in one shot | |
| 54 to 60 | Back to the start, then the ask | Comment MOVE for the notes, and send this to someone still watching that bar. | The desk again. The Copy bar has only reached 9% | |

## Facts

| Claim | Source | Where it is not true |
|---|---|---|
| A move on the same filesystem is a rename, and it can move a file between folders | [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html) | |
| It fails between two filesystems (`EXDEV`), so the data has to be copied and the old one removed | [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html); check `mv` docs before the voice | Two partitions on one disk also count as two |
| A folder is a list of names that point to files | Check inode(7) before the voice | |
| Copying takes minutes | Depends on the disk. Time it on a real PC | Btrfs and XFS can make an almost instant copy that shares the data. Say so in the caption |

"Same disk" in the voice means same filesystem. The notes must explain the difference.
