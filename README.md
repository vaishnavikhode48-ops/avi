# StudyMate AI

StudyMate AI is a mobile-first learning app for college students built with React, TypeScript, Vite, Tailwind CSS, and the Gemini API.

## Flow

1. **Home**: Enter a topic (up to 200 characters), choose a level (`Beginner`, `Intermediate`, or `Exam revision`) and language (`English`, `Hindi`, or `Marathi`), then start learning. Recent topics and quiz scores are saved on your device only (`localStorage`).
2. **Explanation**: Read a clear explanation paired with one concrete example.
3. **Notes**: Review 4 to 6 structured revision notes with **Copy** and **Download** actions.
4. **Quiz**: Answer 5 multiple-choice questions one at a time with a progress indicator. **Submit quiz** unlocks once every question has an answer.
5. **Results**: View your score, weak areas to revise, and a complete answer review with reasons for every question.

## Server-Side Architecture

All Gemini API calls live in one shared file so the same logic runs everywhere:

- `lib/generateLesson.ts` — Validates requests, calls Gemini with structured JSON output, verifies the response schema, and returns friendly errors.
- `server.ts` — Express server used in AI Studio preview and local development (`POST /api/generate` + Vite middleware / static `dist` build).
- `api/generate.ts` — Vercel Serverless Function forwarding requests to the same shared handler.

`GEMINI_API_KEY` stays strictly on the server. It is never sent to the browser and never uses a `VITE_` prefix.

## Environment Variables

Copy `.env.example` to `.env` for local runs:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-helium
```

- **AI Studio Preview**: Set `GEMINI_API_KEY` in **Settings > Secrets**.
- **Vercel**: Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) under **Project Settings > Environment Variables**, then redeploy.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run lint
```

Deploy directly to Vercel — `vercel.json` configures the Vite build output (`dist`), routes `/api/*` to the serverless function, and serves the SPA fallback for all other paths.
