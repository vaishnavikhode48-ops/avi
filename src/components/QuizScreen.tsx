import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { Lesson } from '../types/lesson';

interface QuizScreenProps {
  lesson: Lesson;
  answers: Array<number | null>;
  onSelectAnswer: (questionIndex: number, optionIndex: number) => void;
  onSubmitQuiz: () => void;
  onBackToNotes: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizScreen({
  lesson,
  answers,
  onSelectAnswer,
  onSubmitQuiz,
  onBackToNotes,
}: QuizScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const total = lesson.quiz.length;
  const currentQuestion = lesson.quiz[currentIndex];
  const selectedOption = answers[currentIndex];
  const answeredCount = answers.filter((ans) => ans !== null).length;
  const allAnswered = answeredCount === total;
  const remainingCount = total - answeredCount;
  const progressPercent = Math.round(((currentIndex + 1) / total) * 100);

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#1C1E2E]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm font-medium tabular-nums text-indigo-700 dark:text-indigo-300">
          Question {currentIndex + 1} of {total}
        </p>
        <p className="text-sm text-slate-500 tabular-nums dark:text-slate-400">
          {answeredCount} of {total} answered
        </p>
      </div>

      <div
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={currentIndex + 1}
        aria-label={`Question ${currentIndex + 1} of ${total}`}
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-transform duration-200 origin-left dark:bg-indigo-500"
          style={{ transform: `scaleX(${progressPercent / 100})` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Jump to question">
        {lesson.quiz.map((_, index) => {
          const isCurrent = index === currentIndex;
          const isAnswered = answers[index] !== null;
          return (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Question ${index + 1}${isAnswered ? ', answered' : ', unanswered'}`}
              className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border font-mono text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                isCurrent
                  ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                  : isAnswered
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200 dark:hover:bg-indigo-900/60'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-7">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Topic: {currentQuestion.weakTopic}
        </p>
        <h1 className="mt-1.5 text-xl font-bold leading-snug text-slate-900 sm:text-2xl dark:text-slate-50">
          {currentQuestion.q}
        </h1>

        <div className="mt-6 space-y-3" role="radiogroup" aria-label={currentQuestion.q}>
          {currentQuestion.options.map((option, optionIndex) => {
            const isSelected = selectedOption === optionIndex;
            return (
              <button
                key={optionIndex}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectAnswer(currentIndex, optionIndex)}
                className={`flex min-h-[56px] w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-50'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/80'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500'
                      : 'border-slate-300 bg-slate-50 text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {LETTERS[optionIndex]}
                </span>
                <span className="flex-1 text-base leading-snug">{option}</span>
                {isSelected ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
        {!allAnswered ? (
          <p className="text-sm text-slate-600 tabular-nums dark:text-slate-400">
            Answer {remainingCount} more {remainingCount === 1 ? 'question' : 'questions'} to submit your quiz.
          </p>
        ) : (
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            All {total} questions answered. Ready to submit.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            {currentIndex === 0 ? (
              <button
                type="button"
                onClick={onBackToNotes}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:flex-none dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Notes
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:flex-none dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {currentIndex < total - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.min(total - 1, prev + 1))}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                Next question
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            {currentIndex === total - 1 || allAnswered ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={onSubmitQuiz}
                className={`inline-flex min-h-[48px] items-center justify-center rounded-xl px-6 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  allAnswered
                    ? 'bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                    : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                Submit quiz
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
