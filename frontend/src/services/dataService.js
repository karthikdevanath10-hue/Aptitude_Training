import { createClient } from '@supabase/supabase-js';

// Pre-seeded fallback mock test data so the platform never displays a blank page
const FALLBACK_TESTS = [
  {
    id: 'test-mock-tcs-nqt',
    title: 'TCS NQT Comprehensive Aptitude Mock',
    description: 'Full simulation of TCS National Qualifier Test covering Quantitative, Logical Reasoning, and Verbal under official marking (+1, -0.25).',
    duration_minutes: 15,
    total_marks: 5.0,
    positive_marking: 1.0,
    negative_marking: 0.25,
    category_name: 'All Sections Mock',
    total_questions: 5
  },
  {
    id: 'test-mock-quant-blitz',
    title: 'Quantitative Aptitude Blitz - High Frequency',
    description: 'Focused speed drill on Time & Work, Speed-Distance, and Percentages for Wipro Elite NLTH & Infosys.',
    duration_minutes: 8,
    total_marks: 3.0,
    positive_marking: 1.0,
    negative_marking: 0.25,
    category_name: 'Quantitative Aptitude',
    total_questions: 3
  }
];

const FALLBACK_QUESTIONS = [
  {
    id: 'q-tcs-1',
    prompt: 'A can complete a piece of work in 12 days and B in 16 days. They work together for 4 days and then A leaves. How many more days will B take to finish the remaining work?',
    difficulty: 2,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Time & Work',
    options: [
      { id: 'A', text: '5.33 days' },
      { id: 'B', text: '6.67 days' },
      { id: 'C', text: '7 days' },
      { id: 'D', text: '4.5 days' }
    ],
    correct_option_id: 'B',
    explanation: 'Work done by A in 1 day = 1/12. Work done by B in 1 day = 1/16.\nWork done by (A + B) in 1 day = 1/12 + 1/16 = 7/48.\nIn 4 days, work completed = 4 * (7/48) = 7/12.\nRemaining work = 1 - 7/12 = 5/12.\nDays taken by B alone = (5/12) / (1/16) = (5/12) * 16 = 20/3 = 6.67 days.',
    companies: ['TCS', 'Wipro']
  },
  {
    id: 'q-tcs-2',
    prompt: 'A train 240 m long passes a telegraph pole in 24 seconds. How long will it take to pass a platform 650 m long?',
    difficulty: 1,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Speed, Distance & Trains',
    options: [
      { id: 'A', text: '65 seconds' },
      { id: 'B', text: '89 seconds' },
      { id: 'C', text: '95 seconds' },
      { id: 'D', text: '100 seconds' }
    ],
    correct_option_id: 'B',
    explanation: 'Speed of train = Distance / Time = 240 / 24 = 10 m/s.\nTotal distance to cross the platform = Train length + Platform length = 240 + 650 = 890 m.\nTime taken = Total Distance / Speed = 890 / 10 = 89 seconds.',
    companies: ['TCS', 'Infosys']
  },
  {
    id: 'q-wipro-1',
    prompt: 'A shopkeeper marks his goods 25% above the cost price and allows a discount of 12% on the marked price. What is his net gain percentage?',
    difficulty: 1,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Percentages & Profit/Loss',
    options: [
      { id: 'A', text: '10%' },
      { id: 'B', text: '12%' },
      { id: 'C', text: '15%' },
      { id: 'D', text: '13%' }
    ],
    correct_option_id: 'A',
    explanation: 'Let Cost Price (CP) = 100.\nMarked Price (MP) = 100 + 25 = 125.\nDiscount = 12% of 125 = 15.\nSelling Price (SP) = 125 - 15 = 110.\nGain = SP - CP = 110 - 100 = 10% profit.',
    companies: ['Wipro', 'Accenture']
  },
  {
    id: 'q-amazon-1',
    prompt: 'In how many different ways can the letters of the word "LEADING" be arranged such that the vowels always come together?',
    difficulty: 2,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Permutation & Probability',
    options: [
      { id: 'A', text: '360' },
      { id: 'B', text: '480' },
      { id: 'C', text: '720' },
      { id: 'D', text: '5040' }
    ],
    correct_option_id: 'C',
    explanation: 'The word LEADING has 7 letters with vowels: E, A, I (3 vowels) and consonants: L, D, N, G (4 consonants).\nTreat the 3 vowels as one single unit (EAI).\nNow we arrange 4 consonants + 1 group = 5 entities in 5! ways.\nThe 3 vowels inside their group can arrange among themselves in 3! ways.\nTotal arrangements = 5! * 3! = 120 * 6 = 720 ways.',
    companies: ['Amazon', 'TCS']
  },
  {
    id: 'q-infosys-1',
    prompt: 'Pointing to a photograph, a woman says: "He is the only son of my grandfather\'s only son." How is the man in the photograph related to the woman?',
    difficulty: 1,
    category_name: 'Logical Reasoning',
    sub_topic_name: 'Blood Relations',
    options: [
      { id: 'A', text: 'Cousin' },
      { id: 'B', text: 'Brother' },
      { id: 'C', text: 'Father' },
      { id: 'D', text: 'Uncle' }
    ],
    correct_option_id: 'B',
    explanation: 'Break down the statement:\n"My grandfather\'s only son" -> The woman\'s father.\n"The only son of my father" -> The woman\'s brother.\nHence, the man is her brother.',
    companies: ['Infosys', 'TCS']
  }
];

// Supabase client instance (if configured)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xthqbtvfburrkdzcvnqk.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey && supabaseKey.startsWith('ey')) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
  } catch (e) {
    console.warn('Could not initialize Supabase:', e);
  }
}

// 1. Fetch available tests
export async function getTests() {
  // Try local or serverless API first
  try {
    const res = await fetch('/api/tests');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (e) {
    // API unavailable
  }

  // Try Supabase directly if client available
  if (supabase) {
    try {
      const { data, error } = await supabase.from('tests').select('*').eq('is_published', true);
      if (!error && Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch (e) {
      // Supabase query error
    }
  }

  // Guaranteed fallback
  return FALLBACK_TESTS;
}

// 2. Start test session
export async function startTestSession(testId, userId = 'demo-student-id') {
  try {
    const res = await fetch(`/api/tests/${testId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.questions?.length > 0) return data;
    }
  } catch (e) {
    // API unavailable
  }

  // Fallback test session generator
  const test = FALLBACK_TESTS.find(t => t.id === testId) || FALLBACK_TESTS[0];
  const questions = FALLBACK_QUESTIONS.map((q, idx) => ({
    id: q.id,
    prompt: q.prompt,
    difficulty: q.difficulty,
    category_name: q.category_name,
    sub_topic_name: q.sub_topic_name,
    options: q.options,
    companies: q.companies,
    display_order: idx + 1
  }));

  const now = new Date();
  const expiresAt = new Date(now.getTime() + (test.duration_minutes || 15) * 60 * 1000);

  return {
    attempt_id: 'attempt-' + Date.now(),
    test_id: test.id,
    title: test.title,
    duration_minutes: test.duration_minutes,
    started_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
    positive_marking: test.positive_marking,
    negative_marking: test.negative_marking,
    questions
  };
}

// 3. Submit and evaluate test responses
export async function submitTestSession(attemptId, responses) {
  try {
    const res = await fetch(`/api/tests/attempt/${attemptId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responses })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    // API unavailable
  }

  // Fallback local evaluation against official questions
  const qMap = new Map(FALLBACK_QUESTIONS.map(q => [q.id, q]));
  let score = 0;
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;
  let totalTime = 0;

  const breakdown = responses.map(r => {
    const q = qMap.get(r.question_id) || FALLBACK_QUESTIONS[0];
    const isAnswered = Boolean(r.selected_option_id);
    const isCorrect = isAnswered && r.selected_option_id === q.correct_option_id;
    let marks = 0;

    if (isAnswered) {
      if (isCorrect) {
        marks = 1.0;
        correct++;
      } else {
        marks = -0.25;
        incorrect++;
      }
    } else {
      unattempted++;
    }

    score += marks;
    totalTime += (r.time_spent_seconds || 0);

    return {
      question_id: q.id,
      prompt: q.prompt,
      options: q.options,
      selected_option_id: r.selected_option_id || null,
      correct_option_id: q.correct_option_id,
      is_correct: isCorrect,
      marks_awarded: marks,
      time_spent_seconds: r.time_spent_seconds || 0,
      explanation: q.explanation,
      category_name: q.category_name,
      sub_topic_name: q.sub_topic_name,
      difficulty: q.difficulty
    };
  });

  const accuracy = (correct + incorrect) > 0 ? Math.round((correct / (correct + incorrect)) * 100) : 0;

  return {
    attempt_id: attemptId,
    test_title: 'TCS NQT Comprehensive Aptitude Mock',
    total_score: parseFloat(score.toFixed(2)),
    accuracy_percentage: accuracy,
    total_time_spent_seconds: totalTime,
    correct_count: correct,
    incorrect_count: incorrect,
    unattempted_count: unattempted,
    total_questions: responses.length,
    breakdown
  };
}
