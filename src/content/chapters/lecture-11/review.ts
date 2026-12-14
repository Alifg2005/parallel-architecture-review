import type { ReviewSection } from '../../schema';

export const sections: ReviewSection[] = [
  {
    id: 'performance-measures',
    title: 'Performance measures in this chapter',
    blocks: [
      {
        type: 'list',
        ordered: true,
        items: [
          "**Amdahl's law**: the speedup limit set by the serial part of a program.",
          '**Quality of a parallel algorithm**: work and span.',
          '**Performance per watt**: computing done per unit of energy.',
          '**Memory bandwidth**: how fast data moves between processor and memory.',
        ],
      },
    ],
  },
  {
    id: 'serial-part',
    title: 'The serial part does not shrink',
    summary: 'Time taken = serial part + parallel part ÷ number of cores.',
    blocks: [
      {
        type: 'table',
        caption: 'A program that is 50% serial and 50% parallel, taking 100 s on one core.',
        columns: ['Cores', 'Serial part', 'Parallel part', 'Total time', 'Speedup'],
        rows: [
          ['1', '50 s', '50 s', '100 s', '1×'],
          ['2', '50 s', '50 ÷ 2 = 25 s', '75 s', '1.33×'],
          ['5', '50 s', '50 ÷ 5 = 10 s', '60 s', '1.67×'],
          ['10', '50 s', '50 ÷ 10 = 5 s', '55 s', '1.82×'],
        ],
      },
      {
        type: 'callout',
        tone: 'exam',
        title: 'Why speedup flattens',
        text: 'Only the parallel portion gets smaller as cores are added. The sequential portion stays the same size, so it becomes more and more dominant. Here the time can never drop below 50 s, however many cores are used.',
      },
    ],
  },
  {
    id: 'amdahl-formula',
    title: "Amdahl's law",
    blocks: [
      {
        type: 'paragraph',
        text: "**Amdahl's law** gives the maximum expected improvement to a whole system when only part of it is improved. In parallel computing it predicts the theoretical maximum speedup from using multiple processors, for a **fixed problem size**.",
      },
      {
        type: 'formula',
        label: "Amdahl's law",
        expression: 'S(p) = 1 / ( (1 − c) + c / p )',
        note: '**c** = fraction of the program that can run in parallel (as a fraction such as 4/5, or a decimal such as 0.8). **1 − c** = the serial fraction. **p** = number of processors.',
      },
      {
        type: 'formula',
        label: 'Limit as p → ∞',
        expression: 'S(∞) = 1 / (1 − c)',
        note: 'The c / p term vanishes, so speedup can never exceed the **reciprocal of the serial fraction**. Example: c = 4/5 gives a maximum of 1 / (1/5) = **5×**, even on a supercomputer or a modern GPU.',
      },
      {
        type: 'callout',
        tone: 'example',
        title: 'The 20-hour program',
        text: 'A program needs 20 hours on one thread, and 1 hour of it cannot be parallelised. So c = 19/20 = 0.95 and 1 − c = 0.05. With unlimited threads the remaining time is at least that 1 hour, so the speedup is at most 1 / 0.05 = **20×**.',
      },
      {
        type: 'paragraph',
        text: "Amdahl's law suits algorithms whose performance must scale with the number of processors while the **problem size n stays fixed** (strong scaling, Lecture 3). A well-known summary: you can spend a lifetime making 95% of your code parallel and never get better than **20×**, however many processors you use.",
      },
    ],
  },
  {
    id: 'worked-examples',
    title: 'Worked examples',
    blocks: [
      {
        type: 'table',
        caption: 'Each value is computed as 1 / ((1 − c) + c / p).',
        columns: ['Parallel fraction c', 'Cores p', 'Working', 'Speedup', 'Efficiency S / p'],
        rows: [
          ['0.70', '8', '1 / (0.30 + 0.0875) = 1 / 0.3875', '≈ 2.58×', '≈ 0.32'],
          ['0.80', '8', '1 / (0.20 + 0.10) = 1 / 0.30', '≈ 3.33×', '≈ 0.42'],
          ['0.95', '3', '1 / (0.05 + 0.3167) = 1 / 0.3667', '≈ 2.73×', '≈ 0.91'],
          ['0.95', '8', '1 / (0.05 + 0.11875) = 1 / 0.16875', '≈ 5.93×', '≈ 0.74'],
          ['0.95', '1000', '1 / (0.05 + 0.00095) = 1 / 0.05095', '≈ 19.63×', '≈ 0.02'],
        ],
      },
      {
        type: 'paragraph',
        text: '**Efficiency** (speedup ÷ processors, Lecture 3) shows the cost of chasing the limit: 1000 cores reach 19.6× for c = 0.95, but each core is only about 2% utilised.',
      },
      {
        type: 'formula',
        label: 'Solving for c: 80× speedup on 100 processors',
        expression: '80 = 1 / ((1 − c) + c/100)  →  1/80 = 1 − 0.99c  →  c = 0.9875 / 0.99 ≈ 0.9975',
        note: 'The program must be about **99.75% parallel**, so at most **0.25%** of the computation time can be sequential.',
      },
      {
        type: 'callout',
        tone: 'example',
        title: 'Thought experiment: is 5× possible?',
        text: 'A program is 25% serial (c = 0.75), and the boss wants 5× on 16 cores. S = 1 / (0.25 + 0.75/16) = 1 / 0.296875 ≈ **3.37×**. Even with infinitely many cores, S ≤ 1 / 0.25 = **4×**. 5× is impossible for this code. Only reducing the serial fraction could change that.',
      },
      {
        type: 'table',
        caption: 'Maximum speedup (p → ∞) for different parallel fractions.',
        columns: ['Parallel fraction', 'Serial fraction', 'Maximum speedup'],
        rows: [
          ['25%', '75%', '≈ 1.33×'],
          ['50%', '50%', '2×'],
          ['90%', '10%', '10×'],
          ['95%', '5%', '20×'],
        ],
      },
    ],
  },
  {
    id: 'work-span',
    title: 'Work and span',
    summary: 'Two metrics that judge the quality of a parallel algorithm and bound its run time.',
    blocks: [
      {
        type: 'paragraph',
        text: 'A good parallel algorithm must be fast and must also avoid generating extra work. The less extra work it does, the more efficient it is. Two metrics capture this, using the DAG of the program: nodes (**strands**) are pieces of work that run without interruption, and edges are dependencies.',
      },
      {
        type: 'definitions',
        items: [
          {
            term: 'Work, T(n,1)',
            definition: 'Total time on **one** processor: the sum of all strand times, which counts every operation. "How long if nothing is parallelised?"',
          },
          {
            term: 'Span, T(n,∞)',
            definition: 'The time of the **longest chain of dependent operations**, also called the critical path or depth. "How long with infinitely many processors?" Only dependencies cause delay.',
          },
          { term: 'Work law', definition: 'T(n,p) ≥ T(n,1) / p. Even with perfect load balancing, all the work must be done, shared among p processors.' },
          { term: 'Span law', definition: 'T(n,p) ≥ T(n,∞). Even with unlimited processors, the dependencies force the program to wait.' },
        ],
      },
      {
        type: 'formula',
        label: 'Combined lower bound',
        expression: 'T(n,p) ≥ max( T(n,1) / p ,  T(n,∞) )',
        note: 'The best possible time on p processors is limited by whichever bound is larger.',
      },
      {
        type: 'formula',
        label: 'Parallelism (upper bound on speedup)',
        expression: 'Parallelism = Work / Span = T(n,1) / T(n,∞)',
        note: 'Example DAG: work = 183 ms (25 strands), span = 68 ms. Parallelism = 183 / 68 ≈ **2.69**, so adding processors beyond about 3 gives no benefit.',
      },
      {
        type: 'callout',
        tone: 'example',
        title: 'Practice: work 500 ms, span 100 ms, p = 5',
        items: [
          'Realistic? Yes: the span can never exceed the work, and here it is smaller.',
          'Work law: T(n,5) ≥ 500 / 5 = 100 ms.',
          'Span law: T(n,5) ≥ 100 ms.',
          'Minimum run time: max(100, 100) = **100 ms**.',
          'Upper-bound speedup: 500 / 100 = **5×**. Beyond 5 processors, the span law stops any further gain.',
        ],
      },
    ],
  },
  {
    id: 'performance-per-watt',
    title: 'Performance per watt',
    blocks: [
      {
        type: 'paragraph',
        text: 'As computers get more powerful they use more electricity, and for supercomputers the power bill is a major concern. The Titan supercomputer needed **8.2 MW**. Power is described as HPC\'s biggest challenge: a CPU-only exaflop machine would draw about as much power as a large metropolitan area. A system that is fast but wastes energy may not be practical.',
      },
      {
        type: 'formula',
        label: 'Performance per watt',
        expression: 'Performance per watt = FLOPS / power (W)',
        note: 'Example: 2.1 GFLOPS at 1 W gives 2.1 GFLOPS/W, which is 2.1 billion floating-point operations per second for every watt.',
      },
    ],
  },
  {
    id: 'memory-bandwidth',
    title: 'Memory bandwidth efficiency',
    blocks: [
      {
        type: 'paragraph',
        text: '**Memory bandwidth** is the rate at which data moves between the processor (CPU or GPU) and main memory, usually in **GB/s**. Parallel tasks access memory often, so if a program cannot use the available bandwidth, adding cores will not make it faster.',
      },
      {
        type: 'formula',
        label: 'Memory efficiency',
        expression: 'Bc = Be / Bh',
        note: '**Be** = experimental bandwidth (what the program achieves). **Bh** = maximum hardware bandwidth. Bc close to 1 means good use, and Bc = 1 means full use. Example: 60 GB/s achieved on 80 GB/s hardware gives Bc = 0.75.',
      },
      {
        type: 'table',
        columns: ['Device', 'Typical bandwidth', 'Note'],
        rows: [
          ['High-end CPU', '40–80 GB/s', 'Easier to approach peak'],
          ['High-end GPU', '200–300 GB/s', 'Data must be **aligned** and accessed regularly. Irregular patterns or varying chunk sizes reduce efficiency.'],
        ],
      },
    ],
  },
];

export const examPoints: string[] = [
  "Amdahl's law: S(p) = 1 / ((1 − c) + c/p), where c is the **parallel** fraction. Do not mix c up with the serial fraction.",
  'Maximum speedup = 1 / (1 − c). For example, 95% parallel gives at most 20×, and 75% parallel gives at most 4×.',
  "Amdahl's law assumes a **fixed problem size**.",
  'Check the arithmetic: 0.95 on 8 cores gives ≈ 5.93×, and on 1000 cores ≈ 19.63×.',
  'Work = total time on 1 processor. Span = critical path (time on ∞ processors).',
  'Work law T(n,p) ≥ T(n,1)/p, span law T(n,p) ≥ T(n,∞), so T(n,p) ≥ max of the two.',
  'Parallelism = work ÷ span is an **upper bound** on speedup.',
  'Performance per watt = FLOPS / W. Memory efficiency Bc = Be / Bh.',
];

export const quickRevision: string[] = [
  'The serial part never shrinks.',
  '50/50 program: 1, 2, 5, 10 cores take 100, 75, 60, 55 s.',
  'c = 4/5 caps speedup at 5×.',
  '1 serial hour in a 20-hour job caps speedup at 20×.',
  '80× on 100 processors needs ≈ 99.75% parallel code.',
  '25% serial on 16 cores gives ≈ 3.4×, never 5×.',
  'Efficiency = S / p.',
  'Work 183 ms and span 68 ms give parallelism ≈ 2.69.',
  'Titan drew 8.2 MW.',
  'CPUs reach 40–80 GB/s. GPUs reach 200–300 GB/s.',
];
