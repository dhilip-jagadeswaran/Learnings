# How a Single Bit Inside Your Processor Shields Your Operating System's Integrity

- **Video:** [How a Single Bit Inside Your Processor Shields Your Operating System's Integrity](https://www.youtube.com/watch?v=H4SDPLiUnv4)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 21m 29s
- **Topics:** CPU Mode Bit, Kernel Mode vs. User Mode, Privileged Instructions, Interrupts, MMU, System Calls (`int 0x80` / `syscall` / `iretq`), Preemptive vs. Cooperative OS, Hardware Timer, Kernel Drivers (CrowdStrike & Vanguard)

> *Note from the video:* The assembly examples and register layouts are simplified for teaching clarity rather than tied to one specific CPU architecture.

---

## TL;DR
1. **Both the OS and user apps are software**, so software alone cannot stop a rogue user program from hijacking the CPU—**hardware support** is required.
2. **A single 1-bit register (the Mode Bit)** separates **Kernel Mode (`1`)** (privileged, full hardware access) from **User Mode (`0`)** (restricted, normal instructions only).
3. **Interrupts** (hardware events or software traps like `int 0x80` / `syscall`) are the controlled gateway that flips the mode bit to `1` and jumps to OS-registered handler code; `iretq` / `sysret` flips it back to `0`.
4. **System Calls** let user programs request hardware/OS services safely, trading some **performance overhead** (context switch + cache impact + scheduler delay) for **hardware abstraction, security, and portability**.
5. **Preemptive multitasking** relies on a **hardware CPU timer** (programmable only in kernel mode) to interrupt infinite loops and guarantee no user process can starve the CPU.
6. **Kernel-mode third-party code** (device drivers, anti-cheat like Riot Vanguard, EDR like CrowdStrike) shares the kernel address space—so bugs cause **BSODs/kernel panics** and pose **privacy/security risks**.

---

## 1. Why Software Alone Isn't Enough: The Mode Bit

The OS acts as an intermediary between user programs and hardware—but both are just compiled software. To prevent user programs from overpowering the OS, the CPU defines **privileged instructions** and enforces them via a 1-bit hardware register called the **Mode Bit**:
- **`1` — Privileged Mode (Kernel Mode):** Can execute *any* instruction in the instruction set, including privileged ones.
- **`0` — Restricted Mode (User Mode):** Can execute normal instructions (data movement, arithmetic, floating-point, bitwise ops, conditions, loops), but **cannot** execute privileged instructions.

![Mode bit set to 1 (Privilege Mode) alongside the CPU instruction set](./images/01_mode_bit_privilege.png)

Inside the CPU, combinational logic gates privileged instructions (`HALT`, `SYSRET`, `MMU`, `TMR`, etc.) on the Mode Bit—if `Mode Bit == 0`, the hardware blocks them (and triggers a fault/interrupt so the OS can terminate the offending process).

![Restricted Mode (0) combinational logic blocking privileged instructions](./images/02_restricted_mode_logic.png)

---

## 2. How Mode Switching Works: Interrupts

A user program cannot simply flip the Mode Bit itself. Instead, transitions into Kernel Mode happen through **interrupts**—signals (e.g., a key press or mouse move) that notify the CPU an event occurred, pause the current process, flip the Mode Bit to `1`, and jump the Program Counter to a dedicated interrupt handler routine in memory. Whatever code sits at that location runs in privileged mode, so the OS must be the one loaded there.

Every interrupt handler follows **4 steps**:
1. **Save state** of the interrupted process (`pusha`, segment/status registers)
2. **Handle the interrupt** (e.g., read keyboard, print string, service request)
3. **Restore state** of the interrupted process (`pop` registers)
4. **Return (`iretq`)**: Jump back to the interrupted process and **reset the Mode Bit to `0`** (in this video's example; other architectures may use a separate instruction or explicitly overwrite the mode bit)

![4-step interrupt handler routine in assembly ending with iretq](./images/03_interrupt_4_steps.png)

---

## 3. What Kernel Mode Can Do (That User Mode Cannot)

1. **Direct I/O & Peripherals:** Communicate with network cards, GPUs, disks, keyboards, and monitors.
2. **Memory Management Unit (MMU):** Configure physical memory boundaries. Because only Kernel Mode controls the MMU, the OS can read/write anywhere—and **lock user programs out** of OS memory and interrupt handler tables.
3. **Interrupt Flow Control:** Define where interrupts jump in memory so no user process can hijack an interrupt vector.

![Kernel Mode controlling I/O devices, Memory/MMU, and Interrupt handlers](./images/04_kernel_mode_mmu_io_interrupts.png)

---

## 4. System Calls: Bridging User Mode to Hardware

User programs still need files, networking, and screen output. The OS exposes these via **System Calls** (library functions like `open`, `read`, `write`, `close`).

- **The Apparent Paradox:** Library wrappers compile into your user program, yet User Mode cannot run privileged instructions.
- **How It Actually Works:** Part of the call runs in the **user program's address space** (User Mode), then executes a **software interrupt** (`int 0x80` on x86, or dedicated `syscall` / `sysret` instructions on modern CPUs) to trap into the **OS's address space** (Kernel Mode), where the privileged work happens.
- **"Traps" Perspective:** From the OS's viewpoint, system calls act like *traps*—hardware abstraction is the "bait" that lures user programs into handing control back to the OS.

![System call open() loading syscall number 2 into RAX and triggering int 0x80](./images/05_syscall_int_0x80.png)

Many architectures add dedicated `syscall` / `sysret` instructions so no manual interrupt setup is needed (and they read better in assembly). Notice the symmetry: `int 0x80` (or `syscall`) transitions **User (`0`) → Kernel (`1`)**, and `iretq` (or `sysret`) transitions **Kernel (`1`) → User (`0`)**.

![Mode bit transitions: int 0x80 sets Mode Bit to 1; iretq restores Mode Bit to 0](./images/07_int80_and_iretq.png)

### Pros & Cons of System Calls

| Pros | Cons |
|---|---|
| **Hardware Abstraction:** Think in code, not raw hardware registers/transistors | **Performance Overhead:** Interrupts + context switching + CPU cache pollution |
| **Security:** Bad C code cannot fry hardware or bypass OS isolation | **Unpredictable Latency:** OS may run the scheduler before returning |
| **Portability:** Standard APIs compile across platforms | **Platform Dependency:** Syscall APIs/details still vary across OSes (e.g., Windows vs. Linux) |

*(Common beginner question: "Can a bad C program fry my computer?" **No**—because User Mode cannot touch hardware directly.)*

![System Calls Pros and Cons comparison](./images/06_syscalls_pros_cons.png)

---

## 5. Cooperative vs. Preemptive OS & the Hardware Timer

- **Cooperative (Non-Preemptive) OS:** Relies on user programs voluntarily yielding control via system calls. **Fatal flaw:** an infinite loop with no system calls freezes the entire machine and starves all other processes.
- **Preemptive OS:** Uses a **CPU hardware timer** (programmable *only* in Kernel Mode). Before dispatching a user process, the OS sets the timer; when it expires, a **hardware interrupt** fires and forces control back to Kernel Mode—even if the user code is stuck in an infinite loop.
- Cooperative OSes are no longer used as general-purpose systems.
- Additionally, if User Mode attempts a privileged instruction directly, hardware immediately traps into Kernel Mode so the OS can terminate the suspicious process.

![Kernel Mode controlling the CPU hardware timer for preemptive multitasking](./images/08_hardware_timer_preemption.png)

Putting it all together: user apps live in **User Mode**, talking to hardware *only* through the **OS in Kernel Mode**:

![Overview: User Mode apps communicating through OS Kernel Mode to hardware](./images/09_user_vs_kernel_overview.png)

---

## 6. Third-Party Code in Kernel Mode (Drivers, Anti-Cheat & EDR)

OS developers cannot write drivers for every piece of hardware ever made, so hardware vendors ship **device drivers** that run in **Kernel Mode**.

- **The Risk:** All kernel-mode code shares a **single kernel address space** with no hardware isolation between components. A single bug or corrupted config in a kernel driver crashes the entire OS (**Blue Screen of Death / kernel panic**).
- **Beyond Drivers:**
  - **Malware Detection / EDR (e.g., CrowdStrike):** Runs in kernel mode to scan network cards and inspect process memory in real time—in September 2024, an update corrupted a config file (filling it with zeros), crashing the kernel driver and causing worldwide BSODs and billions in losses.
  - **Anti-Cheat (e.g., Riot Vanguard):** Detects hardware-level cheating (e.g., mapping a controller to keyboard inputs to bypass a controller ban, which a user-mode game cannot detect). However, it caused BSODs at launch and runs continuously in kernel mode even when not playing, raising **stability and privacy** concerns.

![Kernel-mode anti-cheating (Vanguard) and malware detection (CrowdStrike) software](./images/10_kernel_drivers_crowdstrike_vanguard.png)

- **Why kernel mode for them?** Kernel code needs no system calls (so it runs faster) and can watch hardware directly, e.g., scanning network cards and inspecting other processes' memory.
- **Vanguard privacy angle:** Riot Games is owned by Tencent (a Chinese company); no evidence of abuse, but always-on kernel access on millions of PCs is unsettling.

---

## Gotchas & Common Mistakes
- **"The OS is always in the middle"** is only a high-level abstraction; user code is confined by hardware, and it hands control to the OS via interrupts.
- **User code cannot flip the Mode Bit** itself; only an interrupt/trap (to `1`) or the OS's return instruction (to `0`) can.
- **Interrupt handlers must be unreachable from user memory** (MMU), or a process could hijack Kernel Mode.
- **A system call is not free:** context switch, cache cost, and the OS may run the scheduler before returning.
- **Without the timer, an infinite loop without syscalls hangs a cooperative OS.**
- **Kernel-mode third-party code shares one address space**: one bug crashes the whole OS.

---

## Practice / Next Steps
1. **Trace real syscalls on Linux:** Run `strace ls` in your terminal to watch every `openat`, `read`, `write`, and `close` system call crossing from User Mode to Kernel Mode.
2. **Check kernel modules:** Run `lsmod` to see which third-party/hardware drivers are currently loaded into your Linux kernel's shared address space.
