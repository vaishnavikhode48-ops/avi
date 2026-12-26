import { AlertCircle, BookOpen, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { Lesson } from '../types/lesson';

interface ResultsScreenProps {
  lesson: Lesson;
  answers: Array<number | null>;
  onRetryQuiz: () => void;
  onReviewNotes: () => void;
  onNewTopic: () => void;
}

export function ResultsScreen({
  lesson,
  answers,
  onRetryQuiz,
  onReviewNotes,
  onNewTopic,
}: ResultsScreenProps) {
  const total = lesson.quiz.length;
  const correctCount = lesson.quiz.reduce(
    (sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0),
    0
  );
  const percentage = Math.round((correctCount / total) * 100);

  const weakTopics = Array.from(
    new Set(
      lesson.quiz
        .filter((question, index) => answers[index] !== question.answer)
        .map((question) => question.weakTopic)
    )
  );

  const summaryMessage =
    correctCount === total
      ? 'Excellent work. You got every question right.'
      : correctCount >= 4
      ? 'Strong grasp of the topic. Review the missed point below.'
      : correctCount >= 2
      ? 'Solid start. Revisit the weak areas below and try again.'
      : 'Keep going. Review the notes and try the quiz once more.';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#1C1E2E]">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lesson.topic} <span aria-hidden="true">·</span> {lesson.level}
        </p>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-mono text-4xl font-bold tracking-tight tabular-nums text-slate-900 sm:text-5xl dark:text-slate-50">
            {correctCount} / {total}
          </h1>
          <p className="font-mono text-xl font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
            {percentage}%
          </p>
        </div>

        <p className="mt-3 text-base text-slate-700 dark:text-slate-300">
          {summaryMessage}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Score saved on this device.
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-700/80 dark:bg-[#141624]">
          <div className="flex items-center gap-2">
            {weakTopics.length > 0 ? (
              <AlertCircle
                className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            )}
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Weak areas to revise
            </h2>
          </div>
          {weakTopics.length > 0 ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {weakTopics.join(' · ')}
            </p>
          ) : (
            <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-300">
              None flagged. All concepts in this quiz were answered correctly.
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRetryQuiz}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry quiz
          </button>
          <button
            type="button"
            onClick={onReviewNotes}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Review notes
          </button>
          <button
            type="button"
            onClick={onNewTopic}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            New topic
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#1C1E2E]">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Answer review
        </h2>
        <ol className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          {lesson.quiz.map((question, index) => {
            const userChoice = answers[index];
            const isCorrect = userChoice === question.answer;
            return (
              <li key={index} className="py-5 first:pt-2 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Question {index + 1} <span aria-hidden="true">·</span> {question.weakTopic}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
                      isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Incorrect
                      </>
                    )}
                  </span>
                </div>

                <h3 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {question.q}
                </h3>

                <div className="mt-3 space-y-1.5 text-sm">
                  {!isCorrect && userChoice !== null ? (
                    <p className="text-rose-700 dark:text-rose-300">
                      <span className="font-medium">Your answer:</span>{' '}
                      {question.options[userChoice]}
                    </p>
                  ) : null}
                  <p className="text-emerald-800 dark:text-emerald-300">
                    <span className="font-medium">Correct answer:</span>{' '}
                    {question.options[question.answer]}
                  </p>
                  <p className="pt-1 text-slate-600 leading-relaxed dark:text-slate-400">
                    {question.why}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
