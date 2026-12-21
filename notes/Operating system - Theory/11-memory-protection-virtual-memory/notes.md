# Why Can't Programs Access Each Other's Memory?

- **Video:** [Why Can't Programs Access Each Other's Memory?](https://www.youtube.com/watch?v=Zmtxl7LZwjQ)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 14m 51s
- **Topics:** Main Memory & Addressing, Address Space, Memory Isolation & Security, Why Software-Only Validation Fails, Base & Limit Registers, Binary Comparators, Address Bus Gating, Segmentation Faults, Privileged Mode & Context Switching

---

## TL;DR

- **Main memory is just a byte array to the CPU:** Physically a grid of transistor/capacitor cells, logically an array of bytes addressed by binary numbers; the CPU can only execute instructions and operate on data residing in registers or main memory (never directly on disk).
- **Unprotected memory is a catastrophic security risk:** Without isolation, any process could use `load` and `store` instructions to steal sensitive data (like payment card details), tamper with variables, or inject malicious code into other processes or the OS.
- **Software-only validation is too slow:** Validating every instruction fetch and data access in OS software would multiply the number of instructions executed per user instruction, causing massive overhead.
- **Hardware enforces bounds via Base and Limit registers:** On every memory operation, CPU circuitry checks `address >= base && address < (base + limit)` using a binary adder, two binary comparators, and an AND gate, gating `Read Enable` and `Write Enable` before signals reach RAM.
- **Violations trigger hardware interrupts (Segfaults):** Out-of-bounds accesses are blocked at the bus and raise a hardware interrupt to the OS, which terminates the offending process (e.g., `Segmentation fault` on Unix-like systems).
- **Privileged mode + context switching keep bounds tamper-proof:** Base and limit registers are privileged; only the OS (in kernel/privileged mode) can update them from each process's PCB during a context switch before switching back to User Mode.

---

## 1. How Computer Memory Works (`00:00` – `03:07`)

- **Physical structure:** Memory is a giant grid of tiny cells (built from transistors in static memory or capacitors in dynamic memory), each storing a single bit (`0` or `1`) and located by a binary **address**.
- **Bytes as the addressable unit:** A single bit only represents two states, so computers group 8 bits into a **byte** (256 possible values; the video notes the generic unit is traditionally called a "word", but "byte" is the common term) and assign each byte a unique address. To software developers, memory behaves like a massive 1D array of bytes.
- **Direct-access storage:** Main memory (RAM) and CPU registers are the *only* general-purpose storage the CPU can access directly. Machine instructions (`load`, `store`) take memory addresses, **not disk addresses**—anything on disk must be loaded into RAM first.
- **Every operation hits memory multiple times:** Even incrementing a counter (`load R0 [count]`, `inc R0`, `str R0 [count]`) requires:
  1. Fetching each instruction from memory.
  2. Reading `[count]` from memory (`load`).
  3. Writing the updated value back to memory (`store`).

![Memory cell grid accessed via binary address](./images/01_memory_cell_grid_address.png)

![CPU internal registers, ALU, and Main Memory byte array](./images/02_cpu_and_main_memory.png)

![Multiple memory read and write operations for load, inc, and store](./images/03_load_inc_str_memory_ops.png)

---

## 2. Process Address Spaces & The Need for Memory Security (`03:07` – `06:27`)

- When a program on disk is launched, its code (`TEXT`), initialized globals (`DATA`), and runtime variables/buffers are loaded into memory, forming a **process**.
- The total region of memory allocated to a process is its **address space**.
- **Core rule:** *By default, a process must never be able to read from or write to another process's address space (or the OS's memory).*

![Multiple processes occupying separate address spaces in memory](./images/04_process_address_spaces.png)

### What Goes Wrong Without Memory Protection
- **Unauthorized reads (data theft):** If Process `P1` stores a payment form buffer (name, card number, CVV) in RAM, a malicious Process `P2` could simply `load` from `P1`'s addresses, copy the secrets, and exfiltrate them over the network.
- **Unauthorized writes (tampering & code injection):** `P2` could `store` into `P1`'s buffer to alter the payment recipient or amount, or overwrite `P1`'s (or the OS's) executable code with malicious instructions.

![Malicious process P2 reading payment form data from P1's address space](./images/05_unprotected_read_attack.png)

![Malicious process P2 modifying recipient and amount in P1's memory](./images/06_unprotected_write_attack.png)

### Why Software-Only Validation Fails
- Checking bounds in software (e.g., calling a `_validate_address` routine before every memory access) is infeasible because **every single instruction fetch and data access** would require executing multiple extra OS validation instructions—introducing unacceptable performance overhead.
- Therefore, **hardware support** inside the CPU is mandatory.

![Software-only address validation assembly showing severe instruction overhead](./images/07_software_validation_overhead.png)

---

## 3. Hardware Memory Protection (`08:02` – `12:40`)

- **Main memory stays dumb:** RAM only sees a stream of binary addresses on the **address bus** plus `Read Enable` / `Write Enable` control signals; it has no idea which process generated an address.
- **Two special CPU registers** define the active process's legal physical memory window:
  - **Base Register:** The lowest legal physical memory address for the process (e.g., `2`).
  - **Limit Register:** The size of the process's addressable range (e.g., `8`).
- **Bounds check condition:**

  ```c
  if (address >= base && address < (base + limit))
  ```

  *(Note: `base + limit` is an **exclusive** upper bound, so valid addresses satisfy `< base + limit`, not `<=`. With base `2` and limit `8` the valid range is addresses 2–9 and the bound is `2 + 8 = 10`. **The video's on-screen diagram wrongly shows `2 + 8 = 12`** (and tests address 12); address 12 is still illegal, but the correct bound is 10.)*

![Base Register and Limit Register defining a process's legal memory range](./images/08_base_and_limit_registers.png)

![Address bounds check: address >= base and address < (base + limit) (video label says 2 + 8 = 12; correct value is 10, the first address after P1's space)](./images/09_address_bounds_check.png)

### Building the Validator Circuit
1. **Binary Adder:** Computes `base + limit` to produce the exclusive upper bound.
2. **Two Binary Comparators:** Each takes inputs `A` and `B` and activates one of three outputs (`A < B`, `A = B`, `A > B`):
   - Comparator 1 checks `address >= base`.
   - Comparator 2 checks `address < (base + limit)`.
3. **AND Gate & Bus Gating:** Combining both comparator outputs produces a single "valid address" wire. This wire is ANDed with `Read Enable` and `Write Enable` so out-of-bounds signals are **physically blocked** from reaching main memory.
4. **Hardware Interrupt on Violation:** Extra logic gates detect when an address fails validation and fire a hardware **interrupt** to the CPU, immediately halting the offending process and handing control to the OS. On Unix-like systems, the OS terminates the process with **`Segmentation fault`**.

![Binary comparator logic gate circuit producing A < B, A > B, and A = B](./images/10_binary_comparator_circuit.png)

![Full hardware address validator gating Read/Write Enable and triggering CPU interrupt](./images/11_hardware_validator_interrupt.png)

---

## 4. The OS, Privileged Mode, and Context Switching (`12:40` – `14:51`)

- Because the hardware circuit intercepts every address on the bus automatically, the OS executes **zero extra instructions** during normal memory accesses.
- **Privileged registers & CPU modes:**
  - The Base and Limit registers are **privileged registers**—only modifiable when the CPU is in privileged/kernel mode.
  - Before dispatching a process, the OS switches the CPU to **User Mode**, preventing user code from altering its own memory bounds.
- **Context switching:** When switching from `P1` to `P2`, the OS:
  1. Saves `P1`'s register state to `P1`'s Process Control Block (PCB).
  2. Restores `P2`'s register state from `P2`'s PCB.
  3. Updates the **Base** and **Limit** registers to match `P2`'s address space.
  4. Switches to **User Mode** and resumes `P2`.
- **What's next:** Base-and-limit protection requires contiguous physical memory and doesn't solve running out of physical RAM—which motivates **paging** (covered in the next episode).

![User Mode and OS updating privileged Base and Limit registers during context switch](./images/12_user_mode_context_switch.png)

---

## Gotchas & Common Mistakes

- **Inclusive vs. exclusive upper bound:** `base + limit` is **exclusive** (`address < base + limit`), not inclusive (`<=`). Using `<=` allows a 1-byte off-by-one overflow into the next process's space.
- **Assuming RAM enforces permissions:** Main memory has no concept of processes or ownership; protection is enforced by the CPU's memory management circuitry intercepting the address bus.
- **Forgetting operational modes:** Hardware bounds checking is useless if user programs can execute instructions to overwrite the Base or Limit registers—CPU privilege levels are essential.

---

## Practice / Next Steps

1. **Trace a bounds check:** Given `base = 0x1000` and `limit = 0x0400`, determine which addresses are valid and which trigger a segmentation fault: `0x0FFF`, `0x1000`, `0x13FF`, `0x1400`.
2. **Trigger and inspect a segfault:** Write a 5-line C program that dereferences `NULL` or an unmapped pointer, run it under `gdb`, and observe the `SIGSEGV` signal raised by the OS.
3. **Preview paging:** Think about what happens with Base & Limit registers if 4 processes each need 1 GB of memory on a 4 GB machine, and one exits—how does fragmentation occur, and how does paging solve it?
