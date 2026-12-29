import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l12-e01',
    style: 'explain-code',
    prompt: 'Explain what this Python program does, how the matrices are built, and how many floating-point operations the timed part performs for a given n.',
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
    codeLanguage: 'python',
    keyConcepts: ['Nested list comprehensions', 'random.random() in [0, 1)', 'c_ij = Σ a_ik b_kj', 'Triple loop, O(n³)', '2n³ operations', 'Wall-clock timing with time()'],
    shortAnswer: [
      'It builds two n × n matrices of random numbers in [0, 1) (list comprehensions) and a zero matrix C, then uses a triple loop so that `C[i][j]` becomes the dot product of row i of A and column j of B: c_ij = Σ_k a_ik · b_kj.',
      'The inner statement runs n³ times with one multiply and one add: **2n³** operations (16,000,000 for n = 200). `time()` before and after gives the elapsed seconds.',
    ],
    modelAnswer: [
      '**Building the data:** each matrix is a list of n lists. The comprehension `[[random.random() for col in range(n)] for row in range(n)]` creates n rows of n random numbers in [0, 1). C is built the same way, filled with zeros.',
      '**The computation:** for each row i and column j, the inner loop over k adds `A[i][k] * B[k][j]` into `C[i][j]`, so C[i][j] ends as the dot product of row i of A and column j of B. That is the definition c_ij = Σ_k a_ik · b_kj.',
      '**Cost:** the innermost statement runs n³ times, and each run does one multiply and one add, giving **2n³** floating-point operations. For n = 200 that is 2 × 8,000,000 = 16,000,000 operations.',
      '**Timing:** `time()` is read before and after the loops, and the difference is printed as the elapsed seconds.',
    ],
    whyItMatters: 'Counting operations and explaining each loop is the first step to judging whether a measured time is good or poor.',
    structure: ['Data structures', 'Loop logic and formula', 'Operation count', 'Timing'],
  },
  {
    id: 'l12-e02',
    style: 'predict-output',
    prompt: 'What exactly does this Java program print?',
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
    codeLanguage: 'java',
    keyConcepts: ['A[i][j] = i (row index)', 'B[i][j] = j (column index)', 'C[i][j] = i + j', 'print vs println', 'Tab-separated rows'],
    shortAnswer: [
      'C[i][j] = i + j, so it prints `Sum of the matrices:` then the rows `0 1 2 3`, `1 2 3 4`, `2 3 4 5`, `3 4 5 6` (tab-separated, one row per line).',
    ],
    modelAnswer: [
      'A holds the row number in every column, and B holds the column number in every row, so **C[i][j] = i + j**.',
      'The program prints a heading, then one line per row. `print` adds each value followed by a tab, and `println()` ends the row:',
      '`Sum of the matrices:`, then `0 1 2 3`, then `1 2 3 4`, then `2 3 4 5`, then `3 4 5 6` (values separated by tab characters, each row with a trailing tab).',
    ],
    whyItMatters: 'Tracing simple array code by hand builds the habit of reasoning about indices, which is exactly what matrix multiplication and its loop orders depend on.',
  },
  {
    id: 'l12-e03',
    style: 'complete-code',
    prompt: 'Complete the three missing parts of this C program so that it multiplies the matrices and prints the elapsed wall-clock time in seconds.',
    code: `#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#define n 500

double A[n][n], B[n][n], C[n][n];

int main(void) {
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            A[i][j] = (double) rand() / (double) RAND_MAX;
            B[i][j] = (double) rand() / (double) RAND_MAX;
            C[i][j] = 0;
        }

    struct timespec start, end;
    clock_gettime(CLOCK_REALTIME, &start);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            for (int k = 0; k < n; k++)
                /* (1) */;
    /* (2) */;

    double seconds = /* (3) */;
    printf("Elapsed time in seconds: %f\\n", seconds);
    return 0;
}`,
    codeLanguage: 'c',
    keyConcepts: ['C[i][j] += A[i][k] * B[k][j]', 'Second clock_gettime call', 'tv_sec and tv_nsec', 'Convert nanoseconds to seconds', 'Global arrays avoid stack overflow'],
    shortAnswer: [
      '(1) `C[i][j] += A[i][k] * B[k][j]` (2) `clock_gettime(CLOCK_REALTIME, &end)` (3) `(end.tv_sec - start.tv_sec) + (end.tv_nsec - start.tv_nsec) / 1000000000.0`.',
      'The nanosecond difference is divided by 10⁹ in floating point; only the multiplication is timed.',
    ],
    modelAnswer: [
      '**(1)** `C[i][j] += A[i][k] * B[k][j]`, which accumulates one product of row i of A and column j of B.',
      '**(2)** `clock_gettime(CLOCK_REALTIME, &end)`, which records the end time immediately after the loops, so that only the multiplication is timed.',
      '**(3)** `(end.tv_sec - start.tv_sec) + (end.tv_nsec - start.tv_nsec) / 1000000000.0`. A `timespec` stores whole seconds and nanoseconds separately, so the nanosecond difference must be divided by 10⁹. Using `1000000000.0` keeps the division in floating point.',
      'The matrices are declared globally, so large values of n do not overflow the stack, and `rand() / RAND_MAX` gives values between 0 and 1.',
    ],
    whyItMatters: 'Correct timing code is essential for every performance comparison in the course. Timing the wrong region or mixing up units makes the results meaningless.',
  },
  {
    id: 'l12-e04',
    style: 'trace-execution',
    prompt: 'Trace this loop for the 2 × 2 matrices shown. Give the value of `C[1][0]` after each update, and give the final matrix C.',
    code: `double A[2][2] = {{1, 2}, {3, 4}};
double B[2][2] = {{5, 6}, {7, 8}};
double C[2][2] = {{0, 0}, {0, 0}};

for (int i = 0; i < 2; i++)
    for (int k = 0; k < 2; k++)
        for (int j = 0; j < 2; j++)
            C[i][j] += A[i][k] * B[k][j];`,
    codeLanguage: 'c',
    keyConcepts: ['i, k, j order', 'Partial sums', 'c_10 = a_10 b_00 + a_11 b_10', 'Same result as i, j, k'],
    shortAnswer: [
      'C[1][0]: k = 0 → 3 × 5 = **15**; k = 1 → 15 + 4 × 7 = **43**.',
      'Final **C = [[19, 22], [43, 50]]**. The i, k, j order gives the same result as i, j, k; only the memory access pattern (speed) differs.',
    ],
    modelAnswer: [
      'C[1][0] is updated only when i = 1 and j = 0. **k = 0:** C[1][0] = 0 + A[1][0] × B[0][0] = 3 × 5 = **15**. **k = 1:** C[1][0] = 15 + A[1][1] × B[1][0] = 15 + 4 × 7 = **43**.',
      'Final matrix: C[0][0] = 1·5 + 2·7 = 19, C[0][1] = 1·6 + 2·8 = 22, C[1][0] = 43, C[1][1] = 3·6 + 4·8 = 50. So **C = [[19, 22], [43, 50]]**.',
      'Although the loop order is i, k, j, each C[i][j] receives the same products, added in increasing k order. The result is identical to the i, j, k order. Only the memory access pattern, and so the speed, differs.',
    ],
    whyItMatters: 'Tracing a tiny case by hand confirms both the formula and the claim that reordering the loops does not change the answer.',
  },
  {
    id: 'l12-e05',
    style: 'compare-code',
    prompt: 'Compare these two loop orders for multiplying n × n matrices stored in row-major order (C/C++). Do they give the same result? Which is faster, and why?',
    code: `// Version A: i, j, k
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        for (int k = 0; k < n; k++)
            C[i][j] += A[i][k] * B[k][j];

// Version B: i, k, j
for (int i = 0; i < n; i++)
    for (int k = 0; k < n; k++)
        for (int j = 0; j < n; j++)
            C[i][j] += A[i][k] * B[k][j];`,
    codeLanguage: 'c',
    keyConcepts: ['Same result', 'Row-major layout', 'Inner-loop stride', 'Spatial locality', 'Measured ≈ 1156 s vs ≈ 178 s'],
    shortAnswer: [
      'Both give the same result (same products, same k order).',
      '**A (i, j, k):** `B[k][j]` moves down a column, so nearly every access misses the cache. **B (i, k, j):** `B[k][j]` and `C[i][j]` walk along rows (good spatial locality), so B is much faster (≈ 178 s vs ≈ 1156 s at n = 4096).',
    ],
    modelAnswer: [
      '**Correctness:** both versions compute the same matrix. For each C[i][j], the products are added in the same increasing k order.',
      '**Version A (i, j, k):** the inner loop varies k. A[i][k] walks along a row (good), but **B[k][j] moves down a column**, jumping a whole row (n elements) on every step, so almost every access touches a new cache line.',
      '**Version B (i, k, j):** the inner loop varies j. **B[k][j] and C[i][j] both walk along rows**, using consecutive addresses, and A[i][k] stays fixed. Each cache line loaded is fully used, which is good spatial locality.',
      'In the n = 4096 measurements, version B took about **178 s** and version A about **1156 s**. The order j, k, i, which walks columns of both A and C, was slowest at about 3057 s.',
    ],
    whyItMatters: 'The same algorithm can run more than six times faster just by matching the loop order to the memory layout.',
    structure: ['Correctness', 'Access pattern of A', 'Access pattern of B', 'Measurements', 'Conclusion'],
  },
  {
    id: 'l12-e06',
    style: 'find-fix',
    prompt: 'This Java program should time a 500 × 500 matrix multiplication. It contains two errors: one stops it compiling, and one makes the printed time wrong. Find and fix both.',
    code: `import java.util.Random;

public class MatMul {
    static int n = 500L;
    static double[][] A = new double[n][n];
    static double[][] B = new double[n][n];
    static double[][] C = new double[n][n];

    public static void main(String[] args) {
        Random r = new Random();
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                A[i][j] = r.nextDouble();
                B[i][j] = r.nextDouble();
            }
        long start = System.nanoTime();
        for (int i = 0; i < n; i++)
            for (int k = 0; k < n; k++)
                for (int j = 0; j < n; j++)
                    C[i][j] += A[i][k] * B[k][j];
        long stop = System.nanoTime();
        double seconds = (stop - start) * 1e9;
        System.out.println("Elapsed time in seconds: " + seconds);
    }
}`,
    codeLanguage: 'java',
    keyConcepts: ['500L is a long literal', 'Lossy long → int conversion', 'nanoTime returns nanoseconds', 'Multiply by 1e-9', 'Arrays default to 0.0'],
    shortAnswer: [
      '**Compile error:** `static int n = 500L;` assigns a `long` to an `int` → `static int n = 500;`.',
      '**Logic error:** nanoseconds → seconds needs × 10⁻⁹ → `double seconds = (stop - start) * 1e-9;`.',
    ],
    modelAnswer: [
      '**Error 1 (compile):** `static int n = 500L;` assigns a `long` literal to an `int`. Java rejects this as a possible lossy conversion. **Fix:** `static int n = 500;`.',
      '**Error 2 (logic):** `System.nanoTime()` returns nanoseconds, so converting to seconds needs **× 10⁻⁹**, not × 10⁹. As written, the printed number is 10¹⁸ times too large. **Fix:** `double seconds = (stop - start) * 1e-9;`.',
      'C does not need explicit zeroing here: Java initialises `double` arrays to 0.0, so `C[i][j] +=` starts from 0.',
    ],
    whyItMatters: 'Both mistakes are typical: type rules that differ from C, and unit errors in timing code. Either one invalidates the benchmark.',
  },
  {
    id: 'l12-e07',
    style: 'compare-contrast',
    prompt: 'The same matrix multiplication is far slower in Python than in Java, and slower in Java than in C. Explain the execution model of each language and how it explains these differences.',
    keyConcepts: ['Interpreter overhead', 'Dynamic typing and late binding', 'Bytecode on the JVM', 'JIT compiles hot code', 'Ahead-of-time machine code'],
    shortAnswer: [
      '**Python:** interpreted, with dynamic typing, so every one of the n³ steps pays interpreter overhead (slowest).',
      '**Java:** bytecode on the JVM; hot code is **JIT-compiled** to native code, recovering much of the speed.',
      '**C:** compiled ahead of time to optimised machine code, usually fastest. NumPy or GPUs can close Python\'s gap.',
    ],
    modelAnswer: [
      '**Python** is interpreted: the interpreter reads, interprets and performs each statement at run time, handling dynamic types and late binding. That flexibility costs time on every one of the n³ inner-loop steps. At n = 4096 a pure-Python run took about 6 hours (≈ 6.5 MFLOPS).',
      '**Java** is compiled to bytecode that runs on the JVM. Code is first interpreted, but the run-time system counts how often each part executes and compiles frequently executed ("hot") code to native machine code just in time. The inner loop quickly becomes compiled code, which recovers much of the lost performance.',
      '**C** is compiled directly to optimised machine code for the target processor before it runs, with no interpreter or run-time compilation, so it is usually fastest.',
      'Libraries such as NumPy, or GPU acceleration, can close the gap for Python by running the heavy loops in compiled code.',
    ],
    whyItMatters: 'Choosing a language for performance-critical code means understanding where its overhead comes from, not just its syntax.',
  },
  {
    id: 'l12-e08',
    style: 'trace-execution',
    prompt: 'A Haswell server has 2 chips × 9 cores at 2.9 GHz, with 16 double-precision FLOPs per core per cycle. A pure-Python multiplication of two 4096 × 4096 matrices took 21,042 s. Compute the peak FLOPS, the operation count, the achieved FLOPS, and the fraction of peak.',
    assumptions: ['Matrix multiplication performs 2n³ floating-point operations.', '16 FLOPs per cycle means 8 fused multiply-adds, each counted as 2 operations.'],
    keyConcepts: ['Peak = clock × chips × cores × FLOPs/cycle', '2n³ = 2³⁷', 'Achieved = operations / time', 'Fc = Fe / Fh'],
    shortAnswer: [
      'Peak = 2.9×10⁹ × 2 × 9 × 16 ≈ **835 GFLOPS**. Operations = 2 × 4096³ ≈ **1.37 × 10¹¹**.',
      'Achieved ≈ 1.37 × 10¹¹ / 21,042 s ≈ **6.5 MFLOPS**, i.e. about **0.0008%** of peak.',
    ],
    modelAnswer: [
      '**Peak:** 2.9 × 10⁹ × 2 × 9 × 16 ≈ 8.35 × 10¹¹ ≈ **835 GFLOPS**.',
      '**Operations:** 2 × 4096³ = 2 × (2¹²)³ = 2³⁷ ≈ **1.37 × 10¹¹**.',
      '**Achieved:** 1.37 × 10¹¹ / 21,042 s ≈ **6.5 × 10⁶ FLOPS ≈ 6.5 MFLOPS**.',
      '**Fraction of peak:** Fc = 6.5 × 10⁶ / 8.35 × 10¹¹ ≈ 7.8 × 10⁻⁶, about **0.0008%**. Almost all of the machine\'s capability is wasted by interpretation overhead and a cache-unfriendly, single-threaded triple loop.',
    ],
    whyItMatters: 'A back-of-the-envelope calculation like this tells you whether code is close to the hardware\'s limit or far from it, before any optimisation is attempted.',
  },
  {
    id: 'l12-e09',
    style: 'trace-execution',
    prompt: 'Two threads start with a = b = 0 and run the code below concurrently. List every possible interleaving and the resulting values of c and d. Can c and d both end as 0?',
    code: `// Thread A            // Thread B
a = 1;                  b = 1;
c = b;                  d = a;`,
    codeLanguage: 'c',
    assumptions: ['Each thread executes its own two statements in program order.', 'Each statement is a single indivisible step (sequentially consistent interleaving).'],
    keyConcepts: ['Six interleavings', 'Possible outcomes (0,1), (1,0), (1,1)', '(0,0) impossible under interleaving', 'Reordering on real hardware', 'Data race'],
    shortAnswer: [
      'Six order-preserving interleavings give (c, d) = **(0, 1), (1, 0) or (1, 1)**. **(0, 0) cannot occur** under sequential consistency, because the last load runs after both stores.',
      'Background: real hardware/compilers may reorder or buffer stores, so (0, 0) can appear; the unsynchronised accesses are a data race.',
    ],
    modelAnswer: [
      'Keeping each thread\'s order gives 6 interleavings: a=1, c=b, b=1, d=a → (c, d) = (0, 1). a=1, b=1, c=b, d=a → (1, 1). a=1, b=1, d=a, c=b → (1, 1). b=1, a=1, c=b, d=a → (1, 1). b=1, a=1, d=a, c=b → (1, 1). b=1, d=a, a=1, c=b → (1, 0).',
      'So the possible outcomes are **(0, 1), (1, 0) and (1, 1)**. (0, 0) never occurs, because whichever load runs last executes after both stores and must see a 1.',
      'Background: on real hardware, compilers and processors may reorder independent instructions, and a store may wait in a buffer. Then (0, 0) **can** be observed. Because these shared variables are accessed without synchronisation, this is a data race, and the program needs synchronisation to make its result predictable.',
    ],
    whyItMatters: 'Enumerating interleavings is how concurrent behaviour is reasoned about, and it shows why intuition alone is not enough once hardware reordering is involved.',
  },
  {
    id: 'l12-e10',
    style: 'define-explain',
    prompt: 'Explain the principle of locality, cache hits and misses, and cache lines. Then describe what happens under write-through and write-back caches when a program sets `A[0][1] = 5` while A[0][0…3] is in one cache line.',
    keyConcepts: ['Spatial vs temporal locality', 'Hit vs miss', 'Cache line = unit of transfer', '4 × 64 bits = 256 bits', 'Write-through updates RAM now', 'Write-back: dirty flag, write on eviction'],
    shortAnswer: [
      '**Locality:** spatial (nearby addresses) and temporal (same address soon). **Hit** = data in cache (fast); **miss** = fetched from a lower level (slow). Data moves in **cache lines** (e.g. A[0][0…3] = one 256-bit line).',
      '**Write-through:** cache and RAM updated immediately. **Write-back:** only the cache is updated and the line is marked **dirty**; it is written to RAM when evicted.',
    ],
    modelAnswer: [
      '**Locality:** programs tend to reuse the same set of memory locations over a short time. **Spatial** locality is accessing nearby addresses (consecutive array elements). **Temporal** locality is accessing the same address again soon (such as a running `sum`).',
      'A **hit** finds the requested data in the cache, which is fast. A **miss** must fetch it from a lower level (L2, L3) or from main memory, which is slow. Data moves in **cache lines**, the minimal block transferred, so one miss loads several neighbouring values. Four 64-bit doubles A[0][0…3] form a 256-bit line.',
      '**Write-through:** the line in the cache and the value in main memory are both updated immediately, so A[0][1] becomes 5 in RAM at once.',
      '**Write-back:** only the cache is updated, and the line is marked **dirty** (flag = 1). RAM is temporarily out of date. When the line is later replaced, for example to load A[4][0…3], the dirty line is first copied to RAM and the flag is reset to 0.',
    ],
    whyItMatters: 'Locality and cache lines explain the large loop-order differences in matrix multiplication, and write policies explain when memory and cache can disagree.',
  },
];
