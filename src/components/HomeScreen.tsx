import { ArrowRight, BookOpen, Clock, Trash2 } from 'lucide-react';
import { useRef, type FormEvent } from 'react';
import {
  STUDY_LANGUAGES,
  STUDY_LEVELS,
  type RecentTopicEntry,
  type StudyLanguage,
  type StudyLevel,
} from '../types/lesson';
import { formatRelativeDate } from '../utils/storage';
import { ErrorBanner } from './ErrorBanner';

interface HomeScreenProps {
  topic: string;
  level: StudyLevel;
  language: StudyLanguage;
  errorMessage: string | null;
  recentTopics: RecentTopicEntry[];
  onTopicChange: (value: string) => void;
  onLevelChange: (level: StudyLevel) => void;
  onLanguageChange: (language: StudyLanguage) => void;
  onStart: () => void;
  onRetry: () => void;
  onDismissError: () => void;
  onOpenRecent: (entry: RecentTopicEntry) => void;
  onClearRecent: () => void;
}

const MAX_LENGTH = 200;

export function HomeScreen({
  topic,
  level,
  language,
  errorMessage,
  recentTopics,
  onTopicChange,
  onLevelChange,
  onLanguageChange,
  onStart,
  onRetry,
  onDismissError,
  onOpenRecent,
  onClearRecent,
}: HomeScreenProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!topic.trim()) {
      inputRef.current?.focus();
      return;
    }
    onStart();
  };

  const remaining = MAX_LENGTH - topic.length;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
      <section className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#1C1E2E]">
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            What do you want to learn?
          </h1>
          <p className="mt-2 max-w-[60ch] text-base text-slate-600 dark:text-slate-400">
            Enter any college topic to get a clear explanation, short revision notes, and a 5-question quiz.
          </p>

          {errorMessage ? (
            <div className="mt-5">
              <ErrorBanner
                message={errorMessage}
                onRetry={onRetry}
                onDismiss={onDismissError}
              />
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="topic-input"
                  className="text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  Topic
                </label>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    remaining <= 20
                      ? 'font-medium text-amber-700 dark:text-amber-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {topic.length} / {MAX_LENGTH}
                </span>
              </div>
              <input
                ref={inputRef}
                id="topic-input"
                type="text"
                value={topic}
                maxLength={MAX_LENGTH}
                onChange={(e) => onTopicChange(e.target.value)}
                placeholder="e.g. Photosynthesis, Binary Search Trees, Demand Elasticity"
                autoComplete="off"
                className="mt-2 block min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20"
              />
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Level
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {STUDY_LEVELS.map((option) => {
                  const active = level === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onLevelChange(option)}
                      className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm dark:border-indigo-500 dark:bg-indigo-500 dark:text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Language
              </legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {STUDY_LANGUAGES.map((option) => {
                  const active = language === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onLanguageChange(option)}
                      className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm dark:border-indigo-500 dark:bg-indigo-500 dark:text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Start learning
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>

      <aside className="lg:col-span-5">
        {recentTopics.length > 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#1C1E2E]">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Recent topics
                </h2>
              </div>
              <button
                type="button"
                onClick={onClearRecent}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>

            <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {recentTopics.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onOpenRecent(entry)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:hover:text-indigo-400"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.topic}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {entry.level} <span aria-hidden="true">·</span> {entry.language}{' '}
                        <span aria-hidden="true">·</span> {formatRelativeDate(entry.updatedAt)}
                      </p>
                    </div>
                    {typeof entry.bestScore === 'number' && entry.totalQuestions ? (
                      <span className="font-mono text-xs font-semibold tabular-nums text-indigo-700 shrink-0 dark:text-indigo-300">
                        {entry.bestScore}/{entry.totalQuestions}
                      </span>
                    ) : (
                      <ArrowRight
                        className="h-4 w-4 text-slate-400 shrink-0 dark:text-slate-500"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-3 pt-3 border-t border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Saved on this device only.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#1C1E2E]">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                How it works
              </h2>
            </div>
            <ol className="mt-4 space-y-4 text-sm">
              {[
                {
                  num: '01',
                  title: 'Pick a topic and level',
                  desc: 'Choose Beginner, Intermediate, or Exam revision in English, Hindi, or Marathi.',
                },
                {
                  num: '02',
                  title: 'Read the explanation',
                  desc: 'Learn the core concept in plain language with one clear example.',
                },
                {
                  num: '03',
                  title: 'Save revision notes',
                  desc: 'Review 4 to 6 key takeaways, then copy or download them for exam prep.',
                },
                {
                  num: '04',
                  title: 'Take the 5-question quiz',
                  desc: 'Check your score, review reasons for every answer, and spot weak topics.',
                },
              ].map((step) => (
                <li key={step.num} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold tabular-nums text-indigo-600 pt-0.5 shrink-0 dark:text-indigo-400">
                    {step.num}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-400">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Your recent topics and quiz scores stay on this device only.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
