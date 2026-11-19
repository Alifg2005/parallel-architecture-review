import type { ChapterMeta } from '../../schema';

export const meta: ChapterMeta = {
  id: 'lecture-07',
  number: 7,
  title: 'Parallel Programming – OpenMP B',
  description:
    'Loop-level parallelism with OpenMP: parallel for and the omp for work-sharing construct, shared vs private loop variables, nowait, the static, dynamic and guided schedules with chunk sizes, and nested parallel loops.',
  estimatedMinutes: 35,
  topics: ['#pragma omp parallel for', 'omp for', 'private', 'nowait', 'schedule & chunk size', 'Nested loops'],
  objectives: [
    'Explain how `#pragma omp parallel for` divides loop iterations among a team of threads, and where the implied barrier is.',
    'Show the equivalence of `parallel` + `for` and the combined `parallel for`, and explain why `omp for` needs an existing team.',
    'Predict how many times statements execute in a parallel region with and without braces.',
    'Apply the default sharing rules for loops and use `private` for per-thread temporaries.',
    'Use `nowait` safely and recognise loops that cannot be parallelised because of a loop-carried dependency.',
    'Compare `schedule(static)`, `schedule(dynamic)` and `schedule(guided)`, including chunk sizes and their defaults.',
    'Explain how nested parallel loops behave and how `omp_get_nested` / `omp_set_nested` control them.',
  ],
};
