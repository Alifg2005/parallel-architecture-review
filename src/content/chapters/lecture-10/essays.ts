import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l10-e01',
    style: 'compare-contrast',
    prompt: 'Describe the four types of parallelism (bit-level, instruction-level, task and data-level), giving an example of each.',
    keyConcepts: ['Word size', '8-bit vs 16-bit addition', 'Pipelining / superscalar / out-of-order', 'Different tasks concurrently', 'Same operation on different data'],
    modelAnswer: [
      '**Bit-level parallelism** processes more bits per operation by increasing the processor word size. An 8-bit processor needs two instructions to add two 16-bit integers (low byte, then high byte with carry), while a 16-bit processor needs one.',
      '**Instruction-level parallelism** keeps several instructions in progress at once inside the CPU, using pipelining (fetch, decode, execute, memory access and write-back of different instructions overlap), superscalar issue and out-of-order execution of independent instructions.',
      '**Task parallelism** runs different tasks or functions concurrently on different processing units, for example two threads each computing a different statistic on the same array, written with OpenMP `sections`.',
      '**Data-level parallelism** applies the same operation to different pieces of data at once, for example two threads each summing half of an array, or `parallel for` scaling every element.',
    ],
    whyItMatters: 'Classifying parallelism tells you which tool exploits it: hardware design for bit-level and ILP, and threads for task and data parallelism.',
    structure: ['Bit-level', 'Instruction-level', 'Task', 'Data', 'Optional one-line comparison'],
  },
  {
    id: 'l10-e02',
    style: 'discuss',
    prompt: 'Discuss the relationship between instruction-level parallelism and OpenMP. Does OpenMP exploit ILP directly? Why does hardware still matter to an OpenMP programmer?',
    keyConcepts: ['ILP is inside each core', 'Pipeline stages', 'OpenMP creates threads across cores', 'Task and data parallelism', 'Keeping cores and pipelines busy', 'Homogeneous / heterogeneous, sockets'],
    modelAnswer: [
      'ILP is a low-level feature of each core: the pipeline overlaps the stages of consecutive instructions, and superscalar or out-of-order hardware runs independent instructions together. It happens automatically, without any directive.',
      'OpenMP does **not** control ILP directly. Directives such as `#pragma omp parallel for` create threads and spread work across **multiple cores**, which exploits task-level and data-level parallelism. Inside each core, that thread\'s instructions still benefit from ILP.',
      'Hardware matters because good OpenMP code divides work to match the machine: enough threads for the available cores, whether the chip is homogeneous or heterogeneous, single-socket or multi-socket, and evenly sized work so that no core, and so no pipeline, sits idle. The aim is to keep every core busy.',
    ],
    whyItMatters: 'Confusing ILP with thread-level parallelism leads to wrong expectations about what a directive can speed up.',
  },
  {
    id: 'l10-e03',
    style: 'compare-contrast',
    prompt: 'Compare task parallelism and data parallelism, and show how each is expressed in OpenMP.',
    keyConcepts: ['Different work vs same work', 'sections / section', 'parallel for', 'Splitting an array between cores', 'Different statistics on one array'],
    modelAnswer: [
      '**Task parallelism** divides a program into different functional blocks that run at the same time. In OpenMP, `#pragma omp parallel sections` contains several `#pragma omp section` blocks, for example one computing the mean of an array and another its range, each run by a different thread.',
      '**Data parallelism** applies the same operation to different parts of the data. In OpenMP, `#pragma omp parallel for` gives each thread a share of the iterations, for example doubling every element of an array, or two threads each summing half of it.',
      'Task parallelism is limited by the number of distinct tasks, which is often small. Data parallelism scales with the size of the data, which is why it dominates vector and matrix computations.',
    ],
    whyItMatters: 'Choosing between `sections` and `parallel for` starts with recognising which kind of parallelism the problem has.',
  },
  {
    id: 'l10-e04',
    style: 'discuss',
    prompt: 'Why is scheduling considered a hard problem, and what practical approach follows from this? Relate static, dynamic and self-scheduling to OpenMP.',
    keyConcepts: ['Assigning tasks to processors', 'NP-hard', 'Explosive worst-case time', 'Good-enough solutions quickly', 'Static before run, dynamic during run', 'Self-scheduling'],
    modelAnswer: [
      'Scheduling assigns tasks to processors in a particular order or at particular times. Almost any version of this problem is **NP-hard**: the worst-case time to find an optimal schedule grows so quickly (for example, doubling with each extra task) that even modest problems cannot be solved exactly in reasonable time.',
      'The practical approach is to stop seeking perfect schedules and use methods that **quickly** produce schedules that are **reasonably good most of the time**.',
      '**Static** scheduling decides the assignment before the tasks run, which is OpenMP `schedule(static)`. **Dynamic** scheduling decides during execution, which is `schedule(dynamic)`. In **self-scheduling**, the processors themselves pick their next piece of work, as threads do when they fetch chunks under `dynamic` and `guided`.',
    ],
    whyItMatters: 'It explains why OpenMP offers simple heuristic schedules rather than an optimal scheduler, and why the programmer must choose one.',
  },
  {
    id: 'l10-e05',
    style: 'advantages-limitations',
    prompt: 'Compare static, dynamic and guided loop scheduling in terms of overhead, workload balance and best use. Include default chunk sizes.',
    keyConcepts: ['Static: low overhead, imbalance risk', 'Dynamic: higher overhead, good balance', 'Guided: shrinking chunks, moderate overhead', 'Uniform vs variable work', 'Defaults: N/threads, 1, minimum 1'],
    modelAnswer: [
      '**Static:** the iterations are divided before the loop, by default into one block of about ⌈iterations ÷ threads⌉ per thread. Overhead is minimal, but if iteration costs differ, some threads finish early and wait. It is best for uniform work.',
      '**Dynamic:** threads take chunks from a shared work queue as they become free, with a default chunk of 1. Load balance is good even for unpredictable work, but every visit to the queue costs synchronisation, so small chunks raise overhead.',
      '**Guided:** chunks start large, at about remaining iterations ÷ threads, and shrink as work runs out. The chunk value is the minimum, by default 1. This gives fewer queue visits than small dynamic chunks while still balancing the end of the loop. It suits work that is heavy at first and lighter later, but the distribution is harder to predict.',
      'The choice is a trade-off between overhead and balance: static for uniform loops, dynamic for irregular ones, and guided in between.',
    ],
    whyItMatters: 'Picking the schedule is the main tuning knob for a correct OpenMP loop, and the defaults explain behaviour you will see in practice.',
    structure: ['Static', 'Dynamic', 'Guided', 'Defaults', 'Decision rule'],
  },
  {
    id: 'l10-e06',
    style: 'trace-code',
    prompt: 'With 4 threads, which thread runs each iteration and in what order are the lines printed? What changes if the chunk size is 8 instead of 2?',
    code: `omp_set_num_threads(4);
#pragma omp parallel for schedule(static, 2) ordered
for (int i = 0; i < 8; i++) {
    int tid = omp_get_thread_num();
    #pragma omp ordered
    printf("Thread <%d> executing %d\\n", tid, i);
}`,
    keyConcepts: ['Chunks of 2 round-robin', 'T0 0–1 … T3 6–7', 'ordered prints in iteration order', 'Chunk 8 = single chunk', 'One busy thread'],
    modelAnswer: [
      'With `static, 2` the eight iterations form four chunks of two, dealt in thread order: thread 0 runs 0 and 1, thread 1 runs 2 and 3, thread 2 runs 4 and 5, and thread 3 runs 6 and 7.',
      'The `ordered` clause and the `#pragma omp ordered` block force the printing to happen in iteration order, so the output lists iterations 0 to 7 in sequence, each with its thread number.',
      'With `schedule(static, 8)` there is only **one** chunk of 8 iterations, so thread 0 executes all of them and the other threads have nothing to do. A chunk size equal to the loop length removes the parallelism, and the same is true for `dynamic, 8` and `guided, 8`.',
    ],
    whyItMatters: 'Working out the mapping by hand shows exactly how the chunk size controls the distribution of work.',
  },
  {
    id: 'l10-e07',
    style: 'trace-code',
    prompt: 'A program times the same array sum under `schedule(static, 100000)`, `schedule(dynamic, 100000)` and `schedule(guided, 100000)`. Explain what it measures, a common mistake in writing such a benchmark, and what results you would expect.',
    keyConcepts: ['Uniform workload (all 1s)', 'reduction(+:sum)', 'omp_get_wtime', 'Reset the accumulator', 'Static expected fastest for uniform work'],
    modelAnswer: [
      'The array holds one million elements, all set to 1, so every iteration does identical work. Each run uses `parallel for … reduction(+:sum)` and is timed with `omp_get_wtime()`. Because only the schedule changes, the time differences reflect **scheduling overhead**.',
      'A common mistake is to reuse `sum` without resetting it to 0 before each timed loop. The timings would still be measured, but the printed sums would accumulate (1,000,000, then 2,000,000, then 3,000,000) and look wrong. Allocating a million-element local array can also overflow the stack, so it should be static or global.',
      'For this uniform workload, static should be as fast as or faster than dynamic and guided, because it hands out work once with no queue traffic. With large chunks of 100,000, the differences will be small. Dynamic and guided would win only if iteration costs varied.',
    ],
    whyItMatters: 'Benchmarks are only meaningful when the workload and the measurement are controlled, and reading one critically is as important as writing one.',
  },
  {
    id: 'l10-e08',
    style: 'trace-execution',
    prompt: 'Give the exact lines this loop prints, in order, and say how many iterations each thread executes.',
    code: `omp_set_num_threads(3);
#pragma omp parallel for schedule(static, 3) ordered
for (int i = 0; i < 10; i++) {
    int tid = omp_get_thread_num();
    #pragma omp ordered
    printf("Thread <%d> executing %d\\n", tid, i);
}`,
    codeLanguage: 'c',
    assumptions: ['The team really has 3 threads.'],
    keyConcepts: ['Chunks of 3, round-robin', 'Wrap-around chunk {9}', 'ordered forces iteration order', 'Unequal work per thread'],
    modelAnswer: [
      'Chunks: {0,1,2} → T0, {3,4,5} → T1, {6,7,8} → T2, then {9} wraps around to T0.',
      'Because the printing is inside an `ordered` block, the lines appear in iteration order: `Thread <0> executing 0`, `<0> 1`, `<0> 2`, `<1> 3`, `<1> 4`, `<1> 5`, `<2> 6`, `<2> 7`, `<2> 8`, `<0> 9`.',
      'T0 executes 4 iterations, and T1 and T2 execute 3 each.',
    ],
    whyItMatters: 'Combining a static schedule with `ordered` gives completely predictable output, which is a good way to check your understanding of chunk assignment.',
  },
  {
    id: 'l10-e09',
    style: 'complete-code',
    prompt: 'Complete the directives so that the two independent statistics are computed at the same time by different threads. What kind of parallelism is this?',
    code: `double mean, max;

#pragma omp /* (1) */
{
    /* (2) */
    compute_mean(data, n, &mean);

    /* (3) */
    compute_max(data, n, &max);
}
printf("mean = %f, max = %f\\n", mean, max);`,
    codeLanguage: 'c',
    keyConcepts: ['parallel sections', 'One #pragma omp section per task', 'Task parallelism', 'Implicit barrier before printing'],
    modelAnswer: [
      '**(1)** `parallel sections` creates a team and declares a block of independent sections.',
      '**(2)** and **(3)** `#pragma omp section`. Each marks one task, which can be run by a different thread.',
      'This is **task parallelism**: the threads perform **different** operations (mean and maximum) on the same data. The sections construct ends with an implicit barrier, so both results are ready before the `printf`.',
      'It scales only to the number of distinct tasks (two here). Splitting a single operation across the elements would be data parallelism instead.',
    ],
    whyItMatters: 'Recognising task parallelism and expressing it with `sections` complements the data parallelism of `parallel for`.',
  },
  {
    id: 'l10-e10',
    style: 'compare-code',
    prompt: 'In this loop, iteration i costs about i units of work (the cost grows linearly). Compare the two versions on 4 threads: which balances the work better, and what does each cost in overhead?',
    code: `// Version A
#pragma omp parallel for schedule(static)
for (int i = 0; i < N; i++)
    work(i);          // cost grows with i

// Version B
#pragma omp parallel for schedule(dynamic, 1)
for (int i = 0; i < N; i++)
    work(i);`,
    codeLanguage: 'c',
    assumptions: ['N is large (for example 10,000) and work(i) takes time proportional to i.'],
    keyConcepts: ['Static gives contiguous blocks', 'Last block is the heaviest', 'Imbalance', 'Dynamic balances on demand', 'Per-chunk overhead', 'Middle ground: larger chunk or guided'],
    modelAnswer: [
      '**Version A (static):** each thread gets one contiguous quarter of the iterations. The last quarter holds the most expensive iterations, so the last thread has far more work. Its block costs about 7 times as much as the first thread\'s. The other threads finish early and wait at the implied barrier. Overhead is minimal, but **load imbalance** dominates.',
      '**Version B (dynamic, 1):** threads take one iteration at a time as they become free, so the total work evens out. The cost is a request to the shared work queue for **every** iteration, which is the highest scheduling overhead.',
      'Version B balances far better and is usually faster for this uneven loop, as long as each `work(i)` is large compared with the cost of fetching a chunk. A larger dynamic chunk (for example `dynamic, 16`) or `guided` keeps most of the balance with less overhead.',
    ],
    whyItMatters: 'Matching the schedule to how iteration costs vary is the main tuning decision for an OpenMP loop.',
  },
];
