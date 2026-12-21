# CPU Scheduling Algorithms: The Fancy Algorithms That Make Your Computer Feel Smoother

- **Video:** [The Fancy Algorithms That Make Your Computer Feel Smoother](https://www.youtube.com/watch?v=O2tV9q6784k)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 45m 02s
- **Topics:** CPU Scheduling Criteria, Process Control Block (PCB), CPU vs. I/O Bursts, Process States, Scheduler vs. Dispatcher, Dispatch Latency, FCFS, Convoy Effect, SJF & Exponential Averaging, Preemptive vs. Non-Preemptive, Starvation, Round Robin, Priority Scheduling & Aging, Multilevel Queue (MLQ), Multilevel Feedback Queue (MLFQ)

---

## TL;DR

- **Why 100% CPU Usage Still Feels Smooth:** General-purpose OSes prioritize **response time** for interactive tasks over raw batch throughput, keeping UIs and audio smooth even under heavy load.
- **Processes Alternate CPU & I/O Bursts:** Most processes spend significant time waiting on I/O (disk, network, user input) and have **many short CPU bursts** and **few long CPU bursts**.
- **Simple Policies Break Down:** **FCFS** suffers from the **convoy effect** (short I/O-bound tasks stuck behind one long CPU-bound task). **SJF** minimizes average waiting time, but requires predicting future burst lengths (via **exponential averaging**) and can **starve** long jobs.
- **Preemption & Round Robin:** Using a **hardware timer**, Round Robin enforces a **time quantum** (`q`) so no process monopolizes the CPU—eliminating infinite-loop freezes—while trading off between response time and **context-switch overhead**.
- **Priority, Aging, MLQ & MLFQ:** Combining priority queues with **aging** prevents starvation, and **Multilevel Feedback Queues (MLFQ)** dynamically promote/demote tasks based on observed burst behavior so interactive threads stay in high-priority queues while CPU-heavy tasks sink to lower queues.

---

## 1. Introduction & What Is CPU Scheduling? `[00:00 – 02:46]`

**CPU scheduling** is the technique an operating system uses to decide which task or process gets to use the CPU at any given moment, based on specific criteria:
- **CPU Utilization** — keeping the CPU busy doing useful work
- **Throughput** — number of processes completed per unit time
- **Turnaround Time** — total time from process creation to completion
- **Waiting Time** — time spent waiting in the ready queue
- **Response Time** — time from request submission to the first response (critical for interactive smoothness)

### Allocating the CPU to a Process
When a program is executed, it becomes a **process**, and the OS reserves a memory block for it—including a **text section** holding the executable machine code.
- The CPU's **Program Counter (PC)** (address register) points to the next instruction to execute in that process's text section.
- Reallocating the CPU to another process means updating the PC (and saving/restoring the rest of the CPU state via a **context switch**).

![Program Counter pointing to a process's text section in memory](./images/01_pc_and_process_text_section.png)

---

## 2. Process Management & Process Control Blocks (PCBs) `[02:46 – 04:08]`

Processes are not concrete data objects; they are **execution contexts**. To track and queue them, the OS creates a **Process Control Block (PCB)** for each process containing:
- Process state
- Program Counter & CPU registers
- Memory management data
- Open files & I/O device references

When we say a "process" is placed in a scheduling queue, the OS is actually enqueueing a **reference to its PCB**.

![FIFO ready queue holding Process Control Blocks (PCBs)](./images/02_pcb_fifo_queue.png)

---

## 3. First-Come, First-Served (FCFS) — Naive Version `[04:08 – 05:18]`

In the simplest **First-Come, First-Served (FCFS)** policy:
- Newly created PCBs are appended to the tail of a **FIFO queue**.
- When the CPU is free, it is allocated to the PCB at the head of the queue.

**Why a naive "run until completion" FCFS fails:**
1. **Non-terminating processes:** Servers and background daemons run indefinitely—blocking everyone behind them forever.
2. **Idle CPU during waits:** A task that takes 2 minutes to finish does *not* use the CPU continuously for 2 minutes.

---

## 4. CPU Bursts vs. I/O Bursts & CPU Utilization `[06:28 – 10:36]`

*(Sponsor message at `05:18 – 06:29` skipped.)*

Consider a program copying a file 8 bytes at a time using `sys_read` and `sys_write` system calls. Disk/file I/O is orders of magnitude slower than the CPU, so the program repeatedly pauses while waiting for hardware I/O to complete.

In **von Neumann architectures** (>99% of modern computers), every process alternates between:
- **CPU Bursts:** Intervals where the process actively executes instructions on the CPU.
- **I/O Bursts:** Intervals where the process waits for an I/O operation or external event (disk, network, keystroke).

Every process starts with a CPU burst, alternates with I/O bursts, and ends with a final CPU burst that calls `exit`.

![Alternating CPU bursts and I/O bursts over time](./images/03_cpu_vs_io_bursts.png)

### The Empirical Burst Distribution
Extensive measurements show a universal pattern:
- **High frequency of short CPU bursts** (interactive / I/O-bound work).
- **Low frequency of long CPU bursts** (CPU-bound computation).

Therefore, instead of holding the CPU until a process *terminates*, the scheduler should reassign the CPU as soon as the current **CPU burst ends** (when the process blocks on I/O) to maximize **CPU utilization**.

![CPU-burst duration frequency distribution: many short bursts, few long bursts](./images/04_cpu_burst_frequency_distribution.png)

---

## 5. Process Lifecycle & States `[10:36 – 13:14]`

To switch processes whenever a CPU burst ends, the OS tracks process **states**:

1. **New:** Program just launched; executable is being loaded into memory.
2. **Ready:** Loaded and prepared to run, waiting in the **ready queue** for CPU time.
3. **Running:** Currently executing on a CPU core (only **one** process per core at any instant—not in a queue).
4. **Waiting:** Voluntarily yielded the CPU via a system call (I/O request or waiting for an event like a keystroke/network packet); sits in an I/O or event **waiting queue**.
5. **Terminated:** Finished execution (`exit` syscall); OS frees memory and resources (some OSes distinguish "exiting/zombie" from fully terminated).

> **Important:** When an I/O operation completes, a waiting process moves back to **Ready**, *not* directly to **Running**, because another process is likely using the CPU.

![Process state lifecycle: New, Ready, Running, Waiting, Terminated](./images/05_process_state_lifecycle.png)

---

## 6. The Dispatcher & Dispatch Latency `[13:14 – 15:21]`

The OS separates **policy** from **mechanism**:
- **CPU Scheduler:** Decides *which* process in the ready queue runs next.
- **Dispatcher:** Executes the scheduler's decision by performing the **context switch**:
  1. Saves the outgoing process's CPU state (registers, PC) into its **PCB** and moves it to the waiting (or ready) queue.
  2. Pops the next PCB from the head of the ready queue and marks it **Running**.
  3. Restores its registers and PC, switches back to **user mode**, and jumps to its saved PC.

![Dispatcher saving and restoring CPU state via the Process Control Block](./images/06_dispatcher_and_pcb.png)

- **Dispatch Latency:** The time it takes the dispatcher to stop one process and start another. Because it runs on *every* context switch and does no user work, the dispatcher is one of the most heavily optimized parts of any OS. (Gantt charts usually omit dispatch latency gaps for clarity.)

---

## 7. FCFS Revisited: Implementation & the Convoy Effect `[15:21 – 18:24]`

With process states in place, FCFS schedules **CPU bursts** (more accurately: *First CPU-Burst-Come, First-Served*). As soon as a running process makes an I/O request, the head of the ready FIFO queue gets the CPU.

### I/O-Bound vs. CPU-Bound Processes
- **I/O-Bound:** Many short CPU bursts; performance is limited by the I/O subsystem.
- **CPU-Bound:** Few, very long CPU bursts; performance is limited by CPU speed.

### The Convoy Effect
Suppose one **CPU-bound** process and several **I/O-bound** processes share the system under FCFS:
1. The CPU-bound process grabs the CPU and holds it for a long burst.
2. Meanwhile, all I/O-bound processes finish their I/O and pile up in the **ready queue**, leaving I/O devices idle.
3. When the CPU-bound process finally does I/O, the I/O-bound processes zip through their tiny CPU bursts and all rush back to I/O, leaving the **CPU idle**.
4. The CPU-bound process returns and everyone waits behind it again.

This **convoy effect** severely degrades both CPU and I/O device utilization.

![Convoy effect in FCFS: I/O-bound processes stuck behind a long CPU-bound process](./images/07_fcfs_convoy_effect.png)

---

## 8. Shortest Job First (SJF) `[18:24 – 24:41]`

**Shortest Job First (SJF)** (more accurately, *Shortest Next CPU Burst First*) assigns the CPU to the ready process with the **shortest next CPU burst**, using FCFS as a tiebreaker.

- Implemented with a **priority queue** keyed by next CPU burst length.
- **Provably Optimal for Average Waiting Time:** Moving a short burst ahead of a long burst reduces the short process's waiting time far more than it increases the long process's waiting time. For example, in the video's illustration, four processes arrive almost together: one with a 12000 ms (2 min) burst and three with 20/58/80 ms bursts. FCFS (long one first) gives (0 + 12000 + 12080 + 12100)/4 = **9045 ms**; SJF gives (0 + 20 + 78 + 158)/4 = **64 ms**. Average waiting time matters because it is the time processes are ready to run but cannot.

![Average waiting time comparison: FCFS (9045 ms) vs. SJF (64 ms)](./images/08_fcfs_vs_sjf_waiting_time.png)

### Predicting the Next CPU Burst (Exponential Averaging)
We cannot see the future—and static code inspection fails because loops, branches, and user input make burst length unpredictable. Instead, SJF **estimates** the next CPU burst using an **exponential average** of the process's own past bursts:

`τₙ₊₁ = α·tₙ + (1 − α)·τₙ`

Where:
- `tₙ` = actual duration of the most recent (`n`-th) CPU burst
- `τₙ` = previous predicted duration
- `τₙ₊₁` = predicted duration for the next (`n + 1`-th) burst
- `α ∈ [0, 1]` = weighting parameter:
  - `α = 0`: ignores recent burst (`τₙ₊₁ = τₙ`, relies only on history).
  - `α = 1`: ignores history (`τₙ₊₁ = tₙ`, uses only the last burst).
  - `α = 1/2`: common default giving equal weight to recent observation and past history.

Expanding recursively shows older bursts are weighted by `α(1 − α)^k`, decaying exponentially so recent behavior dominates—while requiring the OS to store **only `τₙ`** (no full history array). Initial `τ₀` is set to an OS constant or system-wide average (e.g., `100 ms`; in the video's example this gives a prediction of about `72 ms`, closer to the recent bursts than the oldest ones). Each process's prediction depends only on its own history. Predictions are decent but not perfect.

Static prediction from the program counter (where the next syscall is) fails because loops, function calls and user input (e.g. a loop whose iterations depend on input length) change execution time.

![Exponential averaging formula for predicting the next CPU burst](./images/09_exponential_averaging_formula.png)

---

## 9. Preemptive vs. Non-Preemptive Scheduling & Starvation `[24:41 – 27:58]`

If Process B arrives with a shorter burst than Process A's *remaining* burst:
- **Non-Preemptive:** Process A keeps the CPU until it voluntarily yields (I/O or exit).
- **Preemptive:** The OS interrupts Process A and gives the CPU to Process B (e.g., Shortest Remaining Time First). Whether SJF is preemptive or not can change the execution order.

### Why Modern Systems Are Preemptive
In a non-preemptive OS, a bug (an **infinite loop** with no system calls) or malicious code can **hold the CPU forever**, freezing every other application.

### Starvation
**Starvation** occurs when a scheduling policy forces a ready process to wait **indefinitely** for CPU time:
- Malware can exploit non-preemptive systems by avoiding system calls to monopolize the CPU.
- In SJF, a CPU-bound process with a long estimated burst can starve forever if a steady stream of short bursts keeps arriving.

---

## 10. Round Robin (RR) & Scheduling Metrics `[27:58 – 34:17]`

**Round Robin (RR)** adds **preemption** to FCFS using a fixed **time quantum** (time slice) `q` (e.g., `100 ms`):
1. The scheduler picks the head of the FIFO ready queue, sets a **hardware timer** to `q`, and dispatches the process.
2. **Case 1 (Burst < `q`):** The process voluntarily yields for I/O or exits before the timer fires.
3. **Case 2 (Burst > `q`):** The **hardware timer** interrupts the CPU, forcing a context switch. Because the process did *not* request I/O, it goes directly back to the **tail of the ready queue** (in the **Ready** state, not Waiting).

![Round Robin scheduling using a hardware timer and time quantum](./images/10_round_robin_hardware_timer.png)

The timer is a physical device (usually in the CPU circuitry), so preemptive scheduling needs hardware support.

### Fairness Guarantee & Quantum Trade-off
With `n` ready processes and quantum `q`:
- Each process receives `1/n` of the CPU in chunks of at most `q` time units.
- Maximum wait before next turn is `(n − 1)q` time units (no starvation).
- **If `q` is too large:** Processes finish their bursts before preemption, degenerating into **FCFS**.
- **If `q` is too small:** Excessive **context switches** occur. Context-switch time is **pure overhead**—if `q` approaches or falls below context-switch time, throughput collapses.

### Key Scheduling Criteria Compared
- **CPU Utilization:** Percentage of time the CPU does useful work (not idle or context-switching).
- **Throughput:** Number of processes completed per unit time.
- **Turnaround Time:** Total time from creation to completion (`ready wait + CPU execution + I/O wait`). Improves when most bursts fit within a single quantum.
- **Waiting Time:** Total time spent waiting in the ready queue.
- **Response Time:** Time from request submission to **first output**—the metric that governs interactive smoothness.

![Summary of the five CPU scheduling criteria](./images/11_scheduling_criteria_summary.png)

### Scaling Limit of Round Robin
As the number of concurrent processes `n` grows, `(n − 1)q` grows and **response time degrades**, breaking the illusion of simultaneous execution. Shrinking `q` causes context-switch thrashing. Three solutions exist:
1. Faster CPU (hardware upgrade)
2. Multiple CPU cores (hardware upgrade)
3. **A smarter software scheduler** that differentiates process priorities.

---

## 11. Priority Scheduling & Aging `[34:17 – 37:34]`

Not all processes need equal responsiveness (e.g., a game or UI vs. a background email sync, though critical OS services also need high priority).

**Priority Scheduling** assigns each process an integer priority (e.g., `0–255` or `0–32000`; convention varies on whether `0` is highest or lowest—in the video's examples, lower numbers = higher priority).
- Often combined with **Round Robin** among processes of equal priority.
- Note: SJF is a special case of priority scheduling where priority is the inverse of predicted burst length.

### Starvation & Aging
Like SJF, strict priority scheduling can **starve** low-priority processes (famous lore: an **IBM 7094** shut down in 1973 allegedly had a low-priority job submitted in **1967** still waiting).
- **Solution — Aging:** Periodically increase the priority of processes that have waited in the ready queue for a long time (e.g., decrement priority number by 1 every second until it reaches highest priority and runs).

![Priority scheduling with Aging to prevent indefinite starvation](./images/12_priority_scheduling_and_aging.png)

---

## 12. Multilevel Queue (MLQ) Scheduling `[37:34 – 39:08]`

Searching a single queue for the highest-priority process can cost `O(n)`. **Multilevel Queue (MLQ)** scheduling partitions processes into **separate ready queues**—one per priority level or process class (e.g., foreground/interactive vs. background/batch):
- Each queue can even use its **own scheduling algorithm** (e.g., Round Robin for foreground, FCFS for background).
- **Inter-queue scheduling:** Either strict absolute priority (dispatch from highest non-empty queue) or **time-slicing between queues** (weighted Round Robin across queues) to avoid starving lower queues.

---

## 13. Multilevel Feedback Queue (MLFQ) `[39:08 – 43:34]`

**Limitation of MLQ:** Processes are permanently assigned to one queue, but real applications change behavior dynamically (e.g., an email client idles in the background, then needs instant UI responsiveness when brought to the foreground).

**Multilevel Feedback Queue (MLFQ)** adapts automatically by moving processes between queues based on observed CPU burst behavior:
1. Every new process enters the **highest-priority queue** (with the smallest time quantum, e.g., `q = 40ms`).
2. If it finishes its CPU burst within `q` (yielding for I/O), it **stays in (or returns to) that high-priority queue**.
3. If it exhausts the entire quantum `q` without yielding, it is **demoted** to the next lower-priority queue (which has a larger quantum, e.g., `q = 80ms`, `q = 120ms`, down to `FCFS`).
4. Lower queues have larger quanta; the bottom queue is FCFS. Processes that start behaving like I/O-bound / interactive tasks can be **promoted** back up (and **aging** prevents starvation).

![Multilevel Feedback Queue (MLFQ) with increasing time quantums per level](./images/13_multilevel_feedback_queue.png)

Many MLFQ variants exist: queues can use different algorithms, and promotion/demotion can use a *prediction* from history instead of only the last burst, avoiding queue switches on isolated unusual bursts.

### Why Demoting CPU-Bound Tasks Doesn't Break Everything
1. **I/O-bound** and **interactive** tasks are not necessarily the same, but both have very short CPU bursts, so they naturally stay in top queues.
2. Modern CPUs are so fast that hundreds of background/interactive processes combined often use **<10% of total CPU time**. High-priority queues are empty most of the time, so CPU-heavy tasks in lower queues still receive almost all leftover CPU cycles—while the desktop stays silky smooth at 100% CPU load.

![Side-by-side comparison: Multilevel Queue vs. Multilevel Feedback Queue](./images/14_mlq_vs_mlfq_comparison.png)

---

## 14. Modern Context & Final Clarifications `[43:34 – 45:02]`

1. **Modern OSes Schedule Threads, Not Processes:** Within a single application, a UI thread can stay in a high-priority queue while a heavy computation thread sinks to a lower-priority queue—keeping the app responsive.
2. **Real I/O Queues Are Not Simple FIFOs:** The video simplified the I/O waiting queue as a FIFO, but real **I/O schedulers** handle heterogeneous devices (disk, GPU, network) and reorder requests independently.
3. **Beyond MLFQ:** Modern OSes (Linux CFS/EEVDF, Windows, BSD) build on these foundations with additional mechanisms for fairness, multicore load balancing, and cache affinity.

---

## Gotchas & Common Mistakes

- **Thinking "Waiting" = "Ready":** A preempted Round Robin process moves to **Ready**, *not* **Waiting** (it is not blocked on I/O).
- **Confusing Turnaround Time with Response Time:** A batch job can have good throughput/turnaround while feeling sluggish; interactive systems care primarily about **response time**.
- **Setting Round Robin `q` Too Small:** Shrinking `q` blindly to improve responsiveness increases context-switch overhead and *hurts* both throughput and turnaround time.
- **Assuming MLQ Is Dynamic:** Standard MLQ keeps processes in fixed queues; **MLFQ** is what adds dynamic promotion/demotion.

---

## Practice / Next Steps

1. **Compute Gantt Charts by Hand:** Given 4 processes with arrival times and burst lengths, draw Gantt charts and calculate **average waiting time** and **average turnaround time** under FCFS, non-preemptive SJF, preemptive SJF (SRTF), and Round Robin (`q = 4`).
2. **Simulate Exponential Averaging:** Write a 15-line Python script testing `τₙ₊₁ = α·tₙ + (1 − α)·τₙ` with `α = 0.2, 0.5, 0.8` on a burst sequence that suddenly shifts from `10 ms` to `80 ms`.
3. **Inspect Your OS:** Run `htop` or `top` on Linux and observe process states (`R` running/ready, `S` interruptible sleep/waiting, `D` uninterruptible I/O wait, `Z` zombie/terminated) and nice/priority values.
