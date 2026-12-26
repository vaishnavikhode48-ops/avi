import { ArrowRight, Lightbulb } from 'lucide-react';
import type { Lesson } from '../types/lesson';

interface ExplanationScreenProps {
  lesson: Lesson;
  onNext: () => void;
}

export function ExplanationScreen({ lesson, onNext }: ExplanationScreenProps) {
  const paragraphs = lesson.explanation
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#1C1E2E]">
      <header className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lesson.level} <span aria-hidden="true">·</span> {lesson.language}
        </p>
        <h1 className="mt-1 text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          {lesson.topic}
        </h1>
      </header>

      <section className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Explanation
        </h2>
        <div className="mt-3 max-w-[68ch] space-y-4 text-[17px] leading-relaxed text-slate-700 dark:text-slate-200">
          {paragraphs.map((text, idx) => (
            <p key={idx} className="whitespace-pre-wrap">
              {text}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
        <div className="flex items-center gap-2 text-indigo-800 dark:text-indigo-300">
          <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-semibold">Example</h2>
        </div>
        <p className="mt-2.5 max-w-[68ch] text-base leading-relaxed text-slate-800 whitespace-pre-wrap dark:text-slate-200">
          {lesson.example}
        </p>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:w-auto dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          See notes
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
