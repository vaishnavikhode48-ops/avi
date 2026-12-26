import type { Lesson, RecentTopicEntry, ThemeMode } from '../types/lesson';

const RECENT_KEY = 'studymate_recent_topics_v1';
const THEME_KEY = 'studymate_theme';
const MAX_RECENT_ITEMS = 10;

function makeId(topic: string, level: string, language: string): string {
  return `${topic.trim().toLowerCase()}__${level}__${language}`;
}

export function loadRecentTopics(): RecentTopicEntry[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentTopicEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.topic === 'string' &&
          typeof item.level === 'string' &&
          typeof item.language === 'string' &&
          typeof item.updatedAt === 'number'
      )
      .slice(0, MAX_RECENT_ITEMS);
  } catch {
    return [];
  }
}

export function saveLessonToRecent(lesson: Lesson): RecentTopicEntry[] {
  const current = loadRecentTopics();
  const id = makeId(lesson.topic, lesson.level, lesson.language);
  const existing = current.find((entry) => entry.id === id);

  const nextEntry: RecentTopicEntry = {
    id,
    topic: lesson.topic,
    level: lesson.level,
    language: lesson.language,
    updatedAt: Date.now(),
    lastScore: existing?.lastScore,
    bestScore: existing?.bestScore,
    totalQuestions: lesson.quiz.length,
    lesson,
  };

  const updated = [nextEntry, ...current.filter((entry) => entry.id !== id)].slice(
    0,
    MAX_RECENT_ITEMS
  );

  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // Fallback without cached lessons if localStorage quota is tight.
    try {
      const compact = updated.map((entry) => ({ ...entry, lesson: undefined }));
      localStorage.setItem(RECENT_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage failures in private browsing.
    }
  }

  return updated;
}

export function recordQuizScore(lesson: Lesson, score: number): RecentTopicEntry[] {
  const current = loadRecentTopics();
  const id = makeId(lesson.topic, lesson.level, lesson.language);
  const existing = current.find((entry) => entry.id === id);
  const total = lesson.quiz.length;
  const bestScore =
    existing && typeof existing.bestScore === 'number'
      ? Math.max(existing.bestScore, score)
      : score;

  const nextEntry: RecentTopicEntry = {
    id,
    topic: lesson.topic,
    level: lesson.level,
    language: lesson.language,
    updatedAt: Date.now(),
    lastScore: score,
    bestScore,
    totalQuestions: total,
    lesson,
  };

  const updated = [nextEntry, ...current.filter((entry) => entry.id !== id)].slice(
    0,
    MAX_RECENT_ITEMS
  );

  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage failures.
  }

  return updated;
}

export function clearRecentTopics(): void {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors.
  }
  return 'light';
}

export function persistTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors.
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}

export function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}
