// Runs on Vercel. The Gemini key stays here, never in the browser.
module.exports = async (req, res) => {
  const send = (code, data) => res.status(code).json(data);
  if (req.method !== 'POST') return send(405, { error: 'Use POST' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return send(500, { error: 'Add GEMINI_API_KEY in Vercel, then redeploy.' });

  const { topic, level, language } = req.body || {};
  const t = String(topic || '').trim();
  if (!t || t.length > 200) return send(400, { error: 'Enter a topic (max 200 characters).' });

  const prompt = `You teach college students. Topic: ${JSON.stringify(t)}.
Level: ${String(level).slice(0, 30)}. Write in ${String(language).slice(0, 20)}.
Return only JSON:
{"explanation":"simple explanation with an example",
"notes":["6 to 8 short key points"],
"quiz":[{"q":"question","options":["a","b","c","d"],"answer":0,"why":"reason"}]}
Give exactly 5 quiz questions. "answer" is the index of the correct option.`;

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      { method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' } }) });
    if (r.status === 429) return send(429, { error: 'Gemini limit reached. Try later.' });
    const body = await r.json();
    if (!r.ok) {
      console.error(body);
      return send(502, { error: 'Gemini error: ' + (body.error?.message || r.status) });
    }
    const data = JSON.parse(body.candidates[0].content.parts.map(p => p.text || '').join(''));
    const good = data.explanation && Array.isArray(data.notes) &&
      data.quiz?.length && data.quiz.every(q => q.options?.length === 4 &&
        [0, 1, 2, 3].includes(q.answer));
    if (!good) throw new Error('Bad format');
    return send(200, data);
  } catch (e) {
    console.error(e);
    return send(502, { error: 'Could not create the lesson. Please try again.' });
  }
};
