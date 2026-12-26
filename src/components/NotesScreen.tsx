import { ArrowLeft, ArrowRight, Check, Copy, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Lesson } from '../types/lesson';

interface NotesScreenProps {
  lesson: Lesson;
  onBack: () => void;
  onStartQuiz: () => void;
}

function buildNotesText(lesson: Lesson): string {
  const header = `${lesson.topic}\nLevel: ${lesson.level} | Language: ${lesson.language}\n\nRevision Notes\n--------------`;
  const items = lesson.notes.map(
    (note, index) => `${index + 1}. ${note.heading}\n   ${note.point}`
  );
  return `${header}\n${items.join('\n\n')}\n\nAI can make mistakes. Check important facts.\n`;
}

function safeFilename(topic: string): string {
  const slug = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || 'studymate-notes'}-notes.txt`;
}

export function NotesScreen({ lesson, onBack, onStartQuiz }: NotesScreenProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    const text = buildNotesText(lesson);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleDownload = () => {
    const blob = new Blob([buildNotesText(lesson)], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeFilename(lesson.topic);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#1C1E2E]">
      <header className="flex flex-col gap-4 pb-5 border-b border-slate-200 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lesson.topic} <span aria-hidden="true">·</span> {lesson.notes.length} key points
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Revision notes
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap dark:border-slate-700 dark:bg-[#141624] dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap dark:border-slate-700 dark:bg-[#141624] dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download
          </button>
        </div>
      </header>

      <ol className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
        {lesson.notes.map((note, index) => (
          <li key={index} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
            <span className="font-mono text-sm font-semibold tabular-nums text-indigo-600 pt-0.5 shrink-0 dark:text-indigo-400">
              0{index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {note.heading}
              </h2>
              <p className="mt-1 max-w-[65ch] text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {note.point}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-col-reverse gap-3 pt-6 border-t border-slate-200 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-[#141624] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to explanation
        </button>

        <button
          type="button"
          onClick={onStartQuiz}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Take the quiz
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
