import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l11-e01',
    style: 'define-explain',
    prompt: "State Amdahl's law, define each variable, and derive the maximum speedup as the number of processors grows without limit.",
    keyConcepts: ['S(p) = 1 / ((1 − c) + c/p)', 'c = parallel fraction', '1 − c = serial fraction', 'p = processors', 'Limit 1 / (1 − c)', 'Fixed problem size'],
    shortAnswer: [
      '**S(p) = 1 / ((1 − c) + c/p)**, where c = parallel fraction, 1 − c = serial fraction, p = processors.',
      'As p → ∞, c/p → 0, so **S(∞) = 1 / (1 − c)**. E.g. c = 0.95 → at most 20×.',
    ],
    modelAnswer: [
      "Amdahl's law predicts the theoretical maximum speedup of a fixed-size problem when only part of it can be parallelised: **S(p) = 1 / ((1 − c) + c/p)**.",
      'Here **c** is the fraction of the program that can run in parallel, **1 − c** is the fraction that must run sequentially, and **p** is the number of processors. The serial part keeps its full length, and only the parallel part is divided by p.',
      'As p → ∞, the term c/p → 0, so **S(∞) = 1 / (1 − c)**. Speedup can never exceed the reciprocal of the serial fraction. For example, c = 4/5 gives at most 5×, and c = 0.95 gives at most 20×, however many processors are added.',
    ],
    whyItMatters: 'This bound explains why reducing serial code matters more than adding hardware once a program is mostly parallel.',
    structure: ['Purpose of the law', 'Formula', 'Define c, 1 − c and p', 'Take the limit', 'Numerical example'],
  },
  {
    id: 'l11-e02',
    style: 'trace-execution',
    prompt: 'A program takes 100 s on one core and is 50% serial. Trace its run time and speedup on 1, 2, 5 and 10 cores, and explain what happens as cores keep increasing.',
    assumptions: ['The parallel part divides perfectly among the cores.', 'There is no communication or scheduling overhead.'],
    keyConcepts: ['Serial time fixed at 50 s', 'Parallel time = 50 / p', 'Speedup = 100 / T(p)', 'Sequential portion dominates', 'Limit of 2×'],
    shortAnswer: [
      'Time = 50 + 50/p s: 1 core 100 s (1×); 2 cores 75 s (1.33×); 5 cores 60 s (1.67×); 10 cores 55 s (1.82×).',
      'Only the parallel half shrinks, so time approaches 50 s and speedup approaches **2×** (= 1 / (1 − 0.5)).',
    ],
    modelAnswer: [
      'Time = 50 s (serial) + 50 / p s (parallel).',
      '**1 core:** 50 + 50 = 100 s, speedup 1×. **2 cores:** 50 + 25 = 75 s, speedup 1.33×. **5 cores:** 50 + 10 = 60 s, speedup 1.67×. **10 cores:** 50 + 5 = 55 s, speedup 1.82×.',
      'Each extra core helps less, because only the parallel 50 s shrinks. The time approaches 50 s, so the speedup approaches 100 / 50 = **2×**, which matches 1 / (1 − c) with c = 0.5.',
    ],
    whyItMatters: 'Building the table by hand shows why Amdahl curves flatten, before any formula is used.',
    structure: ['Write the time model', 'Compute each row', 'Compute speedups', 'State the limit'],
  },
  {
    id: 'l11-e03',
    style: 'trace-execution',
    prompt: "A program is 95% parallel. Use Amdahl's law to compute the speedup and efficiency on 3, 8 and 1000 cores. What do the results show?",
    assumptions: ['c = 0.95, and efficiency E = S / p.'],
    keyConcepts: ['Substitute c and p', 'Show the denominator', 'Efficiency = S / p', 'Diminishing returns', 'Limit 20×'],
    shortAnswer: [
      'p = 3: S ≈ **2.73×**, E ≈ 0.91. p = 8: S ≈ **5.93×**, E ≈ 0.74. p = 1000: S ≈ **19.63×**, E ≈ 0.02.',
      'Speedup approaches the 20× limit (1 / 0.05) while efficiency collapses; most cores wait on the serial 5%.',
    ],
    modelAnswer: [
      '**p = 3:** S = 1 / (0.05 + 0.95/3) = 1 / (0.05 + 0.3167) = 1 / 0.3667 ≈ **2.73×**. E ≈ 2.73 / 3 ≈ 0.91.',
      '**p = 8:** S = 1 / (0.05 + 0.11875) = 1 / 0.16875 ≈ **5.93×**. E ≈ 5.93 / 8 ≈ 0.74.',
      '**p = 1000:** S = 1 / (0.05 + 0.00095) = 1 / 0.05095 ≈ **19.63×**. E ≈ 19.63 / 1000 ≈ 0.02.',
      'Speedup keeps rising but approaches the 20× limit (1 / 0.05), while efficiency collapses: most of the 1000 cores sit idle waiting for the serial 5%.',
    ],
    whyItMatters: 'Exact arithmetic matters: a small slip in the denominator gives a badly wrong speedup, so always show the working.',
  },
  {
    id: 'l11-e04',
    style: 'trace-execution',
    prompt: 'You need an 80× speedup on 100 processors. What is the largest fraction of the computation that can be sequential? Show every step.',
    keyConcepts: ['Rearrange Amdahl for c', '1/80 = 0.0125', 'c ≈ 0.9975', 'Serial ≤ 0.25%'],
    shortAnswer: [
      '80 = 1 / ((1 − c) + c/100) → 1 − 0.99c = 0.0125 → c ≈ 0.9975.',
      'At most **≈ 0.25%** of the computation may be sequential.',
    ],
    modelAnswer: [
      'Start from 80 = 1 / ((1 − c) + c/100).',
      'Invert: (1 − c) + c/100 = 1/80 = 0.0125.',
      'Simplify: 1 − c + 0.01c = 1 − 0.99c = 0.0125, so 0.99c = 0.9875 and c = 0.9875 / 0.99 ≈ **0.9975** (99.75% parallel).',
      'So at most **1 − c ≈ 0.25%** of the computation time may be sequential. High speedups on many processors demand almost perfectly parallel code.',
    ],
    whyItMatters: 'Working backwards from a target speedup is how Amdahl\'s law is used to set realistic engineering goals.',
  },
  {
    id: 'l11-e05',
    style: 'discuss',
    prompt: 'A manager asks for a 5× speedup on a 16-core machine for code that is 25% inherently serial. Is the request reasonable? Support your answer with calculations.',
    keyConcepts: ['c = 0.75', 'S(16) ≈ 3.37', 'S(∞) = 4', 'Impossible as stated', 'Reduce the serial part'],
    shortAnswer: [
      'c = 0.75, p = 16: S = 1 / (0.25 + 0.75/16) ≈ **3.37×**; even with infinite cores the limit is 1 / 0.25 = **4×**.',
      'So 5× is not reasonable. Only reducing the serial part (a different algorithm) or growing the parallel workload could exceed 4×.',
    ],
    modelAnswer: [
      'With c = 0.75 and p = 16: S = 1 / (0.25 + 0.75/16) = 1 / (0.25 + 0.046875) = 1 / 0.296875 ≈ **3.37×**.',
      'Even with infinitely many cores the limit is 1 / 0.25 = **4×**. A 5× speedup is therefore impossible for this code, however hard the team works on the parallel part.',
      'The only way to exceed 4× is to change the algorithm so that less of it is serial, or to solve a larger problem in which the parallel part grows (which Amdahl\'s fixed-size model does not cover).',
    ],
    whyItMatters: 'Amdahl\'s law turns an argument about effort into a calculation, which is how performance expectations should be set.',
  },
  {
    id: 'l11-e06',
    style: 'compare-contrast',
    prompt: 'Define work and span, state the work law and the span law, and explain how together they bound the run time on p processors.',
    keyConcepts: ['Work T(n,1) = sum of strand times', 'Span T(n,∞) = critical path', 'T(n,p) ≥ T(n,1)/p', 'T(n,p) ≥ T(n,∞)', 'Combined max bound', 'Parallelism = work/span'],
    shortAnswer: [
      '**Work** T(n,1): total time on one processor. **Span** T(n,∞): the critical path (longest dependent chain).',
      '**Work law:** T(n,p) ≥ T(n,1)/p. **Span law:** T(n,p) ≥ T(n,∞). Together: **T(n,p) ≥ max(T(n,1)/p, T(n,∞))**; parallelism = work ÷ span bounds the speedup.',
    ],
    modelAnswer: [
      '**Work**, T(n,1), is the total time on one processor: the sum of all strand times in the program\'s DAG. **Span**, T(n,∞), is the time of the longest chain of dependent strands, the critical path. It is the run time with unlimited processors.',
      'The **work law** T(n,p) ≥ T(n,1)/p says p processors can at best share the work evenly. The **span law** T(n,p) ≥ T(n,∞) says dependencies cannot be overcome by adding processors.',
      'Together: **T(n,p) ≥ max(T(n,1)/p, T(n,∞))**. Work ÷ span is the **parallelism**, an upper bound on speedup. In the DAG with work 183 ms and span 68 ms it is ≈ 2.69, so more than about 3 processors brings no benefit.',
    ],
    whyItMatters: 'Work and span judge an algorithm itself, independent of any machine, and show whether adding processors can possibly help.',
    structure: ['Define work', 'Define span', 'Work law', 'Span law', 'Combined bound and parallelism'],
  },
  {
    id: 'l11-e07',
    style: 'trace-execution',
    prompt: 'A parallel program has work 500 ms and span 100 ms and runs on 5 processors. (a) Is this realistic? (b) Apply the work law and the span law. (c) Find the minimum achievable run time. (d) Find the upper-bound speedup, and say whether more processors would help.',
    keyConcepts: ['Span ≤ work', 'Work law: 500/5', 'Span law: 100', 'max(100, 100)', 'Parallelism = 5'],
    shortAnswer: [
      '(a) Realistic: span 100 ms ≤ work 500 ms. (b) Work law: T ≥ 500/5 = 100 ms; span law: T ≥ 100 ms.',
      '(c) Minimum T(n,5) = **100 ms**. (d) Parallelism = 500/100 = **5×**; more than 5 processors cannot beat the 100 ms span.',
    ],
    modelAnswer: [
      '**(a)** Yes. The span (the longest dependent chain) can never exceed the total work, and 100 ms ≤ 500 ms.',
      '**(b)** Work law: T(n,5) ≥ 500 / 5 = 100 ms. Span law: T(n,5) ≥ 100 ms.',
      '**(c)** T(n,5) ≥ max(100, 100) = **100 ms**, achievable only with perfect scheduling and no overhead.',
      '**(d)** Parallelism = 500 / 100 = **5×**. With 5 processors both bounds meet at 100 ms. Beyond 5 processors the work bound drops below 100 ms, but the span bound stays at 100 ms, so there are diminishing returns and no further gain.',
    ],
    whyItMatters: 'Applying both laws step by step is the standard way to analyse the scalability of a parallel algorithm.',
  },
  {
    id: 'l11-e08',
    style: 'complete-code',
    prompt: 'Complete the missing expressions so the program prints the Amdahl speedup and efficiency for a program that is 90% parallel. Then give the four lines it prints.',
    code: `#include <stdio.h>

double amdahl_speedup(double c, int p) {
    return /* (1) */;
}

int main(void) {
    int cores[] = {1, 2, 4, 8};
    for (int k = 0; k < 4; k++) {
        double s = amdahl_speedup(0.9, cores[k]);
        printf("p=%d S=%.2f E=%.2f\\n", cores[k], s, /* (2) */);
    }
    return 0;
}`,
    codeLanguage: 'c',
    keyConcepts: ['1.0 / ((1.0 − c) + c / p)', 'Floating-point division', 'Efficiency = S / p', 'Diminishing returns'],
    shortAnswer: [
      '(1) `1.0 / ((1.0 - c) + c / p)` (2) `s / cores[k]`.',
      'Output: `p=1 S=1.00 E=1.00`, `p=2 S=1.82 E=0.91`, `p=4 S=3.08 E=0.77`, `p=8 S=4.71 E=0.59`.',
    ],
    modelAnswer: [
      '**(1)** `1.0 / ((1.0 - c) + c / p)`. Because `c` is a `double`, `c / p` uses floating-point division.',
      '**(2)** `s / cores[k]`, the efficiency (speedup divided by the number of processors).',
      'Output: `p=1 S=1.00 E=1.00`, `p=2 S=1.82 E=0.91`, `p=4 S=3.08 E=0.77`, `p=8 S=4.71 E=0.59`. Working: 1/(0.1 + 0.45) ≈ 1.818, 1/(0.1 + 0.225) ≈ 3.077, 1/(0.1 + 0.1125) ≈ 4.706.',
      'The speedup rises toward the 10× limit (1 / 0.1) while efficiency falls, which is the same pattern as in the worked examples.',
    ],
    whyItMatters: 'Turning the formula into code checks that you know exactly which quantity is divided by p, and shows how efficiency is computed from speedup.',
  },
  {
    id: 'l11-e09',
    style: 'find-fix',
    prompt: 'This program should print the Amdahl speedup for a 95% parallel program on 8 cores, but it prints `S = 1.00`. Find the error, explain it, and fix it.',
    code: `#include <stdio.h>

int main(void) {
    int parallel_percent = 95;
    int p = 8;
    double c = parallel_percent / 100;
    double s = 1 / ((1 - c) + c / p);
    printf("S = %.2f\\n", s);
    return 0;
}`,
    codeLanguage: 'c',
    keyConcepts: ['Integer division truncates', 'c becomes 0.0', 'S = 1', 'Use 100.0', 'Correct result ≈ 5.93'],
    shortAnswer: [
      '**Error:** `parallel_percent / 100` is integer division, giving 0, so c = 0 and S = 1.',
      '**Fix:** `double c = parallel_percent / 100.0;` → S = 1 / (0.05 + 0.95/8) ≈ **5.93**.',
    ],
    modelAnswer: [
      '**Error:** `parallel_percent / 100` divides two `int`s, so the result is truncated to `0` before it is stored in the `double`. With c = 0.0, the formula gives 1 / (1 + 0) = 1, so the program reports no speedup at all.',
      '**Fix:** force floating-point division, for example `double c = parallel_percent / 100.0;`.',
      'With c = 0.95: S = 1 / (0.05 + 0.95/8) = 1 / 0.16875 ≈ 5.93, so it prints `S = 5.93`. The other divisions are fine, because `c` is now a `double`.',
    ],
    whyItMatters: 'Integer division is a classic C bug in performance calculations: the program compiles and runs but silently gives a wrong number.',
  },
  {
    id: 'l11-e10',
    style: 'define-explain',
    prompt: 'Explain performance per watt and memory-bandwidth efficiency. Compute each for: (a) a system delivering 2.1 GFLOPS at 1 W; (b) a program achieving 60 GB/s on hardware with an 80 GB/s peak.',
    keyConcepts: ['FLOPS / W', 'Power as an HPC constraint', 'Bc = Be / Bh', 'Bc near 1 is good', 'GPU alignment and access patterns'],
    shortAnswer: [
      '**Performance per watt** = FLOPS ÷ power: (a) 2.1 GFLOPS / 1 W = **2.1 GFLOPS/W**.',
      '**Bandwidth efficiency** Bc = achieved ÷ peak: (b) 60 / 80 = **0.75** (75%). Poorly used bandwidth means extra cores do not help.',
    ],
    modelAnswer: [
      '**Performance per watt** = FLOPS ÷ power. It measures how much computation is obtained for each watt, which matters because large systems (Titan needed 8.2 MW) are limited by energy cost. **(a)** 2.1 GFLOPS / 1 W = **2.1 GFLOPS/W**.',
      '**Memory bandwidth** is how fast data moves between processor and memory (GB/s). Its efficiency is **Bc = Be / Bh**, the achieved bandwidth over the hardware maximum. **(b)** 60 / 80 = **0.75**, so the program uses 75% of the available bandwidth.',
      'If bandwidth is poorly used, adding cores does not help. On GPUs, reaching full bandwidth also requires aligned data and regular access patterns.',
    ],
    whyItMatters: 'Speed is not the only metric: energy use and memory throughput often limit real parallel systems before arithmetic does.',
  },
];
