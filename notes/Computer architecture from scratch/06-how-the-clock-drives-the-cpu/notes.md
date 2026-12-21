# How the Clock Tells the CPU to "Move Forward"

- **Video:** [How the Clock Tells the CPU to "Move Forward"](https://www.youtube.com/watch?v=PVNAPWUxZ0g)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 14m 22s
- **Topics:** Clock Signals, Square Waves, Rising-Edge Detector, SR Latch, Gated SR Latch, Edge-Triggered Flip-Flops, JK Flip-Flop & Toggle Mode, Frequency Division, Binary Counter, Binary Decoder, CPU Stage Sequencing

---

## TL;DR

- **The clock orchestrates CPU stages:** Each instruction requires sequential stages—**Fetch → Decode → Execute → Increment Address Register**—and an oscillating square-wave clock signal drives a circuit that activates only one stage at a time.
- **Edges matter, not flat levels:** Flat `0` or `1` levels are "dead zones" where nothing changes; a **Rising-Edge Detector** (an `AND` gate fed by the clock and a slightly delayed, inverted copy of the clock) produces a brief nanosecond pulse on every `0 → 1` transition.
- **Latches are level-triggered; Flip-flops are edge-triggered:** Placing a rising-edge detector in front of a Gated SR Latch turns it into an **edge-triggered flip-flop**, ensuring state updates happen cleanly at discrete clock edges.
- **JK Flip-Flops eliminate the invalid `S=1, R=1` state:** Feeding `Q` and `Q̄` back into the input `AND` gates turns `J=1, K=1` into **toggle mode**, and permanently tying `J=1, K=1` creates a **frequency divider** (halving the clock frequency).
- **Chained JK Flip-Flops + Binary Decoder = CPU Sequencer:** Chaining `N` toggling JK flip-flops forms an **`N`-bit binary counter**; connecting a **2-bit binary counter** to a **binary decoder** cycles through outputs `00 → 01 → 10 → 11`, activating Fetch, Decode, Execute, and Increment Address Register in order.

---

## 1. The Big Picture: How a Clock Advances the CPU

Every CPU instruction passes through sequential stages (for this model: **Fetch**, **Decode**, **Execute**, and **Increment Address Register**). The central question is: *how does pure hardware know to perform these stages in order, over and over?*

The answer combines three building blocks:
1. A **clock** generating a periodic square wave.
2. **JK Flip-Flops** chained into a **binary counter**.
3. A **binary decoder** that enables only the circuitry for the current stage.

![Overview showing Clock driving two JK Flip-Flops into a Binary Decoder for Fetch, Decode, Execute, and INC AddrReg](./images/01_clock_to_decoder_overview.png)

---

## 2. Clock Signals & Square Waves

Clocks can produce different waveforms, but digital computers use **square waves** because they alternate cleanly between two voltage levels (`0` and `1`), matching binary logic.

- **Constant levels (`0` or `1`)** are "dead zones" where no transition occurs.
- **Edges** are the transitions between levels:
  - **Rising Edge:** `0 → 1` transition.
  - **Falling Edge:** `1 → 0` transition.

*(The video is about why the clock matters, not how to build one; George points to Ben Eater's video on building a clock.)*

![Square wave clock signal alternating between 0 and 1](./images/02_square_wave_clock_signal.png)

---

## 3. Building a Rising-Edge Detector

To react only at the exact moment the clock transitions `0 → 1`, we feed the clock signal into a two-input **AND** gate:
- One input receives the **clock directly**.
- The other input receives the **clock through a NOT gate (inverter)**.

At first glance, `A AND (NOT A)` looks like it should always output `0`. However, physical logic gates have **propagation delay** (a few nanoseconds):
1. When the clock is `0`, the `AND` inputs are `(0, 1)` → output is `0`.
2. When the clock flips `0 → 1`, the direct input becomes `1` immediately, while the inverted input is *still briefly `1`* due to the `NOT` gate's delay → both inputs are `1`, so the `AND` gate outputs a **brief `1` pulse**.
3. Nanoseconds later, the `NOT` gate updates to `0`, dropping the `AND` output back to `0`.
4. When the clock flips `1 → 0`, the delay does not make both inputs `1`, so the output stays `0`.

Result: a **Rising-Edge Detector** that emits one short pulse per rising edge.

![Rising-edge detector circuit using an AND gate and NOT gate with input/output waveforms](./images/03_rising_edge_detector_circuit.png)

---

## 4. From SR Latch to Edge-Triggered Flip-Flop

### The SR (Set–Reset) Latch
Built from two cross-coupled **NOR** gates, an **SR Latch** stores 1 bit (`Q` and its inverse `Q̄`):
- **`S = 1, R = 0` (Set):** Sets `Q = 1` (held even after `S` returns to `0`).
- **`S = 0, R = 1` (Reset):** Resets `Q = 0`.
- **`S = 0, R = 0` (Hold):** Remembers the previous value.
- **`S = 1, R = 1` (Invalid / Race Condition):** Forces both `Q` and `Q̄` to `0` (contradictory), and when both return to `0`, the final stored bit is unpredictable depending on nanosecond timing differences.

![SR Latch built from two cross-coupled NOR gates](./images/04_sr_latch_nor_gates.png)

### Gated SR Latch (Level-Triggered)
Adding `AND` gates controlled by an **Enable (`E`)** input ensures `S` and `R` only affect the latch when `E = 1`. Connecting the clock directly to `E` makes it **level-triggered**: the latch can change throughout the entire time the clock is `1`.

![Gated SR Latch with Clock connected to Enable showing level-triggered behavior](./images/05_gated_sr_latch_with_clock.png)

### Edge-Triggered SR Flip-Flop
Placing a **Rising-Edge Detector** between the clock and the `E` input restricts writes to the brief nanosecond pulse at each rising edge:
- **Latch:** Level-triggered (sensitive whenever `E = 1`).
- **Flip-Flop:** Edge-triggered (sensitive only on a rising or falling clock edge).

The clock level no longer matters: it may be `1` while the detector outputs `0`. This flip-flop triggers on rising edges; other flip-flops trigger on falling edges (and there are other kinds of edge detectors; the video does not cover them).

![Edge-triggered SR Flip-Flop with rising-edge detector feeding Enable](./images/06_edge_triggered_sr_flipflop.png)

---

## 5. The JK Flip-Flop & Toggle Mode

The SR flip-flop still suffers from the invalid `S=1, R=1` state. To fix this, we add a third input to each front-end `AND` gate and wire **`Q` and `Q̄` back as feedback**:
- `Q̄` feeds the `J` (Set) `AND` gate.
- `Q` feeds the `K` (Reset) `AND` gate.

Because `Q` and `Q̄` are always opposites, **only one** of the two `AND` gates can pass a signal at any time:
- **`J = 1, K = 0`:** Sets `Q = 1` on rising edge.
- **`J = 0, K = 1`:** Resets `Q = 0` on rising edge.
- **`J = 0, K = 0`:** Holds current value.
- **`J = 1, K = 1` (Toggle):** If `Q = 1`, only `K` is enabled → resets `Q` to `0`; if `Q = 0`, only `J` is enabled → sets `Q` to `1`. Every rising edge **flips (toggles)** the stored bit!

![JK Flip-Flop internal feedback wiring Q and Q-bar to prevent invalid state](./images/07_jk_flipflop_internals.png)

![Abstracted JK Flip-Flop symbol with J, K, Clk, Q, and Q-bar](./images/08_jk_flipflop_symbol.png)

### Frequency Division
If we permanently tie **`J = 1` and `K = 1`** (e.g., to `5V`), the JK flip-flop toggles on every rising edge of the clock. Because it takes *two* rising edges of the input clock to complete one full `0 → 1 → 0` cycle at `Q`, the output oscillates at **half the frequency** of the input clock.

---

## 6. Controlling CPU Execution Stages

Suppose each instruction takes 4 stages:
1. **Fetch:** Activate Address Register Read Enable, Memory Read Enable, and Instruction Register Write Enable.
2. **Decode:** Deactivate Fetch wires; activate Instruction Register Read Enable so its contents flow to the circuitry that decodes the fetched instruction.
3. **Execute:** Activate the circuitry for the decoded instruction.
4. **Increment Address Register (`INC AddrReg`):** The final step, incrementing the program counter so the next instruction is fetched in the next cycle.

![CPU and Main Memory showing the 4-stage execution bar with DECODE active](./images/09_cpu_four_execution_stages.png)

To activate **only one stage at a time**, we use a **Binary Decoder**—a combinational circuit that takes an `N`-bit binary input and activates exactly one of its `2^N` output lines (e.g., `00` → Output 0, `01` → Output 1, `10` → Output 2, `11` → Output 3; the frame shows input `01` activating Output 1).

![Binary Decoder circuit (Output 0-3) with binary input 01 activating Output 1](./images/10_binary_decoder_circuit.png)

---

## 7. Chaining Flip-Flops into a Binary Counter

How do we feed `00 → 01 → 10 → 11` into the binary decoder automatically?

Take a toggling JK flip-flop (`J=1, K=1`) and connect its **`Q̄` output** to the **clock input (`Clk`)** of a second toggling JK flip-flop:
- Flip-flop 0 toggles at **1/2** the clock frequency.
- Flip-flop 1 toggles at **1/4** the clock frequency.
- Each additional flip-flop halves the frequency again (the video mentions Steve Mould's video on slowing a quartz crystal oscillator of over 32,000 oscillations per second down to once per second for digital clocks; the exact value, `32,768 Hz`, is not in the video).

Reading the `Q` outputs of a chain of `N` flip-flops together reveals an **`N`-bit binary counter** that increments by `1` on every rising clock edge and wraps back to `0` after its maximum value (e.g., `1111` → `0000` for 4 bits). Abstracted into a single component, the counter does not include the clock. Notice that the clock is external—you could even replace it with a push button so the value increments only when you press it.

![4-bit Binary Counter built from four chained JK Flip-Flops displaying 1100 (12); the last flip-flop in the chain is the leftmost bit](./images/11_four_bit_binary_counter.png)

---

## 8. Putting It All Together

Connecting a **2-bit binary counter** (two chained JK flip-flops) to a **2-to-4 binary decoder** and driving it with the **system clock** completes the sequencer:
- Clock pulse 1 (`00`): **Fetch** active
- Clock pulse 2 (`01`): **Decode** active
- Clock pulse 3 (`10`): **Execute** active
- Clock pulse 4 (`11`): **INC AddrReg** active
- Clock pulse 5 (`00`): Wraps back to **Fetch** for the next instruction!

Because electronic clocks can be extremely fast, computers execute instructions at incredibly high speeds; without electronic clocks the oscillating signal would have to be made another way, probably with moving mechanical parts, many orders of magnitude slower.

![Complete 2-bit Binary Counter + Binary Decoder driving Fetch, Decode, Execute, and INC AddrReg (frame: counter `10`, Execute active)](./images/12_complete_cpu_stage_sequencer.png)

---

## Gotchas & Common Mistakes

1. **Confusing Latches and Flip-Flops:** A **latch** is *level-triggered* (transparent whenever `Enable = 1`), which can cause unwanted multiple transitions during a single clock high phase. A **flip-flop** is *edge-triggered* (updates only at the rising or falling edge).
2. **Ignoring `S=1, R=1` in SR Latches:** Activating both Set and Reset simultaneously forces `Q = Q̄ = 0` and creates a race condition when released; JK flip-flops solve this cleanly by converting `(1, 1)` into Toggle.
3. **Which output clocks the next stage:** The video uses the inverted output `Q̄` for the next flip-flop's clock. *(Not in the video: with rising-edge flip-flops, `Q̄` rises when `Q` falls `1 → 0`, which gives an up-count `00 → 01 → 10 → 11`; clocking from `Q` would count down.)*

---

## Practice / Next Steps

1. **Trace the 2-bit counter timing diagram:** Draw the waveforms for `Clk`, `Q0`, `Q̄0`, and `Q1` across 5 clock cycles to verify that `(Q1, Q0)` sequences through `00 → 01 → 10 → 11 → 00`.
2. **Design a 3-bit counter:** How many JK flip-flops and what size binary decoder would you need if an instruction required 6 or 8 stages instead of 4?
3. **Explore real clock hardware:** Watch Ben Eater's clock video (referenced by George) to see how a real clock signal is built.
