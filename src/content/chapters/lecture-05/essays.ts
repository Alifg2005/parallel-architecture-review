import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l05-e01',
    style: 'compare-contrast',
    prompt: 'Compare Pthreads and OpenMP. When should each be used, and why should they not be mixed?',
    keyConcepts: ['POSIX standard, low-level', 'High-level API, directives', 'Both shared memory', 'Fine-grained control', 'Loops / scientific code', 'Conflicting thread management'],
    shortAnswer: [
      '**Pthreads:** low-level POSIX API; the programmer creates threads, divides work and synchronises (mutexes, condition variables). Use it for fine-grained control.',
      '**OpenMP:** high-level directives; the runtime manages threads. Use it to parallelise loops and large computations simply. Both are shared-memory.',
      'Do not mix them: each manages threads its own way, which can oversubscribe cores and hurt performance.',
    ],
    modelAnswer: [
      '**Pthreads** (POSIX Threads, 1995) is a low-level, general-purpose thread API. The programmer explicitly creates threads, divides the work, and synchronises using mutexes and condition variables.',
      '**OpenMP** (1997) is a high-level API used mainly in scientific computing. The programmer marks loops or blocks for parallel execution, and the runtime manages the threads.',
      'Both are **shared-memory** models. Choose Pthreads when you need fine-grained control over thread creation, scheduling and synchronisation. Choose OpenMP when you want to parallelise loops or large computations simply.',
      'Mixing them is discouraged because each manages threads in its own way. The interaction can cause poor performance (for example, oversubscribing cores).',
    ],
    whyItMatters: 'Choosing a threading model decides how much control you have and how much code you must write.',
  },
  {
    id: 'l05-e02',
    style: 'trace-code',
    prompt: 'Predict the output of the program below and explain why. Then describe two ways to make "Hello World" appear, and say which is correct.',
    code: `void *myfunc1(void *p) { printf("Hello World\\n"); return NULL; }

int main(void) {
    pthread_t child1;
    pthread_create(&child1, NULL, myfunc1, NULL);
    printf("No more Children!\\n");
    exit(0);
}`,
    keyConcepts: ['Main does not wait', 'exit() ends the whole process', 'Scheduling is nondeterministic', 'Dummy loop is fragile', 'pthread_join is correct'],
    shortAnswer: [
      'Typical output: only **"No more Children!"**, because `exit(0)` ends the whole process before the child is usually scheduled.',
      'A dummy delay loop is unreliable (timing-dependent, wasteful, may be optimised away). The correct fix is `pthread_join(child1, NULL)` before exiting, which guarantees "Hello World".',
    ],
    modelAnswer: [
      'The main thread creates the child, prints "No more Children!", and immediately calls `exit(0)`, which terminates the entire process, including the child. The child usually has not been scheduled yet, so the typical output is only **"No more Children!"**. The exact behaviour depends on scheduling.',
      '**Fix 1 (a dummy loop):** add a long empty loop before `exit(0)` so that main stays alive long enough for the child to print. This relies on timing, wastes CPU, and can be optimised away by the compiler, so it is not reliable.',
      '**Fix 2 (correct):** call `pthread_join(child1, NULL)` before exiting. Main then blocks until the child finishes, which guarantees that "Hello World" is printed.',
    ],
    whyItMatters: 'Predicting thread output tests whether you understand that thread scheduling is not ordered unless you synchronise.',
  },
  {
    id: 'l05-e03',
    style: 'process',
    prompt: 'Explain the four parameters of pthread_create and the purpose of pthread_join. Outline a program that creates N threads and waits for all of them.',
    keyConcepts: ['&tid stores the thread ID', 'Attributes (NULL = default)', 'Start routine void*(void*)', 'Single void* argument', 'Join blocks until finish', 'Create all, then join all'],
    shortAnswer: [
      '`pthread_create(&tid, attr, start_routine, arg)`: where to store the thread ID; attributes (`NULL` = default); the function `void *f(void *)`; its single `void*` argument.',
      '`pthread_join(tid, NULL)` blocks until thread `tid` finishes.',
      'For N threads: loop creating all `tid[i]`, then a **second** loop joining them, so the threads run concurrently.',
    ],
    modelAnswer: [
      '`pthread_create(&tid, attr, start_routine, arg)`: `&tid` is where the new thread\'s ID is stored. `attr` sets thread attributes (`NULL` for defaults). `start_routine` is the function the thread runs, with signature `void *f(void *)`. `arg` is the single pointer passed to it (`NULL` if unused).',
      '`pthread_join(tid, NULL)` blocks the caller until thread `tid` terminates. `NULL` means no return value is collected. It is the proper way to make main wait.',
      'For N threads, declare `pthread_t tid[N]`. First loop over `i` calling `pthread_create(&tid[i], NULL, work, NULL)`. Then, in a second loop, call `pthread_join(tid[i], NULL)`. Creating all the threads before joining lets them run concurrently. Joining inside the first loop would serialise them.',
    ],
    whyItMatters: 'Correct API use is the foundation of the lab work, and the "create all, then join all" pattern is worth remembering.',
  },
  {
    id: 'l05-e04',
    style: 'define-explain',
    prompt: 'What is a race condition? Explain how a mutex prevents it, describing the full mutex lifecycle.',
    keyConcepts: ['Outcome depends on timing', 'Shared counter example', 'Critical section', 'Mutual exclusion', 'init → lock → unlock → destroy', 'Thread safety'],
    shortAnswer: [
      'A **race condition**: the result depends on thread timing, e.g. two threads doing `counter += 1` can lose an update.',
      'A **mutex** gives mutual exclusion over the **critical section**: lock before, unlock after; others wait.',
      'Lifecycle: `pthread_mutex_init` → `pthread_mutex_lock` / `pthread_mutex_unlock` around each critical section → `pthread_mutex_destroy`.',
    ],
    modelAnswer: [
      'A **race condition** occurs when the result of a program depends on the timing or order of thread execution. For example, if two threads execute `counter += 1` at the same time without synchronisation, an update can be lost, and the final value can be wrong.',
      'The code that accesses shared data is a **critical section**. A **mutex** ensures that only one thread at a time executes it: a thread **locks** the mutex before entering and **unlocks** it when leaving, and any other thread that tries to lock in the meantime waits.',
      'Lifecycle: `pthread_mutex_init(&lock, NULL)` before use, then `pthread_mutex_lock` / `pthread_mutex_unlock` around each critical section, and finally `pthread_mutex_destroy(&lock)` once all threads have finished. Used this way, the mutex prevents data corruption and makes the code thread-safe.',
    ],
    whyItMatters: 'Synchronisation is the core difficulty of shared-memory programming.',
    structure: ['Define a race condition with an example', 'Define a critical section', 'Explain mutual exclusion', 'Give the four lifecycle calls'],
  },
  {
    id: 'l05-e05',
    style: 'trace-code',
    prompt: 'In the mutex-protected job example, what happens if `pthread_mutex_unlock(&lock);` is commented out? What happens if both the lock and unlock calls are removed instead?',
    code: `void *trythis(void *arg) {
    pthread_mutex_lock(&lock);
    counter += 1;
    printf("Job %d has started\\n", counter);
    for (int j = 0; j < 10000; j++);
    printf("Job %d has finished\\n", counter);
    // pthread_mutex_unlock(&lock);
    return NULL;
}`,
    keyConcepts: ['Lock never released', 'Other threads block forever', 'Deadlock / program freezes', 'Only Job 1 output', 'No mutex: interference, incorrect counts'],
    shortAnswer: [
      '**No unlock:** Job 1 runs and prints both lines, then exits holding the lock; all other threads (and main\'s joins) wait forever: **deadlock**, only Job 1\'s output.',
      '**No lock and unlock:** threads interleave, so job numbers repeat or skip and lines mix; output is incorrect and varies between runs.',
    ],
    modelAnswer: [
      '**Missing unlock:** the first thread to run (Job 1) acquires the lock, prints "Job 1 has started" and "Job 1 has finished", then returns while still holding the mutex. Every other thread blocks forever in `pthread_mutex_lock`, and main blocks forever in `pthread_join`. The program **deadlocks** (freezes), and only Job 1\'s two lines appear.',
      '**No mutex at all:** all four threads update and print `counter` concurrently. Their operations interleave, so job numbers can be duplicated or skipped, and "started" and "finished" lines can mix. The output is likely incorrect and differs between runs.',
      'Correct behaviour needs both calls: the lock gives mutual exclusion, and the unlock releases it for the next thread.',
    ],
    whyItMatters: 'It contrasts the two classic synchronisation bugs: deadlock (too much locking) and races (too little).',
  },
  {
    id: 'l05-e06',
    style: 'trace-code',
    prompt: 'Explain how a value is passed to a thread in Pthreads, using the example below. What could go wrong if the address of a loop variable were passed?',
    code: `void *myfunc1(void *p) {
    int num = *(int *)p;
    printf("Function1 called - %d\\n", num);
    return NULL;
}
/* in main */
int i = 4;
pthread_create(&child1, NULL, myfunc1, &i);`,
    keyConcepts: ['Single void* argument', 'Pass the address', 'Cast back to int*', 'Dereference', 'Lifetime and modification of the variable'],
    shortAnswer: [
      'A thread gets one `void*`, so main passes an address (`&i`); the thread casts and dereferences it: `*(int *)p` → prints "Function1 called - 4".',
      'If a loop variable\'s address is passed, the loop may change `i` before the thread reads it, so threads can see wrong or repeated values. Give each thread its own variable (e.g. an array element).',
    ],
    modelAnswer: [
      'A Pthreads start routine receives exactly one `void*` argument, so the caller passes the **address** of its data (`&i`). The generic pointer can carry any type.',
      'Inside the thread, `(int *)p` casts the generic pointer back to an `int*`, and the leading `*` dereferences it to obtain the value. The output is "Function1 called - 4".',
      'The thread reads the variable at some later time. If main passes `&i` of a loop counter and the loop then increments `i`, several threads may read the same or already-changed values. The variable must stay valid and unchanged until the thread has read it, for example by using a separate array element per thread.',
    ],
    whyItMatters: 'Argument passing through `void*` is a frequent source of bugs.',
  },
  {
    id: 'l05-e07',
    style: 'advantages-limitations',
    prompt: 'State mutex best practices and give typical uses of mutexes. Why does each practice matter?',
    keyConcepts: ['Consistent lock order', 'Short critical sections', 'Always unlock', 'Counters', 'Shared arrays/lists', 'Ordered printing'],
    shortAnswer: [
      '**Lock in a consistent order** (prevents deadlock with several mutexes). **Keep critical sections short** (waiting threads serialise the program). **Always unlock** (otherwise threads block forever).',
      'Typical uses: shared counters (jobs completed), updating shared arrays/lists, keeping printed output consistent.',
    ],
    modelAnswer: [
      '**Always lock and unlock mutexes in the same order.** When several mutexes are involved, inconsistent ordering lets two threads each hold one lock while waiting for the other, which causes deadlock.',
      '**Minimise the time spent in the critical section.** While one thread holds the lock, the others wait, so long critical sections serialise the program and destroy speedup.',
      '**Always unlock after the critical section.** Otherwise other threads block indefinitely and the program freezes.',
      'Typical uses: tracking how many jobs have completed (counters), modifying arrays or lists that several threads update or read, and printing results in a consistent order so that outputs do not overwrite each other.',
    ],
    whyItMatters: 'Correctness and performance both depend on how locks are used. This shows that you understand the trade-off.',
  },
  {
    id: 'l05-e08',
    style: 'find-fix',
    prompt: 'This program should print "Hello from thread 0" … "Hello from thread 3", one line per thread, but the numbers it prints are often wrong or repeated. Find the bug and fix it.',
    code: `#include <stdio.h>
#include <pthread.h>
#define NUM_THREADS 4

void *hello(void *arg) {
    int id = *(int *)arg;
    printf("Hello from thread %d\\n", id);
    return NULL;
}

int main(void) {
    pthread_t tid[NUM_THREADS];
    for (int i = 0; i < NUM_THREADS; i++)
        pthread_create(&tid[i], NULL, hello, &i);
    for (int i = 0; i < NUM_THREADS; i++)
        pthread_join(tid[i], NULL);
    return 0;
}`,
    codeLanguage: 'c',
    keyConcepts: ['Every thread gets the same address &i', 'The loop keeps changing i', 'Loop variable goes out of scope', 'One separate variable per thread', 'Lifetime of the argument'],
    shortAnswer: [
      '**Bug:** every thread gets the same address `&i`, which changes (and later goes out of scope) before threads read it.',
      '**Fix:** `int ids[NUM_THREADS];` and in the loop `ids[i] = i; pthread_create(&tid[i], NULL, hello, &ids[i]);`. Each ID is printed once; the line order can still vary.',
    ],
    modelAnswer: [
      '**Bug:** every thread receives the **same address**, `&i`. Each thread reads `*arg` at some later time, when the loop may already have incremented `i`, so several threads can print the same number, or skip numbers. After the first loop ends, that `i` no longer exists, so a late thread could even read an invalid location.',
      '**Fix:** give each thread its own variable that stays valid until the thread has read it:',
      '`int ids[NUM_THREADS];` before the loop, then inside the loop `ids[i] = i; pthread_create(&tid[i], NULL, hello, &ids[i]);`.',
      'Each thread now prints its own ID exactly once. The **order** of the four lines can still vary, because thread scheduling is not deterministic.',
    ],
    whyItMatters: 'Passing the address of a loop variable is one of the most common Pthreads bugs. It compiles cleanly and fails only some of the time.',
  },
  {
    id: 'l05-e09',
    style: 'complete-code',
    prompt: 'Complete the five missing lines so that four threads safely increment a shared counter, then give the output.',
    code: `#include <stdio.h>
#include <pthread.h>

int counter = 0;
pthread_mutex_t lock;

void *work(void *arg) {
    /* (1) */
    counter += 1;
    /* (2) */
    return NULL;
}

int main(void) {
    pthread_t t[4];
    /* (3) */
    for (int i = 0; i < 4; i++)
        pthread_create(&t[i], NULL, work, NULL);
    for (int i = 0; i < 4; i++)
        /* (4) */;
    /* (5) */
    printf("counter = %d\\n", counter);
    return 0;
}`,
    codeLanguage: 'c',
    keyConcepts: ['pthread_mutex_lock / unlock around the update', 'pthread_mutex_init before use', 'pthread_join every thread', 'pthread_mutex_destroy at the end', 'Deterministic result'],
    shortAnswer: [
      '(1) `pthread_mutex_lock(&lock);` (2) `pthread_mutex_unlock(&lock);` (3) `pthread_mutex_init(&lock, NULL);` (4) `pthread_join(t[i], NULL)` (5) `pthread_mutex_destroy(&lock);`',
      'Output: `counter = 4` every time (no lost updates, and all threads are joined before printing).',
    ],
    modelAnswer: [
      '**(1)** `pthread_mutex_lock(&lock);` enters the critical section.',
      '**(2)** `pthread_mutex_unlock(&lock);` leaves it. Forgetting this line would deadlock the other threads.',
      '**(3)** `pthread_mutex_init(&lock, NULL);` initialises the mutex before any thread uses it.',
      '**(4)** `pthread_join(t[i], NULL)` waits for every thread, so the final value is complete.',
      '**(5)** `pthread_mutex_destroy(&lock);` frees the mutex once no thread needs it.',
      'Output: `counter = 4`, every time. The mutex prevents lost updates, and the joins guarantee that all four increments finish before the print.',
    ],
    whyItMatters: 'The init → lock → unlock → destroy lifecycle, plus joining before using the results, is the complete pattern for shared counters in Pthreads.',
  },
  {
    id: 'l05-e10',
    style: 'predict-output',
    prompt: 'List every possible output of this program and explain which parts of the order are guaranteed.',
    code: `#include <stdio.h>
#include <pthread.h>

void *f1(void *p) { printf("Function1 called - %d\\n", *(int *)p); return NULL; }
void *f2(void *p) { printf("Function2 called - %d\\n", *(int *)p); return NULL; }

int main(void) {
    pthread_t c1, c2;
    int i = 4, j = 10;
    pthread_create(&c1, NULL, f1, &i);
    pthread_create(&c2, NULL, f2, &j);
    pthread_join(c1, NULL);
    pthread_join(c2, NULL);
    printf("No more Children!\\n");
    return 0;
}`,
    codeLanguage: 'c',
    assumptions: ['Each `printf` call writes its whole line without being interleaved with another thread\'s line.'],
    keyConcepts: ['Values passed through void*', 'Thread order not guaranteed', 'pthread_join orders the last line', 'Two possible outputs'],
    shortAnswer: [
      'Two possible outputs: "Function1 called - 4", "Function2 called - 10", "No more Children!" **or** the first two lines swapped.',
      'The values are fixed (each thread has its own variable) and "No more Children!" is always last (both threads are joined first); the order of the two thread lines is not guaranteed.',
    ],
    modelAnswer: [
      'Each thread receives a pointer to its own variable, so the values are fixed: f1 prints 4 and f2 prints 10.',
      'The two threads may run in either order, so there are **two** possible outputs. Output 1: `Function1 called - 4`, `Function2 called - 10`, `No more Children!`. Output 2: `Function2 called - 10`, `Function1 called - 4`, `No more Children!`.',
      '"No more Children!" is **always last**, because main joins both threads before printing it. The order of the first two lines is **not** guaranteed, because creating c1 first does not mean it runs first.',
    ],
    whyItMatters: 'Predicting threaded output means separating what synchronisation guarantees (the join) from what the scheduler decides (the order of the threads).',
  },
];
