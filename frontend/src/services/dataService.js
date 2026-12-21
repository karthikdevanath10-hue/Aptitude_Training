// =============================================================
// APTITUDEX - UNIFIED DATA & API SERVICE LAYER
// Seamlessly communicates with Express/SQLite backend with
// automatic, graceful fallback to persistent LocalStorage.
// =============================================================

export const STORAGE_KEYS = {
  QUESTIONS: 'aptitude_questions_v2',
  TESTS: 'aptitude_tests_v2',
  AUTH: 'aptitude_auth_session_v2',
  USERS_REGISTRY: 'aptitude_users_registry_v2'
};

export function getActiveUserId() {
  try {
    const sessionStr = localStorage.getItem(STORAGE_KEYS.AUTH);
    if (sessionStr) {
      const session = JSON.parse(sessionStr);
      if (session?.id) return session.id;
    }
  } catch (e) {}
  return 'demo-student-id';
}

export function getUserStorageKey(userId, keyType) {
  const uid = userId || getActiveUserId();
  return `aptitude_u_${uid}_${keyType}`;
}

// Initial Seed Questions (Default Fallback Repository)
export const DEFAULT_QUESTIONS = [
  {
    id: 'q-tcs-1',
    category_id: 1,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Time & Work',
    prompt: 'A can complete a piece of work in 12 days and B in 16 days. They work together for 4 days and then A leaves. How many more days will B take to finish the remaining work?',
    difficulty: 2,
    options: [
      { id: 'A', text: '5.33 days' },
      { id: 'B', text: '6.67 days' },
      { id: 'C', text: '7 days' },
      { id: 'D', text: '4.5 days' }
    ],
    correct_option_id: 'B',
    explanation: 'Work done by A in 1 day = 1/12. Work done by B in 1 day = 1/16.\nWork done by (A + B) in 1 day = 1/12 + 1/16 = 7/48.\nIn 4 days, work completed = 4 * (7/48) = 7/12.\nRemaining work = 1 - 7/12 = 5/12.\nDays taken by B alone = (5/12) / (1/16) = 20/3 = 6.67 days.',
    companies: ['TCS', 'Wipro']
  },
  {
    id: 'q-tcs-2',
    category_id: 1,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Speed, Distance & Trains',
    prompt: 'A train 240 m long passes a telegraph pole in 24 seconds. How long will it take to pass a platform 650 m long?',
    difficulty: 1,
    options: [
      { id: 'A', text: '65 seconds' },
      { id: 'B', text: '89 seconds' },
      { id: 'C', text: '95 seconds' },
      { id: 'D', text: '100 seconds' }
    ],
    correct_option_id: 'B',
    explanation: 'Speed of train = 240 / 24 = 10 m/s.\nTotal distance = 240 + 650 = 890 m.\nTime taken = 890 / 10 = 89 seconds.',
    companies: ['TCS', 'Infosys']
  },
  {
    id: 'q-wipro-1',
    category_id: 1,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Percentages & Profit/Loss',
    prompt: 'A shopkeeper marks his goods 25% above the cost price and allows a discount of 12% on the marked price. What is his net gain percentage?',
    difficulty: 1,
    options: [
      { id: 'A', text: '10%' },
      { id: 'B', text: '12%' },
      { id: 'C', text: '15%' },
      { id: 'D', text: '13%' }
    ],
    correct_option_id: 'A',
    explanation: 'Let CP = 100. MP = 125. Discount = 12% of 125 = 15. SP = 125 - 15 = 110. Gain = 10% profit.',
    companies: ['Wipro', 'Accenture']
  },
  {
    id: 'q-amazon-1',
    category_id: 1,
    category_name: 'Quantitative Aptitude',
    sub_topic_name: 'Permutation & Probability',
    prompt: 'In how many different ways can the letters of the word "LEADING" be arranged such that the vowels always come together?',
    difficulty: 2,
    options: [
      { id: 'A', text: '360' },
      { id: 'B', text: '480' },
      { id: 'C', text: '720' },
      { id: 'D', text: '5040' }
    ],
    correct_option_id: 'C',
    explanation: 'Vowels E, A, I (3 vowels) as 1 unit + 4 consonants = 5 units arranged in 5! ways.\n3 vowels arrange in 3! ways.\nTotal = 5! * 3! = 120 * 6 = 720 ways.',
    companies: ['Amazon', 'TCS']
  },
  {
    id: 'q-infosys-1',
    category_id: 2,
    category_name: 'Logical Reasoning',
    sub_topic_name: 'Blood Relations',
    prompt: 'Pointing to a photograph, a woman says: "He is the only son of my grandfather\'s only son." How is the man in the photograph related to the woman?',
    difficulty: 1,
    options: [
      { id: 'A', text: 'Cousin' },
      { id: 'B', text: 'Brother' },
      { id: 'C', text: 'Father' },
      { id: 'D', text: 'Uncle' }
    ],
    correct_option_id: 'B',
    explanation: 'Grandfather\'s only son is her father. Her father\'s only son is her brother. Hence, the man is her brother.',
    companies: ['Infosys', 'TCS']
  },
  {
    id: 'q-log-2',
    category_id: 2,
    category_name: 'Logical Reasoning',
    sub_topic_name: 'Syllogisms',
    prompt: 'Statements:\n1. All cats are dogs.\n2. All dogs are birds.\nConclusions:\nI. All cats are birds.\nII. Some birds are cats.',
    difficulty: 1,
    options: [
      { id: 'A', text: 'Only conclusion I follows' },
      { id: 'B', text: 'Only conclusion II follows' },
      { id: 'C', text: 'Neither follows' },
      { id: 'D', text: 'Both I and II follow' }
    ],
    correct_option_id: 'D',
    explanation: 'Since Cats ⊂ Dogs and Dogs ⊂ Birds, Cats ⊂ Birds (I is valid). Non-empty subset relation guarantees some birds are cats (II is valid).',
    companies: ['Infosys', 'Accenture']
  },
  {
    id: 'q-verb-1',
    category_id: 3,
    category_name: 'Verbal Ability',
    sub_topic_name: 'Sentence Correction',
    prompt: 'Select the grammatically correct option: "Neither the manager nor the employees was aware about the impending acquisition."',
    difficulty: 2,
    options: [
      { id: 'A', text: 'was aware about' },
      { id: 'B', text: 'were aware of' },
      { id: 'C', text: 'are aware in' },
      { id: 'D', text: 'were aware about' }
    ],
    correct_option_id: 'B',
    explanation: 'In "neither...nor" with mixed numbers, the verb agrees with the closer subject ("employees" -> "were"). The correct preposition with "aware" is "of".',
    companies: ['TCS', 'Accenture']
  },
  {
    id: 'q-verb-2',
    category_id: 3,
    category_name: 'Verbal Ability',
    sub_topic_name: 'Synonyms & Antonyms',
    prompt: 'Choose the word closest in meaning (Synonym) to: "EPHEMERAL"',
    difficulty: 1,
    options: [
      { id: 'A', text: 'Eternal' },
      { id: 'B', text: 'Transitory' },
      { id: 'C', text: 'Monumental' },
      { id: 'D', text: 'Resilient' }
    ],
    correct_option_id: 'B',
    explanation: '"Ephemeral" means lasting for a very short time. "Transitory" is an exact synonym.',
    companies: ['TCS', 'Infosys']
  }
];

// Fallback Default Mock Tests
export const DEFAULT_TESTS = [
  {
    id: 'test-mock-tcs-nqt',
    title: 'TCS NQT Comprehensive Aptitude Mock',
    description: 'Full simulation of TCS National Qualifier Test covering Quantitative, Logical Reasoning, and Verbal Ability with official marking (+1.0, -0.25).',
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
  },
  {
    id: 'test-mock-logical-sprint',
    title: 'Logical & Verbal Placement Sprint',
    description: 'High-yield drill covering Blood Relations, Syllogisms, and Sentence Correction for Accenture & Cognizant.',
    duration_minutes: 10,
    total_marks: 4.0,
    positive_marking: 1.0,
    negative_marking: 0.25,
    category_name: 'Logical & Verbal',
    total_questions: 4
  }
];

// Categories & Taxonomy
export const TAXONOMY = {
  categories: [
    {
      id: 1,
      name: 'Quantitative Aptitude',
      subTopics: [
        { id: 1, name: 'Time & Work' },
        { id: 2, name: 'Speed, Distance & Trains' },
        { id: 3, name: 'Percentages & Profit/Loss' },
        { id: 4, name: 'Permutation & Probability' }
      ]
    },
    {
      id: 2,
      name: 'Logical Reasoning',
      subTopics: [
        { id: 5, name: 'Blood Relations' },
        { id: 6, name: 'Syllogisms' },
        { id: 7, name: 'Coding-Decoding' },
        { id: 8, name: 'Seating Arrangement' }
      ]
    },
    {
      id: 3,
      name: 'Verbal Ability',
      subTopics: [
        { id: 9, name: 'Sentence Correction' },
        { id: 10, name: 'Reading Comprehension' },
        { id: 11, name: 'Synonyms & Antonyms' }
      ]
    }
  ],
  companies: ['TCS', 'Wipro', 'Infosys', 'Accenture', 'Amazon', 'Cognizant', 'Capgemini']
};

// -------------------------------------------------------------
// LOCAL STORAGE HELPERS
// -------------------------------------------------------------
function getLocalItem(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

function setLocalItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage quota or error', e);
  }
}

function ensureInitialized() {
  if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
    setLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.TESTS)) {
    setLocalItem(STORAGE_KEYS.TESTS, DEFAULT_TESTS);
  }
  
  // Seed demo student profile ONLY for 'demo-student-id' if absent
  const demoProfileKey = getUserStorageKey('demo-student-id', 'profile');
  if (!localStorage.getItem(demoProfileKey)) {
    setLocalItem(demoProfileKey, {
      id: 'demo-student-id',
      full_name: 'Alex Sharma',
      email: 'student@placementprep.com',
      degree: 'B.Tech - Computer Science & Engineering',
      college: 'National Institute of Technology',
      batch: '2026',
      srn: '',
      target_companies: ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'],
      current_streak: 5,
      longest_streak: 12,
      streak_freezes: 1,
      last_active_date: new Date().toISOString().split('T')[0]
    });
  }

  // Pre-seed demo user into client users registry
  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  if (!registry['student@placementprep.com']) {
    registry['student@placementprep.com'] = {
      id: 'demo-student-id',
      email: 'student@placementprep.com',
      password: 'demo',
      full_name: 'Alex Sharma',
      role: 'STUDENT'
    };
    setLocalItem(STORAGE_KEYS.USERS_REGISTRY, registry);
  }
}

ensureInitialized();

// -------------------------------------------------------------
// 1. DASHBOARD & ANALYTICS (100% Isolated Per Candidate + 15s TTL Cache)
// -------------------------------------------------------------
const dashboardCache = new Map();
const DASHBOARD_CACHE_TTL_MS = 15000;

export function invalidateDashboardCache(userId) {
  if (userId) dashboardCache.delete(userId);
  else dashboardCache.clear();
}

export async function getDashboardData(userId, options = {}) {
  const uid = userId || getActiveUserId();
  const cached = dashboardCache.get(uid);
  if (!options.force && cached && Date.now() - cached.timestamp < DASHBOARD_CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const res = await fetch(`/api/analytics/dashboard?userId=${encodeURIComponent(uid)}`);
    if (res.ok) {
      const data = await res.json();
      dashboardCache.set(uid, { data, timestamp: Date.now() });
      if (data.user) {
        const userProfileKey = getUserStorageKey(uid, 'profile');
        const localProfile = getLocalItem(userProfileKey, {});
        setLocalItem(userProfileKey, { ...localProfile, ...data.user });
      }
      return data;
    }
  } catch (err) {
    // API unreachable, use local isolated candidate storage
  }

  // Fallback to local storage computation
  ensureInitialized();

  let profile = getLocalItem(getUserStorageKey(uid, 'profile'), null);
  if (!profile) {
    const session = getAuthSession();
    if (session && session.id === uid) {
      profile = session;
    } else {
      profile = {
        id: uid,
        full_name: uid === 'demo-student-id' ? 'Alex Sharma' : 'Candidate',
        email: uid === 'demo-student-id' ? 'student@placementprep.com' : '',
        current_streak: 0,
        longest_streak: 0,
        last_active_date: null,
        degree: '',
        college: '',
        batch: '',
        srn: '',
        target_companies: ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'],
        streak_freezes: 1
      };
    }
    setLocalItem(getUserStorageKey(uid, 'profile'), profile);
  }

  const attempts = getLocalItem(getUserStorageKey(uid, 'attempts'), []);
  const activity = getLocalItem(getUserStorageKey(uid, 'activity'), []);

  // For real accounts with 0 attempts and 0 activity, guarantee streak is 0 and not initialized with fake numbers
  if (attempts.length === 0 && activity.length === 0 && uid !== 'demo-student-id') {
    if (profile.current_streak > 0 || profile.last_active_date) {
      profile.current_streak = 0;
      profile.longest_streak = 0;
      profile.last_active_date = null;
      setLocalItem(getUserStorageKey(uid, 'profile'), profile);
    }
  }

  // High-level aggregates calculated strictly from this candidate's submitted tests
  const totalTests = attempts.length;
  const avgAccuracy = totalTests > 0 
    ? Math.round(attempts.reduce((a, c) => a + (c.accuracy_percentage || 0), 0) / totalTests)
    : 0;
  const avgScore = totalTests > 0
    ? parseFloat((attempts.reduce((a, c) => a + (c.total_score || 0), 0) / totalTests).toFixed(1))
    : 0.0;
  const totalTime = attempts.reduce((a, c) => a + (c.total_time_spent_seconds || 0), 0);

  // Today's activity & expired-streak check
  const today = new Date().toISOString().split('T')[0];
  const todayAct = activity.find(a => a.activity_date === today) || { tests_completed: 0, questions_attempted: 0 };
  const streakActiveToday = profile.last_active_date === today && (todayAct.questions_attempted > 0 || todayAct.tests_completed > 0);
  if (profile.current_streak > 0 && profile.last_active_date) {
    const [ly, lm, ld] = String(profile.last_active_date).split('T')[0].split('-').map(Number);
    const [ty, tm, td] = today.split('-').map(Number);
    const diff = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(ly, lm - 1, ld)) / 86400000);
    if (diff > 1) {
      profile.current_streak = 0;
    }
  }

  // Category breakdown dynamically computed from this candidate's responses
  const allAnsweredResponses = [];
  attempts.forEach(att => {
    if (Array.isArray(att.breakdown)) {
      att.breakdown.forEach(r => {
        if (r.selected_option_id) allAnsweredResponses.push(r);
      });
    }
  });

  const categoryBreakdown = TAXONOMY.categories.map(cat => {
    const matching = allAnsweredResponses.filter(r => r.category_name === cat.name);
    const totalAnswered = matching.length;
    const correctCount = matching.filter(r => r.is_correct).length;
    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 1000) / 10 : 0;
    return {
      category_name: cat.name,
      total_answered: totalAnswered,
      correct_count: correctCount,
      accuracy_percentage: accuracy
    };
  });

  // Sub-topic performance dynamically aggregated
  const subTopicMap = new Map();
  allAnsweredResponses.forEach(r => {
    const key = r.sub_topic_name || 'General Aptitude';
    if (!subTopicMap.has(key)) {
      subTopicMap.set(key, {
        sub_topic_name: key,
        category_name: r.category_name || 'Aptitude',
        questions_attempted: 0,
        correct_count: 0
      });
    }
    const item = subTopicMap.get(key);
    item.questions_attempted += 1;
    if (r.is_correct) item.correct_count += 1;
  });

  const subTopicPerformance = Array.from(subTopicMap.values()).map(st => ({
    ...st,
    accuracy_percentage: Math.round((st.correct_count / st.questions_attempted) * 100)
  })).sort((a, b) => b.questions_attempted - a.questions_attempted).slice(0, 6);

  // Target company readiness derived dynamically from question tags
  const targetCompanies = Array.isArray(profile.target_companies) && profile.target_companies.length > 0
    ? profile.target_companies
    : ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'];

  const companyReadiness = targetCompanies.map(comp => {
    const matching = allAnsweredResponses.filter(r => 
      Array.isArray(r.companies) && r.companies.includes(comp)
    );
    const answered = matching.length;
    const correct = matching.filter(r => r.is_correct).length;
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return {
      company_name: comp,
      questions_answered: answered,
      correct_count: correct,
      readiness_percentage: accuracy,
      status: answered === 0 ? 'Not Started' : accuracy >= 75 ? 'Ready' : accuracy >= 60 ? 'Moderate' : 'Needs Practice'
    };
  });

  return {
    user: profile,
    metrics: {
      total_tests: totalTests,
      average_accuracy: avgAccuracy,
      average_score: avgScore,
      total_time_spent_seconds: totalTime
    },
    daily_goal: {
      target_questions: 10,
      completed_questions: todayAct.questions_attempted || 0,
      tests_completed_today: todayAct.tests_completed || 0,
      streak_active_today: streakActiveToday
    },
    category_breakdown: categoryBreakdown,
    sub_topic_performance: subTopicPerformance,
    activity_grid: activity,
    recent_attempts: attempts.slice(0, 8),
    company_readiness: companyReadiness
  };
}

// -------------------------------------------------------------
// 2. MOCK ASSESSMENTS & TEST EXECUTION
// -------------------------------------------------------------
export async function getTests() {
  try {
    const res = await fetch('/api/tests');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setLocalItem(STORAGE_KEYS.TESTS, data);
        return data;
      }
    }
  } catch (err) {
    console.warn('API /api/tests unreachable, using local mock tests:', err.message);
  }

  ensureInitialized();
  return getLocalItem(STORAGE_KEYS.TESTS, DEFAULT_TESTS);
}

export async function createTest(testData) {
  try {
    const res = await fetch('/api/tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testData)
    });
    if (res.ok) {
      const data = await res.json();
      return { success: true, id: data.id };
    }
  } catch (err) {
    console.warn('API /api/tests POST error, using local fallback:', err.message);
  }

  ensureInitialized();
  const tests = getLocalItem(STORAGE_KEYS.TESTS, DEFAULT_TESTS);
  const newTest = {
    id: 'test-custom-' + Date.now(),
    title: testData.title,
    description: testData.description || 'Custom mock assessment created by Administrator.',
    duration_minutes: parseInt(testData.duration_minutes || 15, 10),
    total_marks: parseFloat(testData.total_marks || 10.0),
    positive_marking: parseFloat(testData.positive_marking || 1.0),
    negative_marking: parseFloat(testData.negative_marking || 0.25),
    category_name: 'Custom Mock',
    total_questions: testData.question_ids ? testData.question_ids.length : 5
  };
  tests.unshift(newTest);
  setLocalItem(STORAGE_KEYS.TESTS, tests);
  return { success: true, id: newTest.id };
}

export async function deleteTest(id) {
  try {
    const res = await fetch(`/api/tests/${id}`, { method: 'DELETE' });
    if (res.ok) return { success: true };
  } catch (err) {
    console.warn('API /api/tests DELETE error, using local fallback:', err.message);
  }

  ensureInitialized();
  let tests = getLocalItem(STORAGE_KEYS.TESTS, DEFAULT_TESTS);
  tests = tests.filter(t => t.id !== id);
  setLocalItem(STORAGE_KEYS.TESTS, tests);
  return { success: true };
}

export async function startTestSession(testId, userId) {
  const uid = userId || getActiveUserId();
  try {
    const res = await fetch(`/api/tests/${testId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: uid })
    });
    if (res.ok) {
      const data = await res.json();
      data.user_id = uid;
      return data;
    }
  } catch (err) {
    console.warn('API startTestSession error, using local fallback session:', err.message);
  }

  // Local fallback test session
  ensureInitialized();
  const tests = getLocalItem(STORAGE_KEYS.TESTS, DEFAULT_TESTS);
  const test = tests.find(t => t.id === testId) || tests[0];
  const allQuestions = getLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);

  let selected = allQuestions.slice(0, test.total_questions || 5);
  if (selected.length === 0) selected = DEFAULT_QUESTIONS.slice(0, 5);

  const sanitizedQuestions = selected.map((q, idx) => ({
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
    user_id: uid,
    test_id: test.id,
    title: test.title,
    duration_minutes: test.duration_minutes,
    started_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
    positive_marking: test.positive_marking || 1.0,
    negative_marking: test.negative_marking || 0.25,
    questions: sanitizedQuestions
  };
}

export async function autosaveTestResponses(attemptId, responses, userId) {
  if (!attemptId || attemptId.startsWith('attempt-') || !Array.isArray(responses) || responses.length === 0) {
    return { success: true, saved_count: 0 };
  }
  const uid = userId || getActiveUserId();
  const res = await fetch(`/api/tests/attempt/${encodeURIComponent(attemptId)}/autosave`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ responses, userId: uid }),
  });
  if (!res.ok) {
    throw new Error(`Autosave returned ${res.status}`);
  }
  return res.json();
}

export async function submitTestSession(attemptId, responses, userId) {
  const uid = userId || getActiveUserId();
  invalidateDashboardCache(uid);

  // If attemptId is a backend UUID (not starting with 'attempt-'), submit to backend
  if (!attemptId.startsWith('attempt-')) {
    try {
      const res = await fetch(`/api/tests/attempt/${attemptId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses, userId: uid })
      });
      if (res.ok) {
        const data = await res.json();
        // Also save to user's isolated local attempts
        const attemptsKey = getUserStorageKey(uid, 'attempts');
        const attempts = getLocalItem(attemptsKey, []);
        attempts.unshift(data);
        setLocalItem(attemptsKey, attempts.slice(0, 30));

        if (data.streak) {
          const currentSession = getAuthSession();
          if (currentSession && currentSession.id === uid) {
            setAuthSession({
              ...currentSession,
              current_streak: data.streak.current_streak,
              longest_streak: data.streak.longest_streak,
              last_active_date: data.streak.last_active_date,
            });
          }
          const profileKey = getUserStorageKey(uid, 'profile');
          const profile = getLocalItem(profileKey, null);
          if (profile) {
            setLocalItem(profileKey, { ...profile, ...data.streak });
          }
        }
        return data;
      }
    } catch (err) {
      console.warn('API submit error, evaluating locally:', err.message);
    }
  }

  // Local evaluation
  ensureInitialized();
  const allQuestions = getLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);
  const qMap = new Map(allQuestions.map(q => [q.id, q]));

  let score = 0;
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;
  let totalTime = 0;

  const breakdown = responses.map(r => {
    const q = qMap.get(r.question_id) || DEFAULT_QUESTIONS[0];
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
      difficulty: q.difficulty,
      companies: q.companies || ['TCS']
    };
  });

  const accuracy = (correct + incorrect) > 0 ? Math.round((correct / (correct + incorrect)) * 100) : 0;
  const finalScore = parseFloat(score.toFixed(2));

  const result = {
    attempt_id: attemptId,
    id: attemptId,
    user_id: uid,
    test_title: 'Campus Aptitude Assessment',
    total_score: finalScore,
    score: finalScore,
    accuracy_percentage: accuracy,
    total_time_spent_seconds: totalTime,
    correct_count: correct,
    incorrect_count: incorrect,
    unattempted_count: unattempted,
    total_questions: responses.length,
    status: 'SUBMITTED',
    started_at: new Date(Date.now() - totalTime * 1000).toISOString(),
    submitted_at: new Date().toISOString(),
    breakdown
  };

  const attemptsKey = getUserStorageKey(uid, 'attempts');
  const attempts = getLocalItem(attemptsKey, []);
  attempts.unshift(result);
  setLocalItem(attemptsKey, attempts.slice(0, 30));

  updateStreakAndActivity((correct + incorrect), totalTime, uid);
  return result;
}

export async function getAttemptResults(attemptId, userId) {
  const uid = userId || getActiveUserId();
  try {
    const res = await fetch(`/api/tests/attempt/${attemptId}/results`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API /results unreachable, checking local storage:', err.message);
  }

  ensureInitialized();
  const attempts = getLocalItem(getUserStorageKey(uid, 'attempts'), []);
  const found = attempts.find(a => a.attempt_id === attemptId || a.id === attemptId);
  if (found) return found;

  const demoAttempts = getLocalItem(getUserStorageKey('demo-student-id', 'attempts'), []);
  return demoAttempts.find(a => a.attempt_id === attemptId || a.id === attemptId) || attempts[0];
}

// -------------------------------------------------------------
// 3. STREAK ENGINE & DAILY ACTIVITY (Isolated Per Candidate)
// -------------------------------------------------------------
function updateStreakAndActivity(questionsSolved, timeSpent, userId) {
  const uid = userId || getActiveUserId();
  const today = new Date().toISOString().split('T')[0];
  const profileKey = getUserStorageKey(uid, 'profile');
  const activityKey = getUserStorageKey(uid, 'activity');

  const profile = getLocalItem(profileKey, { id: uid });
  const activityList = getLocalItem(activityKey, []);

  const todayIdx = activityList.findIndex(a => a.activity_date === today);
  if (todayIdx >= 0) {
    activityList[todayIdx].tests_completed += 1;
    activityList[todayIdx].questions_attempted += questionsSolved;
    activityList[todayIdx].total_time_spent_seconds += timeSpent;
  } else {
    activityList.push({
      activity_date: today,
      tests_completed: 1,
      questions_attempted: questionsSolved,
      total_time_spent_seconds: timeSpent
    });
  }
  setLocalItem(activityKey, activityList);

  const lastActive = profile.last_active_date;
  let newStreak = profile.current_streak || 0;

  if (lastActive === today) {
    if (newStreak <= 0) newStreak = 1;
  } else if (lastActive) {
    const [ly, lm, ld] = String(lastActive).split('T')[0].split('-').map(Number);
    const [ty, tm, td] = today.split('-').map(Number);
    const diffDays = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(ly, lm - 1, ld)) / 86400000);
    if (diffDays === 1) {
      newStreak += 1;
    } else if (diffDays > 1) {
      newStreak = 1;
    } else {
      newStreak = Math.max(1, newStreak);
    }
  } else {
    newStreak = 1;
  }

  profile.current_streak = newStreak;
  profile.longest_streak = Math.max(newStreak, profile.longest_streak || 0);
  profile.last_active_date = today;
  setLocalItem(profileKey, profile);

  // If currently active in session, update session representation
  const currentSession = getAuthSession();
  if (currentSession && currentSession.id === uid) {
    setAuthSession({ 
      ...currentSession, 
      current_streak: newStreak, 
      longest_streak: profile.longest_streak, 
      last_active_date: today 
    });
  }
}

// -------------------------------------------------------------
// 4. QUESTIONS MANAGEMENT & REPOSITORY
// -------------------------------------------------------------
export async function getQuestions(filters = {}) {
  try {
    let url = '/api/questions?';
    if (filters.categoryId) url += `categoryId=${encodeURIComponent(filters.categoryId)}&`;
    if (filters.difficulty) url += `difficulty=${encodeURIComponent(filters.difficulty)}&`;
    if (filters.search) url += `search=${encodeURIComponent(filters.search)}&`;

    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('API /api/questions unreachable, using local fallback:', err.message);
  }

  ensureInitialized();
  let list = getLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);

  if (filters.categoryId) {
    const catId = parseInt(filters.categoryId, 10);
    list = list.filter(q => q.category_id === catId);
  }
  if (filters.difficulty) {
    const diff = parseInt(filters.difficulty, 10);
    list = list.filter(q => q.difficulty === diff);
  }
  if (filters.search) {
    const s = filters.search.toLowerCase();
    list = list.filter(q => 
      q.prompt.toLowerCase().includes(s) || 
      q.sub_topic_name?.toLowerCase().includes(s)
    );
  }

  return list;
}

export async function createQuestion(newQ) {
  try {
    const res = await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newQ)
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('API createQuestion error, saving locally:', err.message);
  }

  ensureInitialized();
  const list = getLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);

  let catName = 'Quantitative Aptitude';
  let catId = 1;
  for (const cat of TAXONOMY.categories) {
    const match = cat.subTopics.find(st => st.id === parseInt(newQ.sub_topic_id, 10));
    if (match) {
      catName = cat.name;
      catId = cat.id;
      break;
    }
  }

  const questionItem = {
    id: 'q-' + Date.now(),
    category_id: catId,
    category_name: catName,
    sub_topic_name: newQ.sub_topic_name || 'General Aptitude',
    prompt: newQ.prompt,
    difficulty: parseInt(newQ.difficulty || 1, 10),
    options: newQ.options,
    correct_option_id: newQ.correct_option_id,
    explanation: newQ.explanation,
    companies: newQ.companies || ['TCS']
  };

  list.unshift(questionItem);
  setLocalItem(STORAGE_KEYS.QUESTIONS, list);
  return questionItem;
}

export async function updateQuestion(id, updatedQ) {
  try {
    const res = await fetch(`/api/questions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedQ)
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('API updateQuestion error, updating locally:', err.message);
  }

  ensureInitialized();
  let list = getLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);
  list = list.map(q => (q.id === id ? { ...q, ...updatedQ } : q));
  setLocalItem(STORAGE_KEYS.QUESTIONS, list);
  return { success: true };
}

export async function deleteQuestion(id) {
  try {
    const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('API deleteQuestion error, deleting locally:', err.message);
  }

  ensureInitialized();
  let list = getLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);
  list = list.filter(q => q.id !== id);
  setLocalItem(STORAGE_KEYS.QUESTIONS, list);
  return { success: true };
}

export async function bulkUploadQuestions(fileOrItems) {
  if (fileOrItems instanceof FormData) {
    const res = await fetch('/api/questions/bulk-upload', {
      method: 'POST',
      body: fileOrItems
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Bulk upload failed');
    }
    return await res.json();
  }

  // Array items upload fallback
  ensureInitialized();
  const existing = getLocalItem(STORAGE_KEYS.QUESTIONS, DEFAULT_QUESTIONS);
  const formatted = fileOrItems.map((item, idx) => ({
    id: 'q-bulk-' + Date.now() + '-' + idx,
    category_id: item.category_id || 1,
    category_name: item.category_name || 'Quantitative Aptitude',
    sub_topic_name: item.sub_topic_name || item.subTopic || 'Time & Work',
    prompt: item.prompt,
    difficulty: parseInt(item.difficulty || 1, 10),
    options: item.options || [
      { id: 'A', text: item.optionA || 'Option A' },
      { id: 'B', text: item.optionB || 'Option B' },
      { id: 'C', text: item.optionC || 'Option C' },
      { id: 'D', text: item.optionD || 'Option D' }
    ],
    correct_option_id: (item.correct_option_id || item.correctOption || 'A').toUpperCase().trim(),
    explanation: item.explanation || 'Step-by-step solution.',
    companies: Array.isArray(item.companies) ? item.companies : (item.companyTags ? item.companyTags.split(';') : ['TCS'])
  }));

  setLocalItem(STORAGE_KEYS.QUESTIONS, [...formatted, ...existing]);
  return { success: true, count: formatted.length, message: `Successfully added ${formatted.length} questions!` };
}

// -------------------------------------------------------------
// 5. PROFILE & ACCOUNT MANAGEMENT
// -------------------------------------------------------------
export async function getUserProfile(userId) {
  const uid = userId || getActiveUserId();
  try {
    const res = await fetch(`/api/user/profile?userId=${encodeURIComponent(uid)}`);
    if (res.ok) {
      const data = await res.json();
      setLocalItem(getUserStorageKey(uid, 'profile'), data);
      return data;
    }
  } catch (err) {
    console.warn('API /api/user/profile unreachable, using local profile:', err.message);
  }

  ensureInitialized();
  return getLocalItem(getUserStorageKey(uid, 'profile'), {
    id: uid,
    full_name: 'Candidate',
    email: '',
    degree: '',
    college: '',
    batch: '',
    srn: '',
    target_companies: ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'],
    current_streak: 0,
    longest_streak: 0,
    streak_freezes: 1,
    last_active_date: null
  });
}

export async function updateUserProfile(profileData, userId) {
  const uid = userId || getActiveUserId();
  try {
    const res = await fetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...profileData, userId: uid })
    });
    if (res.ok) {
      const data = await res.json();
      const current = getLocalItem(getUserStorageKey(uid, 'profile'), {});
      const merged = { ...current, ...data.user };
      setLocalItem(getUserStorageKey(uid, 'profile'), merged);
      if (getActiveUserId() === uid) {
        setAuthSession({ ...getAuthSession(), ...merged });
      }
      return merged;
    }
  } catch (err) {
    console.warn('API /api/user/profile PUT error, updating locally:', err.message);
  }

  ensureInitialized();
  const current = getLocalItem(getUserStorageKey(uid, 'profile'), {});
  const merged = { ...current, ...profileData, id: uid };
  setLocalItem(getUserStorageKey(uid, 'profile'), merged);

  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  if (merged.email && registry[merged.email]) {
    registry[merged.email] = { ...registry[merged.email], ...merged };
    setLocalItem(STORAGE_KEYS.USERS_REGISTRY, registry);
  }

  if (getActiveUserId() === uid) {
    setAuthSession({ ...getAuthSession(), ...merged });
  }

  return merged;
}

export async function resetAccountProgress(userId) {
  const uid = userId || getActiveUserId();
  try {
    const res = await fetch('/api/user/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: uid })
    });
    if (res.ok) {
      localStorage.removeItem(getUserStorageKey(uid, 'attempts'));
      localStorage.removeItem(getUserStorageKey(uid, 'activity'));
      const profile = getLocalItem(getUserStorageKey(uid, 'profile'), {});
      profile.current_streak = 0;
      profile.longest_streak = 0;
      profile.last_active_date = null;
      setLocalItem(getUserStorageKey(uid, 'profile'), profile);
      if (getActiveUserId() === uid) {
        setAuthSession({ ...getAuthSession(), current_streak: 0, longest_streak: 0, last_active_date: null });
      }
      return { success: true };
    }
  } catch (err) {
    console.warn('API /api/user/reset error, resetting locally:', err.message);
  }

  localStorage.removeItem(getUserStorageKey(uid, 'attempts'));
  localStorage.removeItem(getUserStorageKey(uid, 'activity'));
  const profile = getLocalItem(getUserStorageKey(uid, 'profile'), {});
  profile.current_streak = 0;
  profile.longest_streak = 0;
  profile.last_active_date = null;
  setLocalItem(getUserStorageKey(uid, 'profile'), profile);
  if (getActiveUserId() === uid) {
    setAuthSession({ ...getAuthSession(), current_streak: 0, longest_streak: 0, last_active_date: null });
  }
  return { success: true };
}

export async function freezeStreak(userId) {
  const uid = userId || getActiveUserId();
  try {
    const res = await fetch('/api/user/streak/freeze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: uid })
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Streak freeze API error:', err.message);
  }

  const profileKey = getUserStorageKey(uid, 'profile');
  const profile = getLocalItem(profileKey, {});
  if ((profile.streak_freezes || 0) > 0) {
    profile.streak_freezes -= 1;
    profile.last_active_date = new Date().toISOString().split('T')[0];
    setLocalItem(profileKey, profile);
    return { success: true, message: 'Streak protection activated for today!' };
  }
  throw new Error('No streak protection tokens available');
}

// -------------------------------------------------------------
// 6. CANDIDATE AUTHENTICATION & MULTI-TENANT SESSION MANAGEMENT
// -------------------------------------------------------------
export function getAuthSession() {
  return getLocalItem(STORAGE_KEYS.AUTH, null);
}

export function setAuthSession(session) {
  setLocalItem(STORAGE_KEYS.AUTH, session);
}

export function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.AUTH);
}

export async function signupUser({ full_name, email, password }) {
  try {
    const res = await fetch('/api/user/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, email, password })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        setAuthSession(data.user);
        setLocalItem(getUserStorageKey(data.user.id, 'profile'), data.user);
        setLocalItem(getUserStorageKey(data.user.id, 'attempts'), []);
        setLocalItem(getUserStorageKey(data.user.id, 'activity'), []);
      }
      return data;
    } else {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create account');
    }
  } catch (err) {
    if (err.message && err.message.includes('already exists')) {
      throw err;
    }
    console.warn('API signup unreachable or error, creating client session:', err.message);
  }

  // Client-side fallback session
  ensureInitialized();
  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  const cleanEmail = email.trim().toLowerCase();

  if (registry[cleanEmail]) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  const newId = 'user-' + Date.now();
  const session = {
    id: newId,
    email: cleanEmail,
    password: password || '',
    full_name: full_name.trim(),
    role: 'STUDENT',
    current_streak: 0,
    longest_streak: 0,
    degree: '',
    college: '',
    batch: '',
    srn: '',
    target_companies: ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'],
    streak_freezes: 1,
    last_active_date: null,
    created_at: new Date().toISOString()
  };

  registry[cleanEmail] = session;
  setLocalItem(STORAGE_KEYS.USERS_REGISTRY, registry);

  setAuthSession(session);
  setLocalItem(getUserStorageKey(newId, 'profile'), session);
  setLocalItem(getUserStorageKey(newId, 'attempts'), []);
  setLocalItem(getUserStorageKey(newId, 'activity'), []);

  return { success: true, message: 'Account created successfully!', user: session };
}

export async function loginUser({ email, password }) {
  try {
    const res = await fetch('/api/user/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        setAuthSession(data.user);
        const userProfileKey = getUserStorageKey(data.user.id, 'profile');
        const currentProfile = getLocalItem(userProfileKey, {});
        setLocalItem(userProfileKey, { ...currentProfile, ...data.user });
      }
      return data;
    } else {
      const err = await res.json();
      throw new Error(err.error || 'Invalid credentials');
    }
  } catch (err) {
    if (err.message && (err.message.includes('Invalid') || err.message.includes('No account') || err.message.includes('password'))) {
      throw err;
    }
    console.warn('API login error, verifying local fallback:', err.message);
  }

  // Client-side fallback login
  ensureInitialized();
  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  const cleanEmail = email.trim().toLowerCase();
  const storedUser = registry[cleanEmail];

  if (storedUser) {
    if (storedUser.password && password && storedUser.password !== password) {
      throw new Error('Invalid password. Please check your credentials or reset your password.');
    }
    const userProfileKey = getUserStorageKey(storedUser.id, 'profile');
    const profile = getLocalItem(userProfileKey, storedUser);
    setAuthSession(profile);
    return { success: true, message: 'Signed in successfully!', user: profile };
  }

  if (cleanEmail === 'student@placementprep.com' || cleanEmail === 'student@aptitudetraining.com') {
    const demoProfile = getLocalItem(getUserStorageKey('demo-student-id', 'profile'), {});
    setAuthSession(demoProfile);
    return { success: true, message: 'Signed in as Demo Student!', user: demoProfile };
  }

  // Auto-provision fresh account
  const newId = 'user-' + Date.now();
  const newUser = {
    id: newId,
    email: cleanEmail,
    password: password || '',
    full_name: cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    role: 'STUDENT',
    current_streak: 0,
    longest_streak: 0,
    degree: '',
    college: '',
    batch: '',
    srn: '',
    target_companies: ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'],
    streak_freezes: 1,
    last_active_date: null
  };
  registry[cleanEmail] = newUser;
  setLocalItem(STORAGE_KEYS.USERS_REGISTRY, registry);
  setLocalItem(getUserStorageKey(newId, 'profile'), newUser);
  setLocalItem(getUserStorageKey(newId, 'attempts'), []);
  setLocalItem(getUserStorageKey(newId, 'activity'), []);
  setAuthSession(newUser);
  return { success: true, message: 'Signed in successfully!', user: newUser };
}

export async function loginWithGoogle(googleData = {}) {
  const payload = {
    name: googleData.name || 'Campus Student',
    email: (googleData.email || 'student.campus@gmail.com').toLowerCase().trim(),
    googleId: googleData.googleId || 'g-' + Date.now()
  };

  try {
    const res = await fetch('/api/user/google-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        setAuthSession(data.user);
        const userProfileKey = getUserStorageKey(data.user.id, 'profile');
        const currentProfile = getLocalItem(userProfileKey, {});
        setLocalItem(userProfileKey, { ...currentProfile, ...data.user });
      }
      return data;
    }
  } catch (err) {
    console.warn('API Google auth error, using client session:', err.message);
  }

  ensureInitialized();
  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  let user = registry[payload.email];

  if (!user) {
    const newId = 'google-' + Date.now();
    user = {
      id: newId,
      email: payload.email,
      full_name: payload.name,
      role: 'STUDENT',
      current_streak: 0,
      longest_streak: 0,
      degree: '',
      college: '',
      batch: '',
      srn: '',
      target_companies: ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'],
      streak_freezes: 1,
      last_active_date: null
    };
    registry[payload.email] = user;
    setLocalItem(STORAGE_KEYS.USERS_REGISTRY, registry);
    setLocalItem(getUserStorageKey(newId, 'profile'), user);
    setLocalItem(getUserStorageKey(newId, 'attempts'), []);
    setLocalItem(getUserStorageKey(newId, 'activity'), []);
  }

  const profile = getLocalItem(getUserStorageKey(user.id, 'profile'), user);
  setAuthSession(profile);
  return { success: true, message: 'Signed in with Google!', user: profile };
}

export async function forgotPassword(email) {
  try {
    const res = await fetch('/api/user/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API forgot-password unreachable, using client feedback:', err.message);
  }

  return {
    success: true,
    message: `A password reset link and verification token have been sent to ${email}.`
  };
}

export async function loginAdmin({ username, password }) {
  const cleanUser = (username || '').trim().toLowerCase();
  if (cleanUser !== 'admin' || password !== 'admin123') {
    throw new Error('Invalid admin username or password.');
  }

  const adminSession = {
    id: 'admin',
    username: 'admin',
    full_name: 'Administrator',
    email: 'admin@kaurahub.local',
    role: 'admin',
    current_streak: 0,
    longest_streak: 0
  };

  setAuthSession(adminSession);
  return {
    success: true,
    message: 'Signed in as Administrator.',
    user: adminSession
  };
}

// -------------------------------------------------------------
// 7. ADMIN USER MANAGEMENT (Progress, Terminate, Delete)
// -------------------------------------------------------------
export async function adminGetUsers() {
  try {
    const res = await fetch('/api/user/admin/list');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.users)) {
        return data.users;
      }
    }
  } catch (err) {
    console.warn('API adminGetUsers unreachable, using local fallback:', err.message);
  }

  ensureInitialized();
  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  const list = Object.values(registry).map((u) => {
    const attempts = getLocalItem(getUserStorageKey(u.id, 'attempts'), []);
    const submitted = attempts.filter((a) => a.status === 'SUBMITTED');
    const totalTests = submitted.length;
    const avgAcc = totalTests
      ? Number(
          (
            submitted.reduce((acc, a) => acc + (a.accuracy_percentage || 0), 0) /
            totalTests
          ).toFixed(1)
        )
      : 0;
    const avgScore = totalTests
      ? Number(
          (submitted.reduce((acc, a) => acc + (a.score || 0), 0) / totalTests).toFixed(2)
        )
      : 0;
    return {
      ...u,
      status: u.status || 'active',
      total_tests: totalTests,
      average_accuracy: avgAcc,
      average_score: avgScore
    };
  });
  return list;
}

export async function adminTerminateUser(userId, nextStatus = 'terminated') {
  try {
    const res = await fetch(`/api/user/admin/${encodeURIComponent(userId)}/terminate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API adminTerminateUser unreachable, updating local:', err.message);
  }

  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  for (const key of Object.keys(registry)) {
    if (registry[key].id === userId) {
      registry[key].status = nextStatus;
    }
  }
  setLocalItem(STORAGE_KEYS.USERS_REGISTRY, registry);

  const profileKey = getUserStorageKey(userId, 'profile');
  const profile = getLocalItem(profileKey, null);
  if (profile) {
    profile.status = nextStatus;
    setLocalItem(profileKey, profile);
  }

  return { success: true, id: userId, status: nextStatus };
}

export async function adminDeleteUser(userId) {
  try {
    const res = await fetch(`/api/user/admin/${encodeURIComponent(userId)}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API adminDeleteUser unreachable, deleting locally:', err.message);
  }

  const registry = getLocalItem(STORAGE_KEYS.USERS_REGISTRY, {});
  for (const key of Object.keys(registry)) {
    if (registry[key].id === userId) {
      delete registry[key];
    }
  }
  setLocalItem(STORAGE_KEYS.USERS_REGISTRY, registry);
  localStorage.removeItem(getUserStorageKey(userId, 'profile'));
  localStorage.removeItem(getUserStorageKey(userId, 'attempts'));
  localStorage.removeItem(getUserStorageKey(userId, 'activity'));

  return { success: true, deletedId: userId };
}
