import type { QuizResult, Selection } from '../../lib/quiz';

export type QuizPhase = 'answering' | 'summary' | 'submitted';

export interface QuizState {
  phase: QuizPhase;
  current: number;
  selections: Selection[];
  /**
   * Questions whose answer has been checked (Instant Feedback). A checked answer is locked and keeps
   * showing its feedback, even if the mode is switched off later.
   */
  revealed: boolean[];
  result: QuizResult | null;
}

export type QuizAction =
  /** `check: true` (Instant Feedback) checks and locks the answer as soon as it is chosen. */
  | { type: 'select'; question: number; option: number; check?: boolean }
  /** Checks a question that already has an answer (Instant Feedback switched on later). */
  | { type: 'reveal'; question: number }
  | { type: 'goto'; question: number }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'openSummary' }
  | { type: 'closeSummary' }
  | { type: 'submit'; result: QuizResult }
  | { type: 'retry' };

export function initialQuizState(total: number): QuizState {
  return {
    phase: 'answering',
    current: 0,
    selections: Array<Selection>(total).fill(null),
    revealed: Array<boolean>(total).fill(false),
    result: null,
  };
}

function withRevealed(state: QuizState, question: number): boolean[] {
  const revealed = state.revealed.slice();
  revealed[question] = true;
  return revealed;
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  const last = state.selections.length - 1;
  switch (action.type) {
    case 'select': {
      if (state.phase === 'submitted') return state; // answers are locked after submission
      if (state.revealed[action.question]) return state; // a checked answer cannot be changed
      const selections = state.selections.slice();
      selections[action.question] = action.option;
      return { ...state, selections, revealed: action.check ? withRevealed(state, action.question) : state.revealed };
    }
    case 'reveal':
      // Never reveal an unanswered question, and never change anything after submission.
      if (state.phase === 'submitted' || state.selections[action.question] == null) return state;
      if (state.revealed[action.question]) return state;
      return { ...state, revealed: withRevealed(state, action.question) };
    case 'goto':
      if (state.phase === 'submitted') return state;
      return { ...state, phase: 'answering', current: Math.min(Math.max(action.question, 0), last) };
    case 'next':
      return state.phase === 'answering' ? { ...state, current: Math.min(state.current + 1, last) } : state;
    case 'prev':
      return state.phase === 'answering' ? { ...state, current: Math.max(state.current - 1, 0) } : state;
    case 'openSummary':
      return state.phase === 'answering' ? { ...state, phase: 'summary' } : state;
    case 'closeSummary':
      return state.phase === 'summary' ? { ...state, phase: 'answering' } : state;
    case 'submit':
      // Only the first submission counts; repeated clicks are ignored.
      return state.phase === 'submitted' ? state : { ...state, phase: 'submitted', result: action.result };
    case 'retry':
      return initialQuizState(state.selections.length);
  }
}
