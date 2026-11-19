import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l08-e01',
    style: 'define-explain',
    prompt: 'Define a race condition. Using `total += v;` as an example, explain step by step how an update can be lost when two threads run it at the same time.',
    keyConcepts: ['Shared data modified concurrently', 'Result depends on timing', 'Read-modify-write is three steps', 'Interleaving', 'Lost update'],
    modelAnswer: [
      'A **race condition** occurs when several threads access and modify shared data at the same time without synchronisation, so the outcome depends on the unpredictable timing of the threads.',
      '`total += v;` looks like one operation but is really three: read `total`, add `v`, write the result back.',
      'Suppose `total` is 10. Thread A reads 10, then thread B also reads 10. A writes 11, and B writes 12. The final value is 12 instead of 13: A\'s update has been **lost**. Because thread timing varies, the error appears on some runs and not others.',
    ],
    whyItMatters: 'Understanding why a single line is not atomic is the foundation for every synchronisation tool that follows.',
    structure: ['Definition', 'Break the statement into steps', 'Interleaving timeline', 'Consequence'],
  },
  {
    id: 'l08-e02',
    style: 'trace-code',
    prompt: 'Identify every race condition in this loop and give a correct, efficient version.',
    code: `double x, pi = 0.0;
#pragma omp parallel for
for (long k = 0; k < steps; k++) {
    x = (k + 0.5) * width;
    pi += 4.0 / (1.0 + x * x);
}
pi *= width;`,
    keyConcepts: ['x is shared', 'Temporary overwritten', 'pi read-modify-write', 'private(x)', 'reduction(+:pi)'],
    modelAnswer: [
      '**Race 1:** `x` is declared outside the parallel region, so it is shared. One thread can overwrite `x` after another thread assigns it but before that thread uses it, so a wrong height is added.',
      '**Race 2:** `pi += …` is an unprotected read-modify-write on a shared variable, so updates are lost.',
      'A correct and efficient version is `#pragma omp parallel for private(x) reduction(+:pi)`. Each thread gets its own `x` and its own partial sum of `pi`, and the partial sums are added together at the end. Declaring `double x` inside the loop body would also make it private.',
      'Without these fixes, the result is wrong (about 0.90 in one sample run instead of 3.14159…) and varies between runs.',
    ],
    whyItMatters: 'Real loops often contain more than one race. Finding the shared temporary as well as the accumulator is the important skill.',
  },
  {
    id: 'l08-e03',
    style: 'compare-contrast',
    prompt: 'Compare `#pragma omp critical` and `#pragma omp atomic`. When should each be used?',
    keyConcepts: ['critical: any block', 'One thread at a time (lock)', 'atomic: single memory update', 'Right-hand side not atomic', 'Hardware instructions, lower overhead', 'Code segments vs data variables'],
    modelAnswer: [
      '`critical` is completely general: it can surround any block of code, and the runtime ensures only one thread at a time executes it, using a lock. Other threads wait, so frequent use causes heavy contention. In the π example it was over 100× slower than serial.',
      '`atomic` applies to a single statement and makes only the **memory update** (a write or read-modify-write) indivisible. The expression on the right is evaluated normally. The compiler can use special hardware instructions, so overhead is much lower. In the π example it was about 8× faster than critical.',
      'In short, critical locks **code segments** and atomic locks **data variables**. For a simple increment they mean the same thing, but atomic is preferred. Critical is needed when several operations on shared data must happen together.',
    ],
    whyItMatters: 'Choosing the lightest synchronisation that is still correct is central to writing parallel code that is both correct and fast.',
  },
  {
    id: 'l08-e04',
    style: 'define-explain',
    prompt: 'Explain how the `reduction` clause works and why it is usually the fastest way to compute a sum in parallel. Which operators can be used?',
    keyConcepts: ['Private copy per thread', 'Initialised to operator identity', 'No per-iteration synchronisation', 'Combined at end of region', 'Valid operators; no division'],
    modelAnswer: [
      '`reduction(op:var)` gives each thread a **private copy** of `var`, initialised to the identity value of the operator (0 for +, 1 for *). Each thread updates only its own copy, so no synchronisation is needed inside the loop.',
      'At the end of the region, the private copies are **combined** with the operator into the original variable. That is one short combining step instead of a million locked updates, which is why reduction was by far the fastest correct π version.',
      'Valid C/C++ operators are +, -, *, &, |, ^, &&, ||, min and max. Division cannot be used, because the result would depend on the order in which the partial results are combined.',
      'Typical uses are sums, products, and minimum or maximum searches.',
    ],
    whyItMatters: 'Reduction is the standard pattern for accumulations. Recognising when it applies saves both correctness bugs and performance problems.',
  },
  {
    id: 'l08-e05',
    style: 'discuss',
    prompt: 'The π program was benchmarked as serial, naive parallel, critical, atomic and reduction. Discuss the results and what they teach about synchronisation overhead.',
    keyConcepts: ['Naive: wrong and slower', 'critical: correct but slowest', 'atomic: much faster', 'reduction: fastest correct', 'Synchronisation per iteration is expensive'],
    modelAnswer: [
      'The **naive** parallel loop was both wrong (about 0.90) and slower than serial, which shows that adding threads without protecting shared data gives neither correctness nor speed.',
      '**critical** gave the right answer but took around 0.44 s, more than 100 times the serial time, because every iteration had to acquire the same lock and the threads mostly waited for each other.',
      '**atomic** also gave the right answer, in about 0.055 s. It is far cheaper than a lock, but it still synchronises once per iteration.',
      '**reduction** gave the right answer in about 0.004 s, because threads only synchronise once at the end. With a small problem like this, even reduction barely beats serial, since thread start-up costs are comparable to the work.',
      'The lesson is that the **frequency** of synchronisation matters more than anything else. Restructure the computation so that threads work privately and combine results rarely.',
    ],
    whyItMatters: 'Correct but slow parallel code is common. Connecting the measured times to their cause builds the habit of reasoning about overhead.',
  },
  {
    id: 'l08-e06',
    style: 'process',
    prompt: 'Describe how a program requests a number of threads in OpenMP and how it can find out how many it actually received. What guarantees does OpenMP give about the team size?',
    keyConcepts: ['omp_set_num_threads(n)', 'num_threads(n) clause', 'May receive fewer', 'omp_get_num_threads()', 'omp_get_thread_num()', 'Team size fixed for the region'],
    modelAnswer: [
      'There are two ways to request threads: call the runtime routine `omp_set_num_threads(n)` before a region (it applies to later regions), or add `num_threads(n)` to a specific `parallel` directive (it applies to that region only).',
      'A request is not a guarantee. The implementation may provide **fewer** threads than requested, depending on system load and resources. Inside the region, `omp_get_num_threads()` returns the actual team size, and `omp_get_thread_num()` returns each thread\'s ID from 0 to size − 1.',
      'Once the team has been created, its size **remains fixed** for the duration of that parallel region. Code that divides work by hand should therefore use `omp_get_num_threads()` rather than assuming the requested number.',
    ],
    whyItMatters: 'Code that silently assumes it got the requested number of threads can skip work or index out of bounds.',
  },
  {
    id: 'l08-e07',
    style: 'trace-code',
    prompt: 'This loop computes the average of an array. Identify the race and show three ways to fix it. Which would you expect to be fastest?',
    code: `double ave = 0.0, A[MAX];
#pragma omp parallel for
for (int i = 0; i < MAX; i++)
    ave += A[i];
ave = ave / MAX;`,
    keyConcepts: ['ave is shared', 'critical fix', 'atomic fix', 'reduction fix', 'reduction fastest', 'Benchmark with omp_get_wtime'],
    modelAnswer: [
      'The race is on `ave`: every iteration performs a read-modify-write on this shared variable, so additions are lost and the average is wrong.',
      '**Fix 1:** put `#pragma omp critical` before `ave += A[i];`. **Fix 2:** put `#pragma omp atomic` before the same statement. **Fix 3:** use `#pragma omp parallel for reduction(+:ave)`. The final division stays outside the loop, executed once by the master thread.',
      'Reduction should be fastest, because threads accumulate privately and combine once at the end. Atomic should come next and critical last, matching the π benchmarks. Confirm this by timing each version with `omp_get_wtime()`.',
    ],
    whyItMatters: 'Applying all three tools to a fresh example checks that you can choose and place them correctly, not just recite them.',
  },
];
