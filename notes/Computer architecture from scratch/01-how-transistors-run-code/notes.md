# How Transistors Run Code?

- **Video:** [HOW TRANSISTORS RUN CODE?](https://www.youtube.com/watch?v=HjneAhCy2N4)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 14m 28s
- **Topics:** Transistors, Logic Gates (NOT, AND, OR, XOR), Abstraction, Half Adder, Full Adder, 8-bit Adder, Overflow, Incrementer/Subtractor, Binary Decoders, Machine Code & Opcodes, Arithmetic Logic Unit (ALU)

## TL;DR

- **Transistors are voltage-controlled switches:** a small current on the **Base** lets electricity flow between the **Collector** and **Emitter**; no moving parts, only electrical signals, so a transistor works as a `0`/`1` switch.
- **Abstraction turns switches into logic:** two transistors **in series** give an **AND** gate, **in parallel** an **OR** gate, a rearranged LED circuit gives **NOT**, and combining gates gives **XOR**. After that you think in gates, not transistors.
- **Gates do arithmetic:** `XOR` (Sum) + `AND` (Carry) = **Half Adder**. A **Full Adder** also accepts the carry from the previous column. `n` chained Full Adders add two `n`-bit numbers; the last carry-out is the **Overflow** signal.
- **Binary decoders select circuits:** one input pattern activates exactly one output line. The **opcode** bits of an instruction feed a decoder so only the chosen operation's result leaves the component, a rudimentary **ALU**.

---

## 1. Introduction to Transistors (`00:00`)

(The first ~55 s are a sponsor read and channel chatter about the text-to-speech voice; the content starts at `00:55`.)

A transistor typically has three terminals: **Collector**, **Emitter** and **Base**. In a circuit it can act as:

- **Insulator (`0`):** no current on the Base, so electricity cannot flow between Collector and Emitter.
- **Conductor (`1`):** a small current on the Base lets electricity flow.

So a transistor is a switch that works with electrical signals instead of mechanical movement.

![Transistor with a current on the Base: Collector and Emitter both conduct](./images/01_transistor_terminals_conducting.png)

In the example circuit a transistor turns an LED on and off, using the Base as the **input** (mimicked with a switch) and the Emitter side as the **output** (shown by the LED). This is a "simple gate":

| Input | Output |
| :-: | :-: |
| `0` | `0` (LED off) |
| `1` | `1` (LED on) |

![Battery, resistors, transistor and LED: input 1 turns the LED on](./images/02_transistor_led_circuit.png)

---

## 2. Basic Logic Gates (`01:03`)

### Inverter (`NOT` gate)
Rearranging the LED in the circuit inverts the behaviour: with input `0` the LED is **on** (output `1`); with input `1` the LED turns **off** (output `0`). This is an **inverter** or **NOT gate**. (The video points to a Twitter clip and a Ben Eater video for a real-component demo.)

![NOT gate: input 1 gives output 0, with its truth table](./images/03_not_gate_inverter.png)

### `AND` gate (transistors in series)
With two transistors **in series**, the output is `1` only when **both** transistors conduct, i.e. both inputs are `1`. If either input is `0`, the path is broken and the output is `0`.

![Two transistors in series: inputs 1 and 1 give output 1](./images/04_transistors_in_series_and.png)

The circuit is abstracted into a white box, the **AND gate**: it outputs `1` **if and only if** both inputs are `1`, otherwise `0`.

![AND gate box with truth table](./images/05_and_gate_truth_table.png)

### `OR` gate (transistors in parallel)
In parallel, current has two paths, so **any one** conducting transistor is enough: no need to set both inputs to `1`.

![Two transistors in parallel with both inputs 1: output 1 (either one alone is enough)](./images/06_transistors_in_parallel_or.png)

The **OR gate** outputs `0` **if and only if** both inputs are `0`, otherwise `1`.

![OR gate box with truth table](./images/07_or_gate_truth_table.png)

---

## 3. Logic Gate Abstraction & `XOR` (`02:34`)

Logic gates are so fundamental that each gets a dedicated **symbol** instead of a box. Since inputs and outputs are electrical signals, the output of one gate can feed the input of another, so gates can be **combined** into more complex behaviour.

![Symbols for OR, AND and NOT gates](./images/08_gate_symbols.png)

Combining two `AND` gates, two `NOT` gates and one `OR` gate gives the **`XOR` gate** (also very important in computer science, so it too has its own symbol):

- Outputs `1` when the inputs **differ**.
- Outputs `0` when they are the **same**.

![XOR built from AND, NOT and OR gates, with its truth table](./images/09_xor_from_gates.png)

The point of abstraction: the circuit is still ultimately transistors, but it is much simpler to reason about in gates.

---

## 4. Building a Simple Adder (`04:58`)

Binary addition works like decimal addition: `0+0=0`, `0+1=1`, `1+0=1`, `1+1=2`. The value `2` does not fit in one binary digit, so the addition has **overflowed** and needs an extra bit. The wanted circuit takes two inputs and produces two outputs, **Sum** and **Carry**:

| `x` | `y` | `Carry` | `Sum` |
| :-: | :-: | :-: | :-: |
| `0` | `0` | `0` | `0` |
| `0` | `1` | `0` | `1` |
| `1` | `0` | `0` | `1` |
| `1` | `1` | `1` | `0` |

![Adder black box with x, y, Sum, Carry and its truth table](./images/10_adder_sum_carry_table.png)

- **Sum:** `0` when inputs are the same, `1` when they differ = **`XOR`**.
- **Carry:** `1` only when both inputs are `1` = **`AND`**.

An `XOR` plus an `AND` can add two single-digit binary numbers.

![Half adder: XOR gives Sum, AND gives Carry, with its truth table](./images/11_half_adder.png)

---

## 5. Full Adders & Multi-Digit Math (`07:07`)

Multi-digit addition (the video uses `101 + 111`) needs one adder per column. It works for the first column, but the second column must also include the carry from the previous one. The adder has only two inputs, so the carry is ignored and it is therefore called a **half adder**.

![101 + 111 with half adders: the second column has a "?" for the missing carry](./images/12_half_adder_chain_carry_problem.png)

The half-adder chain gives the wrong result; the video shows `1100 ≠ 1010` (correct: `101 + 111 = 1100`, i.e. 5 + 7 = 12).

![Expected 1100 is not equal to the half-adder result 1010](./images/13_half_adder_wrong_result.png)

A **Full Adder** handles the two bits being added **and** the carry from the previous addition, i.e. it adds three single-digit numbers: inputs `x`, `y`, `C_in`; outputs `C_out`, `Sum`. Its truth table has 8 rows:

![Full adder circuit and its 8-row truth table (C_in, x, y -> C_out, Sum)](./images/14_full_adder_truth_table.png)

To add numbers in one go, wire each Full Adder's **carry output to the next one's carry input**. Adding `n`-digit numbers takes `n` Full Adders, e.g. **eight** for two 8-bit numbers.

![Eight full adders chained: 01111100 + 10101010 = 1 0010 0110](./images/15_eight_full_adders_chained.png)

(Check: `124 + 170 = 294 = 100100110`, which needs 9 bits.)

Values are electrical signals, and electricity moves at incredible speed, so once the inputs change the output changes almost instantly: this makes transistors ideal. Gates can also be built from relays, 3D-printed parts, marbles or water, but none matches the speed and compactness of transistors.

---

## 6. 8-Bit Adders, Overflow & Subtractors (`08:52`)

Everything is packaged into an **8-bit Adder**:

- **Inputs:** two 8-bit numbers `A` and `B`.
- **Outputs:** the 8-bit `Sum` and an **Overflow** signal, which is the carry-out of the last Full Adder inside.
- **Why Overflow matters:** it tells whether the storage used is enough for the result. If two one-byte inputs produce a result that does not fit and it is stored in one byte, information is lost and the value is wrong; watching Overflow shows an extra byte is needed. Ignoring overflows can cause undefined behaviour, sometimes with severe consequences, like a rocket accident in 1996 (shown in the video; the Ariane 5 name is not said, *not in the video*).

![8-bit adder with 255 + 1: Sum bits all 0 and Overflow = 1](./images/16_eight_bit_adder_overflow.png)

![255 + 1 = 256, shown as 0000000100000000: it does not fit in 8 bits (needs 9)](./images/17_255_plus_1_needs_nine_bits.png)

Higher levels of abstraction:

- **Incrementer:** an adder with the second input always set to `1` (seven pins to ground, last pin to +5 V = `00000001`).
- **Full subtractor → 8-bit subtractor** (the shown component set also includes an 8-bit decrementer), and "from there we could keep going".

![8-bit adder used as an incrementer: second input wired to 00000001](./images/18_incrementer_second_input_one.png)

Inside the CPU a component houses all these circuits (the video calls it a "mysterious component" for now). The open question: when the CPU reads an instruction, how does it pick the right circuit (add vs subtract, or something not arithmetic at all)? The answer needs **binary decoders**.

---

## 7. Binary Decoders & Instructions (`10:49`)

For every input combination of the decoder circuit, one specific output activates while all others deactivate. The circuit receives the binary number of the **position** of the output to activate. A decoder with 2 inputs controls 4 outputs; **3 inputs → 8**; **4 inputs → 16**, and so on. This makes it possible to build circuits that **select among multiple options**.

![2-to-4 binary decoder: x=1, y=0 (binary 10) activates Output_2](./images/19_binary_decoder_two_inputs.png)

![Decoder block with 4 inputs and 16 outputs; exactly one output is 1](./images/20_binary_decoder_four_inputs.png)

### From Assembly to Hardware
Assembly is a human-friendly form of **machine code** (ones and zeros). The example architecture compiles to:

| Assembly | Machine code |
| :-- | :-: |
| `LOAD [a] R0` | `01 00 01 01` |
| `LOAD [b] R1` | `01 01 01 10` |
| `ADD R0 R1` | `00 00 00 01` |
| `SUB R0 R1` | `00 01 00 01` |
| `STORE R0 [a]` | `10 00 01 01` |
| `LOAD [c] R0` | `01 00 11 01` |
| `DEC R0` | `00 11 00 00` |

![Assembly instructions and their machine code](./images/21_assembly_to_machine_code.png)

- **First two bits `00`:** the instruction is an **arithmetic operation**, detected with `NOR` gates. Anything else (load, store, ...) is "something else", not covered in this video.

![NOR gates on the first two bits: 00 = Arithmetic Operation, otherwise Something Else](./images/22_nor_gates_detect_arithmetic.png)

- **Third and fourth bits:** the type of arithmetic operation, the **opcode**. `00` = addition, `01` = subtraction, "and so forth" (the screen also shows `11` for `DEC`). Each opcode maps to one and only one operation.

![Opcode column (third and fourth bits): ADD 00, SUB 01, DEC 11](./images/23_opcode_bits.png)

When the CPU decides the instruction is arithmetic, the component gets the opcode and internally connects those two bits to a **decoder**. The simple approach: all circuits receive the inputs and produce outputs, but the decoder outputs are wired so **only the selected operation's output passes through**. (More efficient ways exist; the video favours simplicity.)

![Opcode 11 in the instruction register drives the decoder; only DEC's output passes](./images/24_decoder_selects_operation.png)

(On-screen quirk: the register shows `00 11 00 01` while `DEC R0` is `00 11 00 00` in the table; the opcode `11` is what matters.)

---

## 8. Arithmetic Logic Unit (ALU) Overview (`13:27`)

The component is boxed into a rudimentary and somewhat incomplete **Arithmetic Logic Unit (ALU)** (covered in more detail in a future episode on how CPUs execute instructions). It takes input values and an **opcode** saying which operation to perform on them, and produces:

- the **Result**, and
- extra status information: whether the result is **negative**, **zero**, or has **overflowed**.

![ALU: Operand_1, Operand_2, OPCODE in; Result and NEGATIVE?/ZERO?/OVERFLOW? out](./images/25_alu_overview.png)

The video ends by noting it skipped an important concept, **memory**, which is a topic for a future video.

---

## Gotchas & Common Mistakes

- **Half adder vs full adder:** a half adder ignores the previous column's carry, so chaining half adders gives wrong results (`101 + 111` gave `1010` instead of `1100`).
- **Ignoring Overflow:** a result that needs a 9th bit stored in one byte loses information and gives an incorrect value; watch the Overflow output.
- **Decoder exclusivity:** exactly one decoder output is `1`; all others are `0`.
- **Series vs parallel:** series = AND (all must conduct), parallel = OR (one is enough).
- **No memory yet:** the circuits here compute outputs from their inputs; the video says memory is a topic for a future video.

## Practice / Next Steps

1. **Truth-table drill:** write the 8-row full adder truth table (`C_in`, `x`, `y` → `C_out`, `Sum`) and check it against the video's table. As an extra (*not in the video*), build it from two half adders and an `OR` gate.
2. **Trace an 8-bit overflow:** add `11111111` (255) + `00000001` (1) through 8 Full Adders and confirm `Sum = 00000000` with `Overflow = 1` (the video's frame).
3. **Design a 3-to-8 decoder:** sketch how 3 input bits and `NOT`/`AND` gates activate exactly one of 8 outputs (the 2-to-4 circuit in the video is the template).
