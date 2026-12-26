interface LoadingSkeletonProps {
  topic: string;
  level: string;
  language: string;
}

export function LoadingSkeleton({ topic, level, language }: LoadingSkeletonProps) {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#1C1E2E]"
    >
      <div className="mb-6">
        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          Preparing your lesson...
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {topic}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {level} <span aria-hidden="true">·</span> {language}
        </p>
      </div>

      <div className="space-y-4">
        <div className="skeleton-pulse h-4 w-full rounded bg-slate-200 dark:bg-slate-700/70" />
        <div className="skeleton-pulse h-4 w-11/12 rounded bg-slate-200 dark:bg-slate-700/70" />
        <div className="skeleton-pulse h-4 w-4/5 rounded bg-slate-200 dark:bg-slate-700/70" />
      </div>

      <div className="mt-8 space-y-3 border-t border-slate-200 pt-6 dark:border-slate-800">
        <div className="skeleton-pulse h-3.5 w-28 rounded bg-indigo-100 dark:bg-indigo-900/50" />
        <div className="skeleton-pulse h-4 w-full rounded bg-slate-200 dark:bg-slate-700/70" />
        <div className="skeleton-pulse h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-700/70" />
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="skeleton-pulse h-20 rounded-xl bg-slate-100 dark:bg-slate-800/70"
          />
        ))}
      </div>

      <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
        Writing explanation, revision notes, and 5 quiz questions.
      </p>
    </section>
  );
}
