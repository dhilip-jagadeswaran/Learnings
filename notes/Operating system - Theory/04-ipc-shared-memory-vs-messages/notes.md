# IPC: To Share Memory Or To Send Messages

- **Video:** [IPC: To Share Memory Or To Send Messages](https://www.youtube.com/watch?v=Y2mDwW2pMv4)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 14m 14s
- **Topics:** Interprocess Communication (IPC), Process Isolation, Shared Memory, Message Passing, Mailboxes & Ports, Sockets, Performance Trade-offs

---

## TL;DR

- Processes are isolated by default (separate address spaces, CPU state, open files, and I/O resources), so **cooperating processes** need **Interprocess Communication (IPC)** to exchange data and coordinate.
- **Shared memory** maps a region of memory into multiple processes' address spaces. After setup syscalls (`create_shared_region()`, `attach_to_shared_region()`), reads and writes happen at **direct memory access speed** with no kernel involvement—but processes must manage data layout and synchronization (to avoid race conditions) themselves.
- **Message passing** keeps address spaces completely isolated and routes data through kernel-managed queues (**mailboxes** or **ports**) via `send()` and `receive()` system calls.
- Message passing works seamlessly across processes on **different machines** over a network (e.g., **sockets**), whereas shared memory only works on the same machine.
- Shared memory is faster than message passing because it avoids per-message system calls, though message passing is fast enough for ~99% of real-world use cases.

---

## 1. Introduction to IPC

A modular application can split work across multiple processes—for example, a **Rust** process computing fractal pixel colors into an array and sending it as an event/message to a **TypeScript** process that renders the pixels onto an HTML canvas. This kind of cross-process collaboration is enabled by **Interprocess Communication (IPC)**.

![IPC Message Passing vs Memory Overview](./images/01_ipc_overview.png)
*Message passing: A and B talk over a logical link, backed by a mailbox queue in the kernel's address space.*

---

## 2. Processes and Isolation

When a program is loaded into memory to execute, it becomes a **process**. A process is more than just executable code—it is the entire execution context:

- **Memory region (address space):** `TEXT` (executable code), `DATA`, etc.
- **CPU state** (registers, program counter)
- **Open files** and **I/O devices**

![Process Memory Layout](./images/02_process_memory_layout.png)
*A process is its memory region (TEXT, DATA, HEAP, STACK) plus its CPU state (registers, instruction register, program counter, stack pointer, flags).*

By default, the operating system enforces strict **isolation** between processes using privileged instructions. If Process A tries to read or write Process B's address space, the OS immediately interrupts and terminates the offending process to protect data safety.

---

## 3. Independent vs. Cooperating Processes

Because of isolation, processes are classified into two categories:

- **Independent processes:** Never interact with or affect other processes.
- **Cooperating processes:** Share data or coordinate activities with other processes.

![Independent vs Cooperating Processes](./images/03_independent_vs_cooperating.png)
*Comparison between independent processes and cooperating processes.*

### Why Cooperate?
1. **Information sharing:** Multiple processes need access to the same data.
2. **Computational speedup:** On systems supporting parallelism, a large task is split into smaller subtasks executed simultaneously.
3. **Modularity:** System functions are cleanly separated into distinct processes.

![Benefits of Cooperating Processes](./images/04_cooperating_benefits.png)
*Core motivations for cooperating processes: data sharing, computational speedup, and modularity.*

To cooperate, processes use one of two fundamental IPC models: **Shared Memory** or **Message Passing**.

---

## 4. Shared Memory Mechanism

In the **shared memory** model, the OS removes the memory-isolation restriction for a specific region so multiple processes can read and write to it directly.

![Process Isolation Before Shared Memory](./images/05_shared_memory_isolation.png)
*By default, P1 and P2 have separate address spaces enforced by the OS.*

### How Setup Works
1. Process 1 uses a **system call** (`create_shared_region()`) to create a shared memory region inside its own address space.
2. Process 2 uses a **system call** (`attach_to_shared_region()`) to map that shared region into its own address space.
3. Once attached, both processes read and write directly to the shared region.

![Shared Memory Region Mapped Between P1 and P2](./images/06_shared_memory_region.png)
*A shared region carved out so both P1 and P2 address spaces cover it.*

### The Catch: No OS Management After Setup
Once the OS grants the shared region, it **does not manage** how data is structured or accessed inside it:

- **Data interpretation mismatch:** In a producer–consumer setup, if the producer writes signed 8-bit integers (`i8[]`) and the consumer reads them as unsigned 8-bit (`u8`) or 32-bit (`u32`) integers—or reads from the wrong offset—the exact same bits are misinterpreted, causing bugs or undefined behavior.
- **Race conditions:** Processes must coordinate so they do not write to the same memory location simultaneously (requiring synchronization primitives).

![Shared Memory Data Array](./images/07_shared_memory_data_array.png)
*P1 writes `i8[]`; P2 reading the same bits as `u8[]` sees -35 as 221, -45 as 211, -112 as 144 and -1 as 255.*

---

## 5. Real-World Example: Browser Architecture

Modern Chromium-based browsers use a multi-process, modular architecture:

- **Browser process:** Single process created at startup; handles the UI and I/O operations.
- **Renderer processes:** One per open tab; handle HTML, JavaScript, and images.
- **Plugin processes:** Manage specific plugins (e.g., PDF readers, Flash, QuickTime).

![Browser Architecture](./images/08_browser_architecture.png)
*Chromium: one Browser Process plus one Renderer process per tab (Tab 1-3).*

Because each tab runs in an isolated renderer process, buggy JavaScript crashing one tab only terminates that renderer process—leaving the rest of the browser and other tabs intact. Other systems that heavily rely on shared memory include **simulation software**, **game engines**, **database management systems (DBMS)**, and **deep learning frameworks**.

---

## 6. Message Passing Explained

Because shared memory can be error-prone and shifts synchronization/layout responsibility onto the programmer, **message passing** offers a safer alternative: processes keep **completely isolated address spaces** and communicate by sending and receiving messages through the OS.

Common message-passing mechanisms include:
- **Pipes**
- **Sockets**
- **Remote Procedure Calls (RPC)**

### Links and Kernel Mailboxes
1. Process A invokes a system call asking the OS to establish a **link** (a logical pathway) to Process B.
2. Under the hood, the **OS kernel** allocates a **queue** inside the **kernel's address space**, acting as a **mailbox**.
3. The queue can be configured as synchronous or asynchronous, and bounded (buffered) to limit capacity.
4. For **full-duplex communication**, two queues are used (`A -> B` and `B -> A`) so both processes can send simultaneously without conflict.

![Message Passing with Kernel Mailboxes](./images/09_message_passing_mailbox.png)
*Logical link between A and B backed by bidirectional (`A to B`, `B to A`) mailbox queues in kernel space.*

---

## 7. System Calls for Messaging

Because mailboxes live in the **kernel's address space**, user processes cannot read or write to them directly. Instead, the OS exposes at least two system calls:

- `send(message)`: Asks the kernel to copy the message from the sender's address space into the kernel mailbox.
- `receive()`: Asks the kernel to check the mailbox and copy/return any pending message to the receiver.

---

## 8. Ports and Network Messaging

### Mach OS and Ports
One of the earliest OSes to pioneer shared mailboxes was **Mach** (whose derivatives underpin **macOS** and **iOS**). Mach calls processes **tasks** and mailboxes **ports**.

- Messages are sent to **ports**, not directly to processes.
- Two processes can share multiple ports for different channels.
- A process can keep an open **listening port** to accept connection requests from any process and establish new private communication links.

![Message Passing with Ports](./images/10_message_passing_ports.png)
*Multiple processes/tasks communicating through named kernel ports, including a listening port `PORT(S)`.*

### Cross-Machine Communication
Because message passing does not require a shared address space, processes **do not even need to be on the same machine**. With OS networking drivers (e.g., for network interface cards), sending a message across a network looks identical to local message passing from the developer's perspective.

![Networked Message Passing](./images/11_network_message_passing.png)
*Processes on Computer #1 and Computer #2 communicating over a network via kernel ports.*

---

## 9. Client–Server Sockets

The **client–server** model is typically built on the **socket interface**, a message-passing mechanism supported by nearly all modern OSes (powering HTTP, FTP, SSH, etc.).

- **Client and server are processes, not machines:** They can even run on the same machine (e.g., testing via `localhost`).
- **IP address:** Identifies the machine hosting the server process.
- **Port:** Identifies the specific mailbox/queue through which the server process receives requests.

---

## 10. Performance Comparison

| Aspect | Shared Memory | Message Passing |
| :--- | :--- | :--- |
| **System Calls** | Only during setup (`create_shared_region`, `attach_to_shared_region`) | Required on **every** `send()` and `receive()` |
| **Data Copying** | Zero-copy after setup; direct memory access | Kernel copies data into/out of kernel mailbox |
| **Speed** | Extremely fast (memory access speed) | Slower due to syscall & copy overhead (still fast enough for ~99% of cases) |
| **Safety & Complexity** | Developer must handle data layout & race conditions | OS manages isolation and queuing |
| **Scope** | Same machine only | Same machine **or** across a network |

![IPC Sequence Comparison](./images/12_ipc_sequence_comparison.png)
*Shared memory sequence: system calls are only used to create and attach the region; subsequent `write()` and `read()` calls bypass the OS.*

---

## Gotchas & Common Mistakes

- **Assuming the OS enforces shared-memory structure:** The kernel only sets up the shared mapping; mismatched types (e.g., `i8` vs `u8`/`u32`) or offsets silently corrupt data.
- **Forgetting synchronization in shared memory:** Simultaneous writes to the same address cause race conditions.
- **Confusing client/server processes with physical machines:** A client and server can run on the exact same host (`localhost`) and still communicate via sockets.
- **Prematurely optimizing away message passing:** While shared memory is faster, message passing is simpler, safer, and sufficient for the vast majority of applications.

---

## Practice / Next Steps

1. **POSIX Shared Memory in C/Rust:** Write a small producer and consumer pair using `shm_open` + `mmap` to pass an array of integers, and observe what happens when the consumer reads with a mismatched type.
2. **Unix Pipes / Sockets:** Implement a simple echo server and client on `localhost` using TCP sockets or Unix domain sockets, noting the `send()`/`recv()` syscalls with `strace`.
3. **Explore Chromium's Task Manager:** Open Chrome/Chromium's built-in Task Manager (`Shift+Esc`) to inspect the Browser process and per-tab Renderer processes in action.
