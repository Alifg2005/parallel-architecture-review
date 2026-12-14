import type { ChapterMeta } from '../../schema';

export const meta: ChapterMeta = {
  id: 'lecture-11',
  number: 11,
  title: "Amdahl's Law and Efficiency",
  description:
    "How far can parallelism take a program? Amdahl's law and its limit, worked speedup calculations, work and span as lower bounds on run time, performance per watt and memory-bandwidth efficiency.",
  estimatedMinutes: 35,
  topics: ["Amdahl's law", 'Maximum speedup', 'Work & span', 'Parallelism', 'Performance per watt', 'Memory bandwidth'],
  objectives: [
    'Explain why the serial part of a program limits speedup, using a timing table.',
    "State Amdahl's law, define c and p, and derive the limit 1 / (1 − c).",
    "Calculate speedup and efficiency with Amdahl's law, and solve for the parallel fraction needed for a target speedup.",
    'Define work T(n,1) and span T(n,∞), and apply the work law and the span law.',
    'Compute parallelism = work ÷ span and use it as an upper bound on speedup.',
    'Calculate performance per watt and memory-bandwidth efficiency Bc = Be / Bh.',
  ],
};
