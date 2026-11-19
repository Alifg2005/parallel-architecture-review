import type { ChapterMeta } from '../../schema';

export const meta: ChapterMeta = {
  id: 'lecture-10',
  number: 10,
  title: 'Parallel Programming – OpenMP Loop Scheduling',
  description:
    'The four types of parallelism and how OpenMP relates to them, why scheduling is hard, and a detailed comparison of static, dynamic and guided loop scheduling with chunk sizes, ordered output and a benchmark.',
  estimatedMinutes: 35,
  topics: ['Bit / instruction / task / data parallelism', 'sections vs parallel for', 'Scheduling theory', 'static · dynamic · guided', 'Chunk size', 'ordered'],
  objectives: [
    'Describe bit-level, instruction-level, task and data parallelism with an example of each.',
    'Explain why ILP happens inside each core, while OpenMP threads exploit task and data parallelism across cores.',
    'Express task parallelism with `sections` and data parallelism with `parallel for`.',
    'Explain why optimal scheduling is NP-hard, and distinguish static, dynamic and self-scheduling.',
    'Compare static, dynamic and guided scheduling by overhead, load balance and best use.',
    'Predict iteration-to-thread assignments for given chunk sizes, including chunks as large as the loop.',
    'Read and correctly benchmark code that compares scheduling strategies.',
  ],
};
