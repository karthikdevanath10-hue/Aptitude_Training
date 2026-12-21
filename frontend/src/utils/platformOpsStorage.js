// Client-side platform operations storage for Admin CMS, TPO/Cohort, Audit Logs,
// Support Tickets, Announcements, Maintenance Banner, Accessibility & Cookie Consent.

const KEYS = {
  AUDIT_LOGS: 'aptitudex_ops_audit_logs',
  ANNOUNCEMENTS: 'aptitudex_ops_announcements',
  MAINTENANCE: 'aptitudex_ops_maintenance',
  TICKETS: 'aptitudex_ops_support_tickets',
  SUBJECTS: 'aptitudex_ops_subjects',
  MATERIALS: 'aptitudex_ops_materials',
  QUESTION_META: 'aptitudex_ops_question_meta',
  BATCHES: 'aptitudex_ops_batches',
  A11Y: 'aptitudex_a11y_prefs',
  COOKIE: 'aptitudex_cookie_consent',
};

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
    // ignore storage quota errors
  }
}

// --- Audit Logs ---
export function getAuditLogs() {
  return safeRead(KEYS.AUDIT_LOGS, []);
}

export function logAdminAction(action, details = '', actor = 'admin') {
  const logs = getAuditLogs();
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor,
    action,
    details,
    timestamp: new Date().toISOString(),
  };
  const next = [entry, ...logs].slice(0, 150);
  safeWrite(KEYS.AUDIT_LOGS, next);
  return next;
}

export function clearAuditLogs() {
  safeWrite(KEYS.AUDIT_LOGS, []);
  return [];
}

// --- Announcements (also surfaced in Navbar notifications bell) ---
export function getAnnouncements() {
  return safeRead(KEYS.ANNOUNCEMENTS, [
    {
      id: 'ann-welcome',
      title: 'Welcome to AptitudeX',
      message: 'Explore Learn Hub simulators, Practice modes, and +1/-0.25 CBT Mock Exams.',
      audience: 'All Students',
      createdAt: new Date().toISOString(),
    },
  ]);
}

export function addAnnouncement({ title, message, audience = 'All Students' }) {
  const list = getAnnouncements();
  const entry = {
    id: `ann-${Date.now()}`,
    title: title.trim(),
    message: message.trim(),
    audience,
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...list];
  safeWrite(KEYS.ANNOUNCEMENTS, next);
  logAdminAction('Published Announcement', `${title} (${audience})`);
  return next;
}

export function deleteAnnouncement(id) {
  const next = getAnnouncements().filter((a) => a.id !== id);
  safeWrite(KEYS.ANNOUNCEMENTS, next);
  logAdminAction('Deleted Announcement', id);
  return next;
}

// --- Maintenance Banner ---
export function getMaintenanceBanner() {
  return safeRead(KEYS.MAINTENANCE, { enabled: false, message: '' });
}

export function saveMaintenanceBanner(config) {
  safeWrite(KEYS.MAINTENANCE, config);
  logAdminAction(
    config.enabled ? 'Enabled Maintenance Banner' : 'Disabled Maintenance Banner',
    config.message || ''
  );
  return config;
}

// --- Support Tickets & Feedback ---
export function getSupportTickets() {
  return safeRead(KEYS.TICKETS, []);
}

export function submitSupportTicket({ name, email, category, message, userId }) {
  const list = getSupportTickets();
  const entry = {
    id: `tkt-${Date.now()}`,
    name: name || 'Student',
    email: email || 'anonymous',
    userId: userId || 'guest',
    category: category || 'Feedback',
    message: message.trim(),
    status: 'open',
    reply: '',
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...list];
  safeWrite(KEYS.TICKETS, next);
  return next;
}

export function updateSupportTicket(id, patch) {
  const next = getSupportTickets().map((t) =>
    t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
  );
  safeWrite(KEYS.TICKETS, next);
  logAdminAction('Updated Support Ticket', `${id} → ${patch.status || 'replied'}`);
  return next;
}

// --- Custom Subject & Topic Taxonomy ---
const DEFAULT_SUBJECTS = [
  {
    id: 'subj-quant',
    name: 'Quantitative Aptitude',
    description: 'Numbers, percentages, profit & loss, time & work, speed & probability.',
    prerequisite: 'Basic arithmetic',
    sequence: 1,
    active: true,
    topics: ['Number System', 'Percentages', 'Profit & Loss', 'Time & Work', 'Speed & Distance', 'Probability'],
  },
  {
    id: 'subj-logical',
    name: 'Logical Reasoning',
    description: 'Number series, coding-decoding, blood relations, syllogisms & seating.',
    prerequisite: 'None',
    sequence: 2,
    active: true,
    topics: ['Number Series', 'Syllogisms', 'Blood Relations', 'Seating Arrangements', 'Direction Sense'],
  },
  {
    id: 'subj-verbal',
    name: 'Verbal Ability',
    description: 'Grammar, comprehension, vocabulary, error spotting & para jumbles.',
    prerequisite: 'Basic English reading',
    sequence: 3,
    active: true,
    topics: ['Grammar', 'Reading Comprehension', 'Synonyms & Antonyms', 'Para Jumbles', 'Error Spotting'],
  },
  {
    id: 'subj-di',
    name: 'Data Interpretation',
    description: 'Tables, pie charts, bar/line graphs, and caselet percentage analysis.',
    prerequisite: 'Percentages & Ratios',
    sequence: 4,
    active: true,
    topics: ['Tables', 'Pie Charts', 'Bar Graphs', 'Line Graphs', 'Caselets'],
  },
  {
    id: 'subj-nonverbal',
    name: 'Non-Verbal Reasoning',
    description: 'Mirror/water images, cubes & dice, paper folding, and figure series.',
    prerequisite: 'None',
    sequence: 5,
    active: true,
    topics: ['Mirror Images', 'Cubes & Dice', 'Figure Series', 'Spatial Reasoning'],
  },
];

export function getCustomSubjects() {
  return safeRead(KEYS.SUBJECTS, DEFAULT_SUBJECTS);
}

export function saveCustomSubjects(subjects) {
  safeWrite(KEYS.SUBJECTS, subjects);
  return subjects;
}

// --- Custom Study Materials (Notes / PDFs / Video Links / Formulas) ---
export function getCustomMaterials() {
  return safeRead(KEYS.MATERIALS, [
    {
      id: 'mat-1',
      title: 'Percentage to Fraction Quick Sheet',
      subject: 'Quantitative Aptitude',
      type: 'Formula PDF',
      url: '',
      status: 'published',
      summary: 'High-speed conversions from 1/2 to 1/16 for DI and Profit & Loss.',
      language: 'English',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'mat-2',
      title: 'Time & Work LCM Method Walkthrough',
      subject: 'Quantitative Aptitude',
      type: 'Video Lesson',
      url: '',
      status: 'published',
      summary: 'Solve combined work and pipes questions in under 30 seconds.',
      language: 'English',
      updatedAt: new Date().toISOString(),
    },
  ]);
}

export function saveCustomMaterials(materials) {
  safeWrite(KEYS.MATERIALS, materials);
  return materials;
}

// --- Question Quality & Workflow Metadata ---
export function getQuestionMetaMap() {
  return safeRead(KEYS.QUESTION_META, {});
}

export function setQuestionMeta(questionId, metaPatch) {
  const map = getQuestionMetaMap();
  map[questionId] = {
    status: 'published',
    author: 'Admin',
    ...(map[questionId] || {}),
    ...metaPatch,
    lastReviewed: new Date().toISOString(),
  };
  safeWrite(KEYS.QUESTION_META, map);
  return map;
}

// --- Institution / TPO Batches ---
export function getBatches() {
  return safeRead(KEYS.BATCHES, [
    {
      id: 'batch-2026-cse',
      name: '2026 Placement Cohort — CSE',
      institution: 'KauraHub Partner College',
      targetCompany: 'TCS NQT',
      assignedTest: 'Campus Placement Full Mock',
      notes: 'Focus on Quantitative speed & Logical accuracy above 70%.',
      createdAt: new Date().toISOString(),
    },
  ]);
}

export function saveBatches(batches) {
  safeWrite(KEYS.BATCHES, batches);
  return batches;
}

// --- Accessibility Preferences ---
const DEFAULT_A11Y = {
  fontSize: 'md', // 'sm' | 'md' | 'lg'
  highContrast: false,
  reducedMotion: false,
  dyslexiaMode: false,
};

export function getA11yPrefs() {
  return { ...DEFAULT_A11Y, ...safeRead(KEYS.A11Y, DEFAULT_A11Y) };
}

export function applyA11yPrefs(prefs) {
  const root = document.documentElement;
  root.classList.remove('a11y-font-sm', 'a11y-font-lg', 'a11y-contrast', 'a11y-reduced-motion', 'a11y-dyslexia');
  if (prefs.fontSize === 'sm') root.classList.add('a11y-font-sm');
  if (prefs.fontSize === 'lg') root.classList.add('a11y-font-lg');
  if (prefs.highContrast) root.classList.add('a11y-contrast');
  if (prefs.reducedMotion) root.classList.add('a11y-reduced-motion');
  if (prefs.dyslexiaMode) root.classList.add('a11y-dyslexia');
}

export function saveA11yPrefs(prefs) {
  safeWrite(KEYS.A11Y, prefs);
  applyA11yPrefs(prefs);
  return prefs;
}

// --- Cookie Consent ---
export function getCookieConsent() {
  return safeRead(KEYS.COOKIE, null);
}

export function saveCookieConsent(choice) {
  const payload = { choice, timestamp: new Date().toISOString() };
  safeWrite(KEYS.COOKIE, payload);
  return payload;
}

// --- CSV & JSON Backup Helpers ---
export function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportOpsBackup() {
  const backup = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    auditLogs: getAuditLogs(),
    announcements: getAnnouncements(),
    maintenance: getMaintenanceBanner(),
    supportTickets: getSupportTickets(),
    subjects: getCustomSubjects(),
    materials: getCustomMaterials(),
    questionMeta: getQuestionMetaMap(),
    batches: getBatches(),
  };
  downloadJson(`aptitudex-ops-backup-${new Date().toISOString().slice(0, 10)}.json`, backup);
  logAdminAction('Exported Ops Backup', 'Downloaded full platform operations JSON');
  return backup;
}

export function importOpsBackup(data) {
  if (!data || typeof data !== 'object') throw new Error('Invalid backup JSON file');
  if (Array.isArray(data.auditLogs)) safeWrite(KEYS.AUDIT_LOGS, data.auditLogs);
  if (Array.isArray(data.announcements)) safeWrite(KEYS.ANNOUNCEMENTS, data.announcements);
  if (data.maintenance) safeWrite(KEYS.MAINTENANCE, data.maintenance);
  if (Array.isArray(data.supportTickets)) safeWrite(KEYS.TICKETS, data.supportTickets);
  if (Array.isArray(data.subjects)) safeWrite(KEYS.SUBJECTS, data.subjects);
  if (Array.isArray(data.materials)) safeWrite(KEYS.MATERIALS, data.materials);
  if (data.questionMeta && typeof data.questionMeta === 'object') safeWrite(KEYS.QUESTION_META, data.questionMeta);
  if (Array.isArray(data.batches)) safeWrite(KEYS.BATCHES, data.batches);
  logAdminAction('Restored Ops Backup', `Restored from ${data.exportedAt || 'JSON upload'}`);
}
