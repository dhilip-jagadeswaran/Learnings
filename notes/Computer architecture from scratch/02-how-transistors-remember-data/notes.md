# How Transistors Remember Data

- **Video:** [HOW TRANSISTORS REMEMBER DATA](https://www.youtube.com/watch?v=rM9BjciBLmg)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 16m 57s
- **Topics:** Feedback Loops, AND-OR Latch, Gated Latch, Registers, Memory Matrix, Binary Decoders, Read/Write Enable, Random Access Memory (RAM), Address Bus, SRAM vs. DRAM

## TL;DR

- **Feedback creates memory:** Connecting a gate's output back to one of its inputs lets a circuit lock in a `1` (`OR` gate) or a `0` (`AND` gate) as long as power is supplied.
- **Latches store 1 bit:** Combining `AND`, `OR`, and `NOT` gates yields an **AND-OR Latch** (`Set`/`Reset`), which is refined into a **Gated Latch** using a single **Data** line and a **Write Enable** signal.
- **Registers don't scale to gigabytes:** Grouping 8 latches with a shared `Write Enable` forms an **8-bit Register**, but linear registers need separate data input and output wires for every bit, too many for large capacities.
- **RAM uses a 2D matrix + decoders:** Arranging cells in a grid with row/column **Binary Decoders**, shared `D_in/out`, `Write Enable`, and `Read Enable` lines lets us address any byte directly—forming **Static RAM (SRAM)** (fast, many transistors) vs. **Dynamic RAM (DRAM)** (1 MOSFET + 1 capacitor, cheaper/slower).

---

## 1. Introduction to Computer Memory (`00:00`)

The previous episode built adders, decoders and a basic **ALU** from transistors, but not how computers **remember** information. This episode builds memory from transistors.

In those circuits, inputs and outputs typically flow in one direction: signals move **forward**. Memory means *retaining* information, so the idea is to take an **output and connect it back to an input** of the circuit.

*(The sponsor read-out at the start and the Codecrafters ad at about 06:43 are not part of these notes.)*

---

## 2. Creating Basic Memory Cells (`01:04`)

### Remembering `1` with an `OR` Gate
1. Start with everything off: both inputs `0`, output `0` (an `OR` outputs `0` if and only if both inputs are `0`).
2. Set the first input to `1` → output becomes `1` (for a few nanoseconds the circuit looks like this).
3. Electricity is so fast that the output propagates back to the second input almost instantly, making it `1`.
4. Now the output stays `1` whatever the first input does (shown below: first input back to `0`, output still `1`), as long as the transistors are powered.

![OR gate with first input 0, feedback wire and output both 1, locking in 1](./images/01_or_gate_feedback_loop.png)

### Remembering `0` with an `AND` Gate
1. Start with both inputs at `1` (an `AND` outputs `1` only when both inputs are `1`), output `1`.
2. Change the first input to `0` → output becomes `0` (briefly the circuit looks like this).
3. The `0` immediately propagates back to the second input. With one input permanently `0`, the gate outputs `0` whatever the other input is (shown below: first input back to `1`, output still `0`).

![AND gate with first input 1, feedback wire and output both 0, locking in 0](./images/02_and_gate_feedback_loop.png)

We now have one circuit that remembers a `0` and another that remembers a `1`, but each alone is not useful: we need a circuit that can remember **either** a `1` or a `0`.

---

## 3. The AND-OR Latch (`02:40`)

Combining both circuits: the `OR` gate's output feeds an `AND` gate, and the `AND` output goes back to the `OR` gate. The stored value depends ultimately on that `AND` gate. With both inputs at `1` the output is `1`, and the first input can return to `0` without changing it (the feedback keeps the `OR` at `1`), but not the second input, because it goes directly to the `AND` gate. Fix: add an **inverter (`NOT` gate)** on the second input. The result is a 1-bit memory cell: read the stored value from the output wire. Boxed up, it is the **AND-OR Latch**, whose first input **sets** the stored value to `1` and second input **resets** it to `0`:

- **`Set = 1, Reset = 0`:** Inverter keeps the `AND` gate's second input at `1`, so output becomes `1` and stays `1` via the `OR` feedback loop even after `Set` returns to `0`.
- **`Set = 0, Reset = 1`:** Inverter sends `0` to the `AND` gate, forcing output to `0` and holding `0` even after `Reset` returns to `0`.

![AND-OR Latch circuit combining OR, AND, and NOT gates](./images/03_and_or_latch_circuit.png)

**Limitation:** Setting `Set = 1` and `Reset = 1` at the same time is an **invalid state** (`!`): the video says it makes no sense to set the bit to `1` while resetting it to `0`, and it labels this scenario the "Invalid State" that electrical engineers refer to. (Not in the video: in this exact circuit the output would settle at `0`, because the inverter forces the `AND` gate to `0`, but the result is still treated as undefined.)

![AND-OR Latch showing invalid state when both Set and Reset are 1](./images/04_and_or_latch_invalid_state.png)

---

## 4. The Gated Latch (`04:20`)

A more intuitive latch has a single input saying which value to store (a single wire can carry a `1` or a `0`). But then the output would follow the input as soon as it changes, so it would no longer be memory. The fix is another input, **Write Enable (`WE`)**, activated whenever we want to set the remembered value; a few extra logic gates build this. Single **Data** wire plus `WE`:

- **`Write Enable = 0`:** The `Data` input is ignored; the latch retains its stored bit (`0` or `1`).
- **`Write Enable = 1`:** The latch stores whatever value is on `Data` (`0` or `1`) and keeps it once the inputs go back to `0`, as long as its transistors are powered. To overwrite later, activate `Write Enable` again while inputting the new value.

Boxed up, this is the **Gated Latch**: it stores one bit. *(Note: there are several ways to build latches; this is only one.)*

![Gated Latch internal circuit with Data 0 and Write Enable 0, still holding output 1](./images/05_gated_latch_circuit.png)

---

## 5. Building Registers (`05:52`)

A single bit can only represent `0`/`1`, true/false or black/white, nothing sophisticated. To store multi-bit values (like a byte), place `n` gated latches side by side and tie all of their `Write Enable` inputs together into one shared **`Write Enable`** line.

For example, 8 latches form an **8-bit Register** (1 byte = 8 bits). The video stores `01011100` = `92` decimal (64 + 16 + 8 + 4 = 92 ✓). Register sizes vary: the video also shows 16-bit, 32-bit and 64-bit registers.

![Eight gated latches sharing one Write Enable line (1) while 01011100 (92 decimal) is written](./images/06_eight_bit_register.png)

Registers seen in earlier episodes are often likened to variables built into the hardware; ultimately they are logic gates made of transistors wired to retain values:
- **General-purpose registers** (`Reg_A`–`Reg_D`)
- **Instruction Register**
- **Address Register**
- **Stack Pointer**

![CPU block with Reg_A to Reg_D, Instruction Register, Address Register and Stack Pointer holding 8-bit values](./images/07_cpu_registers_overview.png)

**Scaling bottleneck:** Larger registers need more data input and output wires. The video says a 1 GB register would need "millions of wires"; counting one input and one output wire per bit, 1 GB (8 billion bits) is really billions. A different solution is needed.

---

## 6. Memory Matrix Addressing (`07:26`)

Instead of a 1D line of latches, arrange 16 latches into a **4×4 matrix** with 4 column wires and 4 row wires. Activating one column wire and one row wire pinpoints a unique latch, like locating a street/avenue intersection on a map, so each latch has an **address**.

A **Binary Decoder** activates only one of its outputs for a given input (input `00` → output 0, `01` → output 1, `11` → output 3). One decoder for rows and one for columns turn a binary **Address** into a selected latch: `0000` activates the first output of each decoder, `0001` activates the first column output and the second row output (column `00`, row `01`). On screen, `0100`, `1001` and `1111` select other latches, so each latch has its own **memory address**.

![4x4 matrix of gated latches with Address 0001 selecting one latch through the row and column Binary Decoders](./images/08_memory_matrix_decoders.png)

---

## 7. Implementing Read/Write (`08:46`)

To read and write a latch with the fewest wires, add a new **Read Enable (`RE`)** input and a transistor so a single wire (**`D_in/out`**) serves as both input and output:
- **`Read Enable = 1`:** `D_in/out` becomes an output. The output also feeds back to the latch's `D_in`, which is not a problem because `Write Enable` is inactive, so that input is ignored.
- **`Read Enable = 0`:** The transistor blocks the signal from reaching the output, so `D_in/out` works as an input, and setting `Write Enable = 1` overwrites the stored value.

![Read mode: Read Enable on, Write Enable off, D_in/out is an output carrying the stored 1](./images/09_read_mode_single_data_line.png)

![Write mode: Write Enable on, Read Enable off, D_in/out is an input](./images/10_write_mode_single_data_line.png)

For the 16-latch matrix this needs 16 `D_in/out` wires instead of 32 (16 inputs + 16 outputs).

---

## 8. Efficient Matrix Control (`11:27`)

Next, connect all 16 cells to:
- **1 shared `D_in/out` line**
- **1 shared `Write Enable` line**
- **1 shared `Read Enable` line**

Alone, this would make every latch remember the same value, which is not wanted. Using the decoders' wires, place **`AND` gates** at every cell so `Write Enable` and `Read Enable` only reach the single latch whose row and column decoder outputs are both `1`. When the address changes, the `AND` gates block the signals from every other latch, so a latch with `Write Enable` at `0` keeps its value even if its `D_in` is `0`.

- **Write:** With `Write Enable = 1` but no address, the signal crosses the matrix yet the `AND` gates block it. Supplying an `Address` makes the decoders activate one row and one column wire; only the `AND` gate at their intersection outputs `1`, so only that latch takes the value on `D_in/out` (the video overwrites a `1` with `0`, then back to `1`). Changing the address targets a different latch.
- **Read:** Supply `Address`, set `Read Enable = 1` (`Write Enable = 0`). Only the selected latch drives `D_in/out`. That value also reaches the inputs of all other latches, but none has `Write Enable` active, so none are overwritten.

![4x4 matrix with Address 1001, Write Enable 1, Read Enable 0 and D_in/out 1: the addressed latch is overwritten with 1](./images/11_matrix_write_operation.png)

This circuit is an oversimplification and already complicated, so it is abstracted: the **Address** input selects a latch, **Read Enable** makes the data line output the selected latch's value, **Write Enable** overwrites it using the data line as input.

---

## 9. Random Access Memory (RAM) (`14:10`)

Computers handle bytes at minimum, so use **8 matrices** that share the same `Address` (selecting the corresponding latch in each), `Read Enable` and `Write Enable` (a whole byte is read or written), while each matrix has its **own data line**.
- **Write a byte:** put the bits on the data lines, then activate `Write Enable`; each bit is stored in the latch at that address in its matrix.
- **Read a byte:** input the address and activate `Read Enable`; the data lines output the bits at that address.

Programmers do not think about the matrices etched in hardware; memory is a **list of bytes** stored contiguously, and an address is an **index** in that list. This is **Random Access Memory (RAM)**: any random byte can be reached by giving its address.

![RAM as a list of 16 bytes (address 1001 holds 10111100) with 8-wire Data Bus, 4-wire Address Bus, Write Enable and Read Enable](./images/12_ram_byte_list_abstraction.png)

### Address Bus Capacity
Sets of wires are defined as a **bus**; the width of the address bus determines how many bytes can be handled. With `n` address inputs, `2^n` bytes can be managed:
- **8-bit address bus:** two decoders with 16 outputs each → `2^8 = 256` locations in the matrix (the video says "256 bits"; it means 256 byte locations)
- **32-bit address bus:** `2^32 = 4,294,967,296` bytes (**4 GB**, shown on screen), which explains why 32-bit computers can only handle up to 4 GB of RAM

---

## 10. SRAM vs. DRAM & Conclusion (`16:08`)

The memory learned today is **Static RAM**: very fast, but all those logic gates need quite a few transistors, so production cost is higher. The memory cells in the matrix can also be built with a single special transistor called a **MOSFET** plus a **capacitor** (**Dynamic RAM**), cheaper to produce but slower than static RAM. A separate video will compare them.

| Type | Cell Structure | Speed | Cost / Density |
| :--- | :--- | :--- | :--- |
| **SRAM (Static RAM)** | Logic-gate latches (many transistors) | Very fast | Higher production cost |
| **DRAM (Dynamic RAM)** | 1 **MOSFET** + 1 **capacitor** | Slower | Cheaper to produce |

![SRAM latch built from logic gates next to a DRAM cell with a MOSFET, capacitor and ground](./images/13_sram_vs_dram.png)

**Next episode:** the video connects all components learned so far to show how instructions like load, move and store work at hardware level (on screen: `LOAD R0 1001`, `MOV R0`).

---

## Gotchas & Common Mistakes

- **Power dependency:** The feedback circuits only remember "as long as the transistors are powered". (Not in the video: SRAM and DRAM are therefore volatile.)
- **AND-OR Latch conflict:** Never assert `Set = 1` and `Reset = 1` simultaneously; the video calls it an invalid state. A single input alone would just pass the data through, so use a **Gated Latch** (`Data` + `Write Enable`).
- **Read/Write mutual exclusion:** Use `Read Enable = 1` with `Write Enable = 0`; the read value reaches all latches' inputs but is ignored because their `Write Enable` is inactive.
- **32-bit 4 GB ceiling:** A 32-bit address bus can address `2^32` bytes (4 GB).
- **Speech slips in the video:** "256 bits" for the 8-bit address bus means 256 bytes; "millions of wires" for 1 GB is really billions.

## Practice / Next Steps

1. **Trace the Gated Latch:** Walk through all 4 combinations of `(Data, Write Enable)` when the latch currently holds `1` and verify when the stored bit flips vs. holds.
2. **Decode a Matrix Address:** Using 2-bit row and 2-bit column decoders on a 4×4 matrix, determine which `(row, col)` cell corresponds to addresses `0000`, `0011`, and `1001`.
3. **Calculate Address Bus Sizes:** Compute the maximum addressable byte capacity for 16-bit, 24-bit, and 64-bit address buses (`2^n` bytes).
