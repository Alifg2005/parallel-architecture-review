import type { ChapterMeta } from '../../schema';

export const meta: ChapterMeta = {
  id: 'lecture-12',
  number: 12,
  title: 'Matrix Multiplication in C, Java, and Python',
  description:
    'Measuring performance with FLOPS, then the same matrix multiplication in Python, Java and C: why the languages differ so much, how caches and loop order decide speed, and how interleaving and speculation affect execution.',
  estimatedMinutes: 40,
  topics: ['FLOPS & efficiency', 'Peak FLOPS', 'Python · Java · C', 'Interpreted vs JIT vs compiled', 'Caches & locality', 'Loop order'],
  objectives: [
    'Compute computational efficiency Fc = Fe / Fh and the theoretical peak FLOPS of a machine.',
    'Write and trace the triple-loop matrix multiplication c_ij = Σ_k a_ik · b_kj and count its 2n³ operations.',
    'Read the Python, Java and C implementations and explain how each is timed.',
    'Explain why interpreted Python, JIT-compiled Java and compiled C run at very different speeds.',
    'Explain caches, spatial and temporal locality, cache lines, and write-through vs write-back.',
    'Predict which loop order (ijk, ikj, jki) runs fastest from the row-major memory layout.',
    'List the possible outcomes of interleaved threads, and describe speculation.',
  ],
};
