import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { THEME_KEY } from './lib/theme';
import { chapters, getCourseScope } from './content/registry';
import { PROGRESS_KEY } from './lib/progress';
import { SETTINGS_KEY, resetSettingsCache } from './lib/settings';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('routes', () => {
  it('home page shows branding, the final exam checklist and a card for every lecture', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: /Parallel Computer Architecture/ })).toBeInTheDocument();
    expect(screen.getAllByText('Ali Feras Alghanim').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { level: 2, name: 'Final Exam Checklist' })).toBeInTheDocument();
    expect(screen.queryByText(/midterm/i)).not.toBeInTheDocument();
    const lectureList = screen.getByRole('list', { name: 'Lecture progress' });
    expect(within(lectureList).getAllByRole('listitem')).toHaveLength(getCourseScope().length);
    expect(within(lectureList).getAllByRole('link').length).toBe(chapters.length);
    expect(screen.queryByText('Week 9')).not.toBeInTheDocument();
    expect(screen.queryByText('To be announced')).not.toBeInTheDocument();
    for (const title of ['Why Parallel Computing?', 'MultiCore Processors', 'PThreads', 'Parallel Programming Using OpenMP']) {
      expect(screen.getAllByRole('link', { name: title }).length).toBeGreaterThan(0);
    }
    expect(screen.queryByText('Not yet added')).not.toBeInTheDocument();
  });

  it('final exam tasks can be ticked and the choice is saved', async () => {
    const user = userEvent.setup();
    renderAt('/');
    const task = screen.getByRole('checkbox', { name: /Practise the MCQs/ });
    expect(task).not.toBeChecked();
    await user.click(task);
    expect(task).toBeChecked();
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!).finalChecklist['practise-mcqs']).toBe(true);
    await user.click(task);
    expect(task).not.toBeChecked();
  });

  it('renders a lecture review with objectives, exam points and quick revision', () => {
    renderAt('/lectures/lecture-03');
    expect(screen.getByRole('heading', { level: 1, name: /Introduction to Parallel Computer Architecture/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Learning objectives/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Important exam points' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quick revision' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /quiz/i })[0]).toHaveAttribute('href', '/lectures/lecture-03/quiz');
  });

  it('renders the quiz page for a lecture', () => {
    renderAt('/lectures/lecture-06/quiz');
    expect(screen.getByRole('heading', { level: 1, name: /OpenMP: Quiz/ })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(4);
  });

  it.each(chapters.map((c) => [c.meta.id, c] as const))(
    '%s: Instant Feedback quiz and short/detailed essay answers work',
    async (id, chapter) => {
      const user = userEvent.setup();
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ instantFeedback: true }));
      resetSettingsCache();
      const { unmount } = renderAt(`/lectures/${id}/quiz`);
      expect(screen.getByText(/Instant Feedback is on/)).toBeInTheDocument();
      const q = chapter.quiz[0]!;
      await user.click(screen.getAllByRole('radio')[q.answer]!);
      expect(screen.getByRole('region', { name: 'Answer feedback' })).toHaveTextContent('Correct');
      unmount();

      renderAt(`/lectures/${id}/essays`);
      // Every short answer is visible straight away; every detailed answer starts collapsed.
      const shorts = screen.getAllByRole('region', { name: 'Short answer' });
      expect(shorts).toHaveLength(chapter.essays.length);
      chapter.essays.forEach((e, i) =>
        expect(shorts[i]!.textContent!.replace(/`/g, '')).toContain(e.shortAnswer[0]!.replace(/\*\*|`/g, '').slice(0, 30)),
      );
      expect(screen.queryByRole('region', { name: 'Detailed answer' })).not.toBeInTheDocument();
      const toggles = screen.getAllByRole('button', { name: 'Show detailed answer' });
      expect(toggles).toHaveLength(chapter.essays.length);
      await user.click(toggles[0]!);
      expect(screen.getAllByRole('region', { name: 'Detailed answer' })).toHaveLength(1);
    },
  );

  it('the quiz page describes the standard flow by default', () => {
    renderAt('/lectures/lecture-01/quiz');
    expect(screen.getByText(/Answers and explanations appear after you submit/)).toBeInTheDocument();
  });

  it('shows lecture essays with short answers immediately and no reveal step', async () => {
    const user = userEvent.setup();
    renderAt('/lectures/lecture-04/essays');
    expect(screen.queryByRole('button', { name: /Reveal model answer/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('region', { name: 'Short answer' }).length).toBeGreaterThanOrEqual(5);
    const toggle = screen.getAllByRole('button', { name: 'Show detailed answer' })[0]!;
    await user.click(toggle);
    expect(screen.getByRole('region', { name: 'Detailed answer' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hide detailed answer' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Detailed answer' })).not.toBeInTheDocument());
  });

  it('essay index can filter by lecture', async () => {
    const user = userEvent.setup();
    renderAt('/essays');
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBe(chapters.length);
    await user.click(screen.getByRole('button', { name: 'Lecture 2' }));
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
  });

  it('shows a helpful page for an unknown lecture', () => {
    renderAt('/lectures/lecture-42');
    expect(screen.getByRole('heading', { name: 'That lecture is not available' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('shows a helpful page for an unknown quiz', () => {
    renderAt('/lectures/lecture-42/quiz');
    expect(screen.getByRole('heading', { name: 'That lecture is not available' })).toBeInTheDocument();
  });

  it('shows a 404 for unknown routes', () => {
    renderAt('/does/not/exist');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('theme toggle switches and persists the theme across navigation', async () => {
    const user = userEvent.setup();
    document.documentElement.setAttribute('data-theme', 'light');
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    await user.click(screen.getAllByRole('link', { name: 'Why Parallel Computing?' })[0]!);
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});
