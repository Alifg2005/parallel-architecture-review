import type { ReviewSection } from '../../schema';

export const sections: ReviewSection[] = [
  {
    id: 'flops-efficiency',
    title: 'FLOPS and computational efficiency',
    blocks: [
      {
        type: 'paragraph',
        text: '**FLOPS** (floating-point operations per second) measures the raw arithmetic performance of a system. It is the key metric for scientific computing, which relies on floating-point calculation.',
      },
      {
        type: 'formula',
        label: 'Computational efficiency',
        expression: 'Fc = Fe / Fh',
        note: '**Fh** = peak floating-point performance of the hardware (theoretical maximum). **Fe** = measured performance of the algorithm. Fc = 1 means maximum hardware utilisation, and Fc < 1 means overhead or inefficiency.',
      },
      {
        type: 'callout',
        tone: 'example',
        text: 'A machine with a peak of 1 PFLOPS (10¹⁵) runs an algorithm at 500 TFLOPS (5 × 10¹⁴). Fc = 5 × 10¹⁴ / 10¹⁵ = **0.5**: the algorithm uses half of the hardware\'s potential.',
      },
      {
        type: 'table',
        caption: '"One calculation per second" shows the scale of each unit.',
        columns: ['Unit', 'Operations per second', 'Time to match one second at 1 op/s'],
        rows: [
          ['GFLOPS', '10⁹', '≈ 31.69 years'],
          ['TFLOPS', '10¹² (1,000 GFLOPS)', '≈ 31,688.77 years'],
          ['PFLOPS', '10¹⁵ (1,000 TFLOPS)', '≈ 31,688,765 years'],
          ['EFLOPS', '10¹⁸ (1,000 PFLOPS)', '≈ 31,688,765,000 years'],
        ],
      },
      {
        type: 'list',
        items: [
          '**Frontier** (Oak Ridge National Laboratory) reached **1.1 exaFLOPS** and was announced in November 2022 as the first "true" exascale supercomputer, the first **standalone** machine at that scale. Distributed projects such as Folding@home had reached exascale in 2020 using many home computers.',
          'The Top500 list tracks the #1 machine, the #500 machine and the sum of all 500. Single-CPU performance has stagnated, but **massive parallelism** keeps total performance growing exponentially.',
        ],
      },
    ],
  },
  {
    id: 'peak-flops',
    title: 'Theoretical peak FLOPS',
    blocks: [
      {
        type: 'formula',
        label: 'Peak FLOPS',
        expression: 'Peak = sockets (chips) × cores per socket × clock cycles per second × FLOPs per cycle',
        note: 'Cores and clock rate are easy to find. FLOPs per cycle depends on the CPU architecture (around 8 for Sandy Bridge or Ivy Bridge, for example), so check the manufacturer\'s figures.',
      },
      {
        type: 'callout',
        tone: 'example',
        title: 'Worked examples',
        items: [
          '2 sockets × 8 cores × 3 × 10⁹ cycles/s × 8 FLOPs/cycle = **384 GFLOPS**.',
          'Haswell Xeon E5-2666 v3: 2.9 × 10⁹ × 2 chips × 9 cores × 16 FLOPs/cycle ≈ **835 GFLOPS**. The 16 comes from 8 double-precision fused multiply-adds per cycle, each counted as 2 operations.',
        ],
      },
    ],
  },
  {
    id: 'matrix-multiplication',
    title: 'Matrix multiplication',
    blocks: [
      {
        type: 'formula',
        label: 'Each element of C = A · B',
        expression: 'c_ij = Σ (k = 1 … n) a_ik · b_kj',
        note: 'Element (i, j) is the dot product of row i of A with column j of B.',
      },
      {
        type: 'list',
        items: [
          'Three nested loops over i, j and k give **O(n³)** time.',
          'Each inner step does one multiply and one add, so the total is **2n³** floating-point operations. For n = 4096 that is 2 × (2¹²)³ = **2³⁷ ≈ 1.37 × 10¹¹** operations.',
        ],
      },
    ],
  },
  {
    id: 'python',
    title: 'Version 1: Python',
    blocks: [
      {
        type: 'code',
        language: 'python',
        title: 'Triple-loop matrix multiplication (Python 3)',
        code: `import random
from time import time

n = 200
A = [[random.random() for col in range(n)] for row in range(n)]
B = [[random.random() for col in range(n)] for row in range(n)]
C = [[0 for col in range(n)] for row in range(n)]

start = time()
for i in range(n):
    for j in range(n):
        for k in range(n):
            C[i][j] += A[i][k] * B[k][j]
end = time()
print("Time taken:", end - start)`,
        explanation: [
          'The matrices are lists of lists built with nested list comprehensions. A and B hold random numbers in [0, 1), and C starts at zero.',
          'The i-j-k loops compute each `C[i][j]` as a running sum of products, timed with `time()`.',
          'Sample runs: n = 300 took ≈ 12.0 s, n = 400 ≈ 41.0 s, and n = 500 ≈ 96.4 s. The time grows roughly with n³.',
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'Back-of-the-envelope: how fast is that?',
        items: [
          'For n = 4096 the Python run took **21,042 s (≈ 6 hours)**.',
          '2³⁷ operations ÷ 21,042 s ≈ **6.5 MFLOPS**.',
          'Against a peak of ≈ 835 GFLOPS, that is roughly **0.0008% of peak**.',
          'Libraries optimised for matrix operations (such as NumPy) or GPU acceleration would dramatically improve this.',
        ],
      },
    ],
  },
  {
    id: 'java',
    title: 'Version 2: Java',
    blocks: [
      {
        type: 'code',
        language: 'java',
        title: 'Warm-up: matrix addition',
        code: `public class MatrixAdd {
    public static void main(String[] args) {
        int n = 4;
        int[][] A = new int[n][n];
        int[][] B = new int[n][n];
        int[][] C = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                A[i][j] = i;
                B[i][j] = j;
            }
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                C[i][j] = A[i][j] + B[i][j];
        System.out.println("Sum of the matrices:");
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++)
                System.out.print(C[i][j] + "\\t");
            System.out.println();
        }
    }
}`,
        explanation: [
          'Java 2-D arrays are created with `new int[n][n]`, and their elements start at 0.',
          'A[i][j] = i and B[i][j] = j, so C[i][j] = i + j. The first row prints 0 1 2 3 and the last prints 3 4 5 6.',
        ],
      },
      {
        type: 'code',
        language: 'java',
        title: 'Multiplication with timing',
        code: `import java.util.Random;

public class MatMul {
    static int n = 500;
    static double[][] A = new double[n][n];
    static double[][] B = new double[n][n];
    static double[][] C = new double[n][n];

    public static void main(String[] args) {
        Random r = new Random();
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                A[i][j] = r.nextDouble();
                B[i][j] = r.nextDouble();
                C[i][j] = 0.0;
            }

        long start = System.nanoTime();
        for (int i = 0; i < n; i++)
            for (int k = 0; k < n; k++)
                for (int j = 0; j < n; j++)
                    C[i][j] += A[i][k] * B[k][j];
        long stop = System.nanoTime();

        double seconds = (stop - start) * 1e-9;
        System.out.println("Elapsed time in seconds: " + seconds);
    }
}`,
        explanation: [
          '`Random.nextDouble()` fills A and B. `System.nanoTime()` gives nanoseconds, so the difference × 10⁻⁹ is seconds.',
          'This version uses the **i, k, j** loop order (see "Loop order" below).',
          'Sample runs: n = 1000 ≈ 47.8 s, n = 2000 ≈ 152.5 s, n = 2500 ≈ 280.7 s. Timings vary between machines.',
        ],
      },
    ],
  },
  {
    id: 'c-version',
    title: 'Version 3: C / C++',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Global arrays, random fill and wall-clock timing',
        code: `#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#define n 500

double A[n][n], B[n][n], C[n][n];      // global: not on the stack

int main(void) {
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            A[i][j] = (double) rand() / (double) RAND_MAX;   // 0.0 … 1.0
            B[i][j] = (double) rand() / (double) RAND_MAX;
            C[i][j] = 0;
        }

    struct timespec start, end;
    clock_gettime(CLOCK_REALTIME, &start);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            for (int k = 0; k < n; k++)
                C[i][j] += A[i][k] * B[k][j];
    clock_gettime(CLOCK_REALTIME, &end);

    double seconds = (end.tv_sec - start.tv_sec)
                   + (end.tv_nsec - start.tv_nsec) / 1000000000.0;
    printf("Elapsed time in seconds: %f\\n", seconds);
    return 0;
}`,
        explanation: [
          'The matrices are global, so large n does not overflow the stack. `rand() / RAND_MAX` gives values between 0 and 1.',
          '`clock_gettime(CLOCK_REALTIME, …)` reads wall-clock time as seconds plus nanoseconds, and the two parts are combined into seconds.',
          'Including `<omp.h>` or defining a thread count does **not** make this parallel. Without an OpenMP directive such as `#pragma omp parallel for`, the loops run on one thread.',
          'The same machine and size can give very different times depending on loop order and compiler settings. In one run, n = 600 with i, j, k took about 7 s.',
        ],
      },
    ],
  },
  {
    id: 'why-speeds-differ',
    title: 'Why is Python slow and C fast?',
    blocks: [
      {
        type: 'table',
        columns: ['Language', 'How it runs', 'Effect on speed'],
        rows: [
          ['Python', '**Interpreted**: an interpreter reads, interprets and performs each statement at run time, updating the machine state', 'Flexible (dynamic typing, late binding, dynamic code changes), but the interpretation overhead makes it slowest'],
          ['Java', 'Compiled to **bytecode** that runs on the JVM, which interprets it or compiles it to native code **just in time (JIT)**', 'Recovers much of the lost performance, and adapts optimisation to how the program actually runs'],
          ['C / C++', 'Compiled **directly to machine code** for the target architecture', 'Fastest: highly optimised by the compiler, with no interpreter or run-time compilation'],
        ],
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'When code first runs, the JVM **interprets** it.',
          'The run-time system **counts** how often each piece of code executes.',
          'Code that executes frequently ("hot" code) is **compiled to machine code** in real time.',
          'Later executions use the faster compiled version.',
        ],
      },
    ],
  },
  {
    id: 'caches',
    title: 'Caches and locality',
    blocks: [
      {
        type: 'definitions',
        items: [
          { term: 'Cache', definition: 'A set of memory locations that can be accessed faster than main memory, usually on the same chip as the CPU.' },
          { term: 'Levels', definition: 'L1 is the smallest and fastest, then L2, then L3 (largest and slowest), then main memory.' },
          { term: 'Cache hit / miss', definition: 'A **hit** finds the requested data in the cache. A **miss** must fetch the block from a lower level or from main memory, and is much slower.' },
          { term: 'Cache line', definition: 'The **minimal block** of data transferred between memory and cache (64 bytes on the Haswell example).' },
          { term: 'Principle of locality', definition: 'Programs tend to access the same set of memory locations repeatedly over a short time.' },
          { term: 'Spatial locality', definition: 'Accessing **nearby** locations, for example consecutive array elements.' },
          { term: 'Temporal locality', definition: 'Accessing the **same** location again in the near future.' },
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Locality in a simple sum',
        code: `float z[1000];
float sum = 0.0;
for (int i = 0; i < 1000; i++)
    sum += z[i];      // z: spatial locality, sum: temporal locality`,
      },
      {
        type: 'table',
        caption: 'Writes create a mismatch between cache and memory. Example: a cache line holds A[0][0…3] (4 × 64 bits = 256 bits), and the program sets A[0][1] = 5.',
        columns: ['Policy', 'What happens'],
        rows: [
          ['Write-through', 'The cache line is updated **and** main memory is updated at the same time (A[0][1] becomes 5 in RAM immediately).'],
          ['Write-back', 'Only the cache is updated, and the line is marked **dirty** (flag = 1). When the line is later replaced, for example by A[4][0…3], the dirty line is first written to memory and the flag is reset to 0.'],
        ],
      },
    ],
  },
  {
    id: 'loop-order',
    title: 'Loop order and spatial locality',
    blocks: [
      {
        type: 'paragraph',
        text: 'The three loops can be put in **any order without changing the result**: each C[i][j] still receives the same products, added in the same k order. Performance changes dramatically, because C stores matrices in **row-major order**: each row is contiguous in memory.',
      },
      {
        type: 'table',
        caption: 'Measured with n = 4096 in C. Which matrix the innermost loop walks along decides the speed.',
        columns: ['Order (outer → inner)', 'Inner-loop access', 'Running time'],
        rows: [
          ['i, j, k', 'A[i][k] along a row (good). B[k][j] down a column, 4096 elements apart (poor). C[i][j] fixed (excellent).', '≈ 1155.77 s'],
          ['**i, k, j**', 'B[k][j] and C[i][j] both along rows (contiguous). A[i][k] fixed.', '**≈ 177.68 s** (fastest)'],
          ['j, k, i', 'A[i][k] and C[i][j] both down columns (poor). B[k][j] fixed.', '≈ 3056.63 s (slowest)'],
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'Why i, k, j wins',
        text: 'With j innermost, consecutive iterations touch consecutive addresses in both B and C, so every cache line loaded is fully used. When the innermost loop moves down a column, each access jumps a whole row and lands in a different cache line. That is the same effect as the cache-thrashing example in Lecture 4.',
      },
    ],
  },
  {
    id: 'interleaving',
    title: 'Interleaving, reordering and speculation',
    blocks: [
      {
        type: 'paragraph',
        text: '**Interleaving** arranges the operations of concurrent threads in some order. Two threads start with a = b = 0:',
      },
      {
        type: 'code',
        language: 'c',
        code: `// Thread A            // Thread B
a = 1;                  b = 1;
c = b;                  d = a;`,
      },
      {
        type: 'table',
        caption: 'All six interleavings that keep each thread\'s own order.',
        columns: ['Order of execution', 'c', 'd'],
        rows: [
          ['a=1, c=b, b=1, d=a', '0', '1'],
          ['a=1, b=1, c=b, d=a', '1', '1'],
          ['a=1, b=1, d=a, c=b', '1', '1'],
          ['b=1, a=1, c=b, d=a', '1', '1'],
          ['b=1, a=1, d=a, c=b', '1', '1'],
          ['b=1, d=a, a=1, c=b', '1', '0'],
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Can c and d both be 0?',
        text: 'Not in any interleaving: whichever load runs last must see the other thread\'s store. However, compilers and processors may **reorder** independent instructions for speed (for example, `a = b + 5; x = y + 4;` may run in reverse order). Background: on real multi-core hardware a store can also be delayed in a buffer, so c = 0 and d = 0 **can** be observed. Unsynchronised shared variables like these are a data race.',
      },
      {
        type: 'code',
        language: 'c',
        title: 'Speculation',
        code: `z = x + y;
if (z > 0)
    w = x;
else
    w = y;`,
        explanation: [
          'To use multiple issue, the system must find instructions that can run at the same time.',
          'With **speculation**, the compiler or processor **guesses**, for example that z will be positive, and executes `w = x` before the comparison finishes.',
          'If the guess is wrong, the speculative result is discarded and `w = y` is computed instead.',
        ],
      },
    ],
  },
];

export const examPoints: string[] = [
  'Fc = Fe / Fh. For example, 500 TFLOPS achieved on a 1 PFLOPS peak gives 0.5 (50%).',
  'Peak FLOPS = sockets × cores × clock (Hz) × FLOPs per cycle. 2 × 8 × 3 GHz × 8 = 384 GFLOPS.',
  'n × n matrix multiplication costs 2n³ floating-point operations, O(n³).',
  'Python (interpreted) is slowest, Java (bytecode + JIT) is in between, and C (compiled to machine code) is fastest.',
  'Spatial locality means nearby addresses. Temporal locality means the same address again soon. A cache line is the unit of transfer.',
  'Write-through updates memory immediately. Write-back marks the line dirty and writes it when it is evicted.',
  'Loop order does not change the result, but **i, k, j** is fastest in row-major C because the inner loop walks rows of B and C.',
  'Including `<omp.h>` does not parallelise anything. You need a directive.',
  'In the two-thread example, (c, d) can be (0,1), (1,0) or (1,1) under interleaving. Reordering can expose (0,0) on real hardware.',
];

export const quickRevision: string[] = [
  'Frontier reached 1.1 exaFLOPS and was the first standalone exascale machine.',
  'Matrix element formula: c_ij = Σ a_ik · b_kj.',
  'For n = 4096 the work is 2n³ = 2³⁷ operations.',
  'Python at n = 4096 took 21,042 s, about 6.5 MFLOPS.',
  'Haswell peak is about 835 GFLOPS.',
  'JIT means interpret first, then compile the hot code.',
  'Cache order: L1 (fastest) → L2 → L3 → main memory.',
  'C arrays are row-major, so walk the last index innermost.',
  'Loop-order timings: ikj ≈ 178 s, ijk ≈ 1156 s, jki ≈ 3057 s.',
  'Speculation means guess, execute early, and undo if wrong.',
];
