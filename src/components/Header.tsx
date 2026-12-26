import { Moon, Sun } from 'lucide-react';
import type { AppScreen, ThemeMode } from '../types/lesson';

interface HeaderProps {
  screen: AppScreen;
  hasLesson: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
}

export function Header({
  screen,
  hasLesson,
  theme,
  onToggleTheme,
  onNavigate,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#F4F5FB]/90 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#11121C]/90">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-lg font-bold tracking-tight text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 whitespace-nowrap shrink-0 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          StudyMate AI
        </button>

        {hasLesson && screen !== 'loading' ? (
          <nav
            aria-label="Lesson sections"
            className="hidden items-center gap-6 text-sm font-medium sm:flex"
          >
            {(
              [
                { id: 'explanation', label: 'Explanation' },
                { id: 'notes', label: 'Notes' },
                { id: 'quiz', label: 'Quiz' },
                { id: 'results', label: 'Results' },
              ] as const
            ).map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 ${
                    active
                      ? 'text-indigo-600 underline decoration-2 underline-offset-8 dark:text-indigo-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden sm:block" />
        )}

        <div className="flex items-center gap-2 shrink-0">
          {hasLesson && screen !== 'home' && screen !== 'loading' ? (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#1C1E2E] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              New topic
            </button>
          ) : null}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 shrink-0 dark:border-slate-700/80 dark:bg-[#1C1E2E] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
