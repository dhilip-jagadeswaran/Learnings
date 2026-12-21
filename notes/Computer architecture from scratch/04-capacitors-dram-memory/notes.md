# Capacitors & DRAM Memory

- **Video:** [Capacitors are terrible at remembering data. But for this reason we continue doing it.](https://www.youtube.com/watch?v=7WnbIeMgWYA)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 18m 08s
- **Topics:** 1T1C DRAM Cell (MOSFET + Capacitor), DRAM vs. SRAM, Memory Cell Matrix (Wordlines & Bitlines), Destructive Reads, Pre-charging & Sense Amplifiers, Multiplexer / Demultiplexer (`MUX-DEMUX`), Write-Back & Refresh Cycles, Address Timing, Byte Addressing, Locality vs. Hardware Speed

---

## TL;DR

- **1T1C Density Advantage:** Each **DRAM** cell needs only **1 MOSFET transistor + 1 tiny capacitor** (`1T1C`), whereas **SRAM** requires a multi-transistor logic-gate latch. This makes DRAM vastly denser and cheaper per gigabyte.
- **Destructive Reads:** Reading a DRAM cell opens its MOSFET gate, allowing the capacitor to share/discharge its charge onto the bitline—destroying the stored state unless it is actively restored.
- **Pre-Charge + Sense Amplifiers:** To read safely, bitlines are pre-charged to **0.5 V** (half of `1 V`). Opening a wordline nudges each bitline slightly above `0.5 V` (stored `1`) or below `0.5 V` (stored `0`). **Sense amplifiers** (voltage comparators, each wired to a latch) turn that into a clean `1 V` / `0 V`, store it in the latch, and write it back to restore the capacitors.
- **Writing & Refreshing:** Writing uses the same row-read into sense-amplifier latches, overwrites a single target latch via a **MUX-DEMUX**, and writes the entire row back. Because capacitors leak charge even when the MOSFET gate is closed, every row must also be periodically **refreshed** (read + write-back), generally every few milliseconds.
- **Why SRAM Cache Beats DRAM:** CPU cache (SRAM) is faster than DRAM *not only* because it is physically closer to the CPU ("locality"), but because DRAM is a fundamentally different mechanism: capacitor storage needs many steps (pre-charge, sensing, write-back, refresh) with precise timing, while SRAM stores a signal that a read does not destroy.

---

## 1. Capacitors, MOSFETs, and the 1T1C DRAM Cell

- **Capacitor:** Stores electric charge briefly when connected to a voltage source and retains it for a short time after disconnection (like a tiny, short-lived battery).
- **MOSFET:** A special transistor better suited to miniaturization and computer use (more efficient than other types) with three terminals—**Gate**, **Source**, and **Drain**. A small voltage on the **Gate** lets current flow from Source to Drain; under certain conditions it can also flow in the reverse direction, which matters later.

Connecting one MOSFET to one capacitor creates a **1-bit Dynamic RAM (DRAM) cell**:
- **Charge:** Open the gate so current flows in and charges the capacitor; close the gate and it stays charged → stores binary **`1`**.
- **Discharge:** Open the gate so current flows in the opposite direction and the charge escapes → stores binary **`0`**.

![1T1C DRAM cell: MOSFET plus capacitor, empty capacitor = 0 (left), charged capacitor = 1 (right)](./images/01_dram_1t1c_cell.png)

---

## 2. DRAM vs. SRAM: Why We Tolerate Capacitors

In **Static RAM (SRAM)** (previous episode) there are no capacitors: a series of logic gates in a clever, more complex arrangement **traps** the stored value as an electrical signal, so it holds even after the inputs return to their default state. One static cell (a **latch**) needs many transistors.

In **DRAM**, a single transistor and a tiny capacitor replace all those transistors. Because we can pack more cells into a given area, DRAM reaches higher capacity with fewer components and is very cost-effective to produce.

![Same area: 16 dynamic (1T1C) bits versus 4 static (latch) bits (not full scale)](./images/02_dram_vs_sram_cell.png)

> **The Catch:** The only way to read a DRAM cell is to open the gate and check whether electricity flows out of the capacitor. Checking for charge means discharging it, so reading is a **self-destructive operation**.

---

## 3. Memory Cell Matrix: Wordlines and Bitlines

Handling each cell individually would need an insane number of wires, so DRAM arranges cells in a 2D **matrix** (a cell is found by intersecting two wires):
- **Wordlines (Rows):** One wire connects the **Gates** of the MOSFETs along each row.
- **Bitlines (Columns):** One wire connects the **Sources** of the MOSFETs along each column.
- A **binary decoder** (logic gates that select one output) picks the row; the address-based selection of a cell is the idea of a **memory address**.

![4x4 DRAM matrix: address 0111 split between a row decoder (wordlines) and a column decoder (bitlines)](./images/03_memory_cell_matrix.png)

Using a second decoder to select a bitline (as drawn above) isn't ideal:
1. Bitlines carry data both *into* and *out of* cells, so signals would have to be sent to a decoder's outputs, which are only outputs.
2. Activating a wordline makes **all cells in that row** output their values, and since reading discharges a DRAM capacitor, every charged capacitor in the row discharges at once, making the problem worse.

---

## 4. Reading DRAM Without Losing Data

Suppose (for simplicity) the RAM uses `1 V` for `1` and `0 V` for `0`. If a bitline is disconnected from ground and a voltage is applied, it acts as a capacitor and holds that voltage for a few nanoseconds.

The non-destructive read sequence works as follows:
1. **Pre-charge bitlines:** Charge all bitlines to **0.5 V** (half the working voltage).
2. **Activate wordline:** The row decoder opens the MOSFET gates for the entire target row.
   - Cells storing **`1`**: the capacitor voltage is greater than the bitline's, so charge flows *out of the capacitor* (slightly discharging it) into the bitline, raising it to `0.5 V + δV`.
   - Cells storing **`0`**: the capacitor (fully discharged) is lower than the bitline, so charge flows *from the bitline into the capacitor*, lowering the bitline to `0.5 V − δV`.
3. **Sense Amplifiers:** At the end of each bitline a **sense amplifier** (internals out of scope; it compares two voltages) outputs `1 V` (binary `1`) if the bitline is above `0.5 V` and `0 V` (binary `0`) if below. Each is connected to a **latch** like those in static RAM; it stores the value at once, because the bitline may not hold its charge long enough.

![Reading address 01: bitlines at 0.5V ± δV, sense amplifiers latch 1 0 0 1](./images/04_dram_read_sense_amplifiers.png)

4. **Multiplexer (`MUX`) Selection:** We want one cell, not the whole row. A **multiplexer** (a decoder plus a few logic gates) uses the address to pick which latch goes to the `Data Output` line.
5. **Restore (Write-Back):** Reading altered the capacitors, so each sense amplifier sends its latch value back to the bitline, restoring the capacitor to its previous state.

![Address 0111: the multiplexer routes the selected latch (1) to Data Output while the sense amplifiers write the row back](./images/05_dram_read_multiplexer.png)

![Inside a multiplexer: a decoder drives AND gates (one per input) whose outputs are ORed into the single output](./images/11_multiplexer_internals.png)

---

## 5. Writing to DRAM (`MUX-DEMUX`)

To write we apply 0 V or 1 V to charge or discharge the target capacitor, but (1) we must write one cell, not the whole row, and (2) we can't bypass the read circuitry. So data must flow the opposite way and a plain multiplexer won't work:
- A **demultiplexer (`DEMUX`)** does the opposite of a MUX: one data input and a select input choose which output receives the value.
- A component that acts as both, switching roles for reading or writing, is a **`MUX-DEMUX`**.

### Write Sequence
1. Pre-charge bitlines to `0.5 V`.
2. Activate the target wordline; all capacitors in the row charge/discharge the bitlines and the sense amplifiers detect and latch the row's existing values, as in a read.
3. Instead of outputting, **input** the new bit (`0` or `1`): the address tells the DEMUX which latch gets it, overwriting **only** that latch.
4. Sense amplifiers send all latch values back through the bitlines: the new bit is written and the other cells in the row are rewritten, so nothing is lost.

The video shows two examples: writing a `1` (address `0010`) and writing a `0` (address `0001`).

![Writing a 0 (address 0001): only the targeted latch is overwritten via the MUX-DEMUX, then the whole row is written back](./images/06_dram_write_mux_demux.png)

### Side-by-Side: Reading vs. Writing
Except for the middle steps (MUX output vs DEMUX input and latch overwrite) both operations are almost identical. Everything happens in a few nanoseconds, but many steps are needed to read or write one bit. In SRAM a bit is an electrical signal, not a charge, so a read does not erase it; this is a significant reason DRAM is slower than SRAM.

![The video's step lists for DRAM reading and writing: pre-charge, activate wordline, sense and latch, MUX output / DEMUX input, adjust bitlines, let capacitors stabilize](./images/07_dram_read_vs_write_steps.png)

---

## 6. Charge Leakage & the Data Refresh Cycle

Even when a MOSFET gate is closed, small charges can still escape from drain to source and discharge the capacitor (much slower than opening the gate on purpose). A row that is never addressed is neither read nor written, so nothing refreshes it and its data is lost over time. The fix is to make the memory refresh itself (the video simplifies this part).

Before a row's capacitors discharge too far to be read, **refreshing** reads the whole row and sets the bitlines to the voltage matching each value, so every cell is fully charged or discharged again:
1. Activate the row and let the sense amplifiers read and latch its values.
2. Write those values back to the cells they came from. No value is input or output, so **no MUX or DEMUX** is used.
3. The circuit has only one latch per bitline, so not all rows can be refreshed simultaneously: rows are refreshed **one by one**, by special circuitry designed for this.

![Refresh: the first row is read into the sense-amplifier latches (1 1 0 1) and written back to the same cells](./images/08_dram_refresh_cycle.png)

**Latency impact:** Ideally reads/writes happen when no row is being refreshed, but a refresh cycle temporarily blocks access because it uses the same circuitry as reading/writing. If the CPU reads or writes during a refresh it must wait, which adds latency. Fortunately each row generally needs refreshing only every **few milliseconds** while reads/writes take **nanoseconds**, so the gaps without refresh allow thousands of reads and writes before the next refresh cycle. (The video avoids exact figures and points to other videos for DRAM timing and DDR5.)

---

## 7. Address Timing & Byte Addressing

### Staged Address Timing
Different parts of the address are **not used at the same time**: in a write, the part going to the row decoder is used before the part going to the `MUX-DEMUX`. So the CPU's address is not wired directly; another component intercepts it and handles the timing, letting each signal reach its target at the right moment for the operation. The video notes there is a lot of timing and complicated circuitry it does not show.

![CPU address lines pass through a timing component before reaching the row decoder and the MUX-DEMUX](./images/09_dram_address_timing.png)

### Addressing Bytes Instead of Single Bits
So far we handled single bits, but computers use **bytes**. A more complex multiplexer can handle entire data buses (internally still a binary decoder plus a few logic gates). Add more columns to the matrix and divide them into **groups of eight** (1 byte = 8 bits):
- **Read:** the address tells the multiplexer which group of 8 values goes to the output.
- **Write:** a demultiplexer that manages buses instead of single data lines is needed.

![Wide row of 32 latches: address 0011 selects one group of 8, output 00000111](./images/10_dram_byte_addressing.png)

---

## Gotchas & Common Mistakes

- **Taking "Locality" too literally:** The CPU cache (SRAM) is faster than the RAM modules (DRAM) not only because of proximity to the CPU but because of fundamentally different mechanisms. Connecting your hard drive closer to the CPU won't make it faster than your RAM.
- **Assuming unaccessed DRAM stays intact:** Cells leak charge even with the gate closed, so rows that are never read or written lose their data over time unless they are refreshed.
- **Thinking a read only touches one cell:** Activating a wordline disturbs **every** capacitor in that entire row, which is why the sense amplifiers must latch and restore the whole row every time.
- **Sponsor/speech-to-text noise (not in the video):** the auto transcript says "sensor amplifier", "Mx demux" and "Dem multiplexer"; the correct terms are sense amplifier, MUX-DEMUX and demultiplexer.

---

## Practice & Next Steps

1. **Trace a 4-Bit Row:** Suppose a DRAM row holds `1 0 1 1` and you want to write `0` to column `2` (0-indexed). Walk through the voltage on each bitline during pre-charge (`0.5 V`), wordline activation, `MUX-DEMUX` overwrite, and write-back.
2. **Calculate Refresh Overhead:** (numbers are not from the video) If a DRAM chip has `8,192` rows and every row must be refreshed within `64 ms`, how often (on average) must a refresh occur? (Answer: 64 ms / 8,192 ≈ 7.8 µs.)
3. **Compare Memory Hierarchy:** Contrast **Registers**, **SRAM Cache**, **DRAM**, and **SSD/HDD** across cost per GB, density, volatility, and access mechanism.
