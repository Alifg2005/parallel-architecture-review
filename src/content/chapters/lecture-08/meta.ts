import type { ChapterMeta } from '../../schema';

export const meta: ChapterMeta = {
  id: 'lecture-08',
  number: 8,
  title: 'Parallel Programming – OpenMP Race Conditions',
  description:
    'A race condition in a parallel π computation, fixed three ways (critical, atomic and reduction) and benchmarked, plus requesting and checking the number of threads.',
  estimatedMinutes: 30,
  topics: ['Race conditions', 'π integration', 'critical', 'atomic', 'reduction', 'num_threads'],
  objectives: [
    'Define a race condition and explain why `sum += value` is unsafe when several threads run it.',
    'Identify every race in a naively parallelised loop, including shared temporaries.',
    'Fix a race with `#pragma omp critical`, `#pragma omp atomic` and the `reduction` clause.',
    'Compare critical, atomic and reduction in generality, overhead and measured performance.',
    'List the valid reduction operators and explain how private partial results are combined.',
    'Request a number of threads with `omp_set_num_threads` or `num_threads`, and check the actual team size with `omp_get_num_threads`.',
  ],
};
