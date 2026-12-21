# How Hardware Assists Software When Multitasking

- **Video:** [How Hardware Assists Software When Multitasking](https://www.youtube.com/watch?v=1HHeyUVz43k)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 13m 14s
- **Topics:** Context Switching, Interrupts & Traps, Program Counter & Stack Pointer Saving, Multiple Register Sets, Kernel/User Mode, Hardware-Assisted Stack Management, Hardware Task Switching (TSS)

---

## TL;DR

- **The Core Paradox:** When an interrupt occurs, the CPU overwrites the Program Counter (PC) to jump to the OS interrupt handler—destroying the interrupted process's PC *before* any handler instruction can run to save it.
- **Software Alone Cannot Solve It:** Even saving general-purpose registers onto a stack fails in pure software because the Stack Pointer (SP) initially points to the user process's stack, and modifying SP before saving it overwrites SP.
- **Solution 1 — Multiple Register Sets (Banked Registers):** The CPU provides a *common* (user) register set and a *privileged* (kernel) register set. On interrupt, the CPU switches to kernel mode and activates the privileged set, leaving the user's PC, SP, and registers untouched so the OS can safely copy them to the Process Control Block (PCB).
- **Solution 2 — Hardware-Assisted Stack Management:** Instead of duplicating all registers (expensive on modern CPUs with hundreds of registers and SIMD units), the hardware automatically pushes critical registers (PC, SP, flags) onto the OS kernel stack before jumping to the interrupt handler.
- **Solution 3 — Hardware Task Switching:** Architectures like x86 provide a Task Register pointing to a Task State Segment (TSS) in memory, allowing the CPU to dump/load the entire register state in hardware—though major OSes typically avoid full hardware task switching (the video gives no reason).

---

## 1. Context Switching Basics `[00:00 – 01:23]`

When a process executes, the result of every instruction depends on the **execution context**—especially the values currently held in CPU registers (general-purpose registers, flags, Program Counter, and Stack Pointer).

If a process is interrupted so another process can use the CPU:
1. The CPU cannot simply start executing the new process, because the registers still hold data belonging to the interrupted process.
2. The OS must **capture and store** the interrupted process's register state in memory, and **load** the next process's saved state into the registers.
3. This operation is called a **context switch**.

![CPU registers and process memory during execution](./images/01_cpu_context_and_memory.png)

> **Key Question:** Since the OS itself is software that must run instructions on the CPU to perform a context switch, how can it save the interrupted process's state *without* altering or destroying that state in the process?

---

## 2. Interrupt Mechanisms `[01:23 – 02:24]`

In a CPU with no hardware interrupt mechanism, multitasking depends entirely on **cooperative software**: each program must voluntarily save its own state and yield the CPU. Such systems are neither safe nor practical.

Hardware **interrupts** (also called **traps** in some contexts) have existed for over 70 years—from classic CPUs like the **MOS 6502** to modern microcontrollers and server processors.

A running process can be interrupted in two ways:
1. **Voluntary / Software Interrupt:** The process executes a special instruction (system call / trap) to request a resource or service from the OS.
2. **Hardware Interrupt:** An external hardware component sends a signal to the CPU—such as a **hardware timer** (preempting a process that has run too long) or an **I/O device** (e.g., disk or network completion).

![Interrupt lines from a timer (top) and an I/O device (bottom) to the CPU](./images/02_hardware_interrupt_sources.png)

In both cases, the CPU:
1. Finishes executing the **current instruction** to avoid partial/inconsistent state.
2. **Overwrites the Program Counter (PC)** so execution immediately jumps to the OS interrupt handler routine in memory.

---

## 3. Challenges in Pure-Software State Saving `[02:24 – 05:14]`

Suppose we try to write an interrupt handler purely in software on a simple CPU with a single register set. We immediately hit two fatal problems:

### Problem A: The Stack Pointer Conflict
If the interrupt handler pushes registers onto the stack:

```asm
PUSH R0
PUSH R1
PUSH R2
PUSH R3
PUSH flags
PUSH SP
```

- At the moment the interrupt fires, **SP points to the user process's stack**, not the OS kernel stack.
- Pushing registers directly would corrupt the interrupted user program's stack!
- If the handler instead loads the OS stack pointer first (`LOAD SP, 2100`), it **overwrites the user's SP before saving it**.
- Even if you reserve a fixed memory address to temporarily stash SP, a second fundamental issue remains.

![Interrupt handler stack pointer conflict between user stack and OS stack](./images/03_stack_pointer_conflict.png)

### Problem B: The Program Counter Is Already Gone
Before the very first instruction of the interrupt handler is fetched, **the interrupt mechanism itself overwrote the Program Counter (PC)** with the handler's address.

- There is no instruction the OS can run at the start of the handler to recover the old PC—by the time the handler starts executing, the interrupted process's PC has already been lost.
- Therefore, **pure software cannot solve context saving alone**; minimal hardware support is mandatory.

![Program Counter overwritten by interrupt before handler instructions run](./images/04_pc_overwritten_by_interrupt.png)

---

## 4. Solution 1: Multiple Register Sets `[06:32 – 09:32]`

One hardware approach is to provide **multiple physical register sets** inside the CPU.

- In theory, different processes could each use a different register set, avoiding memory copies altogether.
- However, hardware registers are fixed on the die and cannot scale to hundreds of processes.

![Multiple register sets inside the CPU](./images/05_multiple_register_sets.png)

### The Two-Set + Operational Mode Design
We only need **two register sets** if the CPU supports **operational modes**:
1. **Common (User) Register Set:** Shared by user-mode programs.
2. **Privileged (Kernel) Register Set:** Accessible only when the CPU is in **Kernel Mode**.

![User Mode vs Kernel Mode with two register sets](./images/06_user_vs_kernel_mode.png)

### Step-by-Step Context Switch with Two Register Sets
1. **Interrupt Fires:** The CPU switches to **Kernel Mode**, **disables** the common register set (freezing the interrupted process's registers, including PC and SP, intact), and activates the **privileged register set**. The interrupt overwrites the PC in the *privileged* set, leaving the *common* set untouched.
   ![Common register set disabled while privileged register set is active](./images/07_common_disabled_privileged_active.png)
2. **Save Interrupted State:** Using special privileged instructions, the OS reads values from the disabled common registers into the active privileged registers, then stores them onto the OS stack or directly into the interrupted process's **Process Control Block (PCB)**.
   ![Copying disabled common registers to OS memory via privileged instructions](./images/08_saving_disabled_registers.png)
3. **Load Next Process:** The OS looks up the next process's PCB in memory, loads its saved registers into the privileged set, and uses privileged instructions to transfer them into the disabled common register set.
   ![Saving to interrupted PCB and restoring from next process PCB](./images/09_pcb_save_and_restore.png)
4. **Reset Timer & Return:** For preemptive scheduling, a privileged instruction sets the hardware timer (e.g., `500`), and a privileged return instruction (e.g., `cisr` / return-from-interrupt) atomically **swaps back to the common register set** and **switches to User Mode**, resuming the newly selected process on the next cycle.
   ![Setting timer and returning to User Mode](./images/10_timer_and_return_to_user_mode.png)

### Why Modern CPUs Rarely Duplicate Full Register Sets
- Modern CPUs have **hundreds of registers**, including large **SIMD** (vector) registers. Duplicating all of that circuitry on the die is expensive in area and power.
- You don't actually need to duplicate every register—only critical ones like **PC** and **SP** (or automate saving them in hardware).

---

## 5. Solution 2: Hardware-Assisted Stack Management `[09:32 – 11:36]`

Instead of duplicating register banks, modern CPUs **hardwire** a small sequence of state-saving steps directly into the interrupt circuitry.

- The CPU maintains a dedicated **System Stack Pointer** (or hardwired memory location) that always points to the OS kernel stack.
- When an interrupt occurs, **before** overwriting the PC to jump to the interrupt handler, the hardware automatically pushes critical registers—such as **Program Counter (PC)**, **Stack Pointer (SP)**, and **flags**—onto the OS stack.
- Once inside the interrupt handler, the software safely saves the remaining general-purpose registers without losing the return address or corrupting the user stack.

![Hardware-assisted stack management pushing PC and SP onto OS stack](./images/11_hardware_assisted_stack_management.png)

---

## 6. Solution 3: Hardware Task Switching `[11:36 – 13:14]`

Some architectures go even further and perform almost the entire context switch in hardware.

- The CPU includes a special segment register—such as the **Task Register (TR)**—pointing to an OS-managed memory structure called the **Task State Segment (TSS)**.
- Whenever an interrupt or task switch occurs, the CPU automatically dumps **all** register contents into the current TSS and loads the new task's registers from the next TSS.
- **Real-world caveat:** Although hardware task switching makes context switching look "magical" from software's perspective, major operating systems generally **avoid** this feature (x86 has a TSS; the video says major OSes skip it for "some reason"), preferring software-managed switching with minimal hardware assistance (commonly cited reasons: speed, portability, control over what gets saved).

![Hardware task switching: Task Register points to the TSS where all registers are saved](./images/12_hardware_task_switching_tss.png)

---

## Gotchas & Common Mistakes

- **Assuming `PUSH` in an interrupt handler is safe:** Pushing onto the stack immediately on interrupt entry uses the *user* process's SP unless hardware switches stacks first.
- **Forgetting that the PC is overwritten before instruction 1:** You cannot write assembly at the top of an ISR to read the old PC; hardware *must* preserve it (via banked registers or automatic stack push).
- **Confusing "hardware-assisted" with "hardware task switching":** Modern OSes rely on hardware-assisted interrupt entry (auto-saving PC/SP/flags and switching privilege mode) rather than full TSS-based hardware task switching.

---

## Practice / Next Steps

1. **Trace an x86-64 Interrupt Frame:** Look up the x86-64 `IRET` stack frame (`SS`, `RSP`, `RFLAGS`, `CS`, `RIP`) and verify which 5 registers the CPU pushes automatically on privilege-level change.
2. **Compare ARM Banked Registers vs. x86 Stack Push:** Check how ARM's `SP_EL0` / `SP_EL1`, `ELR_EL1`, and `SPSR_EL1` implement the "minimal banked critical registers" idea discussed in Section 4.
3. **Inspect a Context Switch in xv6 or Linux:** Read `swtch.S` in xv6 (RISC-V or x86) to see which registers are saved by hardware on trap vs. callee-saved by software in `swtch`.
