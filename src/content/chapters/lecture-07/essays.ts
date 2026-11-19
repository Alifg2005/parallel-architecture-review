import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l07-e01',
    style: 'compare-contrast',
    prompt: 'Compare `#pragma omp parallel` followed by `#pragma omp for` with the combined `#pragma omp parallel for`. What does each directive contribute, and where do threads wait?',
    keyConcepts: ['parallel creates the team', 'for is a work-sharing construct', 'Iterations divided, not repeated', 'Implied barrier at end of loop', 'Separate form allows several loops per region'],
    modelAnswer: [
      '`#pragma omp parallel` **creates a team of threads**. Every thread executes the whole enclosed block. `#pragma omp for` is a **work-sharing construct**: it does not create threads, but divides the iterations of the next loop among the threads of the team that already exists. It must therefore appear inside a parallel region.',
      '`#pragma omp parallel for` combines the two steps for a region that contains only one loop. The two forms behave the same for a single loop.',
      'In both forms, each thread receives an independent set of iterations, and there is an **implied barrier** at the end of the loop, so all threads wait until every iteration is complete.',
      'The separate form is useful when one parallel region contains several loops or other statements. The team is created once and reused, and clauses such as `nowait` can be placed on individual loops.',
    ],
    whyItMatters: 'Knowing which directive creates threads and which only shares work explains most beginner bugs, such as a loop that runs N times per thread instead of N times in total.',
    structure: ['Role of parallel', 'Role of for', 'Equivalence for one loop', 'Barrier behaviour', 'When the separate form helps'],
  },
  {
    id: 'l07-e02',
    style: 'trace-code',
    prompt: 'On a machine that runs 8 threads, how many lines does each statement print, and why?',
    code: `#pragma omp parallel for
for (int i = 1; i <= 12; i++)
    printf("Iteration\\n");

printf("Done\\n");

#pragma omp parallel
printf("Team line\\n");
printf("After region\\n");`,
    keyConcepts: ['Iterations are shared', 'Serial code runs once', 'Directive applies to next statement', 'One execution per thread', 'Braces define the region'],
    modelAnswer: [
      '"Iteration" is printed **12 times**. `parallel for` shares the 12 iterations among the threads; it does not repeat the loop on every thread.',
      '"Done" is printed **once**, because it is serial code executed by the master thread after the loop\'s implicit join.',
      '"Team line" is printed **8 times**, once per thread, because it is the single statement covered by `#pragma omp parallel`.',
      '"After region" is printed **once**. Without braces, the parallel directive does not include it. If both `printf` calls were wrapped in `{ }`, each would be printed 8 times, interleaved unpredictably.',
    ],
    whyItMatters: 'Tracing what each thread executes is the core skill for reading OpenMP code, and the brace rule is an easy point to get wrong.',
  },
  {
    id: 'l07-e03',
    style: 'define-explain',
    prompt: 'Explain the default data-sharing rules for variables in a `parallel for` loop. When is sharing safe, when does it cause a race, and how does the `private` clause help?',
    keyConcepts: ['Outer variables shared by default', 'Loop index private', 'Body-declared variables private', 'Distinct array elements are safe', 'Same scalar is a race', 'private = uninitialised per-thread copy'],
    modelAnswer: [
      'In a parallel region, variables declared outside it are **shared** by default: all threads use the same memory location. The **loop index** of a `parallel for` is the exception. It is private, so each thread has its own copy. Variables declared inside the loop body are also private.',
      'Sharing is safe when each thread touches **different elements**, for example `out[i] = …` where `i` is unique to each iteration. It causes a **race condition** when several threads write the **same scalar or the same element**, because the result then depends on timing.',
      'The `private(list)` clause gives every thread its own, **uninitialised** copy of each listed variable. A temporary such as `twice = 2 * i;` must be private, or threads would overwrite each other\'s value between the assignment and its use. Declaring the temporary inside the loop body achieves the same effect.',
    ],
    whyItMatters: 'Most OpenMP bugs are sharing bugs. Knowing the defaults tells you which variables need a clause.',
  },
  {
    id: 'l07-e04',
    style: 'advantages-limitations',
    prompt: 'What does the `nowait` clause do? Discuss when it improves performance and when it would make a program incorrect. Include an example of a loop that cannot be parallelised at all.',
    keyConcepts: ['Removes implied barrier', 'Saves synchronisation time', 'Only if later code is independent', 'Used on omp for inside a region', 'Loop-carried dependency'],
    modelAnswer: [
      'By default, all threads wait at the end of a work-sharing loop. `nowait` removes that **implied barrier**, so a thread that finishes its share can continue immediately. This avoids idle time when threads finish at different moments.',
      'It is correct only if the code after the loop does **not depend** on the loop\'s results. For example, a second loop that computes `ratio[k] = num[k] / den[k]` does not read the array produced by the first loop, so the first loop can use `nowait`. If the second loop read that array, some elements might not have been written yet.',
      '`nowait` is written on `#pragma omp for` inside a parallel region. A combined `parallel for` ends its region with a join anyway.',
      'Some loops cannot be parallelised regardless of `nowait`. In `a[k] = (a[k] + a[k-1]) / 2.0;` each iteration uses the value written by the previous iteration. That **loop-carried dependency** means the iterations are not independent, and OpenMP will not detect the problem for you.',
    ],
    whyItMatters: 'Removing synchronisation is a key optimisation, but only when dependencies allow it. This trade-off appears throughout parallel programming.',
  },
  {
    id: 'l07-e05',
    style: 'compare-contrast',
    prompt: 'Compare static, dynamic and guided loop scheduling in OpenMP, including how chunk sizes work and the default chunk size of each.',
    keyConcepts: ['Static: assigned before the loop', 'Dynamic: chunks on request', 'Guided: shrinking chunks', 'Overhead vs load balance', 'Default chunks: N/threads, 1, minimum 1'],
    modelAnswer: [
      '**Static** scheduling divides the iterations into chunks and assigns them to threads **before** the loop starts. Without a chunk size, each thread gets one contiguous block of about iterations ÷ threads. Overhead is lowest, and it suits loops where every iteration costs about the same. With uneven work, some threads finish early and sit idle.',
      '**Dynamic** scheduling hands out chunks **at run time**: when a thread finishes, it takes the next available chunk. The default chunk size is 1. It balances irregular or unpredictable work well, but every request has a run-time cost.',
      '**Guided** scheduling also assigns chunks on request, but chunks start **large** and **shrink** as fewer iterations remain. The chunk parameter sets the **minimum** size (default 1). Large early chunks keep the number of requests low, and small late chunks balance the end of the loop.',
      'The choice is a trade-off between **scheduling overhead** and **load balance**.',
    ],
    whyItMatters: 'Choosing the schedule is one of the simplest ways to improve OpenMP performance once a loop is correct.',
    structure: ['Static', 'Dynamic', 'Guided', 'Defaults', 'Trade-off summary'],
  },
  {
    id: 'l07-e06',
    style: 'trace-code',
    prompt: 'A loop of 12 iterations (0–11) runs on 4 threads with chunk size 3. Describe the assignment under `schedule(static, 3)`, `schedule(dynamic, 3)` and `schedule(guided, 3)`.',
    keyConcepts: ['Static mapping is fixed', 'Dynamic depends on finishing order', 'Guided minimum chunk 3', 'Run-to-run variation'],
    modelAnswer: [
      '**static, 3:** the chunks 0–2, 3–5, 6–8 and 9–11 go to threads 0, 1, 2 and 3 respectively. The mapping is decided in advance and is identical on every run.',
      '**dynamic, 3:** there are still four chunks of 3, but each goes to whichever thread asks first. A fast thread may process two chunks (for example, thread 0 takes 0–2 and then 6–8) while another thread gets none. The mapping can change between runs.',
      '**guided, 3:** chunk sizes would normally shrink as work runs out, but they cannot go below the minimum of 3. With only 12 iterations every chunk is 3, so it behaves like `dynamic, 3`. The shrinking becomes visible only on larger loops.',
    ],
    whyItMatters: 'Tracing a small schedule by hand shows the difference between "decided in advance" and "decided at run time".',
  },
  {
    id: 'l07-e07',
    style: 'discuss',
    prompt: 'Discuss nested parallel loops in OpenMP. What happens when an implementation does not support nesting, and how can a program query or control it?',
    keyConcepts: ['Parallel region inside a parallel region', 'Supported but not required', 'Inner team of one thread', 'omp_get_nested()', 'omp_set_nested(1)'],
    modelAnswer: [
      'A nested parallel loop places a `parallel for` inside the body of another `parallel for`, for example rows in the outer loop and columns in the inner loop.',
      'The standard allows nesting but does not require implementations to support it. When nesting is unsupported or disabled, the inner region runs with a **team of one thread**, so the inner loop executes serially within each outer thread. The program is still correct, just less parallel.',
      '`omp_get_nested()` reports whether nesting is enabled (1 or 0), and `omp_set_nested(1)` enables it. Even when enabled, nesting multiplies the number of threads, so it is worthwhile only when the outer loop alone cannot keep all cores busy.',
    ],
    whyItMatters: 'It shows that OpenMP behaviour can depend on the implementation, so programs should be correct whether or not extra parallelism is granted.',
  },
];
