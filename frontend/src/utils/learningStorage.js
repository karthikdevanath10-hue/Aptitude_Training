// Per-user learning state (lessons, bookmarks, mistakes queue, study plan, reports, doubts)
// Automatically mirrors to the backend database (Supabase / SQLite) keyed by user_id
// so logging out/in or switching devices never loses a user's work.

const syncTimers = new Map();

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function userKey(userId, suffix) {
  const uid = userId || 'guest';
  return `aptitudex_u_${uid}_${suffix}`;
}

function collectUserLearningState(userId) {
  return {
    lessons: safeRead(userKey(userId, 'lessons'), {}),
    formulas: safeRead(userKey(userId, 'formulas'), []),
    q_bookmarks: safeRead(userKey(userId, 'q_bookmarks'), []),
    mistakes: safeRead(userKey(userId, 'mistakes'), []),
    study_plan: safeRead(userKey(userId, 'study_plan'), {
      goalType: 'Campus Placement',
      targetCompany: 'TCS NQT',
      targetDate: '',
      dailyQuestions: 10,
      completedTasks: [],
    }),
    doubts: safeRead(userKey(userId, 'doubts'), []),
  };
}

function scheduleCloudSync(userId) {
  if (!userId || userId === 'guest') return;
  const existing = syncTimers.get(userId);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(async () => {
    syncTimers.delete(userId);
    try {
      const payload = collectUserLearningState(userId);
      await fetch(`/api/user/${encodeURIComponent(userId)}/learning-state`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state_data: payload }),
      });
    } catch {
      // keep localStorage copy safely even when offline
    }
  }, 450);

  syncTimers.set(userId, timer);
}

/**
 * Pull the authenticated user's saved learning state from the database
 * and hydrate localStorage so their work follows their Gmail login everywhere.
 */
export async function hydrateUserLearningState(userId) {
  if (!userId || userId === 'guest') return null;
  try {
    const res = await fetch(`/api/user/${encodeURIComponent(userId)}/learning-state`);
    if (!res.ok) return null;
    const json = await res.json();
    const remote = json?.state_data;
    if (!remote || typeof remote !== 'object') return null;

    if (remote.lessons && typeof remote.lessons === 'object') {
      safeWrite(userKey(userId, 'lessons'), remote.lessons);
    }
    if (Array.isArray(remote.formulas)) {
      safeWrite(userKey(userId, 'formulas'), remote.formulas);
    }
    if (Array.isArray(remote.q_bookmarks)) {
      safeWrite(userKey(userId, 'q_bookmarks'), remote.q_bookmarks);
    }
    if (Array.isArray(remote.mistakes)) {
      safeWrite(userKey(userId, 'mistakes'), remote.mistakes);
    }
    if (remote.study_plan && typeof remote.study_plan === 'object') {
      safeWrite(userKey(userId, 'study_plan'), remote.study_plan);
    }
    if (Array.isArray(remote.doubts)) {
      safeWrite(userKey(userId, 'doubts'), remote.doubts);
    }
    return remote;
  } catch {
    return null;
  }
}

export function getLessonState(userId) {
  return safeRead(userKey(userId, 'lessons'), {});
}

export function updateLessonState(userId, lessonId, patch) {
  const all = getLessonState(userId);
  all[lessonId] = { ...(all[lessonId] || {}), ...patch, updatedAt: new Date().toISOString() };
  safeWrite(userKey(userId, 'lessons'), all);
  scheduleCloudSync(userId);
  return all;
}

export function getBookmarkedFormulas(userId) {
  return safeRead(userKey(userId, 'formulas'), []);
}

export function toggleFormulaBookmark(userId, formulaId) {
  const list = getBookmarkedFormulas(userId);
  const next = list.includes(formulaId)
    ? list.filter((id) => id !== formulaId)
    : [...list, formulaId];
  safeWrite(userKey(userId, 'formulas'), next);
  scheduleCloudSync(userId);
  return next;
}

export function getBookmarkedQuestions(userId) {
  return safeRead(userKey(userId, 'q_bookmarks'), []);
}

export function toggleQuestionBookmark(userId, question) {
  const list = getBookmarkedQuestions(userId);
  const exists = list.some((q) => q.id === question.id);
  const next = exists
    ? list.filter((q) => q.id !== question.id)
    : [{ ...question, bookmarkedAt: new Date().toISOString() }, ...list];
  safeWrite(userKey(userId, 'q_bookmarks'), next);
  scheduleCloudSync(userId);
  return next;
}

export function getMistakesQueue(userId) {
  return safeRead(userKey(userId, 'mistakes'), []);
}

export function addMistakeQuestion(userId, question) {
  if (!question?.id) return getMistakesQueue(userId);
  const list = getMistakesQueue(userId);
  if (list.some((q) => q.id === question.id)) return list;
  const next = [{ ...question, addedAt: new Date().toISOString() }, ...list];
  safeWrite(userKey(userId, 'mistakes'), next);
  scheduleCloudSync(userId);
  return next;
}

export function resolveMistakeQuestion(userId, questionId) {
  const list = getMistakesQueue(userId);
  const next = list.filter((q) => q.id !== questionId);
  safeWrite(userKey(userId, 'mistakes'), next);
  scheduleCloudSync(userId);
  return next;
}

export function getStudyPlan(userId) {
  return safeRead(userKey(userId, 'study_plan'), {
    goalType: 'Campus Placement',
    targetCompany: 'TCS NQT',
    targetDate: '',
    dailyQuestions: 10,
    completedTasks: [],
  });
}

export function saveStudyPlan(userId, plan) {
  safeWrite(userKey(userId, 'study_plan'), plan);
  scheduleCloudSync(userId);
  return plan;
}

export function getReportedQuestions() {
  return safeRead('aptitudex_reported_questions', []);
}

export function reportQuestion(question, reason, userId) {
  const list = getReportedQuestions();
  const entry = {
    id: `rep-${Date.now()}`,
    questionId: question.id,
    prompt: question.prompt,
    reason: reason || 'Incorrect answer or unclear wording',
    reportedBy: userId || 'guest',
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...list];
  safeWrite('aptitudex_reported_questions', next);
  return next;
}

export function resolveReportedQuestion(reportId) {
  const list = getReportedQuestions();
  const next = list.map((r) => (r.id === reportId ? { ...r, status: 'resolved' } : r));
  safeWrite('aptitudex_reported_questions', next);
  return next;
}

export function getDoubtsList(userId) {
  return safeRead(userKey(userId, 'doubts'), []);
}

export function addDoubtEntry(userId, doubt) {
  const list = getDoubtsList(userId);
  const entry = {
    id: `doubt-${Date.now()}`,
    topic: doubt.topic || 'General Aptitude',
    question: doubt.question,
    aiAnswer: doubt.aiAnswer || '',
    status: doubt.aiAnswer ? 'answered' : 'open',
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...list];
  safeWrite(userKey(userId, 'doubts'), next);
  scheduleCloudSync(userId);
  return next;
}
