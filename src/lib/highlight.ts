import type { CodeLanguage } from '../content/schema';

export type TokenKind = 'plain' | 'comment' | 'string' | 'keyword' | 'type' | 'number' | 'preproc' | 'fn';

export interface Token {
  kind: TokenKind;
  text: string;
}

const C_KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'return', 'switch', 'case', 'break', 'continue', 'default',
  'sizeof', 'struct', 'typedef', 'const', 'static', 'extern', 'void', 'NULL', 'forall', 'from', 'to',
]);

const C_TYPES = new Set([
  'int', 'float', 'double', 'char', 'long', 'short', 'unsigned', 'signed', 'bool', 'size_t',
  'clock_t', 'pthread_t', 'pthread_mutex_t', 'pthread_attr_t', 'omp_lock_t', '__m256', 'my_args', 'Void',
]);

const JAVA_KEYWORDS = new Set([
  'public', 'private', 'protected', 'class', 'static', 'final', 'new', 'return', 'for', 'if', 'else',
  'while', 'do', 'import', 'package', 'void', 'this', 'null', 'true', 'false', 'extends', 'implements',
  'try', 'catch', 'throws', 'break', 'continue',
]);

const JAVA_TYPES = new Set(['int', 'long', 'double', 'float', 'boolean', 'char', 'byte', 'short', 'String', 'Random', 'System']);

const PYTHON_KEYWORDS = new Set([
  'def', 'for', 'in', 'if', 'elif', 'else', 'while', 'return', 'import', 'from', 'as', 'and', 'or', 'not',
  'True', 'False', 'None', 'pass', 'break', 'continue', 'with', 'lambda',
]);

const PYTHON_TYPES = new Set(['int', 'float', 'list', 'str']);

// Capture groups, in order: comment, string, preprocessor line, number, function name, word.
// Earlier alternatives win.
const C_PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|(^[ \t]*#[^\n]*)|(\b\d+(?:\.\d+)?[fFlL]?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)/gm;

// Python has no preprocessor, so that group can never match.
const PYTHON_PATTERN =
  /(#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|((?!))|(\b\d+(?:\.\d+)?(?:e[-+]?\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)/gm;

interface Lexicon {
  pattern: RegExp;
  keywords: Set<string>;
  types: Set<string>;
}

const LEXICONS: Record<'c' | 'java' | 'python', Lexicon> = {
  c: { pattern: C_PATTERN, keywords: C_KEYWORDS, types: C_TYPES },
  java: { pattern: C_PATTERN, keywords: JAVA_KEYWORDS, types: JAVA_TYPES },
  python: { pattern: PYTHON_PATTERN, keywords: PYTHON_KEYWORDS, types: PYTHON_TYPES },
};

function tokenizeWith(code: string, { pattern, keywords, types }: Lexicon): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  const classify = (word: string, fallback: TokenKind): TokenKind =>
    keywords.has(word) ? 'keyword' : types.has(word) ? 'type' : fallback;
  for (const m of code.matchAll(pattern)) {
    const idx = m.index ?? 0;
    const [text, comment, str, pre, num, fn, word] = m;
    if (!text) continue;
    if (idx > last) tokens.push({ kind: 'plain', text: code.slice(last, idx) });
    let kind: TokenKind = 'plain';
    if (comment) kind = 'comment';
    else if (str) kind = 'string';
    else if (pre) kind = 'preproc';
    else if (num) kind = 'number';
    else if (fn) kind = classify(fn, 'fn');
    else if (word) kind = classify(word, 'plain');
    tokens.push({ kind, text });
    last = idx + text.length;
  }
  if (last < code.length) tokens.push({ kind: 'plain', text: code.slice(last) });
  return tokens;
}

function tokenizeAsm(code: string): Token[] {
  const tokens: Token[] = [];
  const lines = code.split('\n');
  lines.forEach((line, i) => {
    const m = /^(\s*)(\S+)(.*)$/.exec(line);
    if (m) {
      const [, lead = '', op = '', rest = ''] = m;
      if (lead) tokens.push({ kind: 'plain', text: lead });
      tokens.push({ kind: op.startsWith('.') ? 'plain' : 'keyword', text: op });
      for (const part of rest.split(/(\b(?:r\d+|xmm\d+|ymm\d+)\b)/)) {
        if (part) tokens.push({ kind: /^(r|xmm|ymm)\d+$/.test(part) ? 'type' : 'plain', text: part });
      }
    } else {
      tokens.push({ kind: 'plain', text: line });
    }
    if (i < lines.length - 1) tokens.push({ kind: 'plain', text: '\n' });
  });
  return tokens;
}

function tokenizeShell(code: string): Token[] {
  return code.split(/(\s-{1,2}[\w-]+|#[^\n]*)/).filter(Boolean).map((text) => ({
    kind: text.trimStart().startsWith('#') ? 'comment' : text.trimStart().startsWith('-') ? 'keyword' : 'plain',
    text,
  }));
}

export function tokenize(code: string, language: CodeLanguage): Token[] {
  switch (language) {
    case 'c':
    case 'java':
    case 'python':
      return tokenizeWith(code, LEXICONS[language]);
    case 'asm':
      return tokenizeAsm(code);
    case 'shell':
      return tokenizeShell(code);
    default:
      return [{ kind: 'plain', text: code }];
  }
}
