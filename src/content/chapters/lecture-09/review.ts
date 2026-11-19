import type { ReviewSection } from '../../schema';

export const sections: ReviewSection[] = [
  {
    id: 'shared-demo',
    title: 'One variable, many threads',
    summary: 'Printing a variable\'s address from each thread shows whether the threads really share it.',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'A shared variable modified by every thread',
        code: `#include <stdio.h>
#include <omp.h>

int main(void) {
    int level = 100;
    printf("Before: address %p, value %d\\n", (void *)&level, level);

    #pragma omp parallel for
    for (int i = 0; i < 4; i++) {
        printf("Thread %d sees address %p, value %d\\n",
               omp_get_thread_num(), (void *)&level, level);
        level = i;                     // unsynchronised write
    }

    printf("After: address %p, value %d\\n", (void *)&level, level);
    return 0;
}`,
        explanation: [
          'Every thread prints the **same address** as the code before and after the region, so there is only one `level`, and it is **shared**.',
          'Threads first see the initial value 100, then overwrite it without synchronisation.',
          'The final value can be 0, 1, 2 or 3, depending on which thread writes last. That is a **race condition**: same variable, different values depending on timing.',
        ],
      },
    ],
  },
  {
    id: 'implicit-rules',
    title: 'Implicit data-sharing rules',
    blocks: [
      {
        type: 'code',
        language: 'c',
        code: `int n = 10;                      // declared outside: shared
int a = 7;                       // declared outside: shared

#pragma omp parallel for
for (int i = 0; i < n; i++) {    // loop index: private
    int b = a + 1;               // declared inside: private
    /* ... */
}`,
      },
      {
        type: 'list',
        items: [
          'OpenMP decides the sharing of each variable from **where it is declared**.',
          'Variables declared **outside** the parallel region are **shared** by default (`n`, `a`).',
          'Variables declared **inside** the region (in the loop body or a block) are **private** to each thread (`b`). The loop index of a work-shared loop is private too.',
          'OpenMP places **no restriction** that prevents data races on shared variables. Avoiding them is the **programmer\'s responsibility**.',
          'Shared variables also add **overhead**, because one instance is used by many threads. For good performance, keep the number of shared variables small.',
        ],
      },
    ],
  },
  {
    id: 'private-clause',
    title: 'The private clause',
    blocks: [
      {
        type: 'paragraph',
        text: '`private(list)` declares that **each thread has its own copy** of every listed variable. OpenMP replicates the variable for each thread, gives each thread its own local copy, and changes made by one thread do not affect the others.',
      },
      {
        type: 'code',
        language: 'c',
        title: 'Explicit sharing attributes',
        code: `#pragma omp parallel for shared(n, a) private(b)
for (int i = 0; i < n; i++) {
    b = a + i;          // each thread writes its own b
}`,
      },
      {
        type: 'code',
        language: 'c',
        title: 'Watching a private copy',
        code: `omp_set_num_threads(2);
int count = 10;
printf("Before: %p, count = %d\\n", (void *)&count, count);

#pragma omp parallel private(count)
{
    printf("Inside: %p, count = %d\\n", (void *)&count, count);  // uninitialised!
    count = 1000;                 // sets this thread's copy only
    printf("count = %d\\n", count);
}

printf("After: %p, count = %d\\n", (void *)&count, count);    // still 10`,
        explanation: [
          'Inside the region, each thread prints a **different address**, because it has its own copy.',
          'A `private` copy is **not initialised**: its first value is undefined. It may happen to print 0 on some systems, but you cannot rely on that.',
          'Setting the copies to 1000 does not affect the original. After the region, `count` is still **10**.',
        ],
      },
    ],
  },
  {
    id: 'traced-examples',
    title: 'Tracing shared and private variables',
    blocks: [
      {
        type: 'code',
        language: 'c',
        title: 'Two shared variables protected by critical',
        code: `int x = 2, y = 0;

#pragma omp parallel for shared(x, y)
for (int i = 0; i < 2; i++)
    #pragma omp critical
    {
        printf("hello!\\n");
        y = y + 1;
        x = x + 1;
        printf("Inside: x = %d, y = %d\\n", x, y);
    }

printf("Outside: x = %d, y = %d\\n", x, y);`,
        explanation: [
          'Both variables are shared, and the critical section lets one thread update them at a time.',
          'Output: "Inside: x = 3, y = 1", then "Inside: x = 4, y = 2", then "Outside: x = 4, y = 2".',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Mixing shared and private',
        code: `int x = 2, y = 10;

#pragma omp parallel for shared(x) private(y)
for (int i = 0; i < 2; i++) {
    #pragma omp critical
    {
        x = x + 1;                    // shared: both updates accumulate
        printf("Inside: x = %d\\n", x);
    }
    y = 0;                            // private: each thread's own y
    printf("Inside: y = %d\\n", y);
}

printf("Outside: x = %d, y = %d\\n", x, y);`,
        explanation: [
          'Shared `x` is updated by both threads (inside the critical section): it prints 3, then 4.',
          'Each thread sets its own private `y` to 0, and both print 0.',
          'Outside: x = **4** (the shared updates remain) and y = **10** (the original was never touched).',
        ],
      },
    ],
  },
  {
    id: 'firstprivate',
    title: 'firstprivate: private, but initialised',
    blocks: [
      {
        type: 'paragraph',
        text: '`firstprivate` and `lastprivate` are special cases of `private`. `firstprivate(var)` creates a private copy for each thread and **initialises it with the value the variable had before the region**.',
      },
      {
        type: 'code',
        language: 'c',
        code: `int start = 13;

#pragma omp parallel firstprivate(start)
{
    printf("Inside: start = %d\\n", start);   // 13 in every thread
    start = start + 5;                       // changes this thread's copy only
}

printf("After: start = %d\\n", start);        // still 13`,
        explanation: [
          'Every thread starts with 13, because the copy is initialised from the outer value.',
          'Changes inside the region do not affect the outer variable, so it is still 13 afterwards.',
          'Printing addresses shows a distinct address for each thread, which confirms that the copies are private, while the outer address and value are unchanged.',
        ],
      },
    ],
  },
  {
    id: 'lastprivate',
    title: 'lastprivate: private, with the last value copied out',
    blocks: [
      {
        type: 'paragraph',
        text: '`lastprivate(var)` makes `var` private inside the loop, then **copies the value from the sequentially last iteration** (the last one in loop order, not the last to finish) back to the outer variable.',
      },
      {
        type: 'code',
        language: 'c',
        code: `int result = 10;

#pragma omp parallel for lastprivate(result)
for (int i = 0; i < 5; i++) {
    result = i + 1;
    printf("thread %d: result = %d, iteration %d\\n",
           omp_get_thread_num(), result, i);
}

printf("After: result = %d\\n", result);       // 5, from iteration i = 4`,
        explanation: [
          'Iteration i = 4 is the last in loop order and sets `result` to 5, so 5 is copied out, whichever thread ran it and whenever it finished.',
          'The inside lines may appear in any order and from different threads.',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'Reading a lastprivate copy before writing it',
        code: `int val = 5;

#pragma omp parallel for lastprivate(val)
for (int i = 0; i < 4; i++) {
    printf("thread %d sees val = %d\\n", omp_get_thread_num(), val);  // garbage at first
    val = i * 10;
}

printf("After: val = %d\\n", val);              // 30, from i = 3`,
        explanation: [
          'Like `private`, each `lastprivate` copy starts **uninitialised**, so the first value a thread prints is garbage (for example 0 or 8), not 5.',
          'After the loop, `val` is 3 × 10 = **30**.',
          'If a variable needs both behaviours, you can write `firstprivate(val) lastprivate(val)`.',
        ],
      },
      {
        type: 'table',
        columns: ['Clause', 'Copy per thread?', 'Initial value inside', 'Value after the region'],
        rows: [
          ['`shared`', 'No: one variable', 'Whatever it holds', 'Whatever threads last wrote (watch for races)'],
          ['`private`', 'Yes', '**Undefined**', 'Original value, unchanged'],
          ['`firstprivate`', 'Yes', 'Value from **before** the region', 'Original value, unchanged'],
          ['`lastprivate`', 'Yes', '**Undefined**', 'Value from the **last iteration** in loop order'],
        ],
      },
    ],
  },
  {
    id: 'default-none',
    title: 'default(none): make every choice explicit',
    blocks: [
      {
        type: 'paragraph',
        text: '`default(none)` removes the implicit rules: **every variable used in the region must be given a data-sharing attribute explicitly**, or the program does not compile. This makes you consider each variable, reduces bugs, and makes the code clearer.',
      },
      {
        type: 'code',
        language: 'c',
        title: 'Correct use',
        code: `int n = 10, a = 5;
int b = 0;

#pragma omp parallel for default(none) shared(n, a) reduction(+:b)
for (int i = 0; i < n; i++)
    b += a + i;               // race-free: b is a reduction variable

printf("b = %d\\n", b);         // always 95`,
        explanation: [
          '`n` and `a` are only read, so they are shared. `b` accumulates, so it is a reduction variable. The loop index is private automatically.',
          'Each variable appears in **one** data-sharing clause only. Listing `b` in both `shared` and `reduction` is invalid.',
          '0 + 1 + … + 9 = 45, plus 10 × 5 = 50, gives b = 95.',
        ],
      },
      {
        type: 'code',
        language: 'c',
        title: 'The same loop without explicit attributes',
        code: `int n = 10, a = 5;
int b;                        // never initialised

#pragma omp parallel for
for (int i = 0; i < n; i++)
    b += a + i;               // shared b: race, and undefined start value`,
        explanation: [
          'There are two problems: `b` is shared, so the updates race, and `b` was never initialised, so even a serial run would give an undefined result.',
          'With `default(none)`, the compiler would have forced a decision about `b`, and the missing reduction would have been noticed.',
        ],
      },
      {
        type: 'callout',
        tone: 'note',
        title: 'Constant variables',
        text: 'A `const` variable cannot be modified, so sharing it is always safe and no private copies are needed. Older OpenMP versions treated such variables as automatically shared, so they could be left out of the clauses even with `default(none)`. Background: since OpenMP 4.0 (GCC 9 and later), they must be listed, for example `default(none) shared(a, n)`. Listing them works with every version.',
      },
    ],
  },
];

export const examPoints: string[] = [
  'Declared outside the region means **shared**. Declared inside, or the loop index, means **private**.',
  'Same address in every thread means one shared variable. Different addresses mean private copies.',
  'OpenMP does not prevent races on shared variables. That is the programmer\'s job.',
  '`private` copies are **uninitialised**. Do not assume they start at 0 or at the outer value.',
  '`firstprivate` copies the value **in**. `lastprivate` copies the value of the **sequentially last iteration** out.',
  'Changes to private, firstprivate and lastprivate copies never reach the outer variable, except the final copy-out of lastprivate.',
  '`default(none)` forces explicit attributes. Each variable goes in exactly one clause (not both `shared` and `reduction`).',
  'Read-only (const) data can be shared safely. List it explicitly for portability.',
];

export const quickRevision: string[] = [
  'A shared variable has one address.',
  'Unsynchronised writes to a shared variable are a race, and the last writer wins.',
  'Keep shared variables to a minimum, because they add overhead.',
  '`private(v)` means one uninitialised copy per thread.',
  'With private, the outer value is unchanged after the region.',
  '`firstprivate(v)` starts each copy with the outer value.',
  '`lastprivate(v)` takes its value from the last iteration in loop order.',
  'firstprivate and lastprivate can be combined on one variable.',
  '`default(none)` makes unlisted variables a compile error.',
  'Correct form: `default(none) shared(n, a) reduction(+:b)`.',
];
