import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Code2, ListTree } from 'lucide-react';
import { ESSAY_STYLE_LABELS, PRACTICE_ESSAY_STYLES, type EssayQuestion } from '../../content/schema';
import { cn } from '../../lib/cn';
import { Badge } from '../ui/Badge';
import { CodeBlock } from '../review/CodeBlock';
import { RichText } from '../review/RichText';

interface EssayCardProps {
  essay: EssayQuestion;
  index: number;
  /** Optional label (e.g. "Lecture 3") when essays from several lectures are listed together. */
  context?: string;
}

export function EssayCard({ essay, index, context }: EssayCardProps) {
  const [showPad, setShowPad] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const answerId = useId();
  const padId = useId();
  const detailId = useId();

  return (
    <article className="rounded-3xl border border-line bg-surface p-5 sm:p-7" aria-labelledby={`${answerId}-q`}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="numeral text-2xl leading-none text-accent">{String(index + 1).padStart(2, '0')}</span>
        <Badge tone="accent">{ESSAY_STYLE_LABELS[essay.style]}</Badge>
        {PRACTICE_ESSAY_STYLES.includes(essay.style) && (
          <Badge tone="warm">
            <Code2 className="size-3.5" aria-hidden /> Programming
          </Badge>
        )}
        {context && <Badge>{context}</Badge>}
      </div>

      <h3 id={`${answerId}-q`} className="font-display text-xl leading-snug sm:text-[1.4rem]">
        <RichText text={essay.prompt} />
      </h3>

      {essay.code && (
        <div className="mt-4">
          <CodeBlock code={essay.code} language={essay.codeLanguage ?? 'c'} />
        </div>
      )}

      {essay.assumptions && essay.assumptions.length > 0 && (
        <div className="mt-4 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[0.95rem] text-ink-2">
          <p className="mb-1.5 font-mono text-[0.7rem] tracking-[0.16em] text-faint uppercase">Assumptions</p>
          <ul className="space-y-1">
            {essay.assumptions.map((a, i) => (
              <li key={i} className="relative pl-4">
                <span aria-hidden className="absolute top-[0.65em] left-0 size-1.5 rounded-full bg-current opacity-50" />
                <RichText text={a} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShowPad((s) => !s)}
          aria-expanded={showPad}
          aria-controls={padId}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink-2 hover:bg-surface-2"
        >
          <ChevronDown className={cn('size-4 transition-transform', showPad && 'rotate-180')} aria-hidden />
          Draft your answer first
        </button>
      </div>

      {showPad && (
        <div id={padId} className="mt-4 space-y-1.5">
          <label htmlFor={`${padId}-text`} className="text-sm text-muted">
            Scratchpad (not saved). Write your attempt, then compare it with the answers below.
          </label>
          <textarea
            id={`${padId}-text`}
            rows={5}
            className="w-full resize-y rounded-2xl border border-line bg-surface-2 p-3.5 text-base text-ink placeholder:text-faint focus:border-accent"
            placeholder="Start with a one-line definition, then explain…"
          />
        </div>
      )}

      {/* The short answer is always visible; only the detailed answer is collapsible. */}
      <div className="mt-6 grid gap-6 border-t border-line pt-6 lg:grid-cols-[1fr_17rem]">
        <div className="min-w-0 space-y-3">
          <section aria-label="Short answer" className="space-y-2.5 rounded-2xl border border-accent/30 bg-accent-soft px-4 py-3.5 sm:px-5">
            <p className="font-mono text-[0.7rem] tracking-[0.16em] text-accent-ink uppercase">Short answer</p>
            {essay.shortAnswer.map((p, i) => (
              <p key={i} className="text-ink">
                <RichText text={p} />
              </p>
            ))}
          </section>

          <button
            type="button"
            onClick={() => setShowDetail((d) => !d)}
            aria-expanded={showDetail}
            aria-controls={detailId}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent-ink"
          >
            <ListTree className="size-4" aria-hidden />
            {showDetail ? 'Hide detailed answer' : 'Show detailed answer'}
            <ChevronDown className={cn('size-4 transition-transform', showDetail && 'rotate-180')} aria-hidden />
          </button>

          <AnimatePresence initial={false}>
            {showDetail && (
              <motion.section
                id={detailId}
                aria-label="Detailed answer"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="space-y-3 border-l-2 border-line-strong pl-4">
                  <p className="font-mono text-[0.7rem] tracking-[0.16em] text-faint uppercase">Detailed answer</p>
                  {essay.modelAnswer.map((p, i) => (
                    <p key={i} className="text-ink-2">
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <div className="rounded-2xl border border-warm-line bg-warm-soft p-4 text-[0.95rem] text-ink-2">
            <p className="mb-1 text-xs font-semibold tracking-[0.08em] text-warm uppercase">Why it matters</p>
            <RichText text={essay.whyItMatters} />
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <p className="mb-2 font-mono text-[0.7rem] tracking-[0.16em] text-faint uppercase">Key concepts</p>
            <ul className="flex flex-wrap gap-1.5">
              {essay.keyConcepts.map((k) => (
                <li key={k} className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-sm text-ink-2">
                  <RichText text={k} />
                </li>
              ))}
            </ul>
          </div>
          {essay.structure && (
            <div>
              <p className="mb-2 font-mono text-[0.7rem] tracking-[0.16em] text-faint uppercase">
                Suggested structure
              </p>
              <ol className="space-y-1.5 text-sm text-ink-2">
                {essay.structure.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-xs leading-5 text-accent">{i + 1}.</span>
                    <span>
                      <RichText text={s} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
