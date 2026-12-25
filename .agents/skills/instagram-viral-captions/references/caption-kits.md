# Caption kits (8)

Adapt, never paste blindly: replace placeholders, verify commands, and run the linter.
Every kit: keyword CTA matches the end card; <= 5 tags; first line <= 125 chars.
Style rotation reminder: next videos alternate S4 (Amber stepper) / S1 (Emerald split), never S9 back-to-back (`MASTER-VIDEO-STYLES.md`).

---

## Kit 1 - Program vs process (OS Theory 01, S4 Amber)

**Hooks**
- A: "A program is not a process. One is a file. One is running."
- B: "Double-click is not 'running'. Here's what Linux actually creates."
- C: "Two terminals, same binary, different processes. Why?"

**Caption**
```text
A program is not a process. One is a file on disk. One is running. 👇

./a.out starts as a file of instructions. The kernel turns it into a process: its own memory, its own registers, its own identity.

What changes when it runs:
→ execve loads the ELF into a fresh address space
→ the kernel allocates a task_struct (the PCB) and a PID
→ text, data, heap and stack get mapped
→ the CPU jumps to _start with a stack of arguments

Same binary, two runs = two processes with separate memory. Kill one, the other keeps going.

Save the 3-line rule:
1. Program = passive instructions (.c, .out). Process = running instance.
2. Each process gets its own address space - that's the isolation.
3. `ps`, `top` and /proc show processes, not programs.

Watch a file become a living process:

./a.out & ps -o pid,ppid,cmd -p $!

Comment "PROCESS" and follow @thelinux.dev for OS internals in plain English.

#operatingsystem #linuxkernel #linux #learnlinux #computerscience
```

**Pinned comment**
```text
Try it: /bin/sleep 300 & then ls /proc/$!/ - you'll see memory maps, file descriptors and status of a live process. Want the notes + diagrams? Comment "PROCESS" and I'll send them. ⚡
```

**Alt text:** "Dark amber stepper explainer @thelinux.dev showing a binary file becoming a Linux process: execve, task_struct with PID, address space, then two separate processes with a kill icon, ending with a Comment \"PROCESS\" button."

---

## Kit 2 - User mode vs kernel mode (OS Theory 03, S1 Emerald)

**Hooks**
- A: "Why can't your app touch the disk directly? One bit stops it."
- B: "Your code runs with less power than you think - by design."
- C: "The mode bit: the cheapest security in computing."

**Caption**
```text
Your app cannot touch the disk directly. One bit stops it. 👇

On x86 the CPU runs in a privilege level. Ring 0 is the kernel. Ring 3 is everything else, including your program.

What the mode bit actually blocks:
→ I/O port and device access
→ changing page tables (MMU registers)
→ disabling interrupts
→ executing privileged instructions

When you call read(), the CPU switches to the kernel via a syscall (int 0x80 historically, syscall today), the kernel performs the work, then returns to user mode.

Save the 3-line rule:
1. User mode is restricted on purpose - it protects the kernel from you.
2. Syscalls are the only doorway, and the kernel validates every argument.
3. Drivers run in the kernel, which is why one bad driver can crash the system.

Follow @thelinux.dev - next: how a syscall really switches modes.

#linuxkernel #operatingsystem #syscalls #learnlinux #linux
```

**Pinned comment**
```text
Try it: strace ls / - every line is a user -> kernel transition. Want the annotated syscall notes? Comment "RING" and I'll send them. ⚡
```

**Alt text:** "Emerald split explainer @thelinux.dev showing Ring 0 kernel vs Ring 3 user mode, a mode bit gate blocking disk and MMU access, and a read() syscall crossing into the kernel and returning."

---

## Kit 3 - Threads on one core (OS Theory 05, S4 Amber)

**Hooks**
- A: "One core, many threads. Nothing runs at the same time."
- B: "Threads feel parallel. On one CPU they're just fast switching."
- C: "Why a server handles 1000 clients on one core."

**Caption**
```text
One core, many threads. Nothing runs at the same time. 👇

A thread is a scheduleable execution unit inside a process. On a single CPU the kernel gives each thread a slice, then switches.

What threads share and what they don't:
→ shared: code, globals, heap, open files
→ private: registers, stack, program counter
→ switching costs: save registers, swap stacks (cheap-ish)
→ context switch to another process also swaps address space (costlier)

That's why a web server with threads handles many clients: while one waits on I/O, another runs.

Save the 3-line rule:
1. Concurrency = interleaving. Parallelism = simultaneous. One core gives concurrency.
2. Threads share memory, so they are fast - and dangerous.
3. More threads than cores is normal; the scheduler keeps it fair.

Follow @thelinux.dev for the next part: threads across many cores.

#operatingsystem #linux #threads #computerscience #learnlinux
```

**Pinned comment**
```text
Try it: nproc; then run a busy loop in two threads and watch top - CPU time splits, it doesn't double. Comment "THREADS" for the notes + diagrams. ⚡
```

**Alt text:** "Amber lifecycle stepper @thelinux.dev showing one CPU core time-slicing between threads A and B, shared heap and code, private stacks and registers, with a context-switch bar."

---

## Kit 4 - Race conditions (OS Theory 10, S1 Emerald)

**Hooks**
- A: "Your counter said 2. It should be 2000. Nothing was broken."
- B: "Two threads, one variable, lost updates - the bug you can't reproduce."
- C: "Why 'just add a lock' is the right instinct."

**Caption**
```text
Two threads incremented 1000 times each. The counter says 1874. Nothing crashed. 👇

count++ is not one step. It's load -> add -> store, and a timer interrupt can land between any two.

How the update gets lost:
→ thread A loads count = 42
→ interrupt: thread B loads 42, stores 43
→ A resumes, stores 43 - one increment vanished

The fix is mutual exclusion: a mutex, atomic operations, or one owner per region of data.

Save the 3-line rule:
1. Races happen when shared data is read-modify-written without protection.
2. Locks fix correctness, not speed - they can serialize everything.
3. Prefer atomics or per-thread data when you can.

Follow @thelinux.dev for locks, deadlocks and atomics next.

#operatingsystem #raceconditions #threads #linux #computerscience
```

**Pinned comment**
```text
Try it: gcc -pthread counter.c -O0 vs -O2 - the race appears or hides depending on optimization. Comment "RACE" for the demo code + notes. ⚡
```

**Alt text:** "Emerald split explainer @thelinux.dev showing two threads loading the same counter value, an interrupt between load and store, one update lost, then a mutex serializing the critical section."

---

## Kit 5 - Virtual memory and page tables (OS Theory 11, S2 Violet)

**Hooks**
- A: "Two processes can both use address 0x1000. That's the trick."
- B: "Your pointer is a lie - and that's what keeps you safe."
- C: "Why a process can't read another process's memory."

**Caption**
```text
Two processes both use address 0x1000. That's not a bug - it's the design. 👇

Your program sees virtual addresses. The MMU translates each one through a page table into a physical frame.

What the page table buys you:
→ isolation: same virtual address, different physical memory
→ bounds checks: unmapped = segfault, not silent corruption
→ laziness: pages mapped on demand, shared for libraries
→ swapping: a page can live on disk

The cost is a translation per access, cached by the TLB.

Save the 3-line rule:
1. Virtual address -> page table -> physical address, per process.
2. Protection lives in the mapping, not in your code.
3. A segfault means "no valid mapping", not "memory is gone".

Follow @thelinux.dev for page faults, mmap and swap next.

#operatingsystem #virtualmemory #linuxkernel #linux #computerscience
```

**Pinned comment**
```text
Try it: cat /proc/$$/maps - the ranges are virtual, and identical addresses in two shells point to different physical memory. Comment "MEMORY" for the notes + diagrams. ⚡
```

**Alt text:** "Violet bento explainer @thelinux.dev showing two processes using the same virtual address 0x1000 mapped by page tables to different physical frames, an MMU translator and a TLB cache, with a segfault on an unmapped page."

---

## Kit 6 - CPU scheduling (OS Theory 09, S4 Amber)

**Hooks**
- A: "FCFS, round robin, priority. The kernel picks a winner every tick."
- B: "Why your big job makes everything else feel slow."
- C: "Convoy effect: how one process blocks the queue."

**Caption**
```text
One short job waits behind one long job. The queue got slower for everyone. That's the convoy effect. 👇

The scheduler decides which runnable task gets the CPU next. Different policies, different trade-offs:

→ FCFS: simple, causes convoys
→ SJF: optimal average wait, needs burst prediction (exponential averaging)
→ Round robin: fairness via a timer quantum
→ Priority: important work first - starves others unless aged
→ MLFQ: multiple queues, demote CPU hogs, keep interactive tasks snappy

Linux's CFS/EEVDF approach is the modern incarnation: fair share, not strict priority.

Save the 3-line rule:
1. Every policy optimizes something and punishes something else.
2. The timer interrupt is what makes preemption possible.
3. Interactive tasks win because they sleep - sleeping is not a loss.

Follow @thelinux.dev for MLFQ and real-time scheduling next.

#operatingsystem #linuxkernel #scheduling #linux #computerscience
```

**Pinned comment**
```text
Try it: nice -n 19 yes > /dev/null & yes > /dev/null & top - the nice'd one gets a smaller share. Comment "CPU" for the notes + diagrams. ⚡
```

**Alt text:** "Amber stepper @thelinux.dev comparing FCFS, SJF, round robin and MLFQ on a waiting queue, a Gantt bar with a timer interrupt, and a priority task aging from low to high."

---

## Kit 7 - How transistors run code (Architecture 01, S1 Emerald)

**Hooks**
- A: "A transistor is a switch. Enough switches can add numbers."
- B: "Your code becomes voltage, not magic."
- C: "From one transistor to an adder in 5 steps."

**Caption**
```text
A transistor is an electrically controlled switch. Chain enough of them and you can add. 👇

The path from code to arithmetic:
→ a transistor turns current on/off from a gate voltage
→ series = AND, parallel = OR, a NOT gate inverts
→ XOR + AND = a half adder
→ chain full adders = 8-bit addition with carry
→ a decoder selects which operation runs (the opcode)

Your machine code is just control voltages choosing among those circuits.

Save the 3-line rule:
1. Logic gates are built from transistors, not drawn from nothing.
2. Addition = XOR for the sum, AND for the carry, chained.
3. Overflow is a hardware fact: 8 bits can't hold 256.

Follow @thelinux.dev - next: how transistors remember a bit.

#computerarchitecture #electronics #howcomputerswork #computerscience #engineering
```

**Pinned comment**
```text
Try it on paper: 255 + 1 in 8 bits = 0 with carry out - that's why unsigned overflow wraps. Comment "BITS" for the notes + diagrams. ⚡
```

**Alt text:** "Emerald blueprint explainer @thelinux.dev showing a transistor as a switch, series AND and parallel OR gates, a half adder, eight full adders chained, and an opcode decoder selecting the ALU operation."

---

## Kit 8 - DRAM, capacitors and refresh (Architecture 04, S2 Violet)

**Hooks**
- A: "Your RAM forgets 60 times a second. Refresh rewrites it."
- B: "One capacitor stores one bit - and leaks it."
- C: "Why RAM is fast, cheap and fragile."

**Caption**
```text
Each DRAM bit is one capacitor and one transistor. The capacitor leaks, so the bit fades. 👇

What actually happens:
→ write: the transistor charges or drains the capacitor
→ read: charge flows out, a sense amplifier detects tiny differences
→ read is destructive: the value is re-written after sensing
→ refresh: every row is read and rewritten periodically
→ row buffer: one row opens at a time, hence the access pattern matters

That's why RAM is cheap per bit and why your access order changes speed.

Save the 3-line rule:
1. DRAM = 1 transistor + 1 capacitor per cell, needs refresh.
2. Reads are destructive and restored by sense amplifiers.
3. SRAM (registers, cache) is faster and bigger per bit - hence smaller.

Follow @thelinux.dev for cache hierarchies next.

#computerarchitecture #dram #memory #computerscience #electronics
```

**Pinned comment**
```text
Try it: cat /proc/meminfo - MemTotal is what the system sees after hardware and firmware reserves. Comment "RAM" for the notes + diagrams. ⚡
```

**Alt text:** "Violet bento explainer @thelinux.dev showing a 1T1C DRAM cell, capacitor charge leaking over time, a sense amplifier restoring a row on read, and a refresh cycle sweeping the memory matrix."

---

## Reuse checklist per kit

1. Replace the hook with this video's 3 variants; keep the winner's keyword in line 1.
2. Update the "try it" command - run it yourself first.
3. Set CTA keyword = end-card keyword; update the deliverable sentence.
4. Pick 3–5 tags from the pillar set, verify pages, log in the ledger.
5. `python caption_lint.py <file> --keyword <KEYWORD>` -> fix all errors.
6. Write alt text describing this video's visuals, not the template's.
