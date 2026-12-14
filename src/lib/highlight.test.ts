import { describe, expect, it } from 'vitest';
import { tokenize } from './highlight';

const kinds = (code: string, lang: Parameters<typeof tokenize>[1]) =>
  Object.fromEntries(tokenize(code, lang).filter((t) => t.kind !== 'plain').map((t) => [t.text, t.kind]));

describe('tokenize', () => {
  it('round-trips the source text for every language', () => {
    const samples = {
      c: '#include <stdio.h>\nint main(void) { printf("%d\\n", 1); } // done',
      java: 'public class A { static int n = 500; }',
      python: 'for i in range(n):\n    C[i] += 1  # sum',
    } as const;
    for (const [lang, code] of Object.entries(samples))
      expect(tokenize(code, lang as keyof typeof samples).map((t) => t.text).join('')).toBe(code);
  });

  it('highlights Java keywords, types and strings', () => {
    const k = kinds('public static void main(String[] args) { System.out.println("hi"); }', 'java');
    expect(k.public).toBe('keyword');
    expect(k.static).toBe('keyword');
    expect(k.String).toBe('type');
    expect(k['"hi"']).toBe('string');
    expect(k.println).toBe('fn');
  });

  it('highlights Python keywords, comments and calls', () => {
    const k = kinds('for row in range(n):  # build\n    x = random.random()', 'python');
    expect(k.for).toBe('keyword');
    expect(k.in).toBe('keyword');
    expect(k['# build']).toBe('comment');
    expect(k.range).toBe('fn');
  });

  it('does not treat Python comments as C preprocessor lines', () => {
    expect(kinds('# note', 'python')['# note']).toBe('comment');
    expect(kinds('#pragma omp parallel', 'c')['#pragma omp parallel']).toBe('preproc');
  });
});
