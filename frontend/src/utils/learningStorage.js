// Per-user learning state (lessons, bookmarks, mistakes queue, study plan, reports, doubts)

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

export function getLessonState(userId) {
  return safeRead(userKey(userId, 'lessons'), {});
}

export function updateLessonState(userId, lessonId, patch) {
  const all = getLessonState(userId);
  all[lessonId] = { ...(all[lessonId] || {}), ...patch, updatedAt: new Date().toISOString() };
  safeWrite(userKey(userId, 'lessons'), all);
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
  return next;
}

export function resolveMistakeQuestion(userId, questionId) {
  const list = getMistakesQueue(userId);
  const next = list.filter((q) => q.id !== questionId);
  safeWrite(userKey(userId, 'mistakes'), next);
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
  return next;
}
