# Lesson 2 — The Secret Behind Every File: Dentries & Inodes

Ask most beginners *"Where is a file's name stored?"* and they guess *"Inside the file."*
In Linux, that is **false** — and understanding why unlocks half of Linux internals.

---

## A File Is Actually Two Separate Objects

```text
  1. DIRECTORY ENTRY (dentry)             2. INODE (#48291)
  ┌─────────────────────────────┐         ┌───────────────────────────────┐
  │ Directory: /home/alex       │         │ Mode:  -rw-r--r-- (0644)       │
  │ "photo.png" ───► 48291      │────────►│ Owner: uid=1000, gid=1000     │
  │ "notes.txt" ───► 48299      │         │ Links: nlink = 1              │
  └─────────────────────────────┘         │ Size:  2,408,192 bytes        │
                                          │ Blocks: [0x1A, 0x1B, ...]     │
                                          └───────────────────────────────┘
```

1. **The Directory (`dentry`) is itself an inode (`type d`) storing a phonebook.**
   A directory's data blocks hold a lookup table mapping **human-readable names** (`"photo.png"`) to **inode numbers** (`48291`). Even permissions on a directory control directory operations: `x` lets you traverse/enter it, `r` lets you list names, and `w` lets you add/remove/rename names inside it *(which is why a user with write access on a folder can `rm` a read-only file inside it!)*.
2. **The Inode is the file's passport / ID card.**
   The inode stores *all* metadata (file type, permissions, owner UID/GID, timestamps, `nlink` hard-link count, size) and pointers to raw data blocks on disk. It stores **no filename**.
3. **Kernel RAM Cache (`dcache`)**: Because walking `/` component by component on every `open()` would hit disk constantly, VFS caches `(parent_dentry, name) -> inode` lookups in RAM.

---

## Four Linux Behaviors That Suddenly Make Sense

### 1. Why `mv` on One Filesystem Doesn't Copy a 50 GB Video
Running `mv big_movie.mkv archive.mkv` within the **same filesystem** usually
updates only the directory metadata instead of copying the file contents:
`"big_movie.mkv" -> 48291` becomes `"archive.mkv" -> 48291`. Inode `#48291` and
its data blocks stay in place. *(Across two different filesystems/mounts, `mv`
must copy data and remove the source entry.)*

### 2. Why Removing One Name While a Program Reads It Can Keep Data Available
Suppose a process holds an open file descriptor to `app.log` and you run `rm app.log`:
- `rm` unlinks the directory entry (`dentry`) and decrements `nlink`.
- **The data can stay available to that running process until it closes the file.**
- Only when **both** `nlink == 0` **and** open file descriptor count (`i_count`) reaches `0` does the kernel reclaim the blocks.
- *(Ops tip: that's why `df -h` can still show used space after removing large logs — run `lsof +L1` to inspect deleted-but-open files.)*

### 3. Hard Links vs. Symbolic Links (and Cross-Filesystem Limits)
- **Hard link (`ln a.txt b.txt`)**: Adds a second phonebook line pointing to the **same inode `#48291`** (`nlink` becomes `2`). Deleting `a.txt` leaves the data completely intact at `b.txt`. **Cannot cross filesystems** because each partition has its own independent inode table (`#48291` on Disk A is unrelated to `#48291` on Disk B), and cannot link directories (to prevent filesystem cycles).
- **Symbolic link (`ln -s a.txt shortcut.txt`)**: Creates a **brand-new inode** whose payload is just the text string `"a.txt"`. Works across different disks and directories, but becomes a dangling/broken link if `a.txt` moves or is removed.

### 4. Inode Exhaustion (`df -i`): "Disk Full" With Free Gigabytes!
Every partition formats a fixed or bounded number of inodes. Millions of tiny log/cache files can consume 100% of inodes, causing `No space left on device` errors even when `df -h` shows plenty of free GB.

---

## Inspect Inodes Yourself

```bash
ls -li                  # First column is the exact inode number!
stat photo.png          # Prints Inode, Links count, UID, Permissions & Blocks
df -i                   # Check free vs used inode slots per mounted filesystem
```
