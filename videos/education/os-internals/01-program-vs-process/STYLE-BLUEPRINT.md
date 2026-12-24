# A Program Is Not a Process — Style Blueprint (`S4 · Amber Lifecycle Stepper`)

Visual specification for **`@thelinux.dev`** following [MASTER-VIDEO-STYLES.md](../../MASTER-VIDEO-STYLES.md) rotation (stepping from **S9 Fuchsia Byte Conveyor** to **S4 Amber Lifecycle Stepper**).

| Field | Value |
|---|---|
| Style ID | **S4 · Amber Lifecycle Stepper** |
| Canvas | `1080×1920`, `30 fps` CFR, `libx264 High@4.1`, `yuv420p (tv, bt709)`, `+faststart` |
| Audio | `en-GB-OliverNeural` (`RATE="-2%"`, clear technical cadence, `56.90 s` measured) + `+0.14s` inter-scene pads + CC0 SFX (`whoosh`, `click`, `pop`, `riser`, `impact`, `tick`) + 120 BPM ducked bed → `-14.08 LUFS / -1.49 dBTP` |
| Obsidian Base | `#070B14` + `1.5%` dark film grain + radial dot grid (`32px`) + soft top amber/cyan radial glow |
| Palette Meaning | **Amber `#F59E0B`** active process / Heap, **Cyan `#22D3EE`** passive disk file / read-only `TEXT` / syscalls, **Violet `#A78BFA`** kernel `task_struct` / `STACK`, **Lime `#A3E635`** running PID / verified output, **Red `#FB7185`** misconception / `kill` / isolation fence |
| HUD (`y: 0–220`) | Top-left `● OS INTERNALS 01 · PROCESS MODEL`, top-right `@thelinux.dev` *(no timer bar)* |
| Safe Stage | `x: 76–940`, `y: 225–1225` (`s1` Frame 0 headline `y >= 300`, cover centered inside `y: 420–1500`) |
| Captions | `y: 1246–1460`, `font-weight: 700`+ WCAG AAA (`#070B14` text on solid `#F59E0B`/`#22D3EE` active pill, or `#070B14` pill + bright keyword) |

---

## Chronological Stepper Spine (`1 → 2 → 3 → 4 → 5 → 6`)

Every scene advances the original `"Delete ./server -> 0 crashes?"` investigation cleanly in `56.90 s`:

1. **`hook` (Frame `0.00s` instant visual, `y >= 300`):** Left red struck-through disk entry `./server` (`nlink = 0 · ENOENT`) vs Right amber live process container (`PID 4242 · 200 OK`) + `rm ./server && ps -p 4242`.
2. **`unlink` (Step 01 · `rm` vs Disk Inode):** Directory name removed (`nlink: 1 -> 0`) while kernel `mmap refcount > 0` keeps backing inode #48291 alive.
3. **`birth` (Step 02 · `execve()` Spawn):** Binary ELF → animated SVG wire `execve()` → `struct task_struct` (`PID 4242`, `TASK_RUNNING`, `mm_struct`, `files_struct`).
4. **`sections` (Step 03 · 4 Memory Segments):** Live vertical RAM stack (`TEXT r-xp LOCKED`, `DATA`, `HEAP ↑`, `STACK ↓`) + explicit note (`RAM layout + task_struct = Process`).
5. **`proc_proof` (Step 04 · `/proc` Proof):** Live kernel trace showing `ls -l /proc/4242/exe -> /opt/server (deleted)` and `r-xp ... (deleted)` in `/proc/4242/maps`.
6. **`upgrade` (Step 05 · 3 AM Deploy Trap):** Dual cards comparing `PID 4242` (`OLD v1 IN RAM`, freed only on exit/kill) vs `PID 4301` (`✓ CLEAN RESTART REQUIRED`).
7. **`interpreted` (Step 06 · Python Trap):** 4-row interpreter RAM map (`TEXT: /usr/bin/python3` actual binary vs `HEAP: app.py bytecode + objects`) + `readlink -f /proc/$!/exe`.
8. **`end` (Verification + Rule + CTA):** `ls -l /proc/$!/exe -> /tmp/demo (deleted)`, 3-line summary, `Follow @thelinux.dev →`, `Comment "PROCESS"` pill.
