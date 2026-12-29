import { useId } from 'react';
import { Zap } from 'lucide-react';
import { setInstantFeedback, useSettings } from '../../lib/settings';
import { cn } from '../../lib/cn';

/** The quiz preference switch. The choice is saved in this browser and applies to every quiz. */
export function InstantFeedbackToggle() {
  const { instantFeedback } = useSettings();
  const id = useId();

  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 transition-colors hover:border-line-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
      <span
        aria-hidden
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors',
          instantFeedback ? 'bg-accent-soft text-accent-ink' : 'bg-surface-2 text-muted',
        )}
      >
        <Zap className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span id={`${id}-label`} className="block text-sm font-semibold text-ink">
          Instant Feedback
        </span>
        <span id={`${id}-desc`} className="block text-xs leading-snug text-muted sm:text-[0.8rem]">
          Show whether each answer is correct, with its explanation, as soon as you choose it.
        </span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={instantFeedback}
        onChange={(e) => setInstantFeedback(e.target.checked)}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc`}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-150',
          instantFeedback ? 'border-accent bg-accent' : 'border-line-strong bg-surface-2',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-[1.125rem] rounded-full shadow-soft transition-transform duration-150',
            instantFeedback ? 'translate-x-5 bg-accent-contrast' : 'bg-muted',
          )}
        />
      </span>
    </label>
  );
}
