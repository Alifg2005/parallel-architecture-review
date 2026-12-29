import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l07-e01',
    style: 'compare-contrast',
    prompt: 'Compare `#pragma omp parallel` followed by `#pragma omp for` with the combined `#pragma omp parallel for`. What does each directive contribute, and where do threads wait?',
    keyConcepts: ['parallel creates the team', 'for is a work-sharing construct', 'Iterations divided, not repeated', 'Implied barrier at end of loop', 'Separate form allows several loops per region'],
    shortAnswer: [
      '`#pragma omp parallel` **creates the team** (every thread runs the block). `#pragma omp for` **divides loop iterations** among an existing team, so it must be inside a parallel region. `parallel for` combines both for a single loop.',
      'In both forms there is an **implied barrier** at the end of the loop. The separate form lets one team run several loops and allows `nowait` on individual loops.',
    ],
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
    shortAnswer: [
      '"Iteration": **12** (iterations are shared, not repeated). "Done": **1** (serial). "Team line": **8** (one per thread). "After region": **1** (without braces, the parallel directive covers only the next statement).',
    ],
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
    shortAnswer: [
      'Variables declared outside the region are **shared** by default; the `parallel for` **loop index** and variables declared inside the loop are **private**.',
      'Sharing is safe when threads write different elements (`out[i]`); it races when threads write the same scalar or element.',
      '`private(list)` gives each thread an uninitialised copy, e.g. for a temporary like `twice`.',
    ],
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
    shortAnswer: [
      '`nowait` removes the implied barrier at the end of a work-sharing loop, so finished threads continue at once.',
      'Correct only if the following code does not use the loop\'s results (e.g. an independent second loop); otherwise threads may read unwritten data. It goes on `#pragma omp for` inside a parallel region.',
      'A loop with a **loop-carried dependency**, e.g. `a[k] = (a[k] + a[k-1]) / 2.0;`, cannot be parallelised at all.',
    ],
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
    shortAnswer: [
      '**static:** chunks assigned before the loop (default: one block of ≈ iterations ÷ threads); lowest overhead, best for uniform work.',
      '**dynamic:** chunks handed out at run time to whichever thread is free (default chunk 1); balances irregular work but costs per request.',
      '**guided:** chunks start large and shrink; chunk = minimum size (default 1); fewer requests with good end balance. Trade-off: overhead vs load balance.',
    ],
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
    shortAnswer: [
      '**static, 3:** 0–2 → T0, 3–5 → T1, 6–8 → T2, 9–11 → T3, the same every run.',
      '**dynamic, 3:** four chunks of 3 go to whichever thread asks first; a fast thread may take two, and the mapping varies between runs.',
      '**guided, 3:** chunks cannot shrink below 3, so with 12 iterations it behaves like `dynamic, 3`.',
    ],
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
    shortAnswer: [
      'Nested parallel loops put a `parallel for` inside another (e.g. rows outside, columns inside). Support is optional: if nesting is unsupported or disabled, the inner region runs with **one thread** (still correct, less parallel).',
      'Query with `omp_get_nested()`, enable with `omp_set_nested(1)`. Use it only if the outer loop cannot keep all cores busy.',
    ],
    modelAnswer: [
      'A nested parallel loop places a `parallel for` inside the body of another `parallel for`, for example rows in the outer loop and columns in the inner loop.',
      'The standard allows nesting but does not require implementations to support it. When nesting is unsupported or disabled, the inner region runs with a **team of one thread**, so the inner loop executes serially within each outer thread. The program is still correct, just less parallel.',
      '`omp_get_nested()` reports whether nesting is enabled (1 or 0), and `omp_set_nested(1)` enables it. Even when enabled, nesting multiplies the number of threads, so it is worthwhile only when the outer loop alone cannot keep all cores busy.',
    ],
    whyItMatters: 'It shows that OpenMP behaviour can depend on the implementation, so programs should be correct whether or not extra parallelism is granted.',
  },
  {
    id: 'l07-e08',
    style: 'find-fix',
    prompt: 'This code is meant to share the loop among the threads, but with 4 threads it does about 4 times the necessary work and contains a data race. Find both problems and give a corrected version.',
    code: `double tmp;

#pragma omp parallel
{
    for (int i = 0; i < N; i++) {
        tmp = 2.0 * src[i];
        dst[i] = tmp + 1.0;
    }
}`,
    codeLanguage: 'c',
    keyConcepts: ['parallel without for repeats the loop', 'Work-sharing needs omp for', 'Shared temporary', 'private(tmp) or a local declaration', 'Data race vs redundant work'],
    shortAnswer: [
      '**Problem 1:** `parallel` without `for` makes every thread run the whole loop (repeated work, concurrent writes to `dst[i]`). **Problem 2:** `tmp` is shared, a data race.',
      '**Fix:** `#pragma omp parallel for` above `for (int i = 0; i < N; i++) { double tmp = 2.0 * src[i]; dst[i] = tmp + 1.0; }` (or add `private(tmp)`).',
    ],
    modelAnswer: [
      '**Problem 1:** `#pragma omp parallel` without `for` makes **every** thread run the **whole** loop, so the work is repeated, not shared. Threads also write the same `dst[i]` elements concurrently.',
      '**Problem 2:** `tmp` is declared outside the region, so it is **shared**. One thread can overwrite `tmp` between another thread\'s assignment and its use, which is a data race that can store a wrong value in `dst[i]`.',
      '**Fix:** share the iterations and make the temporary private:',
      '`#pragma omp parallel for` placed directly above `for (int i = 0; i < N; i++) { double tmp = 2.0 * src[i]; dst[i] = tmp + 1.0; }`. Alternatively, keep the outer declaration and add `private(tmp)`.',
    ],
    whyItMatters: 'Both mistakes compile without warnings. One wastes the parallel hardware, and the other gives wrong results only some of the time.',
  },
  {
    id: 'l07-e09',
    style: 'complete-code',
    prompt: 'Fill in the directives (1)–(3) so the three loops are shared among the threads, with as little waiting as possible but without breaking correctness. Loop 3 uses the results of loops 1 and 2.',
    code: `#pragma omp parallel
{
    /* (1) */
    for (int k = 0; k < N; k++)
        scaled[k] = 2.0 * src[k];

    /* (2) */
    for (int k = 0; k < N; k++)
        ratio[k] = num[k] / den[k];

    /* (3) */
    for (int k = 0; k < N; k++)
        out[k] = scaled[k] + ratio[k];
}`,
    codeLanguage: 'c',
    keyConcepts: ['omp for shares a loop', 'nowait removes the implied barrier', 'Loop 2 is independent of loop 1', 'Loop 3 depends on loops 1 and 2', 'A barrier is needed before loop 3'],
    shortAnswer: [
      '(1) `#pragma omp for nowait`: loop 2 does not use `scaled`. (2) `#pragma omp for` **without** `nowait`: its barrier ensures loops 1 and 2 are complete. (3) `#pragma omp for`.',
      'Putting `nowait` on loop 2 would be a bug: loop 3 could read elements not yet written.',
    ],
    modelAnswer: [
      '**(1)** `#pragma omp for nowait`. Loop 2 does not use `scaled`, so a thread that finishes its part of loop 1 can start loop 2 immediately.',
      '**(2)** `#pragma omp for`, **without** `nowait`. Its implied barrier makes every thread wait until all of loop 1 and loop 2 is finished, because each thread reaches this barrier only after completing its share of both loops.',
      '**(3)** `#pragma omp for`. Loop 3 reads `scaled[k]` and `ratio[k]`, which may have been written by other threads, so it must start after the barrier. A `nowait` here would be harmless, because the end of the parallel region has its own implicit barrier.',
      'Putting `nowait` on loop 2 would be a bug: a thread could start loop 3 and read elements that another thread had not written yet.',
    ],
    whyItMatters: 'Placing `nowait` correctly requires tracing data dependencies between loops, which is exactly the reasoning OpenMP leaves to the programmer.',
  },
  {
    id: 'l07-e10',
    style: 'trace-execution',
    prompt: 'Which iterations does each thread execute? How many does each thread get, and is the work balanced?',
    code: `#pragma omp parallel for schedule(static, 2) num_threads(3)
for (int i = 0; i < 10; i++)
    printf("T%d runs i=%d\\n", omp_get_thread_num(), i);`,
    codeLanguage: 'c',
    assumptions: ['The team really has 3 threads.', 'Every iteration takes the same time.'],
    keyConcepts: ['Chunks of 2', 'Round-robin in thread order', 'Last chunk wraps around', 'Unequal counts', 'Printing order is not fixed'],
    shortAnswer: [
      'Chunks {0,1}, {2,3}, {4,5}, {6,7}, {8,9} dealt round-robin: **T0:** 0, 1, 6, 7 (4); **T1:** 2, 3, 8, 9 (4); **T2:** 4, 5 (2).',
      'Not balanced: T2 waits at the barrier while T0 and T1 do twice as much. The assignment is fixed; the printing order is not.',
    ],
    modelAnswer: [
      'With `static, 2`, the iterations form chunks {0,1}, {2,3}, {4,5}, {6,7}, {8,9}, dealt to the threads in order and wrapping around.',
      '**T0:** 0, 1, 6, 7 (4 iterations). **T1:** 2, 3, 8, 9 (4 iterations). **T2:** 4, 5 (2 iterations).',
      'The assignment is fixed before the loop starts and is the same on every run. The **printing order** of the lines is not fixed, because the threads run concurrently.',
      'The work is not balanced: T2 finishes early and waits at the implied barrier while T0 and T1 do twice as much. A chunk size of 1, or 9 or 12 iterations, would divide more evenly among 3 threads.',
    ],
    whyItMatters: 'Tracing a static schedule by hand shows exactly how chunk size and thread count produce, or prevent, load imbalance.',
  },
];
