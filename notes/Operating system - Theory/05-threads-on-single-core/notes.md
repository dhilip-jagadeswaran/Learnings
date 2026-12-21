# Why Are Threads Needed On Single Core Processors

- **Video:** [Why Are Threads Needed On Single Core Processors](https://www.youtube.com/watch?v=M9HHWFp84f0)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 16m 06s
- **Topics:** Threads, Concurrency vs. Parallelism, Single-Core CPU Utilization, Blocking I/O, Process Control Block (PCB), Thread Stack & Heap, Linux `task` Model

---

## TL;DR

- **Concurrency** on a single-core CPU isn't just for multitasking across apps—it also maximizes CPU utilization by filling idle **I/O wait gaps** with other ready work.
- A traditional single-threaded process has **one program counter (PC)**, so two functions inside the same process cannot alternate execution; one blocks the other.
- Spawning a **new process per request** avoids blocking, but wastes memory (full address space per process), incurs heavy creation overhead, and complicates shared state via IPC.
- **Threads** solve this by giving each concurrent execution flow its own **PC, register set, and stack** while sharing the process's **address space** (Code/Text, Data, Heap, open files).
- **A thread is not a function:** code lives in the read-only `TEXT` section; multiple threads safely point their PCs to the same function while keeping runtime state on their own stacks or the shared heap.

---

## 1. Introduction & Overview

Even on a **single-core processor**, threads are essential. They allow a single program to leverage **concurrency** so that slow operations (like disk or network I/O) do not leave the CPU sitting idle.

![Process and Threads Overview](./images/01_process_threads_overview.png)
*Processes containing Code, Data, Files, I/O devices, a Main Thread, and additional spawned Threads.*

---

## 2. Concurrency and Processes

On a system with **one CPU** and multiple running applications (e.g., Word, Firefox, Excel, Discord), the operating system creates the illusion of simultaneous execution by rapidly alternating CPU access between processes (**concurrency** + **CPU scheduling**).

![OS Scheduling Processes on a Single CPU](./images/02_os_server_process.png)
*The OS multiplexes a single CPU across multiple running processes.*

### The Second Purpose of Concurrency: Resource Utilization
A process "in execution" is not always using the CPU:
- It may be waiting on a slow **I/O resource** (disk read, network response).
- Keeping the CPU assigned to a waiting process wastes cycles.
- By switching the CPU to another **ready** process during I/O waits, the OS fills idle gaps and maximizes hardware utilization.

---

## 3. Limitations of Single Processes

In a traditional single-threaded process, the process is the fundamental unit of execution and owns **one program counter (PC)**.

- Because there is only one PC, the OS cannot pause one function inside a process, switch to another function in the same process, and resume both independently—it can only track one instruction pointer per process. One function must wait for the other to finish.

![Two Functions in One Process](./images/03_two_functions_one_process.png)
*A process (Firefox) with `do_task_1` and `do_task_2`: a single program counter cannot track both, so the OS can schedule the process but not alternate between its functions.*

- You *could* split two tasks into separate processes and coordinate them via **IPC (message passing)**, but tightly coupled tasks within one program often make separate processes awkward and unnatural.

![Message Passing Between Separate Processes](./images/04_message_passing_processes.png)
*Splitting two correlated tasks into separate processes forces IPC overhead.*

---

## 4. The Multi-Process Server & Blocking Problem

Consider a server listening on **port `:3000`** that returns a client's profile image from disk. Each request follows three steps:

1. **Accept** the connection (fast)
2. **Process** by searching and reading the image file from disk (very slow **I/O operation**)
3. **Respond** by sending the image back (fast)

![Accept Process Respond Timeline](./images/05_accept_process_respond.png)
*Request timeline: ACCEPT → PROCESS → RESPOND. Only PROCESS (disk I/O) is slow; accept/respond are negligible by comparison.*

### The Blocking Effect
If requests are handled sequentially in a single process and 5 (or 1,000) clients connect at once, request #2 must wait until request #1 finishes its slow disk read. Worse, during disk I/O the CPU sits idle (gray gaps in the timeline)—a **blocking effect** where independent tasks stall each other.

![CPU-Burst vs IO-Burst Timeline](./images/06_cpu_vs_io_burst.png)
*With many requests handled one after another, the timeline is mostly gray I/O bursts with tiny green CPU bursts: the CPU sits idle during I/O.*

### The Multi-Process Workaround (and Its Flaws)
A classic fix uses a **Listener** process on `:3000` that spawns a **new child process** for every incoming client:

![Request Listener Spawning Handler Processes](./images/13_request_listener_handlers.png)
*Request Listener on `:3000` spawns a separate Request Handler process per client; each handler does its own disk I/O.*

While this eliminates blocking, it introduces three major drawbacks at scale (thousands of clients):
1. **High memory usage:** Each child process duplicates a full self-contained address space.
2. **Creation overhead:** Spawning a process is an expensive OS operation that consumes CPU time.
3. **Global state complexity:** Sharing state across child processes requires explicit **IPC** and synchronization.

---

## 5. Defining and Using Threads

Instead of discarding the process model, OSes modify it: stop associating the **program counter** with the whole process, and instead assign a PC to each inner executable entity—a **thread**.

![Process Control Block and Memory Layout](./images/07_pcb_and_memory_layout.png)
*Process Control Block (pid, state, `program_counter`, registers, `stack_pointer`, `io_devices`, `open_files`, parent…) next to the process memory layout (TEXT, DATA, HEAP, STACK); the single program counter is highlighted.*

### What Threads Share vs. What They Own

| Shared Across Threads in a Process | Private to Each Thread |
| :--- | :--- |
| **Address space:** `TEXT` (code), `DATA`, `HEAP` | **Program Counter (PC)** |
| **Open files** | **Register set, flags, accumulators** (CPU state) |
| **I/O devices** | **Stack Pointer & Stack** (local variables) |

![Threads Sharing Memory with Private Stacks](./images/08_threads_shared_memory_stacks.png)
*Threads 1–4 share TEXT, DATA, HEAP, open files and I/O devices, while each owns its own CPU state (registers, flags, program counter, stack pointer) and its own STACK 1–4.*

### Why Each Thread Needs Its Own Stack
The stack stores local variables and call frames. If two concurrent functions shared the same stack, they would overwrite each other's data. Giving each thread its own stack prevents this—and because all threads belong to the same process address space, **memory and creation overhead are drastically lower** than spawning separate processes.

![Multi-Threaded vs Multi-Process Memory Footprint](./images/09_threads_vs_processes_memory.png)
*One process with four threads (top) uses one address space; separate processes each need their own address space, files and I/O devices.*

---

## 6. Thread Synchronization

- **Stacks are not hardware-isolated:** Because every thread's stack lives inside the process's shared address space, one thread *can* technically read or write another thread's stack—though you should avoid doing so unless you know exactly what you're doing.
- **Use the Heap for shared data:** Threads within the same process normally communicate through the **Heap**, which is designed for shared, dynamically allocated data.
- **Race conditions:** If one thread writes to a heap location while another reads it concurrently, results can be disastrous. Synchronization mechanisms (supported directly in hardware) are required to coordinate access.
- **Cross-process threads:** Address spaces between *different* processes remain isolated, so threads in different processes still need **IPC** to communicate.

---

## 7. Thread Management

### How the OS Represents Threads
Different OSes implement threads differently. In the **Linux kernel**, both processes and threads are represented by the exact same structure—a **`task`** (`task_struct`). This lets a single scheduler alternate CPU access across "tasks" uniformly without caring whether a task is a process or a thread.

### Main Thread & Dynamic Spawning
- Every process starts with at least one thread: the **main thread**, created automatically by the OS when the process starts.
- Alternative to the Linux model: a separate thread structure (e.g. `Thread_t` with thread id, state, registers, reference to its process) while the PCB keeps the list of its threads; a single scheduler is simpler when both share one structure.
- Most modern OSes spawn additional threads **dynamically at runtime** via system calls (since the needed thread count is rarely known at compile time).
- **Lifecycle rule:** Because the main thread often identifies the process, if the **main thread terminates**, all other threads in that process typically terminate immediately.

![Main Thread Spawning Worker Threads](./images/10_process_threads_execution.png)
*A process begins with its Main Thread and dynamically spawns additional threads at runtime.*

### Back to the Server Example
With multi-threading, the `:3000` server runs a **Main Thread (Listener)** that spawns lightweight **Handler threads** per client—achieving concurrency with minimal memory and fast thread-creation syscalls.

![Multi-Threaded Server Architecture](./images/11_multithreaded_server.png)
*Main Thread (Listener `:3000`) spawns a Handler thread per client; handlers perform disk I/O concurrently.*

![Process vs Thread Creation Time](./images/14_process_vs_thread_creation_time.png)
*Kernel CPU-burst to create a handler: longer for a process (top) than for a thread (bottom), so requests finish sooner with threads.*

---

## 8. Thread Characteristics

### What a Thread Is *NOT*
- **A thread is not a function** (nor an "asynchronous function").
- A thread does not *contain* code; its **program counter** points to executable instructions in the process's `TEXT` section.
- Multiple handler threads can safely point to the **exact same function** in memory simultaneously because `TEXT` (code) and `DATA` (constants) are never written to at runtime—all per-thread runtime state lives on each thread's **stack** or the **heap**.

![Threads Share the Same Code](./images/15_threads_share_text_code.png)
*Each thread's program counter points into TEXT: Thread 1 (Main) at `.listen_requests`, the others at the same `.handle_request` code.*

- This is why in C, spawning a thread takes a **function pointer**: you are passing the starting memory address of the instructions the thread's PC should execute.

### Three Ways to Define a Thread
1. **OS perspective:** The most basic unit of CPU utilization / execution.
2. **Developer perspective:** A mechanism to inform the OS that specific parts of a program can execute concurrently.
3. **Informal:** A lightweight process—easier and faster to create.

![Thread Characteristics Summary](./images/12_thread_characteristics_summary.png)
*Summary of what a thread is (and is not) from OS and developer perspectives.*

Everything covered here applies on a **single-core processor** (concurrency). On **multi-core processors**, threads unlock an additional capability: **parallelism**.

---

## Gotchas & Common Mistakes

- **Thinking threads are only for multi-core CPUs:** On a single core, threads still prevent I/O-bound tasks from blocking the whole process and keep the CPU busy.
- **Thinking a thread "is" a function:** Threads are execution contexts (PC + registers + stack) that *execute* code in the shared `TEXT` segment; multiple threads can run the same function concurrently.
- **Letting the main thread exit early:** In many runtimes/OSes, terminating the main thread immediately kills all spawned worker threads.
- **Unsynchronized heap sharing:** Sharing heap memory between threads without locks/atomics leads to race conditions.

---

## Practice / Next Steps

1. **Single-Core Concurrency Experiment:** Write a small Python/C/Rust program that fetches 5 URLs or reads 5 large files sequentially vs. using threads, and pin it to 1 CPU core (`taskset -c 0`) to observe the speedup from overlapping I/O waits.
2. **Inspect Thread Stacks & Shared Memory:** In C (`pthread_create`), print the address of a local stack variable in two threads and a shared heap variable to see separate stacks alongside a shared heap.
3. **Explore Linux `task_struct`:** Run `ps -eLf` or `top -H` on Linux to see how the kernel schedules threads as individual tasks/LWPs.
