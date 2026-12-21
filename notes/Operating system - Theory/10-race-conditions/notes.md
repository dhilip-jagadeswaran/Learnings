# The Weirdest Bug in Programming - Race Conditions

- **Video:** [The Weirdest Bug in Programming - Race Conditions](https://www.youtube.com/watch?v=bhpzTWtee2A)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 18m 19s
- **Topics:** Concurrency vs. Parallelism, Atomicity, CPU Instructions, POSIX Threads (`pthread_create`), Preemptive Scheduling, Time Quantum, Hardware/Software Interrupts, Race Conditions, Stale Register Flags, Peterson's Solution, Lost Updates

---

## TL;DR

- **Most source-code operations are not atomic:** A single line like `c = a + b`, `count++`, or `strcpy()` compiles into multiple CPU instructions (load, compute, store) or loops.
- **Preemption can happen anywhere:** In a preemptive OS, a thread can be interrupted mid-operation—not only when its time quantum expires, but also on hardware/software interrupts (timers, UI input, network packets).
- **Naive boolean flags fail:** Checking a shared `is_writing` flag is itself a non-atomic load-compare-branch sequence; a reader can load `0` into a register, get preempted, and later act on that stale register value.
- **Both single-core and multi-core systems are vulnerable:** On multi-core CPUs, two threads can read-modify-write the same address in parallel without any interrupt; on single-core CPUs, an interrupted thread can overwrite newer updates with its stale computed value ("lost updates").
- **Rarity makes race conditions dangerous:** In the video's HTTP server test, corruption occurred only **14 times out of 85,260,808 requests** (`0.00000016`), making race conditions notoriously hard to reproduce and debug.

---

## 1. Introduction to Concurrency (`00:00` – `00:48`)

- **Concurrency** works alongside **CPU scheduling** to distribute computing resources among multiple executable entities.
- The OS switches the CPU between tasks so rapidly that it creates the illusion they are all executing simultaneously.
- When concurrent processes or threads operate **independently** (no shared state), execution is straightforward.
- The moment concurrent entities **share and modify data**, subtle and potentially disastrous bugs arise—most notably **race conditions**.

---

## 2. CPU Instructions and Atomicity (`00:48` – `01:41`)

Beginners often assume each line of high-level code executes as one indivisible step. In reality, a single statement usually compiles into **multiple CPU instructions**.

For example, adding two variables in C:

```c
int a = 2;
int b = 3;
int c = a + b;
```

Compiles down to multiple distinct steps:

```asm
str  $2, [a]      ; Store value 2 at memory address [a]
str  $3, [b]      ; Store value 3 at memory address [b]
load [a], r0      ; Load value from memory address [a] into register r0
load [b], r1      ; Load value from memory address [b] into register r1
add  r0, r1       ; Add the values in r0 and r1, store the result in r0
str  r0, [c]      ; Store value from r0 into memory location [c]
```

**Key takeaway:** **Most operations are not atomic.** Because a high-level operation spans several machine instructions, the CPU can be interrupted *between* any two of those instructions.

![C code compiled to multiple assembly instructions showing non-atomicity](./images/01_c_to_assembly_non_atomic.png)

---

## 3. Threads, Concurrent Execution, and Parallelism (`01:41` – `02:40`)

- On POSIX-compliant systems (e.g., Linux/macOS), threads in C are commonly created with `pthread_create()`, which takes a function pointer to execute as a new thread.
- Under the hood, `pthread_create()` invokes an OS system call that registers the target function as a separate schedulable entity running concurrently with the `main` thread—`main` continues immediately without waiting for the child thread to finish.
- **Concurrency ≠ Parallelism:**
  - **Multi-core system:** Concurrent threads *can* execute genuinely in parallel on separate CPU cores.
  - **Single-core system:** Threads share one core and take turns rapidly via context switching, creating the *illusion* of simultaneous execution.

![Multi-core parallel execution vs single-core concurrent execution](./images/02_concurrency_vs_parallelism.png)

---

## 4. Sharing Data Between Threads (`02:40` – `03:49`)

- A classic real-world use of threads is a **multi-threaded HTTP server**:
  - The main thread listens for incoming connections and spawns a worker/handler thread for each client request, then immediately returns to listening.
  - If each handler thread only reads its own client's request body and replies independently, there is **no shared mutable state** and little can go wrong.
- However, if threads must **share and update common data**—such as a global string periodically updated by a dedicated writer thread while handler threads read it to reply to clients—concurrency bugs emerge immediately without proper synchronization.

![Multi-threaded HTTP server spawning handler threads per client](./images/03_multithreaded_http_server.png)

---

## 5. Race Condition Example: Corrupted Shared String (`03:49` – `05:23`; sponsor segment `05:23` – `07:23` skipped)

To demonstrate this, the video builds a C server with a global `shared_string` buffer and a hard-coded array of `sentences`:

```c
char shared_string[STRING_SIZE] = "lorem ipsum";
const char *sentences[NUM_SENTENCES] = {
    "The quick brown fox jumps over the lazy dog.",
    "All that glitters is not gold.",
    "A watched pot never boils.",
    "Beauty is in the eye of the beholder.",
    "When in Rome, do as the Romans do.",
    "Birds of a feather flock together.",
    "Practice makes perfect.",
    "Honesty is the best policy.",
    "A journey of a thousand miles begins with a single step.",
    "Don't put all your eggs in one basket."
};
```

- **First run (> 9 million requests):** Logging every response and scanning with a verification script (`./check_log_1.txt`) uncovered a single anomaly at line 5,400,974: `"Birds of a feather flock togetheo."` (corrupted last character).
- **Extended run (~85 million requests):** Color-coding each sentence revealed responses containing **mixed fragments of multiple sentences** (e.g., `"The quick brown fox jumps over the lazy dog."` spliced with `"A journey of a thousand miles..."` or `"Don't put all your eggs in one basket."`).

![C code defining shared_string and the sentences array](./images/04_shared_string_code.png)

![Color-coded server logs showing mixed fragments from different sentences](./images/05_corrupted_mixed_sentences.png)

---

## 6. Why the Race Condition Occurs (`07:23` – `09:45`)

- **C-style strings** are arrays of characters in memory terminated by a null character (`'\0'`).
- Both reading (`printf("%s", shared_string)`) and copying (`strcpy(resp_string, shared_string)`) are **multi-step loops** that process characters one by one (or in architecture-sized chunks, which still take multiple steps for longer strings) until reaching the null terminator.
- **Interleaved execution:**
  1. The writer thread begins copying a new sentence into `shared_string`.
  2. Mid-copy, the OS interrupts the writer thread and schedules a reader/handler thread.
  3. `shared_string` is currently in an **invalid/inconsistent intermediate state** (half new sentence, half old sentence).
  4. The reader thread runs `strcpy(resp_string, shared_string)` and reads the torn/mixed string.

![C-style null-terminated string layout in memory and strcpy loop](./images/06_c_string_null_terminated.png)

![Writer thread interrupted mid-copy while reader thread reads inconsistent shared_string](./images/07_mid_copy_interruption.png)

---

## 7. Preemption and Unpredictable Events (`09:45` – `11:53`)

> **Definition:** A **race condition** is a software bug that occurs when the outcome of a program depends on the unpredictable order in which multiple threads or processes access and modify shared resources.

- **Preemptive operating systems** forcibly interrupt running processes/threads so all active programs get fair CPU time.
- **Time quantum:** The fixed slice of CPU time (e.g., `100ms` in the diagram) a thread may run before a hardware timer preempts it.
  - If an operation takes *longer* than one time quantum, interruption is guaranteed.
  - Even if an operation is *shorter* than one time quantum, it can still be interrupted if it starts near the end of its quantum—or due to **asynchronous interrupts**.
- **Events that can trigger an interrupt at any moment:**
  - Timer interrupts
  - I/O device interrupts & DMA completion interrupts
  - Peripheral interrupts & spurious interrupts
  - System calls / software traps
  - Signals (UNIX), page faults, exceptions / traps
  - Preemptive multitasking (e.g., user UI button clicks, incoming network packets)
- Disabling interrupts to prevent preemption would break system responsiveness, so we must handle concurrency safely instead.

![Preemptive scheduling with 100ms time quantum, ready queue, and waiting queue](./images/08_preemptive_time_quantum.png)

![List of hardware and software events that can trigger an interrupt](./images/09_interrupt_events.png)

---

## 8. The Problem with Regular Flags (`11:53` – `14:18`)

A common beginner instinct is to add a boolean control flag (`is_writing`: `1` = writing, `0` = safe to read):

```c
// Writer thread
is_writing = 1;
strcpy(shared_string, sentences[i]);
is_writing = 0;

// Reader thread
while (is_writing) continue;
strcpy(resp_string, shared_string);
```

**Why this fails:**
1. The flag itself is **shared data** and subject to race conditions.
2. Checking the flag (`while (is_writing)`) is **not atomic**: the CPU must load `is_writing` from memory into a register, compare it to `0`, and branch.
3. **Failure sequence:**
   - Reader thread loads `is_writing` (`0`) into a register and gets interrupted right after/before acting on the comparison.
   - Writer thread runs, sets `is_writing = 1`, and begins modifying `shared_string`, then gets interrupted.
   - Reader thread resumes with its saved CPU state—**still holding the stale `0` in its register**. It believes `is_writing == 0` and reads the half-written `shared_string`.
4. **Classic software-only algorithms** like **Peterson's Solution** attempt to solve this using regular variables, but they rely on strict assumptions about compiler optimizations, memory ordering, and hardware architecture.

![Reader thread resuming with stale flag value 0 in register while writer is mid-update](./images/10_flag_stale_register.png)

---

## 9. Multi-Writer Races & Lost Updates (`14:18` – `17:23`)

Race conditions also happen when **multiple threads write** to the same shared variable—for example, a parallel prime-number counter incrementing a shared `count` integer.

Incrementing a variable (`count++`) is three separate steps:
```asm
load r0, [count]
inc  r0
str  r0, [count]
```

1. **Multi-core parallel race (no interrupts needed):**
   - Core 0 and Core 1 both find a prime when `count == 457`.
   - Both load `457` into their own `r0`, increment to `458`, and store `458` back.
   - Expected count: `459`; actual count: `458` (one update lost).
2. **Single-core preemption race (lost updates):**
   - `count == 10`, and 5 threads find primes simultaneously (expected result: `15`).
   - Thread 1 loads `10`, increments to `11`, and is **interrupted right before `str r0, [count]`**.
   - Threads 2–5 run to completion, raising `count` to `14`.
   - Thread 1 resumes at `str r0, [count]` and writes its stale `11` over `14`, losing 4 updates!
3. **Non-determinism:** Running the exact same program multiple times yields different results on every run (sometimes even the right result by sheer luck), because the outcome depends on the timing and order of uncontrollable events.
4. **Why "race":** multiple operations race to access/modify shared data, and the final result depends on which finishes first. The CPU blindly follows instructions and cannot recognise these situations.

![Two CPU cores racing on load-inc-str to increment shared count](./images/11_parallel_counter_race.png)

![Thread 1 overwriting count 14 with stale 11 after preemption](./images/12_lost_updates_overwrite.png)

---

## 10. Conclusion & Rarity (`17:23` – `18:19`)

- **Extreme rarity hides bugs:** In the 85M-request experiment, only **14 / 85,260,808 (`0.00000016`)** requests failed. A bug this rare passes unit tests and manual QA, then silently corrupts production data or crashes systems under load.
- Proper synchronization primitives (mutexes, locks, atomic operations—covered in the next episode) are required to protect shared mutable state.

---

## Gotchas & Common Mistakes

- **Assuming single-line C statements are atomic:** `count++`, `a = b + c`, and `strcpy()` all compile to multiple instructions.
- **Using a plain `int` or `bool` flag as a lock:** Register caching, preemption between load and branch, and compiler/CPU reordering make naive flags unsafe.
- **Thinking single-core CPUs are immune to races:** Preemptive context switches between `load` and `str` cause lost updates even with 1 core.
- **Assuming "it passed 1,000 tests" means it's thread-safe:** Race conditions can have failure probabilities on the order of `10^-7`.

---

## Practice / Next Steps

1. **Reproduce a lost-update race in C:** Spawn 4 `pthread`s that each increment a global `volatile int count = 0;` 1,000,000 times without a mutex, and observe how the final value varies below `4,000,000` across runs.
2. **Inspect the assembly:** Compile a small C function doing `count++` with `gcc -O0 -S` and `gcc -O2 -S` to see the exact `load`/`add`/`store` (or `lock`-prefixed vs unlocked) instructions generated.
3. **Detect races automatically:** Recompile your multi-threaded C test with `-fsanitize=thread -g` (ThreadSanitizer) to see how tooling catches unsynchronized concurrent reads/writes.
