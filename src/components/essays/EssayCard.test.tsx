import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EssayCard } from './EssayCard';
import type { EssayQuestion } from '../../content/schema';

const programming: EssayQuestion = {
  id: 'l12-e99',
  style: 'predict-output',
  prompt: 'What does this print?',
  code: 'for i in range(2):\n    print(i)',
  codeLanguage: 'python',
  assumptions: ['Python 3 is used.'],
  keyConcepts: ['range', 'loop', 'print'],
  shortAnswer: ['It prints 0 then 1.'],
  modelAnswer: ['`range(2)` yields 0 and 1, and the loop body prints each value on its own line, so the output is 0 then 1.'],
  whyItMatters: 'Tracing loops.',
  structure: ['Trace the loop', 'State the output'],
};

const classic: EssayQuestion = {
  id: 'l01-e99',
  style: 'discuss',
  prompt: 'Discuss parallelism.',
  keyConcepts: ['a', 'b', 'c'],
  shortAnswer: ['Short.'],
  modelAnswer: ['A longer answer.'],
  whyItMatters: 'Because.',
};

describe('EssayCard', () => {
  it('shows the question type, a Programming badge, the language, code and assumptions', () => {
    render(<EssayCard essay={programming} index={0} />);
    expect(screen.getByText('Predict the output')).toBeInTheDocument();
    expect(screen.getByText('Programming')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.getByText('Assumptions')).toBeInTheDocument();
    expect(screen.getByText('Python 3 is used.')).toBeInTheDocument();
    expect(document.querySelector('pre')?.textContent).toContain('print(i)');
  });

  it('shows the short answer immediately, with no reveal step, and keeps the detailed answer collapsed', () => {
    render(<EssayCard essay={programming} index={0} />);
    expect(screen.queryByRole('button', { name: /Reveal model answer/ })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Short answer' })).toHaveTextContent('It prints 0 then 1.');
    expect(screen.queryByRole('region', { name: 'Detailed answer' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show detailed answer' })).toHaveAttribute('aria-expanded', 'false');
    // Key concepts, structure and code stay available alongside the short answer.
    expect(screen.getByText('Key concepts')).toBeInTheDocument();
    expect(screen.getByText('Trace the loop')).toBeInTheDocument();
    expect(document.querySelector('pre')?.textContent).toContain('print(i)');
  });

  it('expands and collapses the detailed answer', async () => {
    const user = userEvent.setup();
    render(<EssayCard essay={programming} index={0} />);
    await user.click(screen.getByRole('button', { name: 'Show detailed answer' }));
    const detail = screen.getByRole('region', { name: 'Detailed answer' });
    expect(detail).toHaveTextContent(/yields 0 and 1/);
    expect(screen.getByRole('button', { name: 'Hide detailed answer' })).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: 'Hide detailed answer' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Detailed answer' })).not.toBeInTheDocument());
    expect(screen.getByRole('region', { name: 'Short answer' })).toBeInTheDocument();
  });

  it('can expand and collapse the detailed answer repeatedly', async () => {
    const user = userEvent.setup();
    render(<EssayCard essay={classic} index={0} />);
    for (let round = 0; round < 2; round++) {
      await user.click(screen.getByRole('button', { name: 'Show detailed answer' }));
      expect(screen.getByRole('region', { name: 'Detailed answer' })).toHaveTextContent('A longer answer.');
      await user.click(screen.getByRole('button', { name: 'Hide detailed answer' }));
      await waitFor(() => expect(screen.queryByRole('region', { name: 'Detailed answer' })).not.toBeInTheDocument());
    }
    expect(screen.getByRole('region', { name: 'Short answer' })).toHaveTextContent('Short.');
  });

  it('keeps the optional drafting scratchpad', async () => {
    const user = userEvent.setup();
    render(<EssayCard essay={classic} index={0} />);
    await user.click(screen.getByRole('button', { name: 'Draft your answer first' }));
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders existing (non-programming) questions exactly as before', () => {
    render(<EssayCard essay={classic} index={2} />);
    expect(screen.getByText('Discuss')).toBeInTheDocument();
    expect(screen.queryByText('Programming')).not.toBeInTheDocument();
    expect(screen.queryByText('Assumptions')).not.toBeInTheDocument();
    expect(document.querySelector('pre')).toBeNull();
  });
});
