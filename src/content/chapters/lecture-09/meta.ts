import type { ChapterMeta } from '../../schema';

export const meta: ChapterMeta = {
  id: 'lecture-09',
  number: 9,
  title: 'Parallel Programming – OpenMP Data-Sharing',
  description:
    'How OpenMP decides whether a variable is shared or private: implicit rules, the private, firstprivate and lastprivate clauses traced with memory addresses, and default(none) for explicit, safer code.',
  estimatedMinutes: 30,
  topics: ['Implicit sharing rules', 'shared', 'private', 'firstprivate', 'lastprivate', 'default(none)'],
  objectives: [
    'Apply the implicit data-sharing rules: what is shared and what is private by default.',
    'Use memory addresses to show whether threads see one variable or separate copies.',
    'Predict values inside and after a region for `private`, `firstprivate` and `lastprivate`.',
    'Trace programs that mix shared variables, private variables and critical sections.',
    'Use `default(none)` correctly, listing each variable in exactly one data-sharing clause.',
    'Explain why constant (read-only) variables can be shared safely.',
  ],
};
