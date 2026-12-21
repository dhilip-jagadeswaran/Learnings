# Threads On Multicore Systems

- **Video:** [Threads On Multicore Systems](https://www.youtube.com/watch?v=5sw9XJokAqw)
- **Channel:** Core Dumped (`@CoreDumpped`)
- **Duration:** 11m 27s
- **Topics:** Concurrency, Parallelism, Multi-Core Processors, OS Thread Scheduling, Data Parallelism, Task Parallelism

---

## TL;DR

- **Concurrency vs. Parallelism:** Concurrency means structuring a system so multiple tasks can make progress (e.g., via fast CPU interleaving on a single core), whereas parallelism means executing multiple tasks *truly simultaneously* on separate hardware cores.
- **Threads Enable Automatic Scaling:** Modern OSes treat threads (not processes) as the basic unit of execution; declaring concurrent tasks as threads lets the OS interleave them on one core or distribute them across multiple cores without recompiling for a specific core count.
- **Core Limits & Fairness:** On an $N$-core system, at most $N$ threads can execute in parallel at any instant, and your app's threads still compete with threads from all other running processes because the OS enforces fair CPU distribution.
- **Data Parallelism:** Splits a dataset into subsets across cores and runs the *same* operation on each subset (e.g., checking prime numbers across 4 slices of an array).
- **Task Parallelism:** Distributes *different* operations across cores, which may operate on the same dataset (e.g., `min`, `max`, `mean`, and `contains(101)` on an array) or on different data.

---

## 1. Concurrency Explained `[00:31]`

When multiple processes exist on a system with only a single CPU, the operating system creates the illusion that all of them run simultaneously by rapidly alternating CPU access between them.

![Multiple processes sharing a single CPU via the operating system](./images/01_os_processes_single_cpu.png)

Inside a single program, threads are useful for two main reasons:
1. **Preventing short tasks from waiting on long tasks:** If one task takes a long time and another takes only a few milliseconds, concurrency ensures the shorter task can start and finish without waiting for the long task to complete.
2. **Eliminating idle CPU time during I/O:** When a task waits on an I/O resource (such as reading a file or waiting for a network response), it cannot use the CPU. Instead of leaving the CPU idle, the OS schedules another ready task.

![Timeline with a long Task 1 and a short Task 2](./images/02_concurrency_timeline.png)

Threads are simply a way to tell the OS that multiple tasks within the same process can run concurrently.

![Processes containing multiple threads scheduled by the OS onto a CPU](./images/03_threads_in_processes.png)

For example, an email client must simultaneously:
- Render the user interface on screen
- Listen for user keystrokes
- Upload an attachment (e.g., a photo from the filesystem)
- Perform grammar checking
- Monitor for incoming emails

None of these tasks should block the others to maintain a responsive user experience.

![Email client UI performing UI rendering, attachment upload, and other tasks concurrently](./images/04_email_client_concurrency.png)

---

## 2. Challenges and Solutions `[01:54]`

If the number of concurrent tasks grows too large, even rapid CPU context-switching cannot keep the system feeling smooth—each task waits too long between turns to regain CPU access.

Three possible solutions exist:
1. **Make the CPU faster:** If the CPU executes more work per unit of time, tasks regain access sooner. However, adding even more tasks eventually brings back the same bottleneck, and increasing single-core CPU clock speeds has become increasingly difficult over the last decade.
2. **Smarter CPU scheduling:** Schedule CPU access more cleverly (a complex topic covered separately).
3. **Add more processors (brute force):** If one processor cannot keep up with the workload, add more processing units.

---

## 3. Adding More Processors `[03:04]`

Adding processing capacity can be achieved in three ways:
- **Multiple physical CPUs:** Adding multiple CPU sockets to the same motherboard.
- **Multi-core processors:** Integrating multiple independent processing units (cores) inside a single CPU package/chip.
- **Hybrid:** Combining multiple multi-core chips on the same motherboard (less common in consumer machines).

> **Terminology note:** "CPU" often refers to the whole chip/package, while each **core** inside the package acts as an independent processing unit (essentially its own CPU) that shares some components, such as cache, with other cores. To the operating system, each core appears as a separate processor.

---

## 4. Concurrency vs. Parallelism `[04:56]`

Consider an application with 8 threads:
- **Single-core system:** Concurrency only means thread execution is *interleaved* over time, because one core executes only one thread at a time.
- **Multi-core system:** Multiple threads can run *at the exact same instant* because the OS assigns each thread to a separate core.

![Single-core interleaved concurrency (top) vs. multi-core parallel execution (bottom)](./images/05_concurrency_vs_parallelism.png)

Key distinction:
- **Concurrent system:** Supports more than one task by allowing all tasks to make progress.
- **Parallel system:** Performs more than one task truly simultaneously.

You can have **concurrency without parallelism** (single-core interleaving), while parallelism reduces reliance on the illusion of fast interleaving to keep multitasking smooth.

---

## 5. Threads on Multi-Core Systems `[05:37]`

Virtually all modern operating systems treat **threads** (rather than processes) as the basic unit of execution so that threads within a single process can take full advantage of multi-core parallelism.

![Four threads of one process mapped by the OS onto four cores](./images/06_threads_multicore_os.png)

As a programmer, you simply declare concurrent tasks using threads, and the OS handles the rest—interleaving threads if no extra core is free, or assigning one core per thread when cores are available. This makes programs portable without compiling for a specific core count:

```rust
fn main() {
    thread::spawn(do_task_1);
    thread::spawn(do_task_2);
    thread::spawn(do_task_3);

    do_task_4();

    wait_all_threads();
}
```

### Two Important Constraints
1. **The number of cores is fixed:** Spawning 1,000 threads does not run 1,000 tasks in parallel. On a system with $N$ cores, at most $N$ threads can execute in parallel at any given time.
2. **Threads compete for resources:** Even if you spawn exactly $N$ threads on an $N$-core machine, threads from other processes also need CPU time. Because the OS enforces fair CPU distribution across all threads, fewer than $N$ of your own threads may run in parallel at any moment.

![Fixed core count and OS fair-share resource competition across threads](./images/07_core_limits_and_fairness.png)

### Performance Benefit
Parallelism also improves raw performance: running tasks truly simultaneously significantly reduces total execution time ($T_p$) compared to sequential execution on a single core ($T_s$).

![Sequential execution time Ts compared with parallel execution time Tp](./images/08_sequential_vs_parallel_time.png)

---

## 6. Data Parallelism vs. Task Parallelism `[07:24]`

There are two primary patterns for parallelizing work across cores:

- **Data Parallelism:** Distributes subsets of the *same* data across multiple computing cores and performs the *same* operation on each core.
- **Task Parallelism:** Distributes *different tasks (threads)* across multiple computing cores, where each thread performs a unique operation. Threads in task parallelism may operate on the **same data** or on **different data**.

---

## 7. Data Parallelism Example: Finding Primes `[08:34]`

Suppose we have a large array of numbers and want to find all prime numbers in it. Checking whether one number is prime does **not** depend on checking any other number—each element can be evaluated independently.

On a 4-core processor, we can split the array into 4 equal subsets and assign one subset to each core. Every core runs the exact same primality check on its slice.

![Splitting an array into four equal subsets across four cores for data parallelism](./images/09_data_parallelism_primes.png)

### Why 4 Cores $\neq$ 4x Speedup
Splitting work across 4 cores does not automatically yield a 4x speedup. In the video's benchmark (averaged over 10 million runs), each core's subset took a different amount of time (`700ns`, `300ns`, `200ns`, `100ns` for cores 1-4). The video does not explain why; the speedup is therefore less than 4x (it is limited by the slowest core, 700ns).

![Per-core time for each of the four subsets: 700ns, 300ns, 200ns, 100ns](./images/10_data_parallelism_timings.png)

---

## 8. Task Parallelism Example: Array Analytics `[09:54]`

Now suppose we have the same array, but we want to compute four different metrics:
1. Lowest value (`arr.min()`)
2. Highest value (`arr.max()`)
3. Arithmetic mean (`arr.mean()`)
4. Whether the array contains `101` (`arr.contains(101)`)

Splitting the array into subsets does not make sense here because each operation needs to inspect the entire dataset. Instead, we assign each operation to a separate core—**task parallelism** operating on the **same data**:
- **Core 1:** `arr.min()` $\rightarrow$ `1`
- **Core 2:** `arr.max()` $\rightarrow$ `258`
- **Core 3:** `arr.mean()` $\rightarrow$ `85.59` (count = 32, sum = 2739; the animation briefly shows partial running totals such as count = 28, sum = 2219)
- **Core 4:** `arr.contains(101)` $\rightarrow$ `true`

![Final results of min, max, mean and contains(101) computed by four cores on the same array](./images/11_task_parallelism_array_ops.png)

Again, 4 cores will not make this exactly 4x faster, but running all four operations simultaneously instead of one after another on a single core significantly reduces total completion time.

---

## Gotchas & Common Mistakes

- **Confusing concurrency with parallelism:** Spawning threads on a single-core CPU gives concurrency (interleaving), not parallelism.
- **Over-spawning threads:** Creating 1,000 threads on an 8-core CPU does not give 1,000x parallelism; at most 8 threads run simultaneously, and extra threads add scheduling/context-switching overhead.
- **Assuming linear $N$-core speedup:** Even with $N$ cores, uneven work per slice (e.g., `700ns` vs `100ns`), OS fair-share scheduling with other processes, and synchronization overhead prevent a clean $N\times$ speedup.
- **Forgetting OS-wide contention:** Other background processes also have threads competing for the same $N$ cores.

---

## Practice / Next Steps

1. **Check your hardware core count:** Run `nproc` (Linux) or `sysctl -n hw.ncpu` (macOS) to see how many logical processors the OS sees, then inspect `lscpu` to distinguish physical cores from hardware threads.
2. **Benchmark Data Parallelism:** Write a small program in Python (`concurrent.futures`), Rust (`rayon` or `std::thread`), or C++ (`std::thread`) that counts primes in an array of 1,000,000 integers on 1 thread vs. `nproc` threads and compare the wall-clock time.
3. **Implement Task Parallelism:** Given an integer array, spawn 4 threads to compute `min`, `max`, `mean`, and `contains(101)` concurrently, join all 4 threads, and print the combined results.
