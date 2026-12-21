# Crafting a CPU to Run Programs

- **Video:** [CRAFTING A CPU TO RUN PROGRAMS](https://www.youtube.com/watch?v=GYlNoAMBY6o)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 19m 48s
- **Topics:** Registers, Shared Data Bus, RAM & Address Bus, `LOAD` / `STORE` Instructions, Instruction Encoding & Decoding, ISA Compatibility, ALU & Multiplexers, Control Unit, Fetch–Decode–Execute Cycle

---

## TL;DR

- **Shared Data Bus + Enable Signals:** Registers and memory share a single bidirectional data bus; **Read Enable (`RE`)** and **Write Enable (`WE`)** control which component drives or latches the bus, while **binary decoders** select the target component from address/instruction bits.
- **8-Bit Instruction Encoding:** In this CPU's Instruction Set Architecture (ISA), each instruction is 1 byte (8 bits): the top 2 bits identify the operation class (`00` = ALU arithmetic, `01` = `LOAD`, `10` = `STORE`, `11` = `JUMP`), and the remaining 6 bits encode either `(register, 4-bit memory address)` or `(ALU opcode, operand 1, operand 2)`.
- **ISA Compatibility:** What makes two CPUs (e.g., x86 vs. ARM) incompatible is not the presence of 1s and 0s, but how the wiring of the **Instruction Register** and decoders interprets those bits.
- **ALU & Multiplexers:** Arithmetic instructions bypass the shared memory bus by routing individual register buses into two **multiplexers** (`MUX`), feeding the **ALU**, and saving the output to a temporary internal register before writing it back to the first operand register.
- **Control Unit & Fetch–Decode–Execute:** The **Control Unit** orchestrates execution using special-purpose registers—the **Instruction Register (IR)**, **Address Register (AR)**, and **Flags**—cycling continuously through **Fetch → Decode → Execute → Increment AR**.

---

## 1. Registers and the Shared Data Bus

Goal of the video: use transistor-built parts (ALU, latches/memory) to build a CPU and see how silicon runs programs. Recap from the previous episode: a **register** is a group of 1-bit memory cells (**latches**) built from logic gates. Originally, each latch had separate input and output wires plus a **Write Enable (`WE`)** line: when `WE` is off, inputs are ignored and the stored bits persist; when `WE` is on, the latches overwrite their values with the current inputs.

To reduce wiring when connecting multiple registers, each latch is modified so the **same wires act as both inputs and outputs**:

- **Read Enable (`RE`):** Drives the register's stored value *onto* the shared bus.
- **Write Enable (`WE`):** Latches the value *from* the shared bus into the register.

![Four registers sharing one data bus, each with its own WE and RE signal](./images/01_shared_data_bus_registers.png)

Combining all registers onto a single **general data bus** means any value placed on the bus reaches every register's inputs, but only the register whose `WE` is active will store it. Likewise, activating the `RE` of one register makes the bus act as an output carrying that register's value. A **binary decoder** (from an earlier episode) selects between the registers: a 2-bit ID (e.g., `10` = `Reg_2`) becomes a one-hot `RE` or `WE` control signal.

![Binary decoder with inputs 1 0 selecting Reg_2 on the shared data bus](./images/02_binary_decoder_register_select.png)

---

## 2. Computer Memory (RAM) Structure

Main memory (RAM) is modeled as an array of bytes (e.g., 16 bytes addressed `0000` to `1111`), interfaced through:

- **Address Bus:** Selects which byte slot in the array is targeted.
- **Data Bus:** Carries the 8-bit value to be read or written.
- **Read Enable (`RE`) / Write Enable (`WE`):** Controls whether the addressed memory cell outputs its byte onto the data bus (`RE`) or overwrites its byte from the data bus (`WE`).

![RAM array (16 bytes, 0000-1111) with Address Bus, Data Bus, Read Enable and Write Enable](./images/03_memory_structure_buses.png)

---

## 3. Executing `LOAD` and `STORE` Instructions

Program data normally lives in RAM, while the CPU operates on data inside its fast **general-purpose registers** (`R0`–`R3`). Connecting the memory data bus to the CPU registers enables two fundamental data-movement instructions:

### `LOAD` (Memory → Register)
Example: `LOAD R2 1000` (copy the byte at memory address `1000` into `R2`; the narration first uses `LOAD R1 1101`, the animation then uses `LOAD R2 1000`):
1. Put `1000` onto the **Address Bus**.
2. Activate memory **Read Enable (`RE`)** so RAM outputs the byte at `1000` onto the **Data Bus**.
3. Activate **Write Enable (`WE`)** *only* for `R2`, latching the bus value into `R2`.

![LOAD R2 1000: memory Read Enable = 1, Write Enable = 0, R2 holds 11001101 (the byte at 1000)](./images/04_load_instruction_execution.png)

### `STORE` (Register → Memory)
Example: `STORE R1 0110` (copy the byte in `R1` to memory address `0110`):
1. Activate **Read Enable (`RE`)** for `R1` so `R1` drives its value onto the **Data Bus**.
2. Put `0110` onto the **Address Bus**.
3. Activate memory **Write Enable (`WE`)** so RAM stores the bus value at `0110`.

![STORE R1 0110: Reg_1 drives the bus, memory Write Enable = 1, address 0110 now holds 11001101](./images/05_store_instruction_execution.png)

---

## 4. Instruction Encoding and Decoding

Where do all those `RE`, `WE`, and address signals come from? **From the binary instructions themselves.** An **assembler** compiles human-readable assembly mnemonics into 8-bit machine code:

| Assembly Example | Binary Machine Code | Meaning |
|---|---|---|
| `STORE R1 0110` | `10 01 0110` | Store `R1` (`01`) into address `0110` |
| `LOAD R0 0100` | `01 00 0100` | Load address `0100` into `R0` (`00`) |
| `ADD R0 R1` | `00 00 00 01` | Add `R0` and `R1`, store in `R0` |
| `JUMP 0001` | `11 00 0001` | Jump to instruction address `0001` |
| `SUB R2 R3` | `00 10 10 11` | Subtract `R3` from `R2`, store in `R2` |

> **Video error:** the compiled slide (`06:25`-`06:35`) shows `LOAD R0 0100` as `01000110`, but `01 00 0100` is `01000100`. The other four rows are correct. The bit-field rules are: bits `[7:6]` = operation class (`00` arithmetic, `01` `LOAD`, `10` `STORE`, `11` `JUMP`), bits `[5:4]` = register (or ALU opcode), bits `[3:0]` = 4-bit memory address (or two 2-bit register operands for ALU ops).

![Assembly instructions compiled into 8-bit binary machine code (the LOAD R0 0100 row is shown as 01000110 in the video; correct value is 01000100)](./images/06_assembly_to_machine_code.png)

### Decoding `LOAD` and `STORE` in Hardware
Before an instruction runs, it must be loaded into a special register, the **Instruction Register (IR)**. Its output lines feed the decoding components:
1. **Top 2 bits (`[7:6]`):** Feed an **instruction-type decoder** (outputs labelled `Arithmetic Operation`, `LOAD`, `STORE`, `Control Flow`).
2. **Next 2 bits (`[5:4]`):** Feed register-selection decoders. Without gating, the register decoder would activate both `RE` and `WE`. The instruction-type decoder's output therefore gates whether the register decoder activates **only `WE`** (for `LOAD`) or **only `RE`** (for `STORE`), preventing both from firing at once and keeping registers safe during unrelated instructions.
3. **Last 4 bits (`[3:0]`):** Connect directly to the memory **Address Bus**.

![Decoding LOAD R0 0110 (01 00 0110): LOAD decoder output and register decoder enable R0's WE; 0110 goes to the Address Bus](./images/07_instruction_decoding_load.png)

For `STORE R2 1111`, the `STORE` line from the instruction decoder activates `R2`'s `RE` and memory's `WE` (while memory's `RE` stays off), writing `R2` to address `1111`:

![Decoding STORE R2 1111 (10 10 1111): R2's RE and memory WE active; address 1111 now holds R2's value](./images/08_instruction_decoding_store.png)

---

## 5. Architecture Design & ISA Compatibility

The video highlights two key lessons about **computer architecture**:
1. **Implementation choices within the same ISA:** Both `LOAD` and `STORE` use bits `[5:4]` to pick a register, so a single shared register decoder could replace the two separate decoders shown above. Both designs execute the same instructions identically—they are **compatible** (the video says one could also call them the same architecture, since only the instructions and their effects matter). The video stresses it focuses on fundamentals, not the fastest or most modern designs.
2. **Incompatible ISAs:** If two CPUs wire the Instruction Register's outputs differently (for example, swapping how `10101111` is decoded), the exact same 8-bit pattern means `STORE R2 1111` on Architecture #1 and `LOAD R1 1111` on Architecture #2. This is why an executable compiled for **x86** (Intel) cannot run on a Mac or Raspberry Pi with an **ARM** chip: for the other CPU the same file is a meaningless sequence of 1s and 0s.

![Architecture #1 reads 10101111 as STORE R2 1111; Architecture #2 reads the same bits as LOAD R1 1111 (composite of two consecutive frames)](./images/09_architecture_compatibility.png)

---

## 6. Arithmetic Logic Unit (ALU) & Multiplexer Routing

When bits `[7:6]` are `00`, the instruction is an **ALU arithmetic operation**:
- **Bits `[5:4]`:** Opcode sent to the ALU (e.g., `10` = `SUB`; `00` = `ADD` per the encoding table above).
- **Bits `[3:2]`:** First operand register (e.g., `01` = `R1`).
- **Bits `[1:0]`:** Second operand register (e.g., `11` = `R3`).

Example instruction `SUB R1 R3` = `00 10 01 11`. Because the ALU needs **two operands simultaneously**, it reads each register's own data line and bypasses the general data bus. The video colour-codes each register's data line. A plain connection is not enough, since either operand can be any register, so:
1. Each register's individual data bus is wired into **two multiplexers (`MUX`)**—one for each ALU input.
2. The `Arithmetic Operation` decoder line enables `RE` on the registers so their values reach the multiplexers.
3. Bits `[3:2]` and `[1:0]` serve as the select lines for the left and right multiplexers, routing `R1` (`11001101` = `205`) and `R3` (`00110101` = `53`) to the ALU.
4. The ALU computes `205 - 53 = 152` (`10011000`).
5. **Temporary Internal Register:** Because you cannot safely read from and write to `R1` simultaneously, the ALU output is first latched into a **temporary internal register**, and then the control circuitry writes it back into the first operand register (`R1`).

![SUB R1 R3 (00 10 01 11): registers feed two multiplexers, ALU gets 205 and 53 and outputs 10011000 (152)](./images/10_alu_multiplexer_execution.png)

---

## 7. The Control Unit & Fetch–Decode–Execute Cycle

All of the decoding, multiplexing, and bus-routing logic lives inside the **Control Unit**, which acts as the CPU's orchestrator. Together with the general-purpose registers and the ALU, it forms the **CPU** (central processing unit). The video says it abstracts details here: it does not have room to draw every decoder, gate and multiplexer for every instruction, but `LOAD`/`STORE` decoding gives the idea of how the control unit decodes the rest.

![Control Unit with Instruction register, Address register and the O/Z/N flags, next to the ALU and registers Reg_0-Reg_3](./images/11_control_unit_overview.png)

Inside the Control Unit are three special-purpose registers:
- **Instruction Register (IR):** Holds the current 8-bit instruction being executed.
- **Address Register (AR):** Holds the memory address of the *next* instruction to fetch (everything, including `AR`, is `0` at power-on, so it starts at `0000`). (Usually called the *program counter* - not in the video.)
- **Flags:** Small 1-bit registers fed by the ALU (labelled `O`, `Z`, `N` on screen; the video does not explain them yet). They become important in the next episode, which covers conditions and loops.

### The Fetch–Decode–Execute Cycle
1. **Fetch:** The Control Unit puts `AR` (`0000`) on the memory Address Bus, activates memory `RE`, and activates the Instruction Register's `WE`—loading the instruction from RAM into the `IR`.
2. **Decode:** The `IR` outputs propagate through the Control Unit's decoders to configure all `RE`/`WE` lines, multiplexers, and ALU opcode.
3. **Execute:** The configured operation runs (e.g., `LOAD R0 1110` copies RAM`[1110]` into `R0`).
4. **Increment `AR`:** The Control Unit increments `AR` by `1` (since each instruction is 1 byte; modern CPUs increment by variable instruction lengths) and repeats the cycle.

![EXECUTE stage of LOAD R0 1110 (IR = 01001110, AR = 0000): R0 now holds 00001010 (10)](./images/12_fetch_decode_execute_cycle.png)

### Running a Full Program (`let a: u8 = 10 + 100;`)
The video traces a 4-instruction program stored at RAM addresses `0000`-`0011` (RAM shows `01001110`, `01011111`, `00000001`, `10001101`); the data `10` and `100` sit at `1110` and `1111`. Each pass repeats Fetch, Decode, Execute, increment `AR`:
1. `0000`: `LOAD R0 1110` (`01 00 1110`) → loads `10` (`00001010`) into `R0`.
2. `0001`: `LOAD R1 1111` (`01 01 1111`) → loads `100` (`01100100`) into `R1`.
3. `0010`: `ADD R0 R1` (`00 00 00 01`) → the control unit enables `RE` of both registers, the multiplexers send them to the ALU with the add opcode, and `10 + 100 = 110` (`01101110`) is held in the temporary register, then written to `R0`.
4. `0011`: `STORE R0 1101` (`10 00 1101`) → stores `R0` (`110`) into RAM address `1101` (`13`), where variable `a` lives.

![ADD R0 R1 (00000001): R0 = 00001010 and R1 = 01100100 go through the ALU; 01101110 waits in the temporary register](./images/13_add_instruction_temp_register.png)

![let a: u8 = 10 + 100; compiled to LOAD R0 1110, LOAD R1 1111, ADD R0 R1, STORE R0 1101](./images/14_program_compiled_to_instructions.png)

> **Video errors in this trace:** (1) the on-screen label during the last instruction reads `STORE R0 1110`, but the `IR` holds `10001101`, which is `STORE R0 1101` (and the compiled slide shows `1101`). (2) After the store, the video's RAM at `1101` shows `01100100` (100) instead of `01101110` (110), and the `0011` cell briefly shows `10001110`; both are animation glitches, the correct stored value is `110`.

---

## Gotchas & Common Mistakes

- **Activating `RE` and `WE` simultaneously:** The decoders must activate only the `RE` *or* the `WE` of a register, depending on the instruction (a plain register decoder would fire both). Gating the register decoder with the `LOAD`/`STORE` decoder outputs fixes this and also keeps registers untouched for other instruction types.
- **Writing ALU output directly back to an operand register:** Reading `R1` into the ALU while simultaneously enabling `WE` on `R1` corrupts the calculation; an intermediate temporary register is required.
- **Confusing data width with instruction compatibility:** Two CPUs can both be 8-bit (or 64-bit) and still be completely incompatible if their `IR` bit-field wiring differs.
- **Clock omission:** This episode intentionally omits the **system clock** because it would complicate the video; clocks are promised for a future episode. (A clock paces each micro-step of Fetch, Decode, and Execute - not in the video.)

---

## Practice & Next Steps

1. **Hand-Encode Instructions:** Using this CPU's 8-bit ISA (`00` = ALU, `01` = `LOAD`, `10` = `STORE`, `11` = `JUMP`), encode `LOAD R3 1010`, `SUB R3 R1`, and `STORE R3 1100` into binary.
2. **Trace the Control Signals:** For `STORE R3 1100`, list the exact state (`0` or `1`) of `R0`–`R3` `RE`/`WE`, memory `RE`/`WE`, and the Address Bus.
3. **Explore Next:** Watch how **Flags**, **Clock signals**, and **Conditional Jumps / Loops** are added to this CPU in the next episode.
