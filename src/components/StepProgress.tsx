import type { AppScreen } from '../types/lesson';

interface StepProgressProps {
  current: AppScreen;
  canJumpToResults: boolean;
  onSelect: (screen: AppScreen) => void;
}

const STEPS: { id: AppScreen; label: string; number: number }[] = [
  { id: 'explanation', label: 'Explanation', number: 1 },
  { id: 'notes', label: 'Notes', number: 2 },
  { id: 'quiz', label: 'Quiz', number: 3 },
  { id: 'results', label: 'Results', number: 4 },
];

export function StepProgress({
  current,
  canJumpToResults,
  onSelect,
}: StepProgressProps) {
  const activeIndex = STEPS.findIndex((step) => step.id === current);

  return (
    <div
      className="mb-6 flex items-center gap-1 overflow-x-auto pb-1 sm:mb-8"
      role="navigation"
      aria-label="Study flow progress"
    >
      {STEPS.map((step, index) => {
        const isActive = step.id === current;
        const isCompleted = activeIndex > index;
        const isDisabled = step.id === 'results' && !canJumpToResults && current !== 'results';

        return (
          <div key={step.id} className="flex items-center shrink-0">
            <button
              type="button"
              disabled={isDisabled}
              onClick={() => onSelect(step.id)}
              aria-current={isActive ? 'step' : undefined}
              className={`flex min-h-[40px] items-center gap-2 rounded-lg px-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                isActive
                  ? 'bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : isCompleted
                  ? 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/80'
                  : isDisabled
                  ? 'cursor-not-allowed text-slate-400 dark:text-slate-600'
                  : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800/80'
              }`}
            >
              <span
                className={`font-mono text-xs tabular-nums ${
                  isActive
                    ? 'font-semibold text-indigo-700 dark:text-indigo-300'
                    : isCompleted
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                0{step.number}
              </span>
              <span>{step.label}</span>
            </button>
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden="true"
                className="mx-1 h-px w-4 bg-slate-300 dark:bg-slate-700 shrink-0"
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
