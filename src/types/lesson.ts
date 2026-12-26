export const STUDY_LEVELS = ['Beginner', 'Intermediate', 'Exam revision'] as const;
export type StudyLevel = (typeof STUDY_LEVELS)[number];

export const STUDY_LANGUAGES = ['English', 'Hindi', 'Marathi'] as const;
export type StudyLanguage = (typeof STUDY_LANGUAGES)[number];

export interface NoteItem {
  heading: string;
  point: string;
}

export interface QuizQuestion {
  q: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
  weakTopic: string;
}

export interface Lesson {
  topic: string;
  level: StudyLevel;
  language: StudyLanguage;
  explanation: string;
  example: string;
  notes: NoteItem[];
  quiz: QuizQuestion[];
}

export interface GenerateLessonRequest {
  topic: string;
  level: StudyLevel;
  language: StudyLanguage;
}

export interface RecentTopicEntry {
  id: string;
  topic: string;
  level: StudyLevel;
  language: StudyLanguage;
  updatedAt: number;
  lastScore?: number;
  bestScore?: number;
  totalQuestions?: number;
  lesson?: Lesson;
}

export type AppScreen = 'home' | 'loading' | 'explanation' | 'notes' | 'quiz' | 'results';

export type ThemeMode = 'light' | 'dark';
