import type { ReviewSection } from '../../schema';

export const sections: ReviewSection[] = [
  {
    id: 'loop-level-parallelism',
    title: 'Loop-level parallelism',
    summary: 'The goal is to distribute work among threads, and loops are where most of that work lives.',
    blocks: [
      {
        type: 'paragraph',
        text: 'An OpenMP program is one **process** that spawns additional threads sharing the **same memory address space**. This shared-memory model is also called **Symmetric Multiprocessing (SMP)**: every CPU sees the same memory.',
      },
      {
        type: 'paragraph',
        text: 'Execution alternates between **serial code** and **parallel regions**. In **loop-level parallelism**, the programmer marks specific loops to be parallelised. This is the same approach taken by automatic parallelisation tools, but here the programmer decides which loops are safe.',
      },
      {
        type: 'callout',
        tone: 'tip',
        text: 'C programs often express data-parallel work as `for` loops. If the iterations are independent, one directive is enough to run them in parallel. The compiler generates the code that forks and joins the threads and hands out the iterations.',
      },
    ],
  },
  {
    id: 'parallel-for',
    title: 'parallel for and the omp for construct',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Combined construct',
        code: `#pragma omp parallel for
for (int i = 0; i < 1000; i++)
    flags[i] = 1;          // iterations are independent`,
        explanation: [
          '`parallel for` creates a team of threads **and** divides the iterations among them.',
          'With 4 threads and the usual default (static) schedule, each thread gets one contiguous block of about 250 iterations: thread 0 gets 0–249, thread 1 gets 250–499, and so on.',
          'There is an **implied barrier** at the end of the loop: no thread continues until all iterations are finished.',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Two equivalent forms',
        code: `// Form 1: a parallel region containing a work-sharing loop
#pragma omp parallel
{
    #pragma omp for
    for (int i = 0; i < MAX; i++)
        res[i] = compute(i);
}

// Form 2: the combined shortcut
#pragma omp parallel for
for (int i = 0; i < MAX; i++)
    res[i] = compute(i);`,
        explanation: [
          '`#pragma omp for` is a **work-sharing construct**: it does not create threads. It splits the loop among the threads of the team that is **already running**, so it must appear inside a parallel region.',
          'Form 1 is useful when the region contains several loops or other code that shares the same team.',
          'Each thread receives an independent set of iterations, and all threads wait at the end of the work-sharing construct (implicit barrier).',
        ],
      },
      {
        type: 'table',
        caption: 'Example: N = 12 iterations (i = 1 … 12) shared by 3 threads.',
        columns: ['Thread', 'Iterations'],
        rows: [
          ['Thread 0', 'i = 1, 2, 3, 4'],
          ['Thread 1', 'i = 5, 6, 7, 8'],
          ['Thread 2', 'i = 9, 10, 11, 12'],
        ],
      },
      {
        type: 'callout',
        tone: 'note',
        title: 'Background: the default schedule',
        text: 'The OpenMP standard leaves the default schedule to the implementation. Common compilers such as GCC use **static**: each thread gets a contiguous range of indices, in order of thread number, with counts as equal as possible.',
      },
    ],
  },
  {
    id: 'braces-and-regions',
    title: 'What exactly runs in parallel? Braces matter',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Version A: no braces after parallel',
        code: `#include <stdio.h>
#include <omp.h>

int main(void) {
    #pragma omp parallel for
    for (int i = 1; i <= 12; i++)
        printf("Iteration\\n");        // 12 lines in total

    printf("Done\\n");                  // once

    #pragma omp parallel
    printf("Team line\\n");            // once per thread
    printf("After region\\n");         // once: NOT part of the region
    return 0;
}`,
        explanation: [
          'A directive applies to the **next statement or block** only.',
          'The `parallel for` loop prints 12 lines in total, because the 12 iterations are **shared**, not repeated by every thread.',
          'Without braces, `#pragma omp parallel` covers only the first `printf`. With 8 threads you get 8 "Team line" messages, then a single "After region".',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Version B: braces after parallel',
        code: `#pragma omp parallel
{
    printf("Team line 1\\n");
    printf("Team line 2\\n");
}   // both lines run once per thread; their interleaving is unpredictable`,
        explanation: [
          'With braces, the whole block is the parallel region, so **every** thread executes **both** statements.',
          'The number of threads depends on the system (often the number of logical processors), so the count of lines can differ between machines.',
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'parallel vs parallel for',
        text: 'A loop inside a plain `#pragma omp parallel` (without `for`) is executed **in full by every thread**: 3 threads × a 4-iteration loop = 12 executions. Only `for` / `parallel for` divides the iterations.',
      },
    ],
  },
  {
    id: 'shared-private',
    title: 'Shared vs private variables in loops',
    blocks: [
      {
        type: 'list',
        items: [
          'By default, variables declared **outside** the parallel region are **shared**: all threads read and write the same memory location.',
          'Sharing is fine when threads access **different elements** of an array (each thread uses its own `i`).',
          'Sharing is a problem when threads **write the same scalar or the same array element**, which is a race condition.',
          'The **loop index** of a `parallel for` is automatically **private**: each thread has its own copy.',
          'Variables declared **inside** the loop body are also private, because each thread creates its own.',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Making a temporary private',
        code: `int base = 10;          // shared, only read
double out[8];          // shared array, each thread writes its own elements
int twice;              // temporary: must be private

#pragma omp parallel for private(twice)
for (int i = 0; i < 8; i++) {
    twice = 2 * i;          // each thread has its own 'twice'
    out[i] = base + twice;  // safe: out[i] is unique to iteration i
}`,
        explanation: [
          'Without `private(twice)`, all threads would write the single shared `twice`, and a thread could read another thread\'s value. That is a race.',
          '`private` creates a **separate, uninitialised** copy for each thread.',
          'An even simpler fix is to declare the temporary inside the loop (`int twice = 2 * i;`), which makes it private automatically.',
        ],
      },
      {
        type: 'paragraph',
        text: 'OpenMP **clauses** modify the behaviour of directives. The loop-related clauses covered here are summarised below.',
      },
      {
        type: 'table',
        columns: ['Directive / clause', 'Effect'],
        rows: [
          ['`#pragma omp parallel` + `#pragma omp for`', 'Start a team, then share a loop among its threads'],
          ['`#pragma omp parallel for`', 'Both steps in one directive'],
          ['`private(list)`', 'Give each thread its own copy of the listed variables'],
          ['`schedule(kind[, chunk])`', 'Control how iterations are divided among threads'],
          ['`nowait`', 'Remove the implied barrier at the end of an `omp for` loop'],
        ],
      },
    ],
  },
  {
    id: 'nowait',
    title: 'Removing the barrier with nowait',
    blocks: [
      {
        type: 'paragraph',
        text: 'Normally every thread waits at the end of a work-sharing loop. `nowait` removes that **implied barrier**, so a thread that finishes its share can move straight on to the next piece of work. This saves synchronisation time, but it is only correct when **nothing after the loop depends on the loop\'s results**.',
      },
      {
        type: 'code',
        language: 'c',
        title: 'Two independent loops in one region',
        code: `#pragma omp parallel
{
    #pragma omp for nowait
    for (int k = 0; k < N; k++)
        scaled[k] = 2.0 * src[k];        // loop 1

    #pragma omp for
    for (int k = 0; k < N; k++)
        ratio[k] = num[k] / den[k];      // loop 2: does not use 'scaled'
}`,
        explanation: [
          'Loop 2 never reads `scaled`, so threads may start loop 2 before every thread has finished loop 1.',
          '`nowait` is placed on the `#pragma omp for` **inside** a parallel region. On a combined `parallel for` the region ends with a join anyway, so there is no barrier to remove.',
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Loop-carried dependency',
        text: 'A loop such as `for (k = 1; k < N; k++) a[k] = (a[k] + a[k-1]) / 2.0;` must **not** be parallelised with `omp for` at all. Each iteration reads `a[k-1]`, which the previous iteration writes, so the result depends on the order of execution. OpenMP does not detect this. Checking for dependencies is the programmer\'s job.',
      },
    ],
  },
  {
    id: 'schedules',
    title: 'Loop schedules: static, dynamic, guided',
    blocks: [
      {
        type: 'paragraph',
        text: 'The `schedule` clause controls **how iterations are divided among threads**: `#pragma omp parallel for schedule(kind[, chunk])`.',
      },
      {
        type: 'table',
        columns: ['Schedule', 'How iterations are assigned', 'Strength', 'Weakness'],
        rows: [
          ['`static`', 'Fixed chunks assigned to threads **before** the loop starts. Each thread knows its iterations in advance.', 'Lowest overhead. Best when every iteration costs about the same.', 'If some iterations take longer, threads that finish early sit idle.'],
          ['`dynamic`', 'When a thread finishes its chunk, it **requests the next available chunk** at run time.', 'Good load balancing when iteration cost varies unpredictably.', 'Run-time cost of handing out chunks.'],
          ['`guided`', 'Like dynamic, but chunks start **large and shrink** as fewer iterations remain.', 'Fewer requests than small dynamic chunks, and good balance near the end of the loop.', 'More complex. Distribution is harder to predict.'],
        ],
      },
      {
        type: 'definitions',
        items: [
          { term: 'Chunk size', definition: 'How many consecutive iterations are handed to a thread at a time.' },
          { term: 'Static default chunk', definition: 'Iterations ÷ threads, as evenly as possible (one contiguous block per thread).' },
          { term: 'Dynamic default chunk', definition: '**1**: a thread requests new work after every single iteration.' },
          {
            term: 'Guided chunk parameter',
            definition: 'The **minimum** chunk size (default 1). Chunk sizes start large and decrease, but never go below this value, except possibly the final chunk.',
          },
        ],
      },
    ],
  },
  {
    id: 'chunk-example',
    title: 'Worked example: 12 iterations, chunk 3, 4 threads',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Comparing the three schedules',
        code: `#include <stdio.h>
#include <omp.h>

int main(void) {
    const int n = 12;
    int chunk = 3;
    int v[12];
    for (int k = 0; k < n; k++) v[k] = k + 1;

    #pragma omp parallel for schedule(static, chunk) num_threads(4)
    for (int k = 0; k < n; k++)
        printf("static  T%d: v[%d] = %d\\n", omp_get_thread_num(), k, v[k]);

    #pragma omp parallel for schedule(dynamic, chunk) num_threads(4)
    for (int k = 0; k < n; k++)
        printf("dynamic T%d: v[%d] = %d\\n", omp_get_thread_num(), k, v[k]);

    #pragma omp parallel for schedule(guided, chunk) num_threads(4)
    for (int k = 0; k < n; k++)
        printf("guided  T%d: v[%d] = %d\\n", omp_get_thread_num(), k, v[k]);
    return 0;
}`,
      },
      {
        type: 'table',
        columns: ['Schedule', 'Assignment'],
        rows: [
          ['`static, 3`', 'Fixed: T0 → 0–2, T1 → 3–5, T2 → 6–8, T3 → 9–11. The same on every run.'],
          ['`dynamic, 3`', 'Four chunks of 3 handed out on request. A fast thread may take two chunks, for example T0 → 0–2 and then 6–8. It can change between runs.'],
          ['`guided, 3`', 'Chunk sizes would shrink, but never below 3. With only 12 iterations every chunk is already 3, so here it behaves like `dynamic, 3`.'],
        ],
      },
      {
        type: 'callout',
        tone: 'example',
        title: 'Background: how guided chunks shrink',
        text: 'A typical implementation (GCC) sizes each new chunk at about **remaining iterations ÷ threads**. For 100 iterations on 4 threads with the default minimum of 1, successive chunks are roughly 25, 19, 14, 11, 8, 6, 5, 3, 3, 2, 1, 1, 1, 1.',
      },
    ],
  },
  {
    id: 'nested-loops',
    title: 'Nested parallel loops',
    blocks: [
      {
        type: 'code',
        language: 'c',
        code: `#pragma omp parallel for
for (int row = 0; row < rows; row++) {
    #pragma omp parallel for          // inner parallel region
    for (int col = 0; col < cols; col++)
        do_work(row, col);
}`,
        explanation: [
          'A parallel construct inside another parallel construct is **supported by the standard but not required**: some implementations do not support it.',
          'If nesting is not supported or not enabled, the inner region runs with a team of **one thread**, so the inner loop runs serially within each outer thread.',
        ],
      },
      {
        type: 'definitions',
        items: [
          { term: '`omp_get_nested()`', definition: 'Returns true (1) if nested parallelism is enabled, false (0) otherwise.' },
          { term: '`omp_set_nested(flag)`', definition: 'Enables (true) or disables (false) nested parallelism, for example `omp_set_nested(1);`.' },
        ],
      },
    ],
  },
];

export const examPoints: string[] = [
  '`parallel for` divides iterations among threads. A loop inside a plain `parallel` region is run **completely by every thread**.',
  '`#pragma omp for` does not create threads. It must be inside a parallel region, and it ends with an implied barrier.',
  'A directive covers only the next statement unless you use braces `{ }`.',
  'Defaults in loops: outer variables are **shared**, the loop index is **private**, and variables declared inside the body are private.',
  '`nowait` removes the barrier at the end of `omp for`. It is only safe when later code does not use the loop\'s results.',
  'A loop that reads the previous iteration\'s result (`a[k-1]`) has a **loop-carried dependency** and cannot be parallelised with `omp for`.',
  'Static has the lowest overhead and suits uniform work. Dynamic balances irregular work at a run-time cost. Guided uses shrinking chunks.',
  'Default chunks: static ≈ iterations ÷ threads, dynamic = 1, guided minimum = 1.',
];

export const quickRevision: string[] = [
  'SMP means threads share one address space.',
  '`parallel for` = `parallel` + `for` in one directive.',
  'There is an implied barrier at the end of every work-sharing loop.',
  '`private(x)` gives each thread an uninitialised copy of x.',
  'Writing different array elements is safe. Writing the same scalar is a race.',
  '`nowait` goes on `#pragma omp for` inside a region.',
  'Syntax: `schedule(kind, chunk)`.',
  '`static, 3` on 12 iterations and 4 threads: T0 0–2 … T3 9–11.',
  'Dynamic hands out chunks on request.',
  'Guided chunks shrink, never below the chunk parameter.',
  'Unsupported nesting means the inner loop runs serially.',
];
