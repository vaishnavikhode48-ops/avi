import { useCallback, useEffect, useRef, useState } from 'react';
import { ExplanationScreen } from './components/ExplanationScreen';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { NotesScreen } from './components/NotesScreen';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { StepProgress } from './components/StepProgress';
import type {
  AppScreen,
  GenerateLessonRequest,
  Lesson,
  RecentTopicEntry,
  StudyLanguage,
  StudyLevel,
  ThemeMode,
} from './types/lesson';
import {
  clearRecentTopics,
  getInitialTheme,
  loadRecentTopics,
  persistTheme,
  recordQuizScore,
  saveLessonToRecent,
} from './utils/storage';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<StudyLevel>('Beginner');
  const [language, setLanguage] = useState<StudyLanguage>('English');

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recentTopics, setRecentTopics] = useState<RecentTopicEntry[]>(loadRecentTopics);

  const lastRequestRef = useRef<GenerateLessonRequest | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    persistTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const generate = useCallback(async (request: GenerateLessonRequest) => {
    const cleanTopic = request.topic.trim();
    if (!cleanTopic) {
      setErrorMessage('Please enter a topic to study.');
      setScreen('home');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    lastRequestRef.current = {
      topic: cleanTopic,
      level: request.level,
      language: request.language,
    };

    setErrorMessage(null);
    setTopic(cleanTopic);
    setLevel(request.level);
    setLanguage(request.language);
    setScreen('loading');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lastRequestRef.current),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data.error === 'string'
            ? data.error
            : response.status === 429
            ? 'Usage limit reached right now. Please wait a moment and try again.'
            : 'Could not create the lesson. Please try again.';
        throw new Error(message);
      }

      if (
        !data ||
        typeof data.explanation !== 'string' ||
        !Array.isArray(data.notes) ||
        !Array.isArray(data.quiz) ||
        data.quiz.length === 0
      ) {
        throw new Error('The lesson response was incomplete. Please try again.');
      }

      const generatedLesson = data as Lesson;
      setLesson(generatedLesson);
      setAnswers(new Array(generatedLesson.quiz.length).fill(null));
      setQuizSubmitted(false);
      setRecentTopics(saveLessonToRecent(generatedLesson));
      setScreen('explanation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Something went wrong. Please try again.';
      setErrorMessage(message);
      setScreen('home');
    }
  }, []);

  const handleStart = useCallback(() => {
    generate({ topic, level, language });
  }, [generate, topic, level, language]);

  const handleRetry = useCallback(() => {
    const req = lastRequestRef.current ?? { topic, level, language };
    generate(req);
  }, [generate, topic, level, language]);

  const handleOpenRecent = useCallback(
    (entry: RecentTopicEntry) => {
      setErrorMessage(null);
      setTopic(entry.topic);
      setLevel(entry.level);
      setLanguage(entry.language);

      if (entry.lesson && Array.isArray(entry.lesson.quiz) && entry.lesson.quiz.length > 0) {
        setLesson(entry.lesson);
        setAnswers(new Array(entry.lesson.quiz.length).fill(null));
        setQuizSubmitted(false);
        setScreen('explanation');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      generate({
        topic: entry.topic,
        level: entry.level,
        language: entry.language,
      });
    },
    [generate]
  );

  const handleClearRecent = useCallback(() => {
    clearRecentTopics();
    setRecentTopics([]);
  }, []);

  const handleNavigate = useCallback(
    (target: AppScreen) => {
      if (target === 'home') {
        abortRef.current?.abort();
        setErrorMessage(null);
        setScreen('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (!lesson) return;
      if (target === 'results' && !quizSubmitted) return;
      setScreen(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [lesson, quizSubmitted]
  );

  const handleSelectAnswer = useCallback((questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
  }, []);

  const handleSubmitQuiz = useCallback(() => {
    if (!lesson) return;
    if (answers.some((ans) => ans === null)) return;
    const score = lesson.quiz.reduce(
      (sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0),
      0
    );
    setQuizSubmitted(true);
    setRecentTopics(recordQuizScore(lesson, score));
    setScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lesson, answers]);

  const handleRetryQuiz = useCallback(() => {
    if (!lesson) return;
    setAnswers(new Array(lesson.quiz.length).fill(null));
    setQuizSubmitted(false);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lesson]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F5FB] text-[#1D1F33] transition-colors dark:bg-[#11121C] dark:text-[#ECEEFB]">
      <Header
        screen={screen}
        hasLesson={Boolean(lesson)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {lesson && screen !== 'home' && screen !== 'loading' ? (
          <div className="mx-auto max-w-3xl">
            <StepProgress
              current={screen}
              canJumpToResults={quizSubmitted}
              onSelect={handleNavigate}
            />
          </div>
        ) : null}

        {screen === 'home' ? (
          <HomeScreen
            topic={topic}
            level={level}
            language={language}
            errorMessage={errorMessage}
            recentTopics={recentTopics}
            onTopicChange={(value) => {
              setTopic(value);
              if (errorMessage) setErrorMessage(null);
            }}
            onLevelChange={setLevel}
            onLanguageChange={setLanguage}
            onStart={handleStart}
            onRetry={handleRetry}
            onDismissError={() => setErrorMessage(null)}
            onOpenRecent={handleOpenRecent}
            onClearRecent={handleClearRecent}
          />
        ) : null}

        {screen === 'loading' ? (
          <LoadingSkeleton topic={topic} level={level} language={language} />
        ) : null}

        {screen === 'explanation' && lesson ? (
          <ExplanationScreen lesson={lesson} onNext={() => handleNavigate('notes')} />
        ) : null}

        {screen === 'notes' && lesson ? (
          <NotesScreen
            lesson={lesson}
            onBack={() => handleNavigate('explanation')}
            onStartQuiz={() => handleNavigate('quiz')}
          />
        ) : null}

        {screen === 'quiz' && lesson ? (
          <QuizScreen
            lesson={lesson}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            onSubmitQuiz={handleSubmitQuiz}
            onBackToNotes={() => handleNavigate('notes')}
          />
        ) : null}

        {screen === 'results' && lesson ? (
          <ResultsScreen
            lesson={lesson}
            answers={answers}
            onRetryQuiz={handleRetryQuiz}
            onReviewNotes={() => handleNavigate('notes')}
            onNewTopic={() => handleNavigate('home')}
          />
        ) : null}
      </main>

      <footer className="border-t border-slate-200/80 py-5 text-center dark:border-slate-800/80">
        <p className="px-4 text-xs text-slate-500 dark:text-slate-400">
          AI can make mistakes. Check important facts.
        </p>
      </footer>
    </div>
  );
}
