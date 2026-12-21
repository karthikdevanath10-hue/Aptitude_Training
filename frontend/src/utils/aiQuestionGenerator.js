/**
 * Generates campus-placement aptitude questions using either:
 * 1. Live Gemini API (if apiKey is provided, protected by timeout + circuit breaker), or
 * 2. Built-in parameterized aptitude problem generator (works offline / zero-cost).
 */

const geminiCircuit = {
  failures: 0,
  openUntil: 0,
};

function isGeminiCircuitOpen() {
  return Date.now() < geminiCircuit.openUntil;
}

function recordGeminiSuccess() {
  geminiCircuit.failures = 0;
  geminiCircuit.openUntil = 0;
}

function recordGeminiFailure() {
  geminiCircuit.failures += 1;
  if (geminiCircuit.failures >= 2) {
    // Open circuit for 60s so repeated timeouts never stall the app
    geminiCircuit.openUntil = Date.now() + 60 * 1000;
  }
}

async function fetchGeminiWithTimeout(url, options, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(correctText, distractors) {
  const unique = [correctText];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
  }
  while (unique.length < 4) {
    unique.push(`${unique.length + 1}2`);
  }
  const mixed = shuffle(unique.slice(0, 4));
  const labels = ['A', 'B', 'C', 'D'];
  const correctIdx = mixed.indexOf(correctText);
  return {
    options: mixed.map((text, idx) => ({ id: labels[idx], text })),
    correct_option_id: labels[correctIdx >= 0 ? correctIdx : 0],
  };
}

function generateLocalQuestion({ subTopicId, subTopicName, difficulty, focusHint }) {
  const name = (subTopicName || '').toLowerCase();
  const diff = Number(difficulty) || 1;
  const tagNote = focusHint?.trim() ? ` (${focusHint.trim()})` : '';

  // Time & Work
  if (name.includes('work')) {
    const a = diff === 1 ? randInt(6, 12) : diff === 2 ? randInt(10, 20) : randInt(15, 30);
    const b = a + randInt(4, 10);
    const together = ((a * b) / (a + b)).toFixed(2);
    const { options, correct_option_id } = buildOptions(`${together} days`, [
      `${(Number(together) + 1.5).toFixed(2)} days`,
      `${Math.max(1, Number(together) - 1.25).toFixed(2)} days`,
      `${((a + b) / 2).toFixed(2)} days`,
    ]);
    return {
      sub_topic_id: subTopicId,
      difficulty: diff,
      prompt: `A can finish a task in ${a} days and B can finish the same task in ${b} days${tagNote}. Working together, in how many days will they complete the work?`,
      options,
      correct_option_id,
      explanation: `1 day work of A = 1/${a}, 1 day work of B = 1/${b}.\nCombined 1 day work = (${a} + ${b}) / (${a} × ${b}) = ${a + b}/${a * b}.\nTotal time = (${a * b}) / (${a + b}) = ${together} days.`,
    };
  }

  // Speed, Distance & Trains
  if (name.includes('speed') || name.includes('train') || name.includes('distance')) {
    const speedKmh = diff === 1 ? 36 : diff === 2 ? 54 : 72;
    const speedMs = (speedKmh * 5) / 18;
    const trainLen = randInt(12, 28) * 10;
    const platformLen = diff === 1 ? 0 : randInt(15, 35) * 10;
    const totalDist = trainLen + platformLen;
    const timeSec = (totalDist / speedMs).toFixed(1);
    const { options, correct_option_id } = buildOptions(`${timeSec} seconds`, [
      `${(Number(timeSec) + 4).toFixed(1)} seconds`,
      `${Math.max(2, Number(timeSec) - 3).toFixed(1)} seconds`,
      `${(Number(timeSec) + 8.5).toFixed(1)} seconds`,
    ]);
    return {
      sub_topic_id: subTopicId,
      difficulty: diff,
      prompt:
        platformLen > 0
          ? `A train ${trainLen} m long is running at ${speedKmh} km/h${tagNote}. How long will it take to cross a ${platformLen} m long platform?`
          : `A train ${trainLen} m long is running at ${speedKmh} km/h${tagNote}. How long will it take to pass a standing pole?`,
      options,
      correct_option_id,
      explanation: `Convert speed: ${speedKmh} km/h × (5/18) = ${speedMs} m/s.\nTotal distance = ${totalDist} m.\nTime = ${totalDist} / ${speedMs} = ${timeSec} seconds.`,
    };
  }

  // Percentages & Profit/Loss
  if (name.includes('percent') || name.includes('profit') || name.includes('loss')) {
    const cp = randInt(4, 12) * 100;
    const markup = diff === 1 ? 20 : diff === 2 ? 25 : 40;
    const discount = diff === 1 ? 10 : diff === 2 ? 12 : 15;
    const mp = cp * (1 + markup / 100);
    const sp = mp * (1 - discount / 100);
    const profitPct = (((sp - cp) / cp) * 100).toFixed(2);
    const { options, correct_option_id } = buildOptions(`${profitPct}%`, [
      `${(Number(profitPct) + 3).toFixed(2)}%`,
      `${Math.max(1, Number(profitPct) - 2.5).toFixed(2)}%`,
      `${(markup - discount).toFixed(2)}%`,
    ]);
    return {
      sub_topic_id: subTopicId,
      difficulty: diff,
      prompt: `A trader marks an item ${markup}% above its cost price of ₹${cp} and offers a ${discount}% discount${tagNote}. What is the net profit percentage?`,
      options,
      correct_option_id,
      explanation: `Marked Price = ${cp} × ${(1 + markup / 100).toFixed(2)} = ₹${mp}.\nSelling Price = ${mp} × ${(1 - discount / 100).toFixed(2)} = ₹${sp}.\nProfit % = ((${sp} - ${cp}) / ${cp}) × 100 = ${profitPct}%.`,
    };
  }

  // Logical / Coding-Decoding / Blood Relations
  if (name.includes('coding') || name.includes('logic') || name.includes('blood')) {
    const shift = diff === 1 ? 1 : diff === 2 ? 2 : 3;
    const pairs = [
      ['CODE', 'DPEF', 'DATA', 'EBUB'],
      ['CODE', 'EQFG', 'DATA', 'FCVC'],
      ['CODE', 'FRGH', 'DATA', 'GDWD'],
    ];
    const picked = pairs[Math.min(shift - 1, pairs.length - 1)];
    const { options, correct_option_id } = buildOptions(picked[3], [
      'EBVC',
      'FCUB',
      'GDVC',
    ]);
    return {
      sub_topic_id: subTopicId,
      difficulty: diff,
      prompt: `In a certain code language, "${picked[0]}" is written as "${picked[1]}"${tagNote}. How will "${picked[2]}" be written in that same code?`,
      options,
      correct_option_id,
      explanation: `Each letter in "${picked[0]}" is shifted forward by +${shift} position(s) in the English alphabet to form "${picked[1]}". Applying +${shift} to "${picked[2]}" gives "${picked[3]}".`,
    };
  }

  // Verbal / General fallback
  const verbalBank = [
    {
      prompt: `Choose the synonym of the word "PRAGMATIC"${tagNote}:`,
      correct: 'Practical',
      distractors: ['Idealistic', 'Vague', 'Reckless'],
      explanation: '"Pragmatic" means dealing with things sensibly and realistically in a way that is based on practical considerations.',
    },
    {
      prompt: `Choose the antonym of the word "EPHEMERAL"${tagNote}:`,
      correct: 'Permanent',
      distractors: ['Brief', 'Fleeting', 'Fragile'],
      explanation: '"Ephemeral" means lasting for a very short time; its direct opposite is "Permanent".',
    },
    {
      prompt: `Identify the grammatically correct sentence${tagNote}:`,
      correct: 'Neither the manager nor the analysts were present.',
      distractors: [
        'Neither the manager nor the analysts was present.',
        'Neither the manager or the analysts were present.',
        'Neither the manager nor the analysts is present.',
      ],
      explanation: 'With "neither...nor", the verb agrees with the nearer subject ("analysts", plural), so "were" is correct.',
    },
  ];
  const item = verbalBank[Math.floor(Math.random() * verbalBank.length)];
  const { options, correct_option_id } = buildOptions(item.correct, item.distractors);
  return {
    sub_topic_id: subTopicId,
    difficulty: diff,
    prompt: item.prompt,
    options,
    correct_option_id,
    explanation: item.explanation,
  };
}

export async function generateQuestionsWithAI({
  subTopicId,
  subTopicName,
  difficulty,
  count = 3,
  focusHint = '',
  apiKey = '',
}) {
  const cleanKey = apiKey.trim();
  const safeCount = Math.min(5, Math.max(1, Number(count) || 3));

  if (cleanKey && !isGeminiCircuitOpen()) {
    const diffLabel = difficulty === 1 ? 'Easy' : difficulty === 2 ? 'Medium' : 'Hard';
    const promptText = `Generate ${safeCount} multiple-choice campus placement aptitude questions for the topic "${subTopicName}" at "${diffLabel}" difficulty.${
      focusHint ? ` Focus: ${focusHint}.` : ''
    } Return ONLY a valid JSON array where each object has: prompt (string), options (array of 4 objects with id "A"|"B"|"C"|"D" and text string), correct_option_id ("A"|"B"|"C"|"D"), and explanation (string).`;

    try {
      const res = await fetchGeminiWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          cleanKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (!res.ok) {
        recordGeminiFailure();
        throw new Error('Gemini API unavailable; using built-in generator.');
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        recordGeminiFailure();
        throw new Error('AI returned an empty question list.');
      }

      recordGeminiSuccess();
      return parsed.slice(0, safeCount).map((q) => ({
        sub_topic_id: subTopicId,
        difficulty: Number(difficulty) || 1,
        prompt: q.prompt || '',
        options: Array.isArray(q.options) && q.options.length === 4
          ? q.options
          : [
              { id: 'A', text: 'Option A' },
              { id: 'B', text: 'Option B' },
              { id: 'C', text: 'Option C' },
              { id: 'D', text: 'Option D' },
            ],
        correct_option_id: ['A', 'B', 'C', 'D'].includes(q.correct_option_id)
          ? q.correct_option_id
          : 'A',
        explanation: q.explanation || '',
      }));
    } catch {
      recordGeminiFailure();
      // Fall through cleanly to offline generator so unrelated flows never break
    }
  }

  // Built-in instant generator fallback (no API key required)
  return Array.from({ length: safeCount }, () =>
    generateLocalQuestion({ subTopicId, subTopicName, difficulty, focusHint })
  );
}

export async function generateMockTestWithAI({
  categoryId = '',
  categoryName = 'All Sections',
  subTopics = [],
  difficulty = '2',
  company = 'TCS NQT',
  questionCount = 10,
  durationMinutes = 15,
  focusHint = '',
  apiKey = '',
}) {
  const safeCount = Math.min(20, Math.max(3, Number(questionCount) || 10));
  const safeDuration = Math.max(5, Number(durationMinutes) || 15);
  const diffLabel =
    difficulty === '1'
      ? 'Easy'
      : difficulty === '2'
      ? 'Medium'
      : difficulty === '3'
      ? 'Hard'
      : 'Mixed';

  const pool = subTopics.filter(
    (st) => !categoryId || String(st.category_id) === String(categoryId)
  );
  const activePool = pool.length > 0 ? pool : [{ id: 1, name: 'Time & Work' }];

  const pickDifficulty = (idx) => {
    if (difficulty === '1' || difficulty === '2' || difficulty === '3') {
      return Number(difficulty);
    }
    return (idx % 3) + 1;
  };

  let generatedQuestions = [];
  const cleanKey = apiKey.trim();

  if (cleanKey) {
    const promptText = `Create a ${safeCount}-question campus placement mock test for "${company}" (${categoryName}, ${diffLabel} difficulty).${
      focusHint ? ` Focus: ${focusHint}.` : ''
    } Return ONLY a valid JSON object with keys: title (string), description (string), and questions (array of ${safeCount} objects, each with prompt, options [{id:"A"|"B"|"C"|"D", text}], correct_option_id, explanation, difficulty 1|2|3).`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        cleanKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error?.message || 'Gemini API request failed.');
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);
    const qs = Array.isArray(parsed.questions) ? parsed.questions : [];
    generatedQuestions = qs.slice(0, safeCount).map((q, idx) => ({
      sub_topic_id: activePool[idx % activePool.length].id,
      difficulty: [1, 2, 3].includes(Number(q.difficulty))
        ? Number(q.difficulty)
        : pickDifficulty(idx),
      prompt: q.prompt || '',
      options:
        Array.isArray(q.options) && q.options.length === 4
          ? q.options
          : [
              { id: 'A', text: 'Option A' },
              { id: 'B', text: 'Option B' },
              { id: 'C', text: 'Option C' },
              { id: 'D', text: 'Option D' },
            ],
      correct_option_id: ['A', 'B', 'C', 'D'].includes(q.correct_option_id)
        ? q.correct_option_id
        : 'A',
      explanation: q.explanation || '',
    }));

    return {
      title: parsed.title || `${company} ${diffLabel} Mock Test`,
      description:
        parsed.description ||
        `AI-generated ${diffLabel.toLowerCase()} mock test calibrated for ${company} (${categoryName}).`,
      category_id: categoryId ? parseInt(categoryId, 10) : null,
      duration_minutes: safeDuration,
      positive_marking: 1.0,
      negative_marking: 0.25,
      total_marks: Number(safeCount),
      questions: generatedQuestions,
    };
  }

  // Built-in instant AI Mock Test generator
  generatedQuestions = Array.from({ length: safeCount }, (_, idx) => {
    const st = activePool[idx % activePool.length];
    return generateLocalQuestion({
      subTopicId: st.id,
      subTopicName: st.name,
      difficulty: pickDifficulty(idx),
      focusHint: focusHint || company,
    });
  });

  return {
    title: `${company} — ${diffLabel} Aptitude Mock (${safeCount} Qs)`,
    description: `${diffLabel}-level ${categoryName} assessment modeled on ${company} hiring standards${
      focusHint ? ` (${focusHint})` : ''
    }. Includes +1.0 / -0.25 marking.`,
    category_id: categoryId ? parseInt(categoryId, 10) : null,
    duration_minutes: safeDuration,
    positive_marking: 1.0,
    negative_marking: 0.25,
    total_marks: Number(safeCount),
    questions: generatedQuestions,
  };
}
