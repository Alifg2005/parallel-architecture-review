import type { ReviewSection } from '../../schema';

export const sections: ReviewSection[] = [
  {
    id: 'race-condition',
    title: 'What is a race condition?',
    blocks: [
      {
        type: 'definitions',
        items: [
          {
            term: 'Race condition',
            definition:
              'Multiple threads **access and modify shared data at the same time**, so the result depends on the unpredictable timing of the threads.',
          },
        ],
      },
      {
        type: 'paragraph',
        text: 'Even a one-line update such as `total += v;` is three separate steps: **read** `total`, **add** `v`, **write** the result back. If two threads interleave those steps, one update is lost:',
      },
      {
        type: 'table',
        columns: ['Step', 'Thread A', 'Thread B', 'total in memory'],
        rows: [
          ['1', 'reads total (10)', '', '10'],
          ['2', '', 'reads total (10)', '10'],
          ['3', 'writes 10 + 1', '', '11'],
          ['4', '', 'writes 10 + 2', '**12**, and A\'s update is lost (should be 13)'],
        ],
      },
      {
        type: 'paragraph',
        text: 'OpenMP offers three main tools to prevent this: **critical**, **atomic** and **reduction**. They are compared below using one running example.',
      },
    ],
  },
  {
    id: 'serial-pi',
    title: 'The running example: computing π',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Serial version',
        code: `#include <stdio.h>
#include <omp.h>               // only for omp_get_wtime()

static long steps = 1000000;

int main(void) {
    double width = 1.0 / (double)steps;
    double x, pi = 0.0;
    double t0 = omp_get_wtime();

    for (long k = 0; k < steps; k++) {
        x = (k + 0.5) * width;          // midpoint of strip k
        pi += 4.0 / (1.0 + x * x);      // height of the curve there
    }
    pi *= width;

    printf("pi = %.15f, time = %f s\\n", pi, omp_get_wtime() - t0);
    return 0;
}`,
        explanation: [
          'Run sequentially, there is no race: one thread updates `pi`. The result is close to 3.141592653589793.',
          'Background: the loop adds up thin strips under the curve 4 / (1 + x²) between 0 and 1. The area under that curve is exactly π.',
          '`omp_get_wtime()` is used only to benchmark, measuring wall-clock time in seconds.',
        ],
      },
    ],
  },
  {
    id: 'naive-parallel',
    title: 'The broken parallel version',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Adding parallel for without any protection',
        code: `double x, pi = 0.0;

#pragma omp parallel for
for (long k = 0; k < steps; k++) {
    x = (k + 0.5) * width;          // RACE 1: x is shared
    pi += 4.0 / (1.0 + x * x);      // RACE 2: unprotected read-modify-write
}
pi *= width;`,
        explanation: [
          '`x` is declared outside the loop, so it is **shared**. One thread can overwrite `x` between another thread\'s assignment and its use.',
          '`pi += …` is a read-modify-write on a shared variable, so updates are lost.',
          'In a sample run the result was about **0.90** instead of 3.14, and it changes from run to run. The run was also **slower** than the serial loop (≈0.015 s vs ≈0.003 s).',
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'Find every race',
        text: 'It is easy to spot the race on the accumulator and miss the **shared temporary**. Every fixed version below therefore adds `private(x)` (or declares `x` inside the loop).',
      },
    ],
  },
  {
    id: 'critical',
    title: 'Fix 1: critical section',
    blocks: [
      {
        type: 'code',
        language: 'c',
        code: `#pragma omp parallel for private(x)
for (long k = 0; k < steps; k++) {
    x = (k + 0.5) * width;
    #pragma omp critical
    pi += 4.0 / (1.0 + x * x);      // one thread at a time
}`,
        explanation: [
          '`#pragma omp critical` lets **only one thread at a time** execute the following statement or block. The runtime implements it with a lock, so other threads wait their turn.',
          'The result is correct (≈3.1415926535899), but in the sample run it took **≈0.44 s**, more than 100× slower than serial.',
          'The reason is that every iteration enters the critical section, so the threads spend most of their time **waiting for each other** (contention).',
        ],
      },
      {
        type: 'list',
        items: [
          '**Strength:** completely general. It can protect any block, including several operations on shared data.',
          '**Weakness:** significant overhead when the block is entered frequently by many threads.',
          '**Best for:** larger blocks that do more than a single memory update.',
        ],
      },
    ],
  },
  {
    id: 'atomic',
    title: 'Fix 2: atomic update',
    blocks: [
      {
        type: 'code',
        language: 'c',
        code: `#pragma omp parallel for private(x)
for (long k = 0; k < steps; k++) {
    x = (k + 0.5) * width;
    #pragma omp atomic
    pi += 4.0 / (1.0 + x * x);      // only the update of pi is atomic
}`,
        explanation: [
          '`atomic` makes the **memory update** (a write, or a read-modify-write) indivisible. The right-hand side is computed normally, in parallel.',
          'The compiler can use special hardware instructions, so there is much less overhead than a lock. In the sample run it took **≈0.055 s**, about 8× faster than critical.',
          'Best for simple operations such as increments and accumulations.',
        ],
      },
      {
        type: 'table',
        columns: ['', 'critical', 'atomic'],
        rows: [
          ['What it protects', 'An arbitrary **block of code**', 'A single **memory update** of one variable'],
          ['In one phrase', 'Locks **code segments**', 'Locks **data variables**'],
          ['Overhead', 'Higher (lock and wait)', 'Much lower (often one hardware instruction)'],
          ['Simple `count += 1`', 'Correct', 'Correct, with the same meaning but more room for the compiler to optimise'],
        ],
      },
    ],
  },
  {
    id: 'reduction',
    title: 'Fix 3: reduction',
    blocks: [
      {
        type: 'code',
        language: 'c',
        code: `#pragma omp parallel for private(x) reduction(+:pi)
for (long k = 0; k < steps; k++) {
    x = (k + 0.5) * width;
    pi += 4.0 / (1.0 + x * x);      // each thread adds into its own copy
}
pi *= width;`,
        explanation: [
          '`reduction(+:pi)` gives every thread a **private copy** of `pi`, initialised to the identity of the operator (0 for +).',
          'Threads accumulate independently, with **no synchronisation per iteration**. At the end, the private copies are **combined** with + into the original `pi`.',
          'Sample run: **≈0.0037 s**, the fastest correct version and close to the serial time on this small problem.',
        ],
      },
      {
        type: 'definitions',
        items: [
          {
            term: 'Syntax',
            definition: '`reduction(operator : variable)`, for example `reduction(+:sum)` or `reduction(max:best)`.',
          },
          {
            term: 'Valid operators (C/C++)',
            definition: '`+`, `-`, `*`, `&`, `|`, `^`, `&&`, `||`, and `min` / `max`. Division is **not** a reduction operator, because the order of combining would change the result.',
          },
          {
            term: 'Typical uses',
            definition: 'Summing an array, multiplying elements, or finding a minimum or maximum, wherever a shared variable is updated incrementally.',
          },
        ],
      },
    ],
  },
  {
    id: 'comparison',
    title: 'Comparing the solutions',
    blocks: [
      {
        type: 'table',
        caption: 'Times from one sample run (1,000,000 steps). Exact numbers vary between machines and runs; the ranking is what matters.',
        columns: ['Version', 'Result', 'Sample time'],
        rows: [
          ['Serial', 'Correct', '≈ 0.0029 s'],
          ['parallel for, no protection', '**Wrong** (≈ 0.90)', '≈ 0.0149 s'],
          ['critical', 'Correct', '≈ 0.444 s'],
          ['atomic', 'Correct', '≈ 0.055 s'],
          ['reduction', 'Correct', '≈ 0.0037 s'],
          ['reduction + `num_threads(2)`', 'Correct', '≈ 0.0022 s'],
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'Rule of thumb',
        items: [
          'Accumulating into one variable: use **reduction**.',
          'A single update of a shared scalar elsewhere: use **atomic**.',
          'Several operations on shared data that must happen together: use **critical**, and keep the block small.',
        ],
      },
    ],
  },
  {
    id: 'thread-count',
    title: 'Requesting and checking the number of threads',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Requesting threads, then asking how many you got',
        code: `double data[1000];
omp_set_num_threads(4);             // request 4 threads for later regions

#pragma omp parallel
{
    int id = omp_get_thread_num();      // 0 … team size − 1
    int team = omp_get_num_threads();   // actual size of this team
    work_on(id, team, data);            // each thread calls this once
}

#pragma omp parallel num_threads(2)  // request 2 threads for this region only
{
    /* ... */
}`,
        explanation: [
          'Each thread executes a copy of the code in the structured block, so `work_on` is called once per thread with IDs 0 to team − 1.',
          '`omp_set_num_threads(n)` is a runtime routine that affects subsequent regions. The `num_threads(n)` clause applies to one region only.',
          '`omp_get_num_threads()` inside the region returns the **actual** team size.',
        ],
      },
      {
        type: 'list',
        items: [
          'A request is not a guarantee: an implementation may give you **fewer** threads than requested, depending on system load and resources.',
          'Check the actual number with `omp_get_num_threads()` whenever the exact count matters.',
          'Once a team has been created, its size **stays fixed** for the whole parallel region.',
        ],
      },
    ],
  },
  {
    id: 'practice',
    title: 'Practice: find and fix the race',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Exercise: average of an array',
        code: `#define MAX 1000
double ave = 0.0, A[MAX];
for (int i = 0; i < MAX; i++) A[i] = i + 1;

#pragma omp parallel for
for (int i = 0; i < MAX; i++)
    ave += A[i];                    // race: shared accumulator

ave = ave / MAX;`,
        explanation: [
          'The race is on `ave`: every thread performs a read-modify-write on it.',
          'Fix with `#pragma omp critical` before the update, or `#pragma omp atomic`, or, best, `reduction(+:ave)` on the loop directive.',
          'Benchmark all three with `omp_get_wtime()`. Expect the same ranking as in the π example.',
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Spotting which loops race',
        text: 'A loop such as `data[i] = f(i);` has no race, because each iteration writes its own element (and `f` uses only local variables). A loop such as `sum += data[i];` does race, because every iteration updates the same variable. Also beware of printing a shared running total inside a parallel loop: the printed values will be inconsistent.',
      },
    ],
  },
];

export const examPoints: string[] = [
  'A race condition is concurrent, unsynchronised modification of shared data. `x += v` is a read, then an add, then a write, so updates can be lost.',
  'In the naive π loop there are **two** races: the accumulator `pi` and the shared temporary `x`. Make `x` private.',
  '`critical` = one thread at a time in a block of any size. It is general, but slow when entered every iteration.',
  '`atomic` = only the memory update is atomic, and the right-hand side is not. It is cheaper than critical and fits simple updates.',
  '"critical locks code segments, atomic locks data variables."',
  '`reduction(op:var)` gives private copies (initialised to the identity value) that are combined at the end. It is usually the fastest fix for accumulations.',
  'Reduction operators: + − * & | ^ && || min max. Division is not one.',
  'A thread request (`num_threads`) may give fewer threads. Check with `omp_get_num_threads()`. The team size is fixed for the region.',
];

export const quickRevision: string[] = [
  'A race makes the result depend on thread timing.',
  'Read-modify-write updates can be lost.',
  'The naive parallel π gives a wrong answer and is slower.',
  'Sample-run ranking: critical ≈ 0.44 s, atomic ≈ 0.055 s, reduction ≈ 0.004 s.',
  'The critical overhead comes from lock contention.',
  'atomic can use hardware instructions.',
  'Write a sum reduction as `reduction(+:sum)`.',
  'Each private copy starts at the operator\'s identity (0 for +, 1 for *).',
  '`omp_set_num_threads` sets later regions. `num_threads()` sets one region.',
  '`omp_get_num_threads()` returns the actual team size.',
];
