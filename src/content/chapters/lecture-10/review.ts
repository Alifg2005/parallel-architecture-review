import type { ReviewSection } from '../../schema';

export const sections: ReviewSection[] = [
  {
    id: 'types-of-parallelism',
    title: 'Four types of parallelism',
    blocks: [
      {
        type: 'definitions',
        items: [
          { term: 'Bit', definition: 'The smallest unit of data: 0 or 1.' },
          { term: 'Processor word size', definition: 'How many bits a processor handles at once, commonly 8, 16, 32 or 64.' },
        ],
      },
      {
        type: 'table',
        columns: ['Type', 'What runs in parallel', 'Where it lives'],
        rows: [
          ['1. Bit-level', 'Many bits of data in one operation, depending on the word size', 'Processor design (wider words)'],
          ['2. Instruction-level (ILP)', 'Several instructions in flight at once inside the CPU', 'Pipelines, superscalar and out-of-order hardware'],
          ['3. Task', 'Different tasks or functions executed concurrently on different units', 'Threads doing different work (e.g. OpenMP `sections`)'],
          ['4. Data-level (DLP)', 'The same operation applied concurrently to different pieces of data', 'Threads splitting data (e.g. `parallel for`)'],
        ],
      },
      {
        type: 'callout',
        tone: 'example',
        title: 'Bit-level parallelism',
        text: 'An 8-bit processor adding two 16-bit integers must add the low 8 bits, then the high 8 bits with the carry: **two instructions**. A 16-bit processor does it in **one**. Wider words reduce the number of instructions needed for large data, and bit-level parallelism is increased by increasing the word size.',
      },
    ],
  },
  {
    id: 'ilp-and-hardware',
    title: 'Instruction-level parallelism and why hardware matters',
    blocks: [
      {
        type: 'paragraph',
        text: '**ILP** keeps several instructions in progress at the same time inside one CPU. Hardware limits and dependencies prevent every instruction from finishing in one cycle, so modern processors **reorder and group independent instructions** without changing the program\'s result, using **pipelining**, **superscalar execution** and **out-of-order execution**.',
      },
      {
        type: 'table',
        caption: 'A classic 5-stage pipeline: while one instruction executes, the next is being decoded and the one after that fetched.',
        columns: ['Stage', 'Meaning'],
        rows: [
          ['IF', 'Instruction fetch'],
          ['ID', 'Instruction decode'],
          ['EX', 'Execute'],
          ['MA', 'Memory access to the target address'],
          ['WB', 'Write the result back to registers'],
        ],
      },
      {
        type: 'list',
        items: [
          'Bit-level parallelism increases the work done **per instruction**. ILP increases the number of **instructions processed per cycle**. Together they raise one core\'s throughput.',
          '**Homogeneous** multicore chips repeat the same type of core. **Heterogeneous** chips mix different core types in one socket. Boards can be **single-socket** or **multi-socket** (for example, dual or quad), all sharing memory.',
          'In a shared-memory machine, processors P1…Pn reach one shared memory through a memory access unit.',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Vector addition',
        code: `#define SIZE 1000
float A[SIZE], B[SIZE], C[SIZE];

#pragma omp parallel for
for (int i = 0; i < SIZE; i++)
    C[i] = A[i] + B[i];`,
        explanation: [
          'OpenMP splits the iterations across **threads on different cores**. That is data parallelism across cores.',
          'Inside each core, the hardware still pipelines and overlaps that thread\'s instructions (ILP) automatically.',
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'OpenMP and ILP',
        text: 'OpenMP does **not** control ILP directly. ILP is a low-level feature of each core\'s pipeline. OpenMP lets you use **multiple cores** for **task-level and data-level parallelism**, and dividing work well keeps every core, and therefore its pipeline, busy.',
      },
    ],
  },
  {
    id: 'task-vs-data',
    title: 'Task parallelism vs data parallelism in OpenMP',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Task parallelism with sections',
        code: `void statistics_mean(void) { printf("mean on thread %d\\n",   omp_get_thread_num()); }
void statistics_range(void) { printf("range on thread %d\\n", omp_get_thread_num()); }

int main(void) {
    #pragma omp parallel sections
    {
        #pragma omp section
        statistics_mean();          // one task

        #pragma omp section
        statistics_range();         // a different task, at the same time
    }
    return 0;
}`,
        explanation: [
          'Each `section` is a distinct block of code, and different threads can run them concurrently.',
          'The threads do **different work**. A typical example is two threads computing two different statistics on the same array.',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Data parallelism with parallel for',
        code: `int values[10] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
int factor = 2;

#pragma omp parallel for
for (int i = 0; i < 10; i++) {
    values[i] = values[i] * factor;     // same operation, different element
    printf("Thread %d processes element %d\\n", omp_get_thread_num(), i);
}`,
        explanation: [
          'Every thread performs the **same operation** on **different elements**.',
          'Summing an array of size N on two cores is the classic case: thread A sums elements [0 … N/2 − 1] on core 0 while thread B sums [N/2 … N − 1] on core 1.',
        ],
      },
      {
        type: 'paragraph',
        text: 'In the fork–join picture, the master forks threads at time t_f. Each thread i is created at t_i,s, gets its own memory for private data, and runs on its own CPU until it completes at t_i,c. The threads then join at t_j.',
      },
    ],
  },
  {
    id: 'scheduling-theory',
    title: 'Scheduling theory',
    blocks: [
      {
        type: 'paragraph',
        text: '**Scheduling** assigns tasks to processors, to run in a particular order or at particular times. The main result from the large literature on scheduling is that **almost any scheduling of activities on processors is an NP-hard problem**.',
      },
      {
        type: 'paragraph',
        text: 'In practice, NP-hard means the worst-case time to find an optimal answer grows so fast (for example, doubling each time one more element is added) that even a modest problem may never be solved exactly. So do not seek perfect schedules. **Look for methods that quickly give schedules that are reasonably good most of the time.**',
      },
      {
        type: 'table',
        columns: ['Approach', 'When decisions are made', 'OpenMP'],
        rows: [
          ['Static scheduling', 'Before the tasks run', '`schedule(static)`'],
          ['Dynamic scheduling', 'During execution', '`schedule(dynamic)`'],
          ['Self-scheduling', 'During execution, by the processors themselves choosing their next task', 'Threads fetch their own next chunk in `schedule(dynamic)` and `schedule(guided)`'],
        ],
      },
    ],
  },
  {
    id: 'static',
    title: 'Static loop scheduling',
    blocks: [
      {
        type: 'list',
        items: [
          '**Overhead:** low, because the workload is assigned in advance.',
          '**Balance:** can be badly imbalanced if iteration costs vary a lot.',
          '**Best use:** uniform loops where every iteration takes about the same time.',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'static, chunk 2, printed in order',
        code: `omp_set_num_threads(4);

#pragma omp parallel for schedule(static, 2) ordered
for (int i = 0; i < 8; i++) {
    int tid = omp_get_thread_num();
    #pragma omp ordered
    printf("Thread <%d> executing %d\\n", tid, i);
}`,
        explanation: [
          'Chunks of 2 are dealt in thread order: T0 → 0, 1. T1 → 2, 3. T2 → 4, 5. T3 → 6, 7.',
          'The `ordered` clause on the loop, together with the `#pragma omp ordered` block, makes that block run in **iteration order**, so the lines print as 0, 1, 2 … 7 even though different threads execute them.',
          'Declaring `tid` inside the loop makes it private. The original code used `private(tid)` for the same purpose.',
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'How many threads do the work?',
        text: '`schedule(static, 8)` on a loop of only **8** iterations creates a **single chunk**, so **one thread** (thread 0) executes everything while the others stay idle. The same happens with `dynamic, 8` (whichever thread grabs the chunk) and `guided, 8` (minimum chunk 8). A chunk size as large as the loop removes all parallelism.',
      },
    ],
  },
  {
    id: 'dynamic-guided',
    title: 'Dynamic and guided loop scheduling',
    blocks: [
      {
        type: 'definitions',
        items: [
          {
            term: 'Dynamic',
            definition:
              '**Higher overhead**, because chunks are handed out on the fly. It **reduces imbalance**, because a thread gets new work as soon as it is free. It suits workloads that are **unpredictable or highly variable**.',
          },
          {
            term: 'Guided',
            definition:
              '**Moderate overhead**: it starts with large chunks that shrink, so it needs fewer hand-outs than small dynamic chunks but more than static. It suits work that is **heavy at the start and lighter later**, giving good use of threads throughout.',
          },
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Same loop, different schedules',
        code: `#pragma omp parallel for schedule(dynamic, 2) ordered
for (int i = 0; i < 8; i++) { /* ordered printf as before */ }

#pragma omp parallel for schedule(guided, 2) ordered
for (int i = 0; i < 8; i++) { /* ordered printf as before */ }`,
        explanation: [
          'With `dynamic, 2` the four chunks go to whichever threads ask first, so the thread printed beside each iteration can change from run to run. The `ordered` block still prints iterations 0 … 7 in order.',
          'With `guided, 2` the early chunks are bigger and shrink toward the minimum of 2.',
          'The thread that runs `main` before any parallel region is thread 0, the master.',
        ],
      },
    ],
  },
  {
    id: 'summary-chunks',
    title: 'Summary and chunk sizes',
    blocks: [
      {
        type: 'table',
        columns: ['', 'static', 'dynamic', 'guided'],
        rows: [
          ['Overhead', 'Low', 'Higher', 'Moderate to high'],
          ['Load balance', 'Can be poor with uneven work', 'Good', 'Good, especially when early work is heavy'],
          ['Best use', 'Uniform iterations', 'Unpredictable or variable iterations', 'Heavy start, lighter end'],
          ['Chunk without a value', 'One block of ⌈iterations ÷ threads⌉ per thread', '**1**', 'Starts large (about remaining ÷ threads) and shrinks, minimum **1**'],
          ['With a chunk value', 'Fixed blocks of that size, dealt round-robin', 'Blocks of that size, on request', 'The value is the **minimum** chunk size'],
        ],
      },
      {
        type: 'list',
        items: [
          '**Static:** risk of imbalance when iteration costs differ.',
          '**Dynamic:** small chunks mean threads visit the shared work queue very often, which adds synchronisation cost.',
          '**Guided:** the distribution adapts over time, so it is harder to predict which thread runs which iterations.',
        ],
      },
    ],
  },
  {
    id: 'benchmark',
    title: 'Benchmarking the three schedules',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Timing static, dynamic and guided on the same sum',
        code: `#include <stdio.h>
#include <omp.h>
#define SIZE 1000000

static int values[SIZE];               // static: too large for the stack

int main(void) {
    for (int i = 0; i < SIZE; i++) values[i] = 1;
    omp_set_num_threads(4);
    double sum, t0;

    sum = 0.0; t0 = omp_get_wtime();
    #pragma omp parallel for schedule(static, 100000) reduction(+:sum)
    for (int i = 0; i < SIZE; i++) sum += values[i];
    printf("Static:  %f s (sum = %.0f)\\n", omp_get_wtime() - t0, sum);

    sum = 0.0; t0 = omp_get_wtime();
    #pragma omp parallel for schedule(dynamic, 100000) reduction(+:sum)
    for (int i = 0; i < SIZE; i++) sum += values[i];
    printf("Dynamic: %f s (sum = %.0f)\\n", omp_get_wtime() - t0, sum);

    sum = 0.0; t0 = omp_get_wtime();
    #pragma omp parallel for schedule(guided, 100000) reduction(+:sum)
    for (int i = 0; i < SIZE; i++) sum += values[i];
    printf("Guided:  %f s (sum = %.0f)\\n", omp_get_wtime() - t0, sum);
    return 0;
}`,
        explanation: [
          'Every element is 1, so each iteration does the same amount of work, a deliberately **uniform** workload. Each sum should be 1,000,000.',
          'The same `reduction(+:sum)` loop is timed with `omp_get_wtime()` under three schedules with chunk 100,000, so any difference comes from scheduling overhead.',
          '`sum` is reset before each run, otherwise the three results would accumulate. The large array is `static`, because a million local ints may overflow the stack.',
          'For uniform work, expect static to be as fast as or faster than the others. Dynamic and guided pay off when iteration costs vary.',
        ],
      },
    ],
  },
];

export const examPoints: string[] = [
  'Four types: **bit-level** (word size), **instruction-level** (pipeline), **task** (different work), **data** (same work, different data).',
  'An 8-bit CPU needs 2 instructions to add 16-bit numbers, and a 16-bit CPU needs 1.',
  'ILP happens inside each core automatically. OpenMP threads exploit **task and data parallelism across cores**.',
  '`sections` express task parallelism. `parallel for` expresses data parallelism.',
  'Optimal scheduling is NP-hard, so aim for good-enough schedules found quickly.',
  'Static has low overhead and can be imbalanced. Dynamic has higher overhead and good balance. Guided uses shrinking chunks with moderate overhead.',
  'Default chunks: static ≈ iterations ÷ threads, dynamic 1, guided minimum 1.',
  'A chunk size equal to the loop length (e.g. `schedule(static, 8)` on 8 iterations) gives **one** busy thread.',
  '`ordered` + `#pragma omp ordered` executes that block in iteration order.',
];

export const quickRevision: string[] = [
  'Word size is the number of bits handled at once.',
  'Pipeline stages: IF, ID, EX, MA, WB.',
  'Chips can be homogeneous (one core type) or heterogeneous (mixed core types).',
  'In task parallelism, different threads do different jobs.',
  'In data parallelism, threads apply one operation to different elements.',
  'Fork–join timeline: t_f, then t_i,s, t_i,c, then t_j.',
  'Static scheduling decides before running. Dynamic decides during.',
  'Self-scheduling means threads fetch their own next chunk.',
  '`static, 2` on 8 iterations and 4 threads: T1 gets 2 and 3.',
  'Dynamic work-queue traffic costs synchronisation.',
  'Reset an accumulator before each benchmark run.',
];
