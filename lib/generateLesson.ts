import { GoogleGenAI } from '@google/genai';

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

export interface GenerateLessonInput {
  topic: string;
  level: StudyLevel;
  language: StudyLanguage;
}

export interface HttpLikeResponse {
  status: (code: number) => HttpLikeResponse;
  json: (payload: unknown) => unknown;
}

export interface HttpLikeRequest {
  method?: string;
  body?: unknown;
}

const MAX_TOPIC_LENGTH = 200;
const REQUIRED_QUIZ_COUNT = 5;
const MIN_NOTES_COUNT = 4;
const MAX_NOTES_COUNT = 6;
const DEFAULT_MODEL = 'gemini-helium';

const LESSON_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    explanation: {
      type: 'string',
      description: 'Clear, approachable explanation of the topic tailored to the chosen level, written in plain paragraphs (no markdown asterisks).',
    },
    example: {
      type: 'string',
      description: 'One concrete, relatable real-world or academic example illustrating the topic clearly.',
    },
    notes: {
      type: 'array',
      description: '4 to 6 short revision notes with a brief heading and a concise key point.',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string', description: 'Short 2 to 5 word heading.' },
          point: { type: 'string', description: '1 to 2 concise sentences capturing the key takeaway.' },
        },
        required: ['heading', 'point'],
      },
    },
    quiz: {
      type: 'array',
      description: 'Exactly 5 multiple-choice questions with 4 options each and one correct answer index.',
      items: {
        type: 'object',
        properties: {
          q: { type: 'string', description: 'The quiz question.' },
          options: {
            type: 'array',
            items: { type: 'string' },
            description: 'Exactly 4 answer choices.',
          },
          answer: {
            type: 'integer',
            description: 'Zero-based index of the single correct option (0, 1, 2, or 3).',
          },
          why: {
            type: 'string',
            description: 'Short, clear reason explaining why the correct answer is right.',
          },
          weakTopic: {
            type: 'string',
            description: 'Short 2 to 4 word sub-concept name tested by this question for revision tracking.',
          },
        },
        required: ['q', 'options', 'answer', 'why', 'weakTopic'],
      },
    },
  },
  required: ['explanation', 'example', 'notes', 'quiz'],
} as const;

export class LessonGenerationError extends Error {
  status: number;
  code: string;

  constructor(status: number, message: string, code: string) {
    super(message);
    this.name = 'LessonGenerationError';
    this.status = status;
    this.code = code;
  }
}

function normalizeLevel(raw: unknown): StudyLevel {
  const value = String(raw || '').trim();
  if (STUDY_LEVELS.includes(value as StudyLevel)) {
    return value as StudyLevel;
  }
  return 'Beginner';
}

function normalizeLanguage(raw: unknown): StudyLanguage {
  const value = String(raw || '').trim();
  if (STUDY_LANGUAGES.includes(value as StudyLanguage)) {
    return value as StudyLanguage;
  }
  return 'English';
}

export function validateGenerateInput(rawBody: unknown): GenerateLessonInput {
  const body = rawBody && typeof rawBody === 'object' ? (rawBody as Record<string, unknown>) : {};
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';

  if (!topic) {
    throw new LessonGenerationError(400, 'Please enter a topic to study.', 'INVALID_TOPIC');
  }
  if (topic.length > MAX_TOPIC_LENGTH) {
    throw new LessonGenerationError(
      400,
      `Keep your topic under ${MAX_TOPIC_LENGTH} characters.`,
      'TOPIC_TOO_LONG'
    );
  }

  return {
    topic,
    level: normalizeLevel(body.level),
    language: normalizeLanguage(body.language),
  };
}

function parseJsonPayload(rawText: string): unknown {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Empty response from Gemini');
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      return JSON.parse(fenced[1].trim());
    }
    throw new Error('Invalid JSON response from Gemini');
  }
}

function validateAndNormalizeLesson(raw: unknown, input: GenerateLessonInput): Lesson {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Lesson payload is not an object');
  }

  const data = raw as Record<string, unknown>;
  const explanation = typeof data.explanation === 'string' ? data.explanation.trim() : '';
  const example = typeof data.example === 'string' ? data.example.trim() : '';

  if (!explanation) {
    throw new Error('Missing explanation');
  }

  if (!Array.isArray(data.notes) || data.notes.length < MIN_NOTES_COUNT) {
    throw new Error('Expected at least 4 revision notes');
  }

  const notes: NoteItem[] = data.notes
    .slice(0, MAX_NOTES_COUNT)
    .map((item, idx) => {
      if (typeof item === 'string' && item.trim()) {
        return {
          heading: `Key point ${idx + 1}`,
          point: item.trim(),
        };
      }
      if (item && typeof item === 'object') {
        const noteObj = item as Record<string, unknown>;
        const heading = typeof noteObj.heading === 'string' ? noteObj.heading.trim() : '';
        const point = typeof noteObj.point === 'string' ? noteObj.point.trim() : '';
        if (heading && point) {
          return { heading, point };
        }
      }
      throw new Error('Invalid note item');
    });

  if (notes.length < MIN_NOTES_COUNT || notes.length > MAX_NOTES_COUNT) {
    throw new Error('Revision notes count out of bounds');
  }

  if (!Array.isArray(data.quiz) || data.quiz.length !== REQUIRED_QUIZ_COUNT) {
    throw new Error('Expected exactly 5 quiz questions');
  }

  const quiz: QuizQuestion[] = data.quiz.map((item) => {
    if (!item || typeof item !== 'object') {
      throw new Error('Invalid quiz item');
    }
    const qObj = item as Record<string, unknown>;
    const q = typeof qObj.q === 'string' ? qObj.q.trim() : '';
    const why = typeof qObj.why === 'string' ? qObj.why.trim() : '';
    const weakTopic =
      typeof qObj.weakTopic === 'string' && qObj.weakTopic.trim()
        ? qObj.weakTopic.trim()
        : input.topic;
    const rawOptions = Array.isArray(qObj.options) ? qObj.options : [];
    const options = rawOptions.map((opt) => (typeof opt === 'string' ? opt.trim() : ''));
    const answer = typeof qObj.answer === 'number' ? qObj.answer : Number(qObj.answer);

    if (
      !q ||
      !why ||
      options.length !== 4 ||
      options.some((opt) => !opt) ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer > 3
    ) {
      throw new Error('Quiz question failed validation');
    }

    return {
      q,
      options: [options[0], options[1], options[2], options[3]],
      answer: answer as 0 | 1 | 2 | 3,
      why,
      weakTopic,
    };
  });

  return {
    topic: input.topic,
    level: input.level,
    language: input.language,
    explanation,
    example: example || 'Try applying this core idea to a short exam question or real-life scenario.',
    notes,
    quiz,
  };
}

function mapGeminiError(error: unknown): LessonGenerationError {
  if (error instanceof LessonGenerationError) {
    return error;
  }

  const errObj = error && typeof error === 'object' ? (error as Record<string, unknown>) : {};
  const status = typeof errObj.status === 'number' ? errObj.status : 0;
  const rawMessage = typeof errObj.message === 'string' ? errObj.message : '';
  const lower = rawMessage.toLowerCase();

  if (
    status === 429 ||
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return new LessonGenerationError(
      429,
      'Usage limit reached right now. Please wait a moment and try again.',
      'RATE_LIMIT'
    );
  }

  if (
    status === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid')
  ) {
    return new LessonGenerationError(
      403,
      'The server Gemini API key could not be verified. Please check your GEMINI_API_KEY configuration.',
      'KEY_INVALID'
    );
  }

  if (status === 404 || lower.includes('not_found')) {
    return new LessonGenerationError(
      502,
      'The configured Gemini model could not be reached. Please check GEMINI_MODEL on the server.',
      'MODEL_NOT_FOUND'
    );
  }

  return new LessonGenerationError(
    502,
    'Could not create the lesson right now. Please try again.',
    'GENERATION_FAILED'
  );
}

export async function generateLesson(input: GenerateLessonInput): Promise<Lesson> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new LessonGenerationError(
      500,
      'GEMINI_API_KEY is not configured on the server yet. Add it in your environment settings and retry.',
      'MISSING_API_KEY'
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const levelGuidance: Record<StudyLevel, string> = {
    Beginner: 'Use simple, everyday wording suitable for someone learning this topic for the first time.',
    Intermediate: 'Use clear college-level terminology while keeping every concept easy to follow.',
    'Exam revision': 'Be crisp, structured, and exam-focused with high-yield definitions and common exam traps.',
  };

  const systemInstruction = [
    'You are StudyMate AI, a patient college tutor.',
    `Write all student-facing text (explanation, example, notes, questions, options, reasons, weakTopic) naturally in ${input.language}.`,
    levelGuidance[input.level],
    'Keep the output factual, well-structured, and free of markdown syntax like ** or #.',
    'Provide 4 to 6 short revision notes.',
    'Provide exactly 5 distinct multiple-choice questions with exactly 4 options each and exactly one clearly correct answer.',
    'Ensure the quiz answer index (0, 1, 2, or 3) strictly matches the correct option in the options array.',
    'Double-check every question so there is no ambiguity and the explanation matches the chosen answer index.',
  ].join(' ');

  const prompt = [
    `Create a study lesson for a college student on the topic: ${JSON.stringify(input.topic)}.`,
    `Level: ${input.level}.`,
    `Language: ${input.language}.`,
    'Include:',
    '1. A clear explanation (2 to 3 short paragraphs).',
    '2. One concrete example.',
    '3. Between 4 and 6 short revision notes (each with a short heading and a key point).',
    '4. Exactly 5 MCQ quiz questions (4 options each, 0-based answer index, a concise why explanation, and a short weakTopic label).',
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model,
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: LESSON_RESPONSE_SCHEMA,
      },
    });

    const outputText = interaction.output_text?.trim() ?? '';
    const parsed = parseJsonPayload(outputText);
    return validateAndNormalizeLesson(parsed, input);
  } catch (error) {
    console.error('Gemini lesson generation error:', error);
    throw mapGeminiError(error);
  }
}

export async function handleGenerateLesson(
  req: HttpLikeRequest,
  res: HttpLikeResponse
): Promise<unknown> {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST for this endpoint.' });
  }

  try {
    const parsedBody =
      typeof req.body === 'string'
        ? (() => {
            try {
              return JSON.parse(req.body);
            } catch {
              return {};
            }
          })()
        : req.body;

    const input = validateGenerateInput(parsedBody);
    const lesson = await generateLesson(input);
    return res.status(200).json(lesson);
  } catch (error) {
    const mapped = mapGeminiError(error);
    return res.status(mapped.status).json({
      error: mapped.message,
      code: mapped.code,
    });
  }
}
