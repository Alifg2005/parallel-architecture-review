/**
 * Course-level facts. This is the only shared file that changes when a lecture beyond the planned
 * list is added (append to `plannedLectures`). See AGENTS.md §11.
 */

export const course = {
  owner: 'Ali Feras Alghanim',
  name: 'Parallel Computer Architecture',
  tagline:
    'Lecture reviews, essay practice and 20-question quizzes for every available lecture, so you can revise the ideas, rehearse written answers and check yourself before the exam.',
} as const;

export interface ChecklistTask {
  /** Stable id, stored in progress. Never reuse an id for a different task. */
  id: string;
  title: string;
  detail: string;
}

/**
 * Final exam preparation. The lecture list is every lecture on the site; the official exam scope is
 * not recorded here, so the UI never claims which lectures are examined.
 */
export const finalExam: { tasks: readonly ChecklistTask[] } = {
  tasks: [
    {
      id: 'review-summaries',
      title: 'Review lecture summaries and key concepts',
      detail: 'Read each review, its exam points and quick-revision list, and mark the lecture as reviewed.',
    },
    {
      id: 'practise-mcqs',
      title: 'Practise the MCQs and read every explanation',
      detail: 'Take each 20-question quiz and make sure you understand why every answer is right or wrong.',
    },
    {
      id: 'practise-essays',
      title: 'Practise essay questions against the model answers',
      detail: 'Draft your own answer first, then compare it with the key concepts and model answer.',
    },
    {
      id: 'programming-tracing',
      title: 'Solve programming questions and trace code',
      detail: 'Work through the Pthreads and OpenMP code: predict outputs, find bugs and trace execution.',
    },
    {
      id: 'formulas-comparisons',
      title: 'Review formulas, calculations and comparisons',
      detail: "Rework speedup and efficiency calculations, Amdahl's law, and the key comparison tables.",
    },
    {
      id: 'weak-topics',
      title: 'Revisit weak topics and incorrect answers',
      detail: 'Return to the lectures with your lowest quiz scores and retake those quizzes.',
    },
  ],
};

export interface PlannedLecture {
  number: number;
  title: string;
}

/** Intended course scope. Availability is derived from the chapter registry, never set here. */
export const plannedLectures: PlannedLecture[] = [
  { number: 1, title: 'Why Parallel Computing?' },
  { number: 2, title: 'MultiCore Processors' },
  { number: 3, title: 'Introduction to Parallel Computer Architecture and Programming' },
  { number: 4, title: 'DAGs, Coarse and Fine, Von Neumann Architecture, SISD, SIMD, MISD, MIMD' },
  { number: 5, title: 'PThreads' },
  { number: 6, title: 'Parallel Programming Using OpenMP' },
  { number: 7, title: 'Parallel Programming – OpenMP B' },
  { number: 8, title: 'Parallel Programming – OpenMP Race Conditions' },
  { number: 9, title: 'Parallel Programming – OpenMP Data-Sharing' },
  { number: 10, title: 'Parallel Programming – OpenMP Loop Scheduling' },
  { number: 11, title: "Amdahl's Law and Efficiency" },
  { number: 12, title: 'Matrix Multiplication in C, Java, and Python' },
];
