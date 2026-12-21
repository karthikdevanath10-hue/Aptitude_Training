import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Layers,
  Megaphone,
  MessageSquare,
  Plus,
  Printer,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  addAnnouncement,
  clearAuditLogs,
  deleteAnnouncement,
  downloadCsv,
  exportOpsBackup,
  getAnnouncements,
  getAuditLogs,
  getBatches,
  getCustomMaterials,
  getCustomSubjects,
  getMaintenanceBanner,
  getQuestionMetaMap,
  getSupportTickets,
  importOpsBackup,
  logAdminAction,
  saveBatches,
  saveCustomMaterials,
  saveCustomSubjects,
  saveMaintenanceBanner,
  setQuestionMeta,
  updateSupportTicket,
} from '../utils/platformOpsStorage';

/* ============================================================
 * 1. EXECUTIVE ADMIN INSIGHTS & DUPLICATE / QUALITY SCANNER
 * ============================================================ */
export function AdminInsightsPanel({ questions = [], tests = [], users = [], reportedQuestions = [] }) {
  const [metaMap, setMetaMap] = useState(() => getQuestionMetaMap());
  const tickets = getSupportTickets();
  const materials = getCustomMaterials();

  const stats = useMemo(() => {
    const activeStudents = users.filter((u) => u.status !== 'terminated').length;
    const testsAttempted = users.reduce((sum, u) => sum + Number(u.total_tests || 0), 0);
    const avgAccuracy =
      users.length > 0
        ? Math.round(
            users.reduce((sum, u) => sum + Number(u.average_accuracy || 0), 0) / users.length
          )
        : 0;
    const openReports = reportedQuestions.filter((r) => r.status !== 'resolved').length;
    const openTickets = tickets.filter((t) => t.status !== 'resolved').length;

    const categoryCounts = {};
    const promptGroups = {};
    questions.forEach((q) => {
      const cat = q.category_name || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      const norm = (q.prompt || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 90);
      if (norm) {
        promptGroups[norm] = promptGroups[norm] || [];
        promptGroups[norm].push(q);
      }
    });
    const duplicates = Object.values(promptGroups).filter((group) => group.length > 1);
    const popularSubjects = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

    return {
      activeStudents,
      testsAttempted,
      avgAccuracy,
      openReports,
      openTickets,
      materialsCount: materials.length,
      duplicates,
      popularSubjects,
    };
  }, [questions, users, reportedQuestions, tickets, materials]);

  const handleStatusChange = (qId, status) => {
    const next = setQuestionMeta(qId, { status, author: 'admin' });
    setMetaMap({ ...next });
    logAdminAction('Updated Question Status', `Question ${qId} → ${status}`);
  };

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Registered Students', value: users.length, note: `${stats.activeStudents} active` },
          { label: 'Tests Attempted', value: stats.testsAttempted, note: `Avg accuracy ${stats.avgAccuracy}%` },
          { label: 'Study Materials', value: stats.materialsCount, note: `${tests.length} mock tests live` },
          {
            label: 'Open Queue',
            value: stats.openReports + stats.openTickets,
            note: `${stats.openReports} reports • ${stats.openTickets} tickets`,
          },
        ].map((k) => (
          <div
            key={k.label}
            className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs"
          >
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{k.label}</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{k.value}</div>
            <div className="text-[11px] text-[#0071e3] font-medium mt-0.5">{k.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Popular Subjects Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Question Bank Distribution by Subject
          </h4>
          <div className="space-y-2.5">
            {stats.popularSubjects.map(([name, count]) => {
              const pct = questions.length ? Math.round((count / questions.length) * 100) : 0;
              return (
                <div key={name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{name}</span>
                    <span className="text-slate-500">{count} Qs ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0071e3] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Duplicate Question Detector */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Duplicate Question Detector</span>
            </h4>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {stats.duplicates.length} group{stats.duplicates.length === 1 ? '' : 's'}
            </span>
          </div>
          {stats.duplicates.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>No duplicate question prompts detected across {questions.length} active questions.</span>
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {stats.duplicates.map((grp, i) => (
                <div key={i} className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs">
                  <div className="font-bold text-amber-800 dark:text-amber-300">
                    {grp.length} matching prompts
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 line-clamp-2 mt-0.5">
                    {grp[0].prompt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Content Quality Verification Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Question Quality &amp; Publish Workflow (Latest 10)
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Question</th>
                <th className="py-2 px-3 font-semibold">Author</th>
                <th className="py-2 px-3 font-semibold">Last Reviewed</th>
                <th className="py-2 pl-3 font-semibold text-right">Workflow Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {questions.slice(0, 10).map((q) => {
                const m = metaMap[q.id] || { status: 'published', author: 'Admin' };
                return (
                  <tr key={q.id}>
                    <td className="py-2.5 pr-3 max-w-md truncate font-medium text-slate-800 dark:text-slate-200">
                      {q.prompt}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{m.author || 'Admin'}</td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {m.lastReviewed ? new Date(m.lastReviewed).toLocaleDateString() : 'Seeded'}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <select
                        value={m.status || 'published'}
                        onChange={(e) => handleStatusChange(q.id, e.target.value)}
                        className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold"
                      >
                        <option value="published">Published</option>
                        <option value="under_review">Under Review</option>
                        <option value="draft">Draft</option>
                        <option value="retired">Retired</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
 * 2. SUBJECT TAXONOMY & STUDY MATERIAL CMS
 * ============================================================ */
export function AdminTaxonomyMaterialsPanel() {
  const [subjects, setSubjects] = useState(() => getCustomSubjects());
  const [materials, setMaterials] = useState(() => getCustomMaterials());
  const [newSubj, setNewSubj] = useState({ name: '', description: '', prerequisite: '' });
  const [topicInputs, setTopicInputs] = useState({});
  const [newMat, setNewMat] = useState({
    title: '',
    subject: 'Quantitative Aptitude',
    type: 'PDF Notes',
    url: '',
    summary: '',
    language: 'English',
  });

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubj.name.trim()) return;
    const next = [
      ...subjects,
      {
        id: `subj-${Date.now()}`,
        name: newSubj.name.trim(),
        description: newSubj.description.trim(),
        prerequisite: newSubj.prerequisite.trim() || 'None',
        sequence: subjects.length + 1,
        active: true,
        topics: [],
      },
    ];
    setSubjects(saveCustomSubjects(next));
    logAdminAction('Added Subject', newSubj.name.trim());
    setNewSubj({ name: '', description: '', prerequisite: '' });
  };

  const handleToggleSubject = (id) => {
    const next = subjects.map((s) => (s.id === id ? { ...s, active: !s.active } : s));
    setSubjects(saveCustomSubjects(next));
  };

  const handleDeleteSubject = (id) => {
    const next = subjects.filter((s) => s.id !== id);
    setSubjects(saveCustomSubjects(next));
    logAdminAction('Deleted Subject', id);
  };

  const handleAddTopic = (subjId) => {
    const val = (topicInputs[subjId] || '').trim();
    if (!val) return;
    const next = subjects.map((s) =>
      s.id === subjId ? { ...s, topics: [...s.topics, val] } : s
    );
    setSubjects(saveCustomSubjects(next));
    setTopicInputs({ ...topicInputs, [subjId]: '' });
  };

  const handleAddMaterial = (e) => {
    e.preventDefault();
    if (!newMat.title.trim()) return;
    const next = [
      {
        ...newMat,
        id: `mat-${Date.now()}`,
        status: 'published',
        updatedAt: new Date().toISOString(),
      },
      ...materials,
    ];
    setMaterials(saveCustomMaterials(next));
    logAdminAction('Added Study Material', newMat.title.trim());
    setNewMat({ title: '', subject: 'Quantitative Aptitude', type: 'PDF Notes', url: '', summary: '', language: 'English' });
  };

  const handleToggleMaterial = (id) => {
    const next = materials.map((m) =>
      m.id === id ? { ...m, status: m.status === 'published' ? 'draft' : 'published' } : m
    );
    setMaterials(saveCustomMaterials(next));
  };

  const handleDeleteMaterial = (id) => {
    const next = materials.filter((m) => m.id !== id);
    setMaterials(saveCustomMaterials(next));
    logAdminAction('Deleted Study Material', id);
  };

  return (
    <div className="space-y-6">
      {/* Subjects & Topics Manager */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#0071e3]" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Subject &amp; Topic Taxonomy Manager
          </h3>
        </div>

        <form onSubmit={handleAddSubject} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={newSubj.name}
            onChange={(e) => setNewSubj({ ...newSubj, name: e.target.value })}
            placeholder="New subject name"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <input
            type="text"
            value={newSubj.description}
            onChange={(e) => setNewSubj({ ...newSubj, description: e.target.value })}
            placeholder="Short description"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <input
            type="text"
            value={newSubj.prerequisite}
            onChange={(e) => setNewSubj({ ...newSubj, prerequisite: e.target.value })}
            placeholder="Prerequisite (optional)"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subject</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {subjects.map((subj) => (
            <div
              key={subj.id}
              className={`p-4 rounded-xl border space-y-2.5 ${
                subj.active
                  ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                  : 'bg-slate-100/50 dark:bg-slate-900 border-dashed border-slate-300 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{subj.name}</div>
                  <div className="text-[11px] text-slate-500">{subj.description || 'No description'}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Prerequisite: {subj.prerequisite} &bull; Seq #{subj.sequence}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleSubject(subj.id)}
                    className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer"
                  >
                    {subj.active ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubject(subj.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    aria-label="Delete subject"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {subj.topics.map((t, idx) => (
                  <span
                    key={`${t}-${idx}`}
                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={topicInputs[subj.id] || ''}
                  onChange={(e) => setTopicInputs({ ...topicInputs, [subj.id]: e.target.value })}
                  placeholder="Add topic..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => handleAddTopic(subj.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Study Material CMS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#0071e3]" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Study Materials, Notes, PDFs &amp; Video Links
          </h3>
        </div>

        <form onSubmit={handleAddMaterial} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={newMat.title}
            onChange={(e) => setNewMat({ ...newMat, title: e.target.value })}
            placeholder="Material title"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <select
            value={newMat.subject}
            onChange={(e) => setNewMat({ ...newMat, subject: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>
          <select
            value={newMat.type}
            onChange={(e) => setNewMat({ ...newMat, type: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option>PDF Notes</option>
            <option>Formula Sheet</option>
            <option>Video Lesson</option>
            <option>Solved Examples</option>
            <option>Tutorial</option>
          </select>
          <input
            type="url"
            value={newMat.url}
            onChange={(e) => setNewMat({ ...newMat, url: e.target.value })}
            placeholder="Resource URL (YouTube/Drive/PDF link)"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:col-span-2"
          />
          <select
            value={newMat.language}
            onChange={(e) => setNewMat({ ...newMat, language: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option>English</option>
            <option>Hindi</option>
            <option>Kannada</option>
          </select>
          <input
            type="text"
            value={newMat.summary}
            onChange={(e) => setNewMat({ ...newMat, summary: e.target.value })}
            placeholder="Short summary for students"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:col-span-2"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-bold cursor-pointer"
          >
            Publish Material
          </button>
        </form>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {materials.map((m) => (
            <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{m.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#0071e3]/10 text-[#0071e3]">
                    {m.type}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {m.language}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {m.subject} &bull; {m.summary || 'No summary'}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleMaterial(m.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    m.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                      : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                  }`}
                >
                  {m.status === 'published' ? 'Published' : 'Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteMaterial(m.id)}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  aria-label="Delete material"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
 * 3. INSTITUTION / TPO / RECRUITER COHORT PANEL
 * ============================================================ */
export function AdminTpoPanel({ users = [], tests = [] }) {
  const [batches, setBatches] = useState(() => getBatches());
  const [batchForm, setBatchForm] = useState({
    name: '',
    institution: '',
    targetCompany: 'TCS NQT',
    assignedTest: '',
  });
  const [certStudent, setCertStudent] = useState('');

  const readyCount = users.filter((u) => Number(u.average_accuracy || 0) >= 70).length;
  const avgAccuracy = users.length
    ? Math.round(users.reduce((s, u) => s + Number(u.average_accuracy || 0), 0) / users.length)
    : 0;
  const participationPct = users.length
    ? Math.round((users.filter((u) => Number(u.total_tests || 0) > 0).length / users.length) * 100)
    : 0;

  const handleCreateBatch = (e) => {
    e.preventDefault();
    if (!batchForm.name.trim()) return;
    const next = [
      {
        ...batchForm,
        id: `batch-${Date.now()}`,
        createdAt: new Date().toISOString(),
      },
      ...batches,
    ];
    setBatches(saveBatches(next));
    logAdminAction('Created TPO Batch', batchForm.name.trim());
    setBatchForm({ name: '', institution: '', targetCompany: 'TCS NQT', assignedTest: '' });
  };

  const handleExportCohort = () => {
    downloadCsv(
      `aptitudex-cohort-readiness-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Name', 'Email', 'SRN', 'College', 'Tests', 'Accuracy %', 'Avg Score', 'Streak', 'Readiness'],
      users.map((u) => [
        u.full_name || 'Student',
        u.email || '',
        u.srn || '',
        u.college || '',
        u.total_tests || 0,
        u.average_accuracy || 0,
        u.average_score || 0,
        u.current_streak || 0,
        Number(u.average_accuracy || 0) >= 70 ? 'Placement Ready' : 'Needs Training',
      ])
    );
    logAdminAction('Exported Cohort CSV', `${users.length} student records`);
  };

  const selectedStudentObj = users.find((u) => u.id === certStudent) || users[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-slate-500">Total Cohort</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{users.length}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-slate-500">Placement Ready (≥70%)</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{readyCount}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-slate-500">Avg Cohort Accuracy</div>
          <div className="text-2xl font-extrabold text-[#0071e3] mt-1">{avgAccuracy}%</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-slate-500">Test Participation</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{participationPct}%</div>
        </div>
      </div>

      {/* Batch Manager */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0071e3]" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Institution Batches &amp; Assigned Tests
            </h3>
          </div>
          <button
            type="button"
            onClick={handleExportCohort}
            className="px-3.5 py-2 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Cohort CSV</span>
          </button>
        </div>

        <form onSubmit={handleCreateBatch} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={batchForm.name}
            onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
            placeholder="Batch name (e.g. 2026 ECE)"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <input
            type="text"
            value={batchForm.institution}
            onChange={(e) => setBatchForm({ ...batchForm, institution: e.target.value })}
            placeholder="College / Institution"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <select
            value={batchForm.assignedTest}
            onChange={(e) => setBatchForm({ ...batchForm, assignedTest: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="">Assign Mock Test...</option>
            {tests.map((t) => (
              <option key={t.id} value={t.title}>{t.title}</option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
          >
            + Create Batch
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {batches.map((b) => (
            <div key={b.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{b.name}</div>
                <div className="text-[11px] text-slate-500">{b.institution || 'Partner College'}</div>
                <div className="text-[11px] text-[#0071e3] font-medium mt-1">
                  Target: {b.targetCompany} &bull; {b.assignedTest || 'All Mock Exams'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBatches(saveBatches(batches.filter((x) => x.id !== b.id)))}
                className="self-start p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                aria-label="Delete batch"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Certificate Preview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Completion Certificate Generator
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={certStudent}
              onChange={(e) => setCertStudent(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            >
              {users.length === 0 && <option value="">No students yet</option>}
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.full_name || u.email}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-[#0071e3] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print PDF</span>
            </button>
          </div>
        </div>

        <div className="border-2 border-[#0071e3]/30 rounded-3xl p-8 text-center bg-gradient-to-br from-[#fbfbfd] to-[#f5f5f7] dark:from-slate-800/60 dark:to-slate-900 space-y-2">
          <div className="text-[11px] font-bold tracking-[0.2em] text-[#0071e3] uppercase">
            Certificate of Aptitude Readiness
          </div>
          <div className="text-2xl font-extrabold text-[#1d1d1f] dark:text-white pt-1">
            {selectedStudentObj?.full_name || 'Candidate Name'}
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Has successfully completed campus placement preparation modules on{' '}
            <strong>AptitudeX (KauraHub)</strong> with{' '}
            <strong>{selectedStudentObj?.total_tests || 0}</strong> mock assessments and{' '}
            <strong>{selectedStudentObj?.average_accuracy || 0}%</strong> average accuracy.
          </p>
          <div className="pt-4 flex items-center justify-center gap-10 text-[11px] text-slate-500">
            <div>Issued: {new Date().toLocaleDateString()}</div>
            <div>Authorized by: AptitudeX / KauraHub</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
 * 4. OPERATIONS: REPORTS, SUPPORT, ANNOUNCEMENTS, AUDIT & BACKUP
 * ============================================================ */
export function AdminOperationsPanel({ questions = [], tests = [], users = [] }) {
  const [announcements, setAnnouncements] = useState(() => getAnnouncements());
  const [annForm, setAnnForm] = useState({ title: '', message: '', audience: 'All Students' });
  const [tickets, setTickets] = useState(() => getSupportTickets());
  const [replyDrafts, setReplyDrafts] = useState({});
  const [maintenance, setMaintenance] = useState(() => getMaintenanceBanner());
  const [auditLogs, setAuditLogs] = useState(() => getAuditLogs());
  const [backupMsg, setBackupMsg] = useState('');

  const handlePublishAnnouncement = (e) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.message.trim()) return;
    setAnnouncements(addAnnouncement(annForm));
    setAnnForm({ title: '', message: '', audience: 'All Students' });
    setAuditLogs(getAuditLogs());
  };

  const handleSaveMaintenance = () => {
    saveMaintenanceBanner(maintenance);
    setAuditLogs(getAuditLogs());
    setBackupMsg(maintenance.enabled ? 'Maintenance banner is now live.' : 'Maintenance banner hidden.');
    setTimeout(() => setBackupMsg(''), 3000);
  };

  const handleRestoreFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importOpsBackup(JSON.parse(text));
      setAnnouncements(getAnnouncements());
      setTickets(getSupportTickets());
      setMaintenance(getMaintenanceBanner());
      setAuditLogs(getAuditLogs());
      setBackupMsg('Ops backup restored successfully!');
    } catch (err) {
      setBackupMsg(`Restore failed: ${err.message}`);
    }
    e.target.value = '';
  };

  const exportQuestionsCsv = () => {
    downloadCsv(
      `aptitudex-questions-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'Category', 'Sub-topic', 'Difficulty', 'Prompt', 'Correct Option', 'Explanation'],
      questions.map((q) => [
        q.id,
        q.category_name || '',
        q.sub_topic_name || '',
        q.difficulty,
        q.prompt,
        q.correct_option_id,
        q.explanation || '',
      ])
    );
    logAdminAction('Exported Questions CSV', `${questions.length} rows`);
    setAuditLogs(getAuditLogs());
  };

  const exportTestsCsv = () => {
    downloadCsv(
      `aptitudex-tests-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'Title', 'Category', 'Duration (m)', 'Questions', '+Marking', '-Marking'],
      tests.map((t) => [
        t.id,
        t.title,
        t.category_name || 'All Sections',
        t.duration_minutes,
        t.total_questions || 0,
        t.positive_marking,
        t.negative_marking,
      ])
    );
    logAdminAction('Exported Tests CSV', `${tests.length} rows`);
    setAuditLogs(getAuditLogs());
  };

  const exportStudentsCsv = () => {
    downloadCsv(
      `aptitudex-students-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Name', 'Email', 'SRN', 'Status', 'Tests', 'Accuracy %', 'Avg Score', 'Streak'],
      users.map((u) => [
        u.full_name || 'Student',
        u.email || '',
        u.srn || '',
        u.status || 'active',
        u.total_tests || 0,
        u.average_accuracy || 0,
        u.average_score || 0,
        u.current_streak || 0,
      ])
    );
    logAdminAction('Exported Students CSV', `${users.length} rows`);
    setAuditLogs(getAuditLogs());
  };

  return (
    <div className="space-y-6">
      {backupMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {backupMsg}
        </div>
      )}

      {/* Reports & Exports Center */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-[#0071e3]" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Reports, CSV Exports &amp; Platform Backup
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportStudentsCsv} className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Student Report CSV
          </button>
          <button type="button" onClick={exportTestsCsv} className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Test-Wise CSV
          </button>
          <button type="button" onClick={exportQuestionsCsv} className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Question Quality CSV
          </button>
          <button
            type="button"
            onClick={() => {
              exportOpsBackup();
              setAuditLogs(getAuditLogs());
            }}
            className="px-3.5 py-2 rounded-xl bg-[#0071e3] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Full Ops JSON Backup
          </button>
          <label className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Restore JSON Backup
            <input type="file" accept="application/json" onChange={handleRestoreFile} className="hidden" />
          </label>
        </div>
      </div>

      {/* Announcements + Maintenance Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#0071e3]" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Broadcast Announcements (Navbar Bell)
            </h4>
          </div>
          <form onSubmit={handlePublishAnnouncement} className="space-y-2">
            <input
              type="text"
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              placeholder="Announcement title"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <textarea
              rows={2}
              value={annForm.message}
              onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
              placeholder="Message shown to students..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#0071e3] text-white text-xs font-semibold cursor-pointer">
              Publish Announcement
            </button>
          </form>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {announcements.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{a.title}</div>
                  <div className="text-slate-500">{a.message}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAnnouncements(deleteAnnouncement(a.id));
                    setAuditLogs(getAuditLogs());
                  }}
                  className="text-rose-500 shrink-0 cursor-pointer"
                  aria-label="Delete announcement"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Maintenance Announcement Banner
            </h4>
          </div>
          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold cursor-pointer">
            <span>Show banner at top of website</span>
            <input
              type="checkbox"
              checked={maintenance.enabled}
              onChange={(e) => setMaintenance({ ...maintenance, enabled: e.target.checked })}
              className="w-4 h-4 accent-[#0071e3]"
            />
          </label>
          <textarea
            rows={3}
            value={maintenance.message}
            onChange={(e) => setMaintenance({ ...maintenance, message: e.target.value })}
            placeholder="e.g. Scheduled maintenance Sunday 11:00 PM – 11:30 PM IST."
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <button
            type="button"
            onClick={handleSaveMaintenance}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
          >
            Save Banner Settings
          </button>
        </div>
      </div>

      {/* Support Tickets & Feedback Queue */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#0071e3]" />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Support Tickets &amp; Feedback ({tickets.filter((t) => t.status !== 'resolved').length} open)
          </h4>
        </div>
        {tickets.length === 0 ? (
          <p className="text-xs text-slate-500">
            No tickets yet. Submissions from the footer Support &amp; Feedback modal appear here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {tickets.map((t) => (
              <div key={t.id} className="py-3 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {t.status}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{t.category}</span>
                    <span className="text-slate-400">by {t.name} ({t.email})</span>
                  </div>
                  <span className="text-[11px] text-slate-400">{new Date(t.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{t.message}</p>
                {t.reply && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-lg">
                    Admin reply: {t.reply}
                  </p>
                )}
                {t.status !== 'resolved' && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[t.id] || ''}
                      onChange={(e) => setReplyDrafts({ ...replyDrafts, [t.id]: e.target.value })}
                      placeholder="Write admin reply..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = updateSupportTicket(t.id, {
                          reply: replyDrafts[t.id] || 'Resolved by admin.',
                          status: 'resolved',
                        });
                        setTickets(next);
                        setAuditLogs(getAuditLogs());
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                    >
                      Reply &amp; Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Logs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#0071e3]" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Admin Audit Logs ({auditLogs.length})
            </h4>
          </div>
          {auditLogs.length > 0 && (
            <button
              type="button"
              onClick={() => setAuditLogs(clearAuditLogs())}
              className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Clear Logs
            </button>
          )}
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-500">Admin actions will be recorded here automatically.</p>
        ) : (
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900 dark:text-white">{log.action}</span>
                  {log.details && <span className="text-slate-500"> — {log.details}</span>}
                </div>
                <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
