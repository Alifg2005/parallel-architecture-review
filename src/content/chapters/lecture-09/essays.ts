import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l09-e01',
    style: 'define-explain',
    prompt: 'Explain OpenMP\'s implicit data-sharing rules. Who is responsible for preventing races on shared variables, and why should the number of shared variables be kept small?',
    keyConcepts: ['Declared outside means shared', 'Declared inside means private', 'Loop index private', 'No automatic race prevention', 'Programmer responsibility', 'Overhead of sharing'],
    shortAnswer: [
      'Without clauses, sharing depends on **where a variable is declared**: outside the region → **shared**; inside the region (and the work-shared loop index) → **private**.',
      'OpenMP does not prevent races on shared variables; that is the **programmer\'s** job. Keep shared variables few: they add overhead and synchronisation and invite races.',
    ],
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
    shortAnswer: [
      '`level` is shared, so every thread prints the **same address** as before and after the region (one variable).',
      'Threads write `i` unsynchronised, so the final value is whichever write came last (0, 1, 2 or 3), varying between runs: a **race condition**.',
    ],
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
    shortAnswer: [
      'All three give each thread its own copy.',
      '**private:** starts **undefined**; original unchanged afterwards. **firstprivate:** starts with the **value before the region** (copy in); original unchanged. **lastprivate:** starts undefined; the **sequentially last iteration\'s** value is copied back (copy out).',
      'firstprivate and lastprivate can be combined on one variable.',
    ],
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
    shortAnswer: [
      'Each thread has its own `count`: **two different addresses**, both different from the original.',
      'The first value printed is **undefined** (not 10); each thread then prints 1000. Afterwards the original is untouched: "After: count = 10".',
    ],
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
    shortAnswer: [
      '`x` is shared and updated one at a time in `critical`: the threads print x = 3 and x = 4. `y` is private: both print y = 0.',
      'Outside: **x = 4** (shared updates persist), **y = 10** (private copies never touch the original).',
    ],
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
    shortAnswer: [
      '`default(none)` disables implicit sharing: every variable used in the region must be given an attribute, or compilation fails. Benefits: forces deliberate choices, catches mistakes at compile time, documents data use.',
      'Directive: `#pragma omp parallel for default(none) shared(n, a) reduction(+:b)` (`b` must not also be in `shared`).',
    ],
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
    shortAnswer: [
      'Inside, each thread\'s copy of `val` starts uninitialised, so the first values printed are **garbage** (not 5).',
      '`lastprivate` copies back the value of the last iteration (i = 3): **After: val = 30**. To start at 5 as well, use `firstprivate(val) lastprivate(val)`.',
    ],
    modelAnswer: [
      'Each thread has its own uninitialised copy of `val`, so the first value each thread prints is **garbage** (values such as 0 or 8 appear in practice). It is not 5. If a thread runs more than one iteration, later prints show its own previous assignment.',
      'After the loop, `lastprivate` copies back the value from the sequentially last iteration, i = 3, so the program prints **After: val = 30**.',
      'If the loop also needed each copy to start at 5, the variable would be declared `firstprivate(val) lastprivate(val)`.',
    ],
    whyItMatters: 'It separates the two halves of lastprivate: the copy behaves like private inside the loop, and only the final copy-out is special.',
  },
  {
    id: 'l09-e08',
    style: 'find-fix',
    prompt: 'This directive does not compile. Find the error, correct the directive, and give the value of b after the loop.',
    code: `int n = 10, a = 5, b = 0;

#pragma omp parallel for default(none) shared(n, a, b) reduction(+:b)
for (int i = 0; i < n; i++)
    b += a + i;

printf("b = %d\\n", b);`,
    codeLanguage: 'c',
    keyConcepts: ['One data-sharing attribute per variable', 'b listed twice', 'shared(n, a) reduction(+:b)', 'Loop index private automatically', 'Result 95'],
    shortAnswer: [
      '**Error:** `b` is in both `shared` and `reduction`; a variable may have only one data-sharing attribute.',
      '**Fix:** `#pragma omp parallel for default(none) shared(n, a) reduction(+:b)`. Result: Σ(5 + i) for i = 0…9 = 50 + 45 = **95**.',
    ],
    modelAnswer: [
      '**Error:** `b` appears in **two** data-sharing clauses, `shared` and `reduction`. A variable can have only one data-sharing attribute in a construct, so the compiler rejects the directive.',
      '**Fix:** `#pragma omp parallel for default(none) shared(n, a) reduction(+:b)`. `n` and `a` are only read, so they are shared. `b` accumulates, so it is a reduction variable. The loop index `i` is private automatically.',
      'Result: Σ (5 + i) for i = 0 … 9 = 50 + 45 = **95**, printed as `b = 95` on every run.',
    ],
    whyItMatters: '`default(none)` forces explicit choices, and each choice must be unique. Reading compiler errors about data-sharing clauses is part of using it well.',
  },
  {
    id: 'l09-e09',
    style: 'predict-output',
    prompt: 'What does this program print? Explain the value of each variable.',
    code: `#include <stdio.h>

int main(void) {
    int x = 0, y = 7;

    #pragma omp parallel for shared(x) firstprivate(y)
    for (int i = 0; i < 4; i++) {
        y = y + i;           // changes this thread's copy only
        #pragma omp critical
        x = x + 1;
    }

    printf("x = %d, y = %d\\n", x, y);
    return 0;
}`,
    codeLanguage: 'c',
    keyConcepts: ['Shared x protected by critical', 'Four increments', 'firstprivate copies start at 7', 'Copies are discarded', 'Deterministic output'],
    shortAnswer: [
      'Output: `x = 4, y = 7` every run.',
      '`x` is shared and incremented 4 times inside `critical` (no lost updates). `y` is `firstprivate`: each thread changes only its own copy and nothing is copied back, so the original stays 7.',
    ],
    modelAnswer: [
      'Output: `x = 4, y = 7`, on every run and with any number of threads.',
      '`x` is shared, and each of the 4 iterations adds 1 inside a critical section, so no update is lost: 0 + 4 = 4.',
      '`y` is `firstprivate`: each thread gets its own copy, initialised to 7, and changes only that copy. `firstprivate` does not copy anything back, so after the loop the original `y` is still 7.',
      'The values the private copies reach inside the loop depend on which iterations each thread runs, but they never affect the printed result.',
    ],
    whyItMatters: 'Predicting output with mixed clauses tests whether you know which changes survive the region and which are discarded.',
  },
  {
    id: 'l09-e10',
    style: 'complete-explanation',
    prompt: 'Complete the table by filling blanks [1]–[8]. | Clause | Copy per thread? | Initial value inside | Value of the original after the region | — shared | [1] | whatever it holds | [2] | — private | yes | [3] | [4] | — firstprivate | yes | [5] | [6] | — lastprivate | yes | [7] | [8] |',
    keyConcepts: ['shared: one variable', 'private: undefined start, original unchanged', 'firstprivate: copy-in', 'lastprivate: copy-out of last iteration'],
    shortAnswer: [
      '[1] **No** · [2] whatever was **last written** · [3] **undefined** · [4] **unchanged** · [5] the value **before** the region · [6] **unchanged** · [7] **undefined** · [8] the value from the **sequentially last iteration**.',
    ],
    modelAnswer: [
      '[1] **No**: there is one variable, used by all threads.',
      '[2] Whatever the threads **last wrote** (unsynchronised writes are a race).',
      '[3] **Undefined**: private copies are not initialised.',
      '[4] **Unchanged**: the private copies are discarded.',
      '[5] The value the variable had **before** the region (copy in).',
      '[6] **Unchanged**: firstprivate does not copy anything back.',
      '[7] **Undefined**: like private.',
      '[8] The value from the **sequentially last iteration**, in loop order (copy out).',
    ],
    whyItMatters: 'Having this table memorised lets you predict most data-sharing questions in seconds.',
  },
];
