# How Computer Processors Run Conditions and Loops

- **Video:** [How computer processors run conditions and loops](https://www.youtube.com/watch?v=Ui6QyzcD3_E)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 17m 03s
- **Topics:** Fetch-Decode-Execute Cycle, Compilers & Executables, Memory Layout, Unconditional Jumps (`JMP`), ALU Status Flags (`O`, `Z`, `N`), Conditional Jumps (`JMP_OFW`, `JMP_ZRO`, `JMP_NEG`, `JMP_ABV`), `while` Loops, `if` Statements, TinyCPU emulator (tinycpu.com/coredumped)

---

## TL;DR

- **Programs are both instructions and data:** A compiler translates high-level code into binary machine instructions *and* embeds the runtime constants/variables needed in RAM, ending with a `HALT` instruction so the CPU does not execute data as code.
- **Unconditional `JMP` enables loops:** Executing `JMP <addr>` overwrites the **Address Register (Program Counter)** instead of incrementing it by `1`, causing the CPU to jump backward (or forward) to any instruction in memory.
- **ALU Flags capture comparison outcomes:** Every ALU arithmetic operation updates three 1-bit status flags—**Overflow (`O`)**, **Zero (`Z`)**, and **Negative (`N`)**—which record properties of the result.
- **Comparisons are just subtractions:** To compare two values (e.g., `a` vs `5`), the CPU computes `a - 5` using `SUB` and inspects the resulting flags (`N=1` means `a < 5`; `Z=1` means `a == 5`; `Z=0` and `N=0` means `a > 5`).
- **Conditional jumps build `while` and `if`:** Instructions like `JMP_NEG`, `JMP_ZRO`, and `JMP_ABV` jump only when the matching flag condition holds; combining a conditional jump with an unconditional jump yields `while` loops and `if` branches.

---

## 1. Introduction: Beyond Sequential Execution

The first ~20 s of the video previews the final programs, then a Brilliant sponsor slot appears (also at 4:57, skipped here). Computers execute instructions step by step, but useful programs cannot simply run top to bottom in a fixed sequence. They must **make decisions** (`if` statements) and **repeat steps** (loops, e.g. `while`)—the control-flow primitives that make computers general-purpose (the video defers Turing completeness to another episode: without these features computers would be extremely limited).

![Side-by-side comparison of an if statement and a while loop](./images/01_if_vs_while_intro.png)

---

## 2. Compilers, Executables, and CPU Instructions

Computers do not directly understand high-level programming languages. A **compiler** translates source code into an **executable file** containing binary machine code.

A common misconception is that an executable contains *only* CPU instructions. In reality, it also bundles the **data** (constants and variable storage) that the program needs at runtime. For example, compiling `let a = 20 + 100;` produces both the binary opcodes and the literal values `20` and `100`. When the program runs, the executable is loaded into **RAM**, from which the CPU reads and writes both instructions and data.

![Compiling let a = 20 + 100 into binary instructions and data](./images/02_compiled_code_and_data.png)

---

## 3. The Fetch–Decode–Execute Cycle

Running each instruction passes through three stages (followed by advancing the Program Counter):

1. **Fetch:** The CPU sends the value in the **Address Register** (also called the **Program Counter**) to RAM's address input and activates the **Read Enable** signal. RAM outputs the contents at that address, which are written into the CPU's **Instruction Register**.
2. **Decode:** The **Control Unit** reads the Instruction Register to interpret what operation must be performed and which registers/memory addresses are involved.
3. **Execute:** The Control Unit configures the datapath to carry out the operation (e.g., loading `20` from memory address `0101` into `R0`).
4. **Increment Program Counter:** After execution, the Control Unit increments the Address Register by `1` so the next Fetch retrieves the following instruction in sequence.

![CPU and RAM diagram during Fetch-Decode-Execute showing Instruction Register and Address Register](./images/03_fetch_decode_execute_cpu.png)

---

## 4. Executing Arithmetic & Storing Results

Consider the simple program `let a = 20 + 100;`. On this pedagogical 16-location RAM architecture, it compiles to four core instructions plus `HALT`, with data stored right after:

```text
0000  LOAD R0 0101    ; Load 20 from address 5 into R0
0001  LOAD R1 0110    ; Load 100 from address 6 into R1
0010  ADD R0 R1       ; R0 = R0 + R1 (result written back to first operand R0)
0011  STORE R0 0111   ; Write R0 to address 7 (variable a), activating Write Enable
0100  HALT            ; Stop execution so CPU does not treat data as instructions
0101  20              ; Constant 20
0110  100             ; Constant 100
```

- **Why `LOAD` before `ADD`?** The ALU operates on CPU registers (`R0`, `R1`), not directly on RAM values.
- **Why `STORE`?** Assigning a variable means persisting its value in RAM (using **Write Enable**) so it can be retrieved later.
- **Why `HALT`?** The CPU cannot inherently distinguish instructions from data in RAM; `HALT` prevents it from fetching `20` or `100` as if they were opcodes.

![Binary and assembly layout of let a = 20 + 100](./images/04_first_program_assembly.png)

---

## 5. Program Modification, Optimization, and Memory Layout

Suppose we extend the program with a second line:

```js
let a = 20 + 100;
let b = a + 1;
```

A naive translation would load `a` and `1` into registers, `ADD`, and `STORE`. We can optimize it in two ways:
1. **Use `INC R0`:** Instead of loading the constant `1` into a second register and using `ADD`, use the architecture's dedicated increment instruction (`INC R0`).
2. **Reuse register state:** Because `a` was just computed in `R0` and nothing overwrote `R0`, we can skip reloading `a` from RAM.

Adding instructions shifts where data sits in RAM, which would break the hardcoded `LOAD`/`STORE` addresses (the video first shows them as `????`). An old but good trick is to place **instructions at the beginning of memory** and **data at the end**. With only 16 RAM locations, the video's final layout is (modern architectures handle this differently, not covered):

```text
0000  LOAD R0 0111    ; Load 20
0001  LOAD R1 1000    ; Load 100
0010  ADD R0 R1       ; R0 = 120
0011  STR R0 1001     ; Store a
0100  INC R0          ; R0 = 121 (reuses R0, no extra LOAD needed)
0101  STR R0 1010     ; Store b
0110  HALT
0111  20
1000  100
1001  [a]
1010  [b]
```

![Optimized assembly and memory layout for two arithmetic statements](./images/05_optimized_memory_layout.png)

From here on the video uses a small program the author wrote (**TinyCPU**, [tinycpu.com/coredumped](https://tinycpu.com/coredumped)) that shows data in different formats; real hardware is still only `0`s and `1`s. Running the program shows how computers work: move data from memory to the CPU, manipulate it, store the result back, one instruction after another. The tool is not responsive: use it on a computer, not a phone.

![TinyCPU visualizer showing color-coded CPU registers, ALU, Control Unit, and RAM](./images/06_tinycpu_visualizer.png)

---

## 6. Implementing Infinite Loops with Unconditional `JMP`

Consider an infinite loop:

```js
let a = 0;
while (True) {
    a = a + 1;
}
```

Compiled with instructions at the top (`0000`–`0101`) and data at the bottom (`1110`–`1111`; `[a]` lives at `1110`, the constant `0` at `1111`):

```text
0000  LOAD R0 1111    ; Load initial 0
0001  STR R0 1110     ; Store into variable [a] at 1110
0010  INC R0          ; Loop body: a = a + 1 (a is already in R0)
0011  STR R0 1110     ; Update [a] in RAM
0100  JMP 0010        ; Jump back to INC R0 at 0010
0101  HALT            ; Never reached
...
1110  [a]
1111  0
```

### How `JMP` Works in Hardware
`JMP <addr>` is simple (it is similar to `LOAD`, but writes to the address register instead of a general-purpose register): instead of letting the Control Unit increment the **Address Register** by `1`, `JMP` **overwrites the Address Register** with `<addr>` (`0010`). On the next Fetch stage, the CPU fetches from `0010`, repeating the loop forever.

![Infinite while(True) loop compiled with JMP 0010](./images/07_infinite_loop_jmp.png)

---

## 7. ALU Status Flags (`O`, `Z`, `N`)

Unconditional `JMP` *always* jumps. To jump *only when a condition is met*, the CPU relies on **Flags**—1-bit registers set by the **ALU** whenever it performs an operation:

| Flag | Full Name | When Set (`1`) | Example |
| :--- | :--- | :--- | :--- |
| **`O`** | **Overflow Flag** | Result no longer fits in 1 byte (`> 255`) | In the infinite loop, incrementing `a = 255` gives `256 = 100000000` (9 bits), so `O` turns on |
| **`Z`** | **Zero Flag** | Result equals `0` | `12 - 12 = 0` (`LOAD R0` 12, `SUB R0 R0`, `STR R0`, `HALT`); the frame shows `O=0 Z=1 N=0` |
| **`N`** | **Negative Flag** | Result is negative (`< 0`) | Subtracting a larger number from a smaller one |

![The three 1-bit ALU flags Overflow (O), Zero (Z), Negative (N) after 12 - 12: only Z is on](./images/08_alu_flags_ozn.png)

---

## 8. Conditional Jump Instructions

The video asks you to study this slide, since the following examples use these instructions. Conditional jumps check the ALU flags and overwrite the Address Register **only if the flag condition is satisfied**; otherwise, they simply increment the Address Register by `1` like any normal instruction.

| Instruction | Meaning | Condition to Jump (`Address Register = XXXX`) | Otherwise |
| :--- | :--- | :--- | :--- |
| `JMP_OFW XXXX` | Jump Overflow | `O_FLAG` is `ON` | Increment Address Register by `1` |
| `JMP_ZRO XXXX` | Jump Zero | `Z_FLAG` is `ON` | Increment Address Register by `1` |
| `JMP_NEG XXXX` | Jump Negative | `N_FLAG` is `ON` | Increment Address Register by `1` |
| `JMP_ABV XXXX` | Jump Above | Neither `Z_FLAG` nor `N_FLAG` is `ON` | Increment Address Register by `1` |

![Reference slide for JMP_OFW, JMP_ZRO, JMP_NEG, and JMP_ABV](./images/09_conditional_jump_instructions.png)

---

## 9. Conditional `while` Loops & Comparisons via Subtraction

How does a CPU evaluate `a < 5`? **Comparing two numbers is performed by subtracting them** (`a - 5 = b`):

- If `b` is **negative** (`N_FLAG == 1`) → `a < 5`
- If `b` is **zero** (`Z_FLAG == 1`) → `a == 5`
- If `b` is **positive** (`Z_FLAG == 0` and `N_FLAG == 0`) → `a > 5`

![Comparison via subtraction: a - 5 = b yields negative, zero, or positive](./images/10_comparison_via_subtraction.png)

Using `SUB` + `JMP_NEG`, we can compile a conditional `while` loop:

```js
let a = 0;
while (a < 5) {
    a = a + 1;
}
```

```text
0000  LOAD R0 1111    ; Load 0 into R0
0001  STR R0 1101     ; Store initial a = 0 at [a] (1101)
0010  LOAD R1 1110    ; Load constant 5 into R1
0011  SUB R0 R1       ; Compute a - 5 (sets N_FLAG if a < 5)
0100  JMP_NEG 0110    ; If a < 5 (N_FLAG == 1), jump to loop body at 0110
0101  JMP 1010        ; Otherwise, exit loop -> jump to HALT at 1010
0110  LOAD R0 1101    ; Reload a (since SUB overwrote R0 with a - 5!)
0111  INC R0          ; a = a + 1
1000  STR R0 1101     ; Store updated a
1001  JMP 0011        ; Jump back to SUB R0 R1 to re-check condition
1010  HALT            ; Program end
...
1101  [a]             ; Variable a
1110  5               ; Constant 5
1111  0               ; Constant 0
```

Notice why `0110 LOAD R0 1101` is required inside the loop body: `SUB R0 R1` overwrote `R0` with the difference `a - 5`, so `a` must be reloaded from RAM before incrementing! Once `a` reaches `5`, `5 - 5 = 0` sets `Z_FLAG` (not `N_FLAG`), so `JMP_NEG` falls through to `JMP 1010` (`HALT`). `JMP 1001`/`JMP 0011` returns to the `SUB` (not the top) because the condition must be re-checked before every iteration.

![Complete while(a < 5) program compiled to assembly with control-flow arrows](./images/11_while_loop_assembly.png)

---

## 10. `if` Statements & Other Comparisons

An `if` statement uses the **exact same comparison pattern** as a `while` loop, except there is **no backward `JMP`** at the end of the block—execution simply continues forward (to `HALT` or subsequent code):

```js
let a = 6;
if (a < 5) {
    a = a + 1;
}
```

The video's slide shows this program with the same layout as the `while` one:

```text
0000  LOAD R0 1111
0001  STR R0 1101     ; Store into [a]
0010  LOAD R1 1110
0011  SUB R0 R1       ; Compute a - 5
0100  JMP_NEG 0110    ; If a < 5, enter if-block at 0110
0101  JMP 1001        ; Otherwise skip if-block -> jump to HALT at 1001
0110  LOAD R0 1101    ; Reload a
0111  INC R0          ; a = a + 1
1000  STR R0 1101     ; Store updated a
1001  HALT            ; End (no backward JMP)
1101  [a]
1110  6               ; as drawn in the video
1111  0
```

Video slip: the slide only changed the data from `5` to `6` at `1110` for `let a = 6`. Correct data would be `6` at `1111` (loaded into `R0`) and `5` at `1110` (loaded into `R1`). With `a = 6`, `6 - 5 > 0` so the block is skipped. If the condition is met, the inner block runs; if not, the conditional jump fails and the CPU executes the next instruction (`JMP 1001`), skipping the block.

For other comparison operators, only the conditional jump opcode changes:
- **`a == 5`:** Use `SUB R0 R1` followed by `JMP_ZRO` (jumps when `Z_FLAG == 1`); the video's slide then shows `JMP_ZRO 0110`.
- **`a > 5`:** Use `SUB R0 R1` followed by `JMP_ABV` (jumps when neither `Z_FLAG` nor `N_FLAG` is set); the slide shows `JMP_ABV 0110`.

The video closes by saying the instruction set is invented for the video (descriptive names for beginners), and that CPU scheduling and threading videos are coming.

![if(a < 5) compiled to assembly without a backward jump](./images/12_if_statement_assembly.png)

---

## Gotchas & Common Mistakes

1. **Forgetting that `SUB R0 R1` overwrites `R0`:** Because `SUB` writes the difference back into the first operand (`R0`), you must reload `a` from RAM (`LOAD R0 1101`) inside the loop/if body before incrementing `a`. (Real ISAs often provide a `CMP` instruction that subtracts and updates flags *without* overwriting `R0` (not in the video).)
2. **Omitting `HALT`:** Without `HALT`, the CPU keeps incrementing the Program Counter and tries to decode data bytes (`20`, `100`, `5`) as instructions.
3. **Hardcoding addresses before finalizing code size:** Adding or removing instructions shifts data addresses if data is placed right after code. Placing data at the end of RAM avoids shifting data addresses during development.
4. **Pedagogical ISA note:** The instruction names here (`LOAD`, `STR`, `JMP_NEG`, `JMP_ABV`, etc.) are a custom, beginner-friendly instruction set created for TinyCPU rather than x86/ARM/RISC-V syntax—though the underlying mechanism (PC overwrite + ALU flags) is the same idea in real CPUs (not in the video).

---

## Practice / Next Steps

1. **Trace on TinyCPU:** Open [tinycpu.com/coredumped](https://tinycpu.com/coredumped) and step through the `while (a < 5)` program instruction by instruction, watching `R0`, `R1`, the Address Register, and the `O`/`Z`/`N` flags change.
2. **Implement `if (a == 5)` and `if (a > 5)`:** Modify the `if` assembly program to use `JMP_ZRO` and `JMP_ABV` respectively, and verify both true and false branches.
3. **Build a countdown loop:** Write a TinyCPU assembly program for `let a = 5; while (a > 0) { a = a - 1; }` using `DEC` (or `SUB`) and `JMP_ABV` or `JMP_ZRO`.
