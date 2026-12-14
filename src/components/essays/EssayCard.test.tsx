import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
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
  modelAnswer: ['It prints 0 then 1.'],
  whyItMatters: 'Tracing loops.',
};

const classic: EssayQuestion = {
  id: 'l01-e99',
  style: 'discuss',
  prompt: 'Discuss parallelism.',
  keyConcepts: ['a', 'b', 'c'],
  modelAnswer: ['Answer.'],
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

  it('keeps the model answer hidden until revealed', async () => {
    const user = userEvent.setup();
    render(<EssayCard essay={programming} index={0} />);
    expect(screen.queryByText('It prints 0 then 1.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reveal model answer' }));
    expect(screen.getByText('It prints 0 then 1.')).toBeInTheDocument();
  });

  it('renders existing (non-programming) questions exactly as before', () => {
    render(<EssayCard essay={classic} index={2} />);
    expect(screen.getByText('Discuss')).toBeInTheDocument();
    expect(screen.queryByText('Programming')).not.toBeInTheDocument();
    expect(screen.queryByText('Assumptions')).not.toBeInTheDocument();
    expect(document.querySelector('pre')).toBeNull();
  });
});
