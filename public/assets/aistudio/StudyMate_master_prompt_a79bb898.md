# StudyMate AI: master prompt

Build a responsive full-stack web app called **StudyMate AI** for college students, using React, TypeScript and the Gemini API.

**Flow**
1. The student enters a topic and picks a level: Beginner or Exam-ready.
2. Show a clear explanation with one example.
3. Show 4 to 6 short revision notes.
4. Show a 5-question MCQ quiz, 4 options each, exactly one correct.
5. After submit, show the score, correct answers with reasons, and weak topics to revise.

**Rules**
- Call Gemini only from the server and ask for structured JSON.
- Disable Submit until all questions are answered.
- Show loading and friendly error states.
- Mobile-friendly, readable, accessible. No login or database.
