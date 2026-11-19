import type { QuizQuestion } from '../../schema';

export const quiz: QuizQuestion[] = [
  {
    id: 'l09-q01',
    topic: 'Shared variables',
    prompt: 'What is the value of `level` after this loop?',
    code: `int level = 100;
#pragma omp parallel for
for (int i = 0; i < 4; i++)
    level = i;`,
    options: ['Always 3', 'Always 100', 'Always 0', 'One of 0, 1, 2 or 3, depending on which thread writes last'],
    answer: 3,
    explanation: '`level` is shared and the writes are unsynchronised, so the last writer wins. That is a race condition, and the result can change between runs.',
  },
  {
    id: 'l09-q02',
    topic: 'Shared variables',
    prompt: 'In the same program, each thread prints `&level`. What do the addresses show?',
    options: [
      'Each thread prints a different address',
      'Every thread prints the same address as the code outside the region, so the variable is shared',
      'Every thread prints NULL',
      'The address changes on every iteration',
    ],
    answer: 1,
    explanation: 'A shared variable is a single memory location, so all threads and the surrounding serial code see the same address.',
  },
  {
    id: 'l09-q03',
    topic: 'Implicit rules',
    prompt: 'What is the sharing attribute of `b` in this loop?',
    code: `int a = 7;
#pragma omp parallel for
for (int i = 0; i < n; i++) {
    int b = a + 1;
}`,
    options: ['Shared', 'Firstprivate', 'Private to each thread', 'Lastprivate'],
    answer: 2,
    explanation: 'Variables declared inside the parallel region are private by default. `a`, declared outside, is shared.',
  },
  {
    id: 'l09-q04',
    topic: 'Implicit rules',
    prompt: 'Who is responsible for preventing data races on shared variables in OpenMP?',
    options: ['The programmer', 'The OpenMP runtime, automatically', 'The compiler, which always rejects racy code', 'The operating system'],
    answer: 0,
    explanation: 'OpenMP places no restriction that prevents races between threads on shared variables. Synchronisation is up to the programmer.',
  },
  {
    id: 'l09-q05',
    topic: 'Implicit rules',
    prompt: 'Why is it good practice to minimise the number of shared variables?',
    options: [
      'One instance used by many threads adds overhead, and every shared variable that is written is a potential race',
      'Shared variables use more memory per thread than private ones',
      'Threads cannot read shared variables',
      'Compilers limit a region to ten shared variables',
    ],
    answer: 0,
    explanation: 'Sharing one instance among many threads costs performance and creates opportunities for races. Private data avoids both.',
  },
  {
    id: 'l09-q06',
    topic: 'private',
    prompt: '`count` is 10 before `#pragma omp parallel private(count)`. What does a thread print if it reads `count` before assigning it?',
    options: ['10', '0, which is guaranteed', 'An undefined value, because private copies are not initialised', 'Its thread number'],
    answer: 2,
    explanation: 'A private copy is new and uninitialised. It may happen to show 0, but no value is guaranteed. Use `firstprivate` to start from 10.',
  },
  {
    id: 'l09-q07',
    topic: 'private',
    prompt: 'In the same program each thread sets its copy of `count` to 1000. What is `count` after the region?',
    options: ['1000', '10', '0', 'Undefined'],
    answer: 1,
    explanation: 'Private copies are discarded at the end of the region, so the original variable keeps its value of 10.',
  },
  {
    id: 'l09-q08',
    topic: 'shared + critical',
    prompt: 'What does the final line print?',
    code: `int x = 2, y = 0;
#pragma omp parallel for shared(x, y)
for (int i = 0; i < 2; i++)
    #pragma omp critical
    { y = y + 1; x = x + 1; }
printf("x = %d, y = %d\\n", x, y);`,
    options: ['x = 2, y = 0', 'x = 3, y = 1', 'x = 4, y = 1', 'x = 4, y = 2'],
    answer: 3,
    explanation: 'Two iterations each add 1 to both shared variables, and the critical section prevents lost updates: x = 2 + 2 and y = 0 + 2.',
  },
  {
    id: 'l09-q09',
    topic: 'shared + private',
    prompt: '`y` is 10 before `#pragma omp parallel for shared(x) private(y)`, and each iteration sets `y = 0`. What is `y` after the loop?',
    options: ['0', '10', '2', 'Undefined'],
    answer: 1,
    explanation: 'Each thread wrote only its private copy. The original `y` was never touched, so it is still 10.',
  },
  {
    id: 'l09-q10',
    topic: 'firstprivate',
    prompt: 'What does `firstprivate(var)` do?',
    options: [
      'It creates an uninitialised copy for each thread',
      'It makes `var` shared',
      'It copies the value of the last iteration back to `var`',
      'It creates a private copy for each thread, initialised with the value `var` had before the region',
    ],
    answer: 3,
    explanation: 'firstprivate is private with a copy-in. Copy-out is the job of lastprivate.',
  },
  {
    id: 'l09-q11',
    topic: 'firstprivate',
    prompt: 'What is printed after the region?',
    code: `int start = 13;
#pragma omp parallel firstprivate(start)
{
    start = start + 5;
}
printf("%d\\n", start);`,
    options: ['13', '18', '13 + 5 × the number of threads', 'Undefined'],
    answer: 0,
    explanation: 'Each thread changed its own copy (13 → 18). firstprivate does not copy anything back, so the original is still 13.',
  },
  {
    id: 'l09-q12',
    topic: 'firstprivate',
    prompt: 'With `firstprivate(var)`, each thread prints `&var`. What do the addresses show?',
    options: [
      'All threads print the same address as the outer variable',
      'All threads share one new address',
      'Each thread prints its own distinct address, because each has a private copy',
      'No valid address is printed',
    ],
    answer: 2,
    explanation: 'firstprivate creates separate storage for each thread. The outer variable keeps its own address and value.',
  },
  {
    id: 'l09-q13',
    topic: 'lastprivate',
    prompt: 'What is printed after this loop?',
    code: `int result = 10;
#pragma omp parallel for lastprivate(result)
for (int i = 0; i < 5; i++)
    result = i + 1;
printf("%d\\n", result);`,
    options: ['1', '10', '5', 'The value from whichever thread finished last'],
    answer: 2,
    explanation: 'The sequentially last iteration is i = 4, which sets result = 5, and that value is copied out.',
  },
  {
    id: 'l09-q14',
    topic: 'lastprivate',
    prompt: 'Which iteration\'s value does `lastprivate` copy back to the original variable?',
    options: [
      'The sequentially last iteration (the last in loop order), whichever thread ran it',
      'The iteration completed by the last thread to finish',
      'The master thread\'s last iteration',
      'The first iteration',
    ],
    answer: 0,
    explanation: 'The result is deterministic: it always comes from the last iteration in loop order, not from timing.',
  },
  {
    id: 'l09-q15',
    topic: 'lastprivate',
    prompt: 'With `lastprivate(val)` and `val = 5` before the loop, what does a thread print when it reads `val` before its first assignment?',
    options: ['Always 5', 'Always 0', 'The value from the previous loop in the program', 'An undefined (garbage) value, because the copy is uninitialised'],
    answer: 3,
    explanation: 'Inside the loop, a lastprivate copy behaves like a private one and is not initialised. Use `firstprivate` as well to start from 5.',
  },
  {
    id: 'l09-q16',
    topic: 'default(none)',
    prompt: 'What does `default(none)` do?',
    options: [
      'It makes every variable private',
      'It requires every variable used in the region to have an explicit data-sharing attribute, otherwise compilation fails',
      'It makes every variable shared',
      'It disables parallel execution',
    ],
    answer: 1,
    explanation: 'It switches off the implicit rules, so the programmer must decide the sharing of each variable.',
  },
  {
    id: 'l09-q17',
    topic: 'default(none)',
    prompt: 'Which directive is valid for a loop that reads `n` and `a` and accumulates into `b`?',
    options: [
      '`#pragma omp parallel for default(none) shared(n, a) reduction(+:b)`',
      '`#pragma omp parallel for default(none) shared(n, a, b) reduction(+:b)`',
      '`#pragma omp parallel for default(none)`',
      '`#pragma omp parallel for default(none) private(b) reduction(+:b)`',
    ],
    answer: 0,
    explanation: 'Each variable may appear in only one data-sharing clause. Options B and D list `b` twice, and option C leaves `n`, `a` and `b` unlisted.',
  },
  {
    id: 'l09-q18',
    topic: 'default(none)',
    prompt: 'Without any clauses, what is wrong with this code?',
    code: `int b;
#pragma omp parallel for
for (int i = 0; i < n; i++)
    b += a + i;`,
    options: [
      'Nothing, because `b` is private by default',
      'Only that `b` is uninitialised',
      'Only that there is a race on `b`',
      'Both: `b` is shared, so the updates race, and it starts with an undefined value',
    ],
    answer: 3,
    explanation: '`b` is declared outside, so it is shared and the updates race. It was also never initialised. `reduction(+:b)` with `b = 0` fixes both.',
  },
  {
    id: 'l09-q19',
    topic: 'default(none)',
    prompt: 'What is the main benefit of using `default(none)`?',
    options: [
      'It makes the program run faster automatically',
      'It forces the programmer to consider every variable, which reduces bugs and makes the code clearer',
      'It removes the need for synchronisation',
      'It makes all constants private',
    ],
    answer: 1,
    explanation: 'Mistakes such as an accidentally shared accumulator become compile errors instead of silent races.',
  },
  {
    id: 'l09-q20',
    topic: 'Constant variables',
    prompt: 'Why can `const` variables be shared among threads without any synchronisation?',
    options: [
      'Each thread automatically receives its own copy of them',
      'They are always stored in registers',
      'They cannot be modified, so no thread ever writes them and there is nothing to race on',
      'The compiler makes them private',
    ],
    answer: 2,
    explanation: 'Races need at least one write. Read-only data can be shared safely, and listing it in `shared(...)` keeps `default(none)` code portable.',
  },
];
