import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l09-e01',
    style: 'define-explain',
    prompt: 'Explain OpenMP\'s implicit data-sharing rules. Who is responsible for preventing races on shared variables, and why should the number of shared variables be kept small?',
    keyConcepts: ['Declared outside means shared', 'Declared inside means private', 'Loop index private', 'No automatic race prevention', 'Programmer responsibility', 'Overhead of sharing'],
    modelAnswer: [
      'When no clause is given, OpenMP decides the sharing of each variable from **where it is declared**. Variables declared outside the parallel region are **shared**: all threads use the same memory location. Variables declared inside the region, such as a temporary in the loop body, are **private** to each thread. The loop index of a work-shared loop is also private.',
      'OpenMP does **not** prevent data races on shared variables. If several threads write a shared variable without synchronisation, the result is a race, and avoiding this is the programmer\'s responsibility.',
      'Shared variables also cost performance: one instance is used by many threads, which adds overhead (and, with writes, synchronisation). Keeping shared variables to a minimum helps both correctness and speed.',
    ],
    whyItMatters: 'The defaults decide whether code is correct before any clause is written. Most data-sharing bugs come from relying on them without thinking.',
    structure: ['Rule for outside declarations', 'Rule for inside declarations and loop index', 'Responsibility for races', 'Performance reason'],
  },
  {
    id: 'l09-e02',
    style: 'trace-code',
    prompt: 'Explain what this program shows about shared variables. What addresses are printed, and what is the final value of `level`?',
    code: `int level = 100;
printf("Before: %p, %d\\n", (void *)&level, level);
#pragma omp parallel for
for (int i = 0; i < 4; i++) {
    printf("Thread %d: %p, %d\\n", omp_get_thread_num(), (void *)&level, level);
    level = i;
}
printf("After: %p, %d\\n", (void *)&level, level);`,
    keyConcepts: ['Same address everywhere', 'One shared variable', 'Unsynchronised writes', 'Final value 0–3', 'Race condition'],
    modelAnswer: [
      '`level` is declared outside the region, so it is shared. Every thread prints the **same address** as the code before and after the region, which proves there is only one variable.',
      'Threads first see 100 (or a value another thread has already written), then each writes its own `i` without any synchronisation.',
      'The final value is whichever write happened last, so it can be 0, 1, 2 or 3 and can change from run to run. This is a **race condition**: the same variable takes different values depending on timing.',
    ],
    whyItMatters: 'Printing addresses is a concrete way to check whether threads share a variable, instead of guessing.',
  },
  {
    id: 'l09-e03',
    style: 'compare-contrast',
    prompt: 'Compare the `private`, `firstprivate` and `lastprivate` clauses. For each, state the initial value inside the region and the value of the original variable afterwards.',
    keyConcepts: ['Copy per thread', 'private: uninitialised', 'firstprivate: copied in', 'lastprivate: copied out from last iteration', 'Outer variable otherwise unchanged'],
    modelAnswer: [
      'All three give each thread its **own copy** of the variable, so threads cannot interfere with each other through it.',
      '**private:** the copy is **uninitialised**, so its starting value is undefined. Changes are discarded, and the original keeps its earlier value after the region.',
      '**firstprivate:** the copy is **initialised with the value the variable had before the region** (copy in). Changes are discarded afterwards.',
      '**lastprivate:** the copy starts uninitialised. After the loop, the value from the **sequentially last iteration** is copied back to the original (copy out), regardless of which thread ran that iteration or when it finished.',
      'firstprivate and lastprivate can be combined on one variable when both behaviours are needed.',
    ],
    whyItMatters: 'Choosing the wrong clause silently produces wrong values, either garbage at the start or lost results at the end.',
    structure: ['Common idea', 'private', 'firstprivate', 'lastprivate', 'Combining'],
  },
  {
    id: 'l09-e04',
    style: 'trace-code',
    prompt: 'Two threads run this code. Describe the addresses and values printed, and explain the final output.',
    code: `int count = 10;
#pragma omp parallel private(count)
{
    printf("Inside: %p, count = %d\\n", (void *)&count, count);
    count = 1000;
    printf("count = %d\\n", count);
}
printf("After: count = %d\\n", count);`,
    keyConcepts: ['Different address per thread', 'Uninitialised first value', 'Each thread sets its own copy', 'Original unchanged (10)'],
    modelAnswer: [
      'Each of the two threads has its own copy of `count`, so the two "Inside" lines show **two different addresses**, both different from the original.',
      'The first printed value is **undefined**, because private copies are not initialised. It may happen to show 0, but that is not guaranteed and is certainly not 10.',
      'Each thread then sets its own copy to 1000 and prints 1000.',
      'After the region the original variable is untouched, so the program prints "After: count = 10".',
    ],
    whyItMatters: 'It demonstrates both properties of `private` at once: separate storage and no initialisation.',
  },
  {
    id: 'l09-e05',
    style: 'trace-code',
    prompt: 'Trace the output of this loop with two threads and explain why `x` and `y` behave differently.',
    code: `int x = 2, y = 10;
#pragma omp parallel for shared(x) private(y)
for (int i = 0; i < 2; i++) {
    #pragma omp critical
    { x = x + 1; printf("Inside: x = %d\\n", x); }
    y = 0;
    printf("Inside: y = %d\\n", y);
}
printf("Outside: x = %d, y = %d\\n", x, y);`,
    keyConcepts: ['Shared x accumulates', 'Critical serialises updates', 'Private y per thread', 'Outer y unchanged', 'Outside: x = 4, y = 10'],
    modelAnswer: [
      '`x` is shared, and the critical section makes the two updates happen one at a time. One thread prints x = 3 and the other prints x = 4.',
      '`y` is private, so each thread sets its own copy to 0, and both print y = 0.',
      'Outside the loop, x = **4** because the shared updates persist, and y = **10** because the private copies never touched the original.',
    ],
    whyItMatters: 'Mixing clauses in one loop is the normal situation, and tracing each variable separately is the method.',
  },
  {
    id: 'l09-e06',
    style: 'advantages-limitations',
    prompt: 'What does `default(none)` do? Discuss its benefits and show a correct directive for a loop that reads `n` and `a` and accumulates into `b`.',
    keyConcepts: ['No implicit rules', 'Every variable must be listed', 'Compile error otherwise', 'Fewer bugs, clearer code', 'One clause per variable', 'Constants: list for portability'],
    modelAnswer: [
      '`default(none)` switches off the implicit sharing rules. Every variable referenced in the region must be given an attribute (`shared`, `private`, `firstprivate`, `reduction`, …), otherwise the program does not compile.',
      'Benefits: the programmer must think about each variable, mistakes such as an accidentally shared accumulator surface at compile time, and the directive documents how the data is used. The cost is a little more typing.',
      'Correct directive: `#pragma omp parallel for default(none) shared(n, a) reduction(+:b)`. `n` and `a` are read-only and shared. `b` is a reduction variable, and it must not also appear in `shared`, because a variable can have only one data-sharing attribute. The loop index is private automatically.',
      'Read-only `const` variables can be shared safely. Listing them explicitly works across OpenMP versions.',
    ],
    whyItMatters: '`default(none)` turns silent data-sharing bugs into compile errors, a cheap safety habit for any non-trivial parallel region.',
  },
  {
    id: 'l09-e07',
    style: 'trace-code',
    prompt: 'What does this program print inside the loop and after it? Explain the role of `lastprivate`.',
    code: `int val = 5;
#pragma omp parallel for lastprivate(val)
for (int i = 0; i < 4; i++) {
    printf("thread %d sees val = %d\\n", omp_get_thread_num(), val);
    val = i * 10;
}
printf("After: val = %d\\n", val);`,
    keyConcepts: ['lastprivate copy uninitialised', 'Garbage first value', 'Different addresses', 'Copy-out of last iteration', 'Result 30'],
    modelAnswer: [
      'Each thread has its own uninitialised copy of `val`, so the first value each thread prints is **garbage** (values such as 0 or 8 appear in practice). It is not 5. If a thread runs more than one iteration, later prints show its own previous assignment.',
      'After the loop, `lastprivate` copies back the value from the sequentially last iteration, i = 3, so the program prints **After: val = 30**.',
      'If the loop also needed each copy to start at 5, the variable would be declared `firstprivate(val) lastprivate(val)`.',
    ],
    whyItMatters: 'It separates the two halves of lastprivate: the copy behaves like private inside the loop, and only the final copy-out is special.',
  },
];
