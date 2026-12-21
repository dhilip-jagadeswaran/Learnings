# A PROGRAM is not a PROCESS

- **Title:** A PROGRAM is not a PROCESS.
- **Video:** [A PROGRAM is not a PROCESS](https://www.youtube.com/watch?v=7ge7u5VUSbE)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 8m 08s
- **Topics:** Program vs. Process, Batch Jobs vs. Time-Sharing, Memory Layout (`TEXT`, `DATA`, `HEAP`, `STACK`), Multiple Processes from One Program, Compiled vs. Interpreted Languages

---

## TL;DR
1. **A program is passive; a process is active.** A program is a compiled executable file sitting on disk; a process is that program loaded into memory and actively executing.
2. **Loading into memory adds runtime sections.** An executable has `TEXT` (code) and `DATA` (globals/constants); as a running process, the OS also allocates **Heap** and **Stack**.
3. **Same program ≠ same process.** Opening the same text editor twice creates **two separate processes** with identical `TEXT` sections but completely independent `DATA`, `HEAP`, and `STACK`.
4. **Interpreted languages (Python, JS) have two passive entities.** Your `.py` or `.js` file is **not** the program—the **interpreter** (`python.exe` / `node.exe`) is the program loaded into `TEXT`, while your source file is loaded (most likely) into the **Heap** as data!

---

## 1. Historical Context & Why "Process" Exists

- Early batch computers ran sequential **jobs**.
- **Time-sharing** OSes shared the CPU among multiple users, so they were said to run *user programs*.
- The **home computer** market then popularized concurrency to let a *single* user run multiple programs at once.

![Time-sharing: the operating system shares one CPU among several users](./images/01_os_cpu_sharing.png)

While people casually say "the CPU runs programs," in Computer Science the running entity is a **process** (informally: *"a program in execution"*).

---

## 2. What a Program Is (Passive Entity)

A **program** is a sequence of **CPU instructions** and **initial data** packaged as an executable file sitting passively on storage (disk), waiting to be launched.

![Binary executable composed of CPU instructions and Data](./images/02_binary_instructions_data.png)

---

## 3. From Program to Process: The Memory Layout

When you launch a program, the OS loads it into memory and sets up **four sections**:
1. **TEXT:** Executable machine code. **Never changes** in size or content.
2. **DATA:** Global variables and constants. Fixed size, though values can change at runtime.
3. **HEAP:** Dynamically allocated memory (grows and shrinks at runtime).
4. **STACK:** Runtime-generated data such as temporary results and variables (grows and shrinks at runtime). Together with the Heap it holds data like user input.

*(Note: the video stresses that this 4-part layout is the **memory layout of the process, not the process itself**. A dedicated video on processes is coming. Beyond the video: a full process also includes OS context such as registers, open files and PCB metadata.)*

Only **TEXT** never changes (size or content). **DATA** keeps its size but its contents can change as the program runs.

![Memory layout of the process: TEXT, DATA, HEAP and STACK](./images/03_program_vs_process_memory.png)

---

## 4. Same Program, Two Different Processes

Imagine opening **two different text files** in your OS text editor:
- The OS launches the editor executable twice → **Process 1** and **Process 2**.
- Both processes have **identical `TEXT` sections** (same executable code),
- But each gets its **own isolated memory space** (`DATA`, `HEAP`, `STACK`). If Process 1 opens a much larger file, its Heap/memory footprint grows independently of Process 2.

![Two text editor processes: identical executable code, different process data (the larger file needs a bigger Heap)](./images/04_two_processes_one_program.png)

---

## 5. Compiled vs. Interpreted Languages (Python, JavaScript)

- **Compiled languages (C, Rust):** Compiling produces a native executable file—*that executable* is the program loaded into `TEXT`.
- **Interpreted languages (Python, JavaScript, Lua):** There is **no native executable** for your `.py` or `.js` file. Remember: **a `.py` source file is not a program**—it is just plain text that the CPU cannot understand or execute directly. Two passive entities exist on disk:
  1. The **Interpreter executable** (`python.exe` / `node.exe`) — **this is the actual program** loaded into the process's `TEXT` section.
  2. Your **source file** (`main.py` / `main.js`) — just plain text, loaded by the interpreter into one of its data sections, **most likely the Heap**, as **data** to be read and executed!

![Python and Node.js processes: interpreter/engine code in TEXT, the source file loaded into the Heap as process data](./images/05_interpreted_languages_memory.png)

---

## Gotchas & Common Mistakes
- A program ≠ a process: a program is a **passive** file; a process is an **active** execution. Two processes of one program are separate execution sequences.
- The 4-section layout is the process's **memory layout**, not the process itself.
- A `.py`/`.js` source file is **not** a program (just text); the program you run is the interpreter.
- Same program, same `TEXT`, but each process has its own `DATA`/`HEAP`/`STACK`.

---

## Practice / Next Steps
1. **Verify on Linux:** Open two terminals or two `nano`/`cat` processes and inspect `/proc/<pid>/maps` for each—you'll see separate Heap/Stack addresses for each PID.
2. **Check Python's process:** Run `python3 -c "import time; time.sleep(30)" &` and check `ps -ef | grep python3` and `/proc/<pid>/exe`—the executable is `python3`, not your `.py` script!
