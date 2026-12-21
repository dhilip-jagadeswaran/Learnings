# Why Applications Are Operating-System Specific

- **Video:** [Why Applications Are Operating-System Specific](https://www.youtube.com/watch?v=eP_P4KOjwhs)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 13m 09s
- **Topics:** System Calls, Kernel Mode vs. User Mode, ABI (Application Binary Interface), Executable File Formats (ELF & PE), Runtime Environments

---

## TL;DR

- **CPU architecture is only half the story:** Even when Windows, Linux, and older Intel Macs run on the exact same x86-64 CPU, compiled binaries are not portable across OSes.
- **System calls differ in name, semantics, and count:** User programs cannot touch hardware directly; they rely heavily on OS-specific system calls (e.g., Windows `CreateProcess` vs. Unix `fork` + `exec`), producing incompatible machine instructions.
- **ABI incompatibility breaks even identical syscalls:** Each OS defines its own syscall number table, register conventions (e.g., `rax` on Linux x86-64), parameter-passing rules (registers vs. stack/memory), and pointer widths—collectively known as the **Application Binary Interface (ABI)**.
- **Executable file formats differ:** Compilers emit metadata and section layouts tailored to the OS loader, such as **ELF** on Linux and **PE** on Windows.
- **Runtimes bypass OS lock-in (unless missing):** Virtual machines (like the JVM) and interpreters abstract away OS differences, though modular apps still fail if a required runtime is not installed.

---

## 1. Introduction: Same CPU, Still Incompatible `[00:00]`

If you copy an executable from a Windows machine to a Mac, it will not run. While modern Macs use ARM CPUs and most Windows PCs use Intel/AMD x86 CPUs, architecture is **not** the full reason:
- In 2019, when virtually all Macs used Intel x86 CPUs, Windows executables still could not run natively on macOS.
- Dual-booting Windows and Linux on the *exact same hardware* still prevents Windows binaries from running natively on Linux.

Applications are not only **architecture-specific**—they are also **operating-system specific**.

---

## 2. The Role of System Calls & User vs. Kernel Mode `[01:04]`

General-purpose operating systems run multiple processes simultaneously and must safely share hardware resources like the CPU. If any user program could execute unrestricted CPU instructions, a malicious or buggy process could hijack the hardware and bypass the OS.

![User applications accessing hardware devices through the operating system](./images/01_os_hardware_mediation.png)

To prevent this, CPUs enforce two privilege modes:

1. **Kernel Mode (Privileged Mode):**
   - Used by the operating system.
   - Can execute *any* instruction in the CPU's instruction set, granting full control over I/O devices, CPU timers, and the Memory Management Unit (MMU).

![Kernel mode granting the CPU full access to hardware, timers, and MMU](./images/02_kernel_mode.png)

2. **User Mode:**
   - Used by normal applications.
   - Restricted to a safe subset of instructions: moving/copying data, arithmetic, floating-point math, bitwise operations, evaluating conditions, and running loops.
   - Cannot execute privileged instructions to directly control hardware.

![User mode restricting the CPU to non-privileged instructions](./images/03_user_mode.png)

### Why System Calls Exist
Even routine operations—like opening/writing a file or sending a network packet—require hardware access. Because user programs cannot access hardware directly, they ask the OS to perform the operation on their behalf via **system calls** (usually exposed as C/C++ wrapper functions).

System calls fall into six major categories (Process control, File management, Device management, Information maintenance, Communications, and Protection), and every OS defines its own set.

![Comparison table of Windows and Unix system calls across six categories](./images/04_windows_unix_syscalls_table.png)

### How Heavily Programs Rely on System Calls
Even watching a video in a browser triggers thousands of system calls per minute. On Linux, you can inspect a running process's syscall activity via `/proc/<pid>/status`:

```bash
cat /proc/<pid>/status
```

Look at the `voluntary_ctxt_switches` field—the video presents it as the number of times the process invoked the OS to request services. (Strictly, it counts times the process gave up the CPU itself, e.g. blocking on I/O; it is a rough proxy for syscall activity, not an exact syscall counter. `strace -c` counts syscalls exactly.)

![Linux /proc/<pid>/status output showing voluntary_ctxt_switches count](./images/05_proc_status_ctxt_switches.png)

---

## 3. System Call Differences & Binary Incompatibility `[04:56]`

System calls differ across OSes not just in **names**, but in **design and behavior**:

- **Windows (`CreateProcess`):** A single system call receives the path to an executable (e.g., `CreateProcess("C:\\ProgramFiles\\MozillaFirefox\\Firefox.exe", ...)`) and creates a new process running that program.
- **Unix/Linux (`fork` + `exec`):**
  1. `fork()` creates a **clone** of the calling process, differing only in its unique Process ID (`pid`).
  2. The child process must then call `exec()` (e.g., `execve`) to replace its text/code section with the new executable (such as Firefox).

![Unix fork() creating a cloned child process with a new PID](./images/06_unix_fork_clone.png)

![Unix exec() replacing the cloned child process image with Firefox](./images/07_unix_exec_replace.png)

Because one OS may accomplish a task in a single system call while another requires multiple calls, compilers generate completely different machine instructions for the same high-level goal—even on the same CPU architecture. Running those instructions on another OS leads to undefined behavior and crashes.

![x86-64 Linux assembly using fork (57), exit (60), and execve (59) system calls](./images/08_linux_fork_exec_assembly.png)

---

## 4. System Call Mechanics `[07:53]`

When a user program needs an OS service, it triggers an interrupt/trap that switches the CPU into kernel mode and hands control to the OS. On x86-64, this is done with the `syscall` instruction.

To identify *which* service is requested:
1. Each system call is assigned a unique integer ID.
2. Before executing `syscall`, the program loads that ID into a specific CPU register (e.g., `mov rax, 57` for `fork` on Linux x86-64).
3. In kernel mode, the OS reads that register and looks up the handler in its **syscall table**. In the Linux kernel source these numbers live in architecture-specific files, which also shows how many syscalls Linux has (far more than the common ones discussed).

![Loading syscall number 57 into rax before executing the syscall instruction](./images/09_syscall_register_rax.png)

If two OSes use different syscall tables (different numbers for the same operations) or read the syscall ID from different registers, the exact same machine code will invoke the wrong kernel function or crash.

---

## 5. Parameter Passing and the ABI `[09:33]`

Even if two OSes shared identical syscall tables and syscall-ID registers, compatibility would still break over **how parameters are passed**:
- Some OSes pass parameters in **CPU registers**, others in **memory** (e.g., on the stack or a dedicated region), and some use a **hybrid**.
- On Linux x86-64, up to 6 syscall parameters are passed in registers (the video says "fewer than six"; the real limit is six); if more are needed, the rest are written to memory.
- For example, `int chmod(const char *pathname, mode_t mode);` maps on Linux x86-64 to:
  ```asm
  mov rax, 90        ; syscall number for chmod
  mov rdi, pathname  ; 1st parameter: pointer to path
  mov rsi, mode      ; 2nd parameter: file mode
  syscall            ; invoke kernel
  ```
- Pointer **address width** and stack layout must also match.

![Mapping C function chmod(pathname, mode) to x86-64 registers rax, rdi, and rsi](./images/10_chmod_parameter_passing.png)

All of these low-level conventions—syscall numbers, register assignments, stack usage, calling conventions, and data widths—form the **Application Binary Interface (ABI)**:

> **ABI:** Defines how different components of binary code interact on a specific operating system and architecture (analogous to how an API defines interfaces at the source/application level).

![ABI definition slide explaining binary-level interaction rules](./images/11_abi_definition.png)

---

## 6. Executable File Formats `[11:08]`

A compiled executable is not just raw machine instructions—it also contains data and structured metadata telling the OS loader how to map sections into memory, link dynamic libraries, and support debugging.

Each OS enforces its own binary container format:
- **Linux:** **ELF** (Executable and Linkable Format)
- **Windows:** **PE** (Portable Executable)
- **macOS:** **Mach-O** *(not named in the video; added for completeness)*

Because the OS loader expects a specific header and section layout, an ELF binary will not even be recognized as a valid executable by Windows, and vice versa.

---

## 7. Runtime Environments `[11:59]`

Languages that do not compile directly to native machine code—such as Java, Python, or JavaScript—run on a **Virtual Machine (VM)** or **interpreter** (e.g., the JVM).

![Runtime environments (JVM on macOS, Linux, and Windows) abstracting OS differences](./images/12_runtime_environments_jvm.png)

- **Advantage:** As long as the target OS has the runtime installed, the same bytecode or script can run across macOS, Linux, and Windows, bypassing many ABI, syscall, and executable-format differences.
- **Limitation:** Modern applications are modular. Even if most modules are compiled to native machine code, if *any* component depends on a runtime that is not installed on the target machine, the entire application can fail to run.

---

## Gotchas & Common Mistakes

- **Assuming same CPU = binary compatible:** Having an x86-64 CPU on both Windows and Linux does not make `.exe` binaries runnable on Linux without a compatibility layer (like Wine/Proton on Linux).
- **Confusing API with ABI:** Source-level portability (e.g., POSIX C code) only means you can *recompile* for another OS; binary portability requires matching the target OS's ABI, syscall table, and executable format.
- **Ignoring runtime dependencies:** Shipping a cross-platform bytecode/script app still fails if the target machine lacks the exact required runtime/VM.

---

## Practice / Next Steps

1. **Inspect syscall activity on Linux:** Pick a running process ID with `pgrep firefox` (or `pgrep bash`) and run `grep ctxt /proc/<pid>/status` twice a few seconds apart to observe `voluntary_ctxt_switches` increasing.
2. **Inspect an executable header:** Run `file /bin/ls` and `readelf -h /bin/ls` on Linux to see the ELF header, target OS/ABI, and architecture metadata that the OS loader reads.
3. **Trace system calls live:** Run `strace -c ls` on Linux to see the exact system calls (`execve`, `openat`, `read`, `write`, `close`, etc.) that a simple command makes to the kernel.
