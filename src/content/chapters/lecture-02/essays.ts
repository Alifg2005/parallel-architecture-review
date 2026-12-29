import type { EssayQuestion } from '../../schema';

export const essays: EssayQuestion[] = [
  {
    id: 'l02-e01',
    style: 'process',
    prompt: 'Using the sin(x) array example, describe how performance can be improved step by step: a simple core, a superscalar core, multiple cores, and SIMD. Explain what each step requires from the program.',
    keyConcepts: ['One instruction per clock', 'Superscalar needs independent instructions (ILP)', 'Multi-core needs explicit threads / independent iterations', 'SIMD: same instruction on many data elements', 'Amortised fetch/decode'],
    shortAnswer: [
      '**Simple core:** one instruction per clock, processing each element with scalar instructions.',
      '**Superscalar:** several independent instructions per clock from one thread, but the dependency chain in the sinx loop leaves little ILP.',
      '**Multi-core:** more, simpler cores (e.g. 2 × 0.75 = 1.5× potential), but only if the program is split into threads (pthreads, `forall`).',
      '**SIMD:** one instruction drives many ALUs (AVX: 8 floats, `i += 8`) because every iteration does the same work. Combining cores and SIMD multiplies the gains (16 × 8 = 128 elements at once).',
    ],
    modelAnswer: [
      '**Simple core:** one fetch/decode unit and one ALU execute one instruction per clock. Each array element is processed by a compiled stream of scalar instructions.',
      '**Superscalar core:** it can decode and execute two (or more) instructions per clock from the same thread, but only when they are independent. In the sinx loop body the first instructions form a dependency chain, so there is little ILP to exploit.',
      '**Multi-core (Idea #1):** transistors are spent on more, simpler cores. Two cores at 0.75× each give 1.5× potential, but only if the program exposes parallelism, for example by splitting the array between threads with pthreads or declaring independent iterations with `forall`. The unmodified program runs on one core and is slower.',
      '**SIMD (Idea #2):** one instruction stream drives many ALUs. With AVX, each instruction processes 8 floats, so each outer-loop step handles 8 array elements (`i += 8`). This works because every iteration performs the same operations. Combining both ideas (for example, 16 cores × 8 lanes) processes 128 elements at once.',
    ],
    whyItMatters: 'This progression explains how modern processors gain performance. A strong answer links each hardware idea to the property of the program it depends on: ILP, independent iterations, or identical work per element.',
    structure: ['Simple core baseline', 'Superscalar and its ILP requirement', 'Multi-core and the need to express parallelism', 'SIMD and identical work per element', 'Combined effect'],
  },
  {
    id: 'l02-e02',
    style: 'compare-contrast',
    prompt: 'Compare superscalar, SIMD, multi-core and multi-threaded execution. For each, state what it is and who is responsible for mapping the parallelism.',
    keyConcepts: ['Superscalar: ILP, hardware/compiler', 'SIMD: vector instructions, compiler or programmer', 'Multi-core: independent instruction streams, programmer threads', 'Multi-threading: interleaved contexts hide stalls', 'More threads than cores'],
    shortAnswer: [
      '**Superscalar:** several instructions per clock from one thread (ILP); mapped by hardware/compiler.',
      '**SIMD:** one instruction on many data elements; compiler auto-vectorisation, but often the programmer (intrinsics, ISPC, CUDA).',
      '**Multi-core:** independent instruction streams on separate cores; the programmer creates threads (pthreads, OpenMP).',
      '**Multi-threaded core:** several contexts on one core, switching on stalls to hide latency; the programmer must create **more threads than cores**.',
    ],
    modelAnswer: [
      '**Superscalar** executes multiple instructions per clock from one thread by exploiting ILP. Mapping is usually not the programmer\'s job, because hardware or the compiler detects independent instructions (manual loop unrolling can help).',
      '**SIMD** executes the same instruction on multiple data elements in vector registers, amortising fetch/decode across ALUs. Compilers can vectorise simple loops, but in practice the programmer often uses intrinsics or a data-parallel language (ISPC, CUDA).',
      '**Multi-core** places several mostly independent cores on a chip, each running its own instruction stream. The programmer must define independent threads (pthreads, OpenMP `#pragma`, ISPC tasks).',
      '**Multi-threaded execution** keeps several execution contexts on one core and switches between threads when one stalls on a long-latency operation, which hides stalls. The programmer must create **more threads than cores** for this to help.',
    ],
    whyItMatters: 'Comparing the techniques side by side shows what each one exploits. Knowing who is responsible for the mapping (hardware, compiler or programmer) completes the picture.',
  },
  {
    id: 'l02-e03',
    style: 'define-explain',
    prompt: 'Explain how a SIMD processor executes code containing an if/else branch. What is the performance cost, and what is the worst case on an 8-wide unit?',
    keyConcepts: ['Condition evaluated per lane', 'Masking / discarding results', 'Both paths executed', 'Not all ALUs do useful work', 'Worst case 1/8 of peak', 'Full speed after the branch'],
    shortAnswer: [
      'All lanes share one instruction stream, so each lane computes a **mask** from the condition. The unit runs the **if** block for all lanes (masking false lanes), then the **else** block (masking true lanes), then continues at full speed.',
      'Cost: masked lanes do no useful work. Worst case on an 8-wide unit: only one lane is useful, giving **1/8 of peak**.',
    ],
    modelAnswer: [
      'All lanes share one instruction stream, so they cannot jump to different code. Each lane evaluates the condition, producing a mask (for example T T F T F F F F).',
      'The unit then executes the **if** block for all lanes but **discards (masks) the results** in lanes where the condition was false. Next it executes the **else** block and masks the lanes where the condition was true. After the branch, all lanes continue together at full performance.',
      'During the branch, some ALUs do no useful work, so throughput drops. In the worst case, on an 8-wide unit, only one lane does useful work at a time, giving **1/8 of peak performance**.',
    ],
    whyItMatters: 'Divergence is the main limitation of SIMD and GPUs. Understanding masking explains why data-parallel code should avoid lane-dependent branches.',
  },
  {
    id: 'l02-e04',
    style: 'compare-contrast',
    prompt: 'Distinguish coherent execution from divergent execution. Why is coherence essential for SIMD but not for multi-core parallelism? How does it differ from cache coherence?',
    keyConcepts: ['Same instruction sequence for all elements', 'Divergence = lack of coherence', 'SIMD lanes share fetch/decode', 'Each core has its own fetch/decode', 'Cache coherence is about memory consistency'],
    shortAnswer: [
      '**Coherent execution:** the same instruction sequence applies to all elements processed together. **Divergent execution:** elements need different instructions.',
      'SIMD lanes share one fetch/decode unit, so they need coherence to stay busy. Each core has its own fetch/decode, so multi-core does not need it.',
      '**Cache coherence** is unrelated: it keeps copies of the same memory location consistent across cores\' caches.',
    ],
    modelAnswer: [
      '**Coherent execution** (instruction stream coherence) means the same instruction sequence applies to all elements being processed at the same time. **Divergent execution** is the lack of it: different elements need different instructions.',
      'SIMD lanes share a single fetch/decode unit, so they can only be fully used when all lanes need the same instruction. Coherence is therefore necessary for efficient SIMD.',
      'Cores each have their own fetch/decode unit, so each core can follow a completely different instruction stream. Coherence is not needed for efficient multi-core parallelism.',
      '**Cache coherence** is unrelated: it concerns keeping copies of the same memory location consistent across the caches of different cores.',
    ],
    whyItMatters: 'A common point of confusion: the two "coherence" terms sound alike but describe unrelated ideas.',
  },
  {
    id: 'l02-e05',
    style: 'define-explain',
    prompt: 'Define memory latency, memory bandwidth and a processor stall. Explain how caches and prefetching each address stalls.',
    keyConcepts: ['Latency: time to service a request', 'Bandwidth: rate of data delivery', 'Stall: dependency on a previous instruction', 'Caches reduce latency', 'Prefetching hides latency', 'Wrong prefetch hurts'],
    shortAnswer: [
      '**Latency:** time to service one memory request (e.g. 100 cycles). **Bandwidth:** rate memory supplies data (e.g. 20 GB/s). **Stall:** the processor cannot run the next instruction because it waits on a previous one (often a load).',
      '**Caches** keep data close to the core, so hits **reduce** the stall. **Prefetching** loads predicted data early, **hiding** latency (wrong guesses waste bandwidth and pollute the cache).',
    ],
    modelAnswer: [
      '**Memory latency** is the time for a load or store request to be serviced by the memory system (for example, 100 cycles). **Memory bandwidth** is the rate at which memory can supply data (for example, 20 GB/s).',
      'A **stall** occurs when the processor cannot execute the next instruction because it depends on a previous one, for example an `add` that needs two values still being loaded. Since memory accesses take hundreds of cycles, they are a major cause of stalls.',
      '**Caches** keep recently used data close to the core (L1, L2, L3), so accesses that hit are much faster. Caches **reduce** stall length, and they also provide high bandwidth to the CPU.',
      '**Prefetching** predicts which data will be needed soon and loads it into the cache in advance, so later loads hit. It **hides** latency rather than reducing it. A wrong prediction wastes bandwidth and pollutes the cache, which can lower performance.',
    ],
    whyItMatters: 'The latency/bandwidth distinction is used throughout the course (and in MPI performance later). "Reduce" versus "hide" is a precise distinction worth keeping clear.',
  },
  {
    id: 'l02-e06',
    style: 'discuss',
    prompt: 'Two simpler cores, each 0.75× as fast as one complex core, offer a potential 1.5× speedup, yet an unmodified program becomes slower. Discuss what this shows about multi-core processors and software.',
    keyConcepts: ['2 × 0.75 = 1.5 potential', 'Single-threaded program uses one core', 'Speedup of 0.75', 'Need to express parallelism', 'pthreads / forall'],
    shortAnswer: [
      'The 1.5× (2 × 0.75) is only potential. A sequential program is one thread, so it runs on one simpler core at **0.75×** and gets slower.',
      'Multi-core hardware helps only when software exposes parallel work (e.g. pthreads or `forall`). This is the "end of the free lunch": programs must be written to be parallel.',
    ],
    modelAnswer: [
      'The potential comes from running two instruction streams at once: 2 × 0.75 = 1.5. A program compiled from sequential C, however, is a **single thread**, so it runs on only one of the simpler cores and achieves 0.75× of the original speed.',
      'Hardware parallelism is therefore useless unless software exposes parallel work. The programmer must divide the work, for example by creating a pthread to process half of the array, or by using a language construct such as `forall` that declares iterations independent so the compiler can generate threads.',
      'This is the "end of the free lunch": since the multi-core shift, programs no longer get faster automatically. They must be written to be parallel.',
    ],
    whyItMatters: 'It connects the hardware story of Lectures 1 and 2 to the programming lectures (pthreads, OpenMP).',
  },
  {
    id: 'l02-e07',
    style: 'trace-code',
    prompt: 'Interpret the AVX version of sinx. Why does the loop use `k += 8`, and what do `_mm256_load_ps`, `_mm256_mul_ps`, `_mm256_broadcast_ss` and `_mm256_store_ps` do?',
    code: `for (int k = 0; k < n; k += 8) {
   __m256 angle = _mm256_load_ps(&input[k]);
   __m256 power = _mm256_mul_ps(angle, _mm256_mul_ps(angle, angle));
   __m256 denom = _mm256_broadcast_ss(&first_denom);
   /* ... */
   _mm256_store_ps(&output[k], sum);
}`,
    keyConcepts: ['__m256 = 256-bit = 8 floats', 'One instruction, 8 lanes', 'Load/store 8 consecutive floats', 'Broadcast a scalar to all lanes', 'Explicit SIMD via intrinsics'],
    shortAnswer: [
      '`__m256` holds **8 floats**, so each iteration processes 8 elements and the loop uses `k += 8`.',
      '`_mm256_load_ps` loads 8 consecutive floats; `_mm256_mul_ps` multiplies lane by lane; `_mm256_broadcast_ss` copies one scalar into all 8 lanes; `_mm256_store_ps` writes 8 results back. This is explicit SIMD via intrinsics.',
    ],
    modelAnswer: [
      'A `__m256` value is a 256-bit vector register holding **8 single-precision floats**. Each iteration therefore processes 8 array elements, and the loop advances by 8.',
      '`_mm256_load_ps(&input[k])` loads `input[k]` … `input[k+7]` into one vector. `_mm256_mul_ps` multiplies two vectors lane by lane, so `power` gets x³ for all 8 elements with one instruction each step.',
      '`_mm256_broadcast_ss(&first_denom)` copies the scalar 6 (3!) into all 8 lanes so that it can be used in vector arithmetic. `_mm256_store_ps(&output[k], sum)` writes the 8 results back.',
      'This is **explicit SIMD**: the programmer requests vector instructions through intrinsics, and the compiled binary contains instructions such as `vmulps` and `vstoreps`.',
    ],
    whyItMatters: 'Reading vector code shows that you understand SIMD lanes concretely, not just the acronym.',
  },
  {
    id: 'l02-e08',
    style: 'complete-code',
    prompt: 'Complete the four missing parts so that a helper thread computes the first half of the array and the main thread computes the rest. Then explain what happens when N is odd.',
    code: `typedef struct {
   int N;
   int terms;
   float* x;
   float* result;
} my_args;

void* my_thread_start(void* thread_arg) {
   my_args* a = (my_args*)thread_arg;
   sinx(a->N, a->terms, a->x, a->result);
   return NULL;
}

void parallel_sinx(int N, int terms, float* x, float* result)
{
   pthread_t thread_id;
   my_args args;
   args.N = /* (1) */;
   args.terms = terms;
   args.x = x;
   args.result = result;

   pthread_create(/* (2) */);        // helper: first half
   sinx(/* (3) */);                  // main thread: the rest
   /* (4) */;                        // wait for the helper
}`,
    codeLanguage: 'c',
    keyConcepts: ['N/2 elements for the helper', 'pthread_create arguments', 'Pointer offsets x + args.N', 'pthread_join', 'Odd N'],
    shortAnswer: [
      '(1) `N / 2` · (2) `&thread_id, NULL, my_thread_start, &args` · (3) `N - args.N, terms, x + args.N, result + args.N` · (4) `pthread_join(thread_id, NULL)`.',
      'If N is odd, the helper gets ⌊N/2⌋ elements and main gets N − ⌊N/2⌋ (one more); using `N - args.N` ensures no element is skipped.',
    ],
    modelAnswer: [
      '**(1)** `N / 2`: the helper thread processes the first half.',
      '**(2)** `&thread_id, NULL, my_thread_start, &args`. These are where to store the thread ID, default attributes, the start routine, and the single `void*` argument.',
      '**(3)** `N - args.N, terms, x + args.N, result + args.N`. The main thread starts at element `args.N`, using pointer offsets, and handles the remaining elements.',
      '**(4)** `pthread_join(thread_id, NULL)`. The main thread must not return before the helper has finished writing its half of `result`.',
      'If N is odd, integer division gives the helper ⌊N/2⌋ elements and the main thread N − ⌊N/2⌋, one more. Writing `N - args.N` instead of `N / 2` for the second half is what keeps every element covered.',
    ],
    whyItMatters: 'Splitting an array by hand between threads is the basic pattern behind every work-sharing construct, and the odd-N case is where off-by-one bugs hide.',
  },
  {
    id: 'l02-e09',
    style: 'trace-execution',
    prompt: 'This code runs on an 8-wide SIMD unit, one array element per lane. For the input shown, give the condition mask, the lanes that do useful work in each branch, and the fraction of ALUs that are useful during each branch.',
    code: `float x = A[i];
if (x > 0) {
   float tmp = exp(x, 5.f);
   tmp *= kMyConst1;
   x = tmp + kMyConst2;
} else {
   float tmp = kMyConst1;
   x = 2.f * tmp;
}
result[i] = x;`,
    codeLanguage: 'c',
    assumptions: ['A[0…7] = {3, −1, 0, 7, −2, 5, −4, 1}.', 'Lane k processes element A[k].'],
    keyConcepts: ['Per-lane condition', 'Mask T/F', 'Both branches executed', 'Masked lanes discard results', 'Utilisation'],
    shortAnswer: [
      'Mask (x > 0): **T F F T F T F T** (0 is not > 0).',
      'if-branch: lanes 0, 3, 5, 7 useful (50%). else-branch: lanes 1, 2, 4, 6 useful (50%). The unit pays for both branches, then continues at full rate.',
    ],
    modelAnswer: [
      '**Mask** for x > 0: lanes 0–7 give T, F, F, T, F, T, F, T. Note that 0 is not > 0, so lane 2 is F.',
      '**if-branch:** lanes 0, 3, 5 and 7 do useful work. The results of lanes 1, 2, 4 and 6 are masked (discarded). Useful: 4/8 = 50%.',
      '**else-branch:** lanes 1, 2, 4 and 6 do useful work, and the others are masked. Useful: 4/8 = 50%.',
      'Because lanes share one instruction stream, the unit spends the time of **both** branches, then continues at full rate from `result[i] = x;`. The worst case would be 1/8 of peak, if each lane needed a different path.',
    ],
    whyItMatters: 'Working through a concrete mask makes divergence costs visible instead of abstract.',
  },
  {
    id: 'l02-e10',
    style: 'explain-code',
    prompt: 'Explain how a processor executes these three instructions, why it stalls, and how caches, prefetching and hardware multi-threading each reduce the impact of the stall.',
    code: `ld  r0 mem[r2]
ld  r1 mem[r3]
add r0, r0, r1`,
    codeLanguage: 'asm',
    keyConcepts: ['Two independent loads', 'add depends on both loads', 'Memory latency (≈ hundreds of cycles)', 'Caches reduce latency', 'Prefetching hides latency', 'Multi-threading hides stalls'],
    shortAnswer: [
      'The two loads are independent and issue back to back; the `add` needs both results, so the processor **stalls** (hundreds of cycles if data comes from DRAM).',
      '**Caches** shorten the stall (hits are fast); **prefetching** hides it by loading data early; **hardware multi-threading** hides it by running another thread while this one waits.',
    ],
    modelAnswer: [
      'The two `ld` instructions load values from memory into r0 and r1. They are independent of each other, so they can be issued back to back. The `add` needs **both** results, so it cannot execute until both loads complete. The processor **stalls**, unable to run the next instruction because of a dependency.',
      'If the data must come from DRAM, the stall lasts on the order of hundreds of cycles (memory latency).',
      '**Caches** reduce the length of the stall: if mem[r2] and mem[r3] are already in L1, L2 or L3, the loads complete much sooner. **Prefetching** hides latency: hardware predicts the addresses and starts the loads early, so they become cache hits by the time they are needed. **Hardware multi-threading** hides the stall: the core switches to another thread\'s instructions while this one waits.',
    ],
    whyItMatters: 'Connecting a three-line instruction sequence to latency, caches and multi-threading ties the whole memory section together.',
  },
];
