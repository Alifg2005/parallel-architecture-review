import { Check, X } from 'lucide-react';
import { OPTION_LETTERS, type QuizQuestion } from '../../content/schema';
import type { Selection } from '../../lib/quiz';
import { cn } from '../../lib/cn';
import { CodeBlock } from '../review/CodeBlock';
import { RichText } from '../review/RichText';

interface QuestionViewProps {
  question: QuizQuestion;
  index: number;
  total: number;
  selection: Selection;
  onSelect: (option: number) => void;
  /** Instant Feedback: the answer has been checked, so show correctness and the explanation and lock it. */
  checked?: boolean;
}

export function QuestionView({ question, index, total, selection, onSelect, checked = false }: QuestionViewProps) {
  const name = `q-${question.id}`;
  // Feedback needs an answer: an unanswered question never reveals anything.
  const showFeedback = checked && selection !== null;
  const isCorrect = showFeedback && selection === question.answer;

  return (
    <fieldset className="min-w-0 space-y-5">
      <legend className="contents">
        <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-accent uppercase">
          Question {index + 1} of {total}
        </span>
        <span className="block font-display text-xl leading-snug text-ink sm:text-[1.6rem]">
          <RichText text={question.prompt} />
        </span>
      </legend>

      {question.code && <CodeBlock code={question.code} language={question.codeLanguage ?? 'c'} />}

      <div className="space-y-3">
        {question.options.map((option, i) => {
          const chosen = selection === i;
          const right = showFeedback && i === question.answer;
          const wrong = showFeedback && chosen && !right;
          return (
            <label
              key={i}
              className={cn(
                'group flex min-h-14 items-start gap-3.5 rounded-2xl border px-4 py-3.5 transition-[border-color,background-color,box-shadow] duration-150',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
                showFeedback
                  ? right
                    ? 'border-good bg-good-soft'
                    : wrong
                      ? 'border-bad bg-bad-soft'
                      : 'border-line bg-surface'
                  : chosen
                    ? 'cursor-pointer border-accent bg-surface bg-accent-soft shadow-soft'
                    : 'cursor-pointer border-line bg-surface hover:border-line-strong hover:bg-surface-2',
              )}
            >
              <input
                type="radio"
                name={name}
                value={i}
                checked={chosen}
                disabled={showFeedback}
                onChange={() => onSelect(i)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  'mt-px flex size-8 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-medium transition-colors',
                  right
                    ? 'border-good bg-good text-surface'
                    : wrong
                      ? 'border-bad bg-bad text-surface'
                      : chosen && !showFeedback
                        ? 'border-accent bg-accent text-accent-contrast'
                        : showFeedback
                          ? 'border-line-strong text-muted'
                          : 'border-line-strong text-muted group-hover:text-ink',
                )}
              >
                {right ? <Check className="size-4" /> : wrong ? <X className="size-4" /> : OPTION_LETTERS[i]}
              </span>
              <span className="min-w-0 flex-1 pt-1 text-[0.98rem] leading-relaxed text-ink">
                <span className="sr-only">Option {OPTION_LETTERS[i]}: </span>
                <RichText text={option} />
                {right && <span className="sr-only"> (correct answer)</span>}
                {wrong && <span className="sr-only"> (your answer, incorrect)</span>}
                {(right || wrong) && (
                  <span className={cn('mt-0.5 block text-xs font-medium', right ? 'text-good' : 'text-bad')} aria-hidden>
                    {right ? (chosen ? 'Your answer · Correct' : 'Correct answer') : 'Your answer'}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>

      {showFeedback && (
        <section
          aria-label="Answer feedback"
          className={cn('rounded-2xl border px-4 py-3.5 sm:px-5', isCorrect ? 'border-good/40 bg-good-soft' : 'border-bad/40 bg-bad-soft')}
        >
          <p className={cn('flex items-start gap-2 font-semibold', isCorrect ? 'text-good' : 'text-bad')}>
            {isCorrect ? (
              <Check className="mt-1 size-4 shrink-0" aria-hidden />
            ) : (
              <X className="mt-1 size-4 shrink-0" aria-hidden />
            )}
            {isCorrect ? 'Correct' : `Incorrect. The correct answer is ${OPTION_LETTERS[question.answer]}.`}
          </p>
          <p className="mt-1.5 text-[0.95rem] text-ink-2">
            <span className="font-semibold text-ink">Why: </span>
            <RichText text={question.explanation} />
          </p>
        </section>
      )}
    </fieldset>
  );
}
