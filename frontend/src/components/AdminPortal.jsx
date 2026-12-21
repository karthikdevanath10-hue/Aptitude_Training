import React, { useState, useEffect } from 'react';
import { 
  Check, Download, Edit3, FileUp, Filter, HelpCircle, 
  Plus, Search, ShieldCheck, Trash2, UploadCloud, X, 
  BookOpen, Clock, Tag, AlertCircle, RefreshCw, Layers,
  ChevronDown, ChevronRight, Users, Ban, UserCheck, Flame,
  ArrowLeft, ArrowRight, PenLine, Sparkles, Wand2, Flag, CheckCircle2
} from 'lucide-react';
import { 
  getQuestions, createQuestion, updateQuestion, deleteQuestion, 
  bulkUploadQuestions, getTests, createTest, deleteTest, TAXONOMY,
  adminGetUsers, adminTerminateUser, adminDeleteUser
} from '../services/dataService';
import { generateQuestionsWithAI, generateMockTestWithAI } from '../utils/aiQuestionGenerator';
import { getReportedQuestions, resolveReportedQuestion } from '../utils/learningStorage';
import { logAdminAction } from '../utils/platformOpsStorage';
import {
  AdminInsightsPanel,
  AdminTaxonomyMaterialsPanel,
  AdminTpoPanel,
  AdminOperationsPanel,
} from './AdminOpsPanels';

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState('questions'); // 'overview' | 'questions' | 'tests' | 'content' | 'users' | 'tpo' | 'reports' | 'ops'
  const [selectedLevelPage, setSelectedLevelPage] = useState(null); // null | 1 | 2 | 3
  const [users, setUsers] = useState([]);
  const [reportedQuestions, setReportedQuestions] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [showCreateChooser, setShowCreateChooser] = useState(false);
  const [chooserLevel, setChooserLevel] = useState(1);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiConfig, setAiConfig] = useState({
    sub_topic_id: '1',
    difficulty: 1,
    count: 3,
    focusHint: '',
    apiKey: '',
  });
  const [aiDrafts, setAiDrafts] = useState([]);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSaving, setAiSaving] = useState(false);
  const [aiError, setAiError] = useState('');

  const [showTestChooser, setShowTestChooser] = useState(false);
  const [showAiTestModal, setShowAiTestModal] = useState(false);
  const [aiTestConfig, setAiTestConfig] = useState({
    category_id: '',
    difficulty: '2',
    company: 'TCS NQT',
    questionCount: 10,
    durationMinutes: 15,
    focusHint: '',
    apiKey: '',
  });
  const [aiTestDraft, setAiTestDraft] = useState(null);
  const [aiTestGenerating, setAiTestGenerating] = useState(false);
  const [aiTestSaving, setAiTestSaving] = useState(false);
  const [aiTestError, setAiTestError] = useState('');
  
  // Question Bank State
  const [questions, setQuestions] = useState([]);
  const [meta, setMeta] = useState(TAXONOMY);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  // Question Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkStatus, setBulkStatus] = useState(null);

  // Question Form
  const [questionForm, setQuestionForm] = useState({
    sub_topic_id: '1',
    prompt: '',
    difficulty: 1,
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correct_option_id: 'A',
    explanation: '',
    company_ids: []
  });

  // Tests Manager State
  const [tests, setTests] = useState([]);
  const [showCreateTestModal, setShowCreateTestModal] = useState(false);
  const [testForm, setTestForm] = useState({
    title: '',
    description: '',
    category_id: '',
    duration_minutes: 15,
    positive_marking: 1.0,
    negative_marking: 0.25,
    total_marks: 10.0
  });

  const fetchQuestionsList = async () => {
    try {
      const data = await getQuestions({
        categoryId: selectedCategory,
        difficulty: selectedDifficulty,
        search: searchTerm
      });
      setQuestions(data);
    } catch (err) {
      console.error('Failed to load questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTestsList = async () => {
    try {
      const data = await getTests();
      setTests(data);
    } catch (err) {
      console.error('Failed to load tests:', err);
    }
  };

  const fetchUsersList = async () => {
    try {
      const data = await adminGetUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  useEffect(() => {
    // Fetch categories metadata
    fetch('/api/questions/meta/categories')
      .then(res => res.json())
      .then(d => {
        if (d.categories && d.categories.length > 0) {
          setMeta(d);
        }
      })
      .catch(() => {
        setMeta(TAXONOMY);
      });

    fetchQuestionsList();
    fetchTestsList();
    fetchUsersList();
    setReportedQuestions(getReportedQuestions());
  }, []);

  useEffect(() => {
    fetchQuestionsList();
  }, [selectedCategory, selectedDifficulty, searchTerm]);

  // Handle Question Create / Edit
  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    const options = [
      { id: 'A', text: questionForm.optionA },
      { id: 'B', text: questionForm.optionB },
      { id: 'C', text: questionForm.optionC },
      { id: 'D', text: questionForm.optionD }
    ];

    const payload = {
      sub_topic_id: parseInt(questionForm.sub_topic_id, 10),
      prompt: questionForm.prompt,
      difficulty: parseInt(questionForm.difficulty, 10),
      options,
      correct_option_id: questionForm.correct_option_id,
      explanation: questionForm.explanation,
      company_ids: questionForm.company_ids
    };

    try {
      if (editingQuestion) {
        await updateQuestion(editingQuestion.id, payload);
        logAdminAction('Updated Question', `ID ${editingQuestion.id}`);
        alert('Question updated successfully!');
      } else {
        await createQuestion(payload);
        logAdminAction('Created Question', payload.prompt.slice(0, 60));
        alert('Question created and added to the repository!');
      }
      setShowAddModal(false);
      setEditingQuestion(null);
      resetQuestionForm();
      fetchQuestionsList();
    } catch (err) {
      alert('Error saving question: ' + err.message);
    }
  };

  const handleEditClick = (q) => {
    setEditingQuestion(q);
    const opts = q.options || [];
    setQuestionForm({
      sub_topic_id: q.sub_topic_id ? String(q.sub_topic_id) : '1',
      prompt: q.prompt || '',
      difficulty: q.difficulty || 1,
      optionA: opts.find(o => o.id === 'A')?.text || '',
      optionB: opts.find(o => o.id === 'B')?.text || '',
      optionC: opts.find(o => o.id === 'C')?.text || '',
      optionD: opts.find(o => o.id === 'D')?.text || '',
      correct_option_id: q.correct_option_id || 'A',
      explanation: q.explanation || '',
      company_ids: q.company_ids || []
    });
    setShowAddModal(true);
  };

  const resetQuestionForm = () => {
    setQuestionForm({
      sub_topic_id: '1',
      prompt: '',
      difficulty: 1,
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correct_option_id: 'A',
      explanation: '',
      company_ids: []
    });
  };

  const handleDeleteQuestion = async (id) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await deleteQuestion(id);
      logAdminAction('Deleted Question', `ID ${id}`);
      setQuestions(prev => prev.filter(q => q.id !== id));
    } catch (err) {
      alert('Error deleting question');
    }
  };

  // Bulk Upload Handler
  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkFile) return;

    setBulkStatus({ loading: true, message: 'Validating and importing question rows...' });
    const formData = new FormData();
    formData.append('file', bulkFile);

    try {
      const data = await bulkUploadQuestions(formData);
      setBulkStatus({ success: true, message: data.message || `Successfully imported questions!` });
      fetchQuestionsList();
      setTimeout(() => {
        setShowBulkModal(false);
        setBulkStatus(null);
        setBulkFile(null);
      }, 1600);
    } catch (err) {
      setBulkStatus({ error: true, message: err.message || 'Upload failed' });
    }
  };

  // Test Creation Handler
  const handleCreateTest = async (e) => {
    e.preventDefault();
    try {
      await createTest(testForm);
      logAdminAction('Created Mock Test', testForm.title);
      setShowCreateTestModal(false);
      setTestForm({
        title: '',
        description: '',
        category_id: '',
        duration_minutes: 15,
        positive_marking: 1.0,
        negative_marking: 0.25,
        total_marks: 10.0
      });
      fetchTestsList();
      alert('Mock Assessment module created successfully!');
    } catch (err) {
      alert('Failed to create test: ' + err.message);
    }
  };

  const handleDeleteTest = async (id) => {
    if (!confirm('Are you sure you want to delete this mock test?')) return;
    try {
      await deleteTest(id);
      logAdminAction('Deleted Mock Test', `ID ${id}`);
      setTests(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      alert('Error deleting test');
    }
  };

  const handleToggleUserTerminate = async (user) => {
    const nextStatus = user.status === 'terminated' ? 'active' : 'terminated';
    const actionLabel = nextStatus === 'terminated' ? 'terminate' : 'reactivate';
    if (!confirm(`Are you sure you want to ${actionLabel} ${user.full_name || user.email}?`)) return;
    try {
      await adminTerminateUser(user.id, nextStatus);
      logAdminAction(
        nextStatus === 'terminated' ? 'Terminated User' : 'Reactivated User',
        user.email || user.id
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
    } catch (err) {
      alert('Failed to update user status: ' + err.message);
    }
  };

  const handleDeleteUserAccount = async (user) => {
    if (!confirm(`Permanently delete account and all test progress for ${user.full_name || user.email}? This cannot be undone.`)) return;
    try {
      await adminDeleteUser(user.id);
      logAdminAction('Deleted User Account', user.email || user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err) {
      alert('Failed to delete user: ' + err.message);
    }
  };

  const openCreateChooser = (level = 1) => {
    setChooserLevel(level);
    setShowCreateChooser(true);
  };

  const handleChooseManual = () => {
    setShowCreateChooser(false);
    resetQuestionForm();
    setQuestionForm((prev) => ({ ...prev, difficulty: chooserLevel }));
    setEditingQuestion(null);
    setShowAddModal(true);
  };

  const handleChooseAI = () => {
    setShowCreateChooser(false);
    setAiConfig((prev) => ({ ...prev, difficulty: chooserLevel }));
    setAiDrafts([]);
    setAiError('');
    setShowAiModal(true);
  };

  const handleGenerateAI = async (e) => {
    e.preventDefault();
    setAiGenerating(true);
    setAiError('');
    try {
      const subObj = (meta.subTopics || []).find(
        (s) => String(s.id) === String(aiConfig.sub_topic_id)
      );
      const generated = await generateQuestionsWithAI({
        subTopicId: parseInt(aiConfig.sub_topic_id, 10) || 1,
        subTopicName: subObj?.name || 'Time & Work',
        difficulty: parseInt(aiConfig.difficulty, 10) || 1,
        count: aiConfig.count,
        focusHint: aiConfig.focusHint,
        apiKey: aiConfig.apiKey,
      });
      setAiDrafts(generated);
    } catch (err) {
      setAiError(err.message || 'Failed to generate questions.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSaveAllAiDrafts = async () => {
    if (aiDrafts.length === 0) return;
    setAiSaving(true);
    setAiError('');
    try {
      for (const draft of aiDrafts) {
        await createQuestion({
          sub_topic_id: draft.sub_topic_id,
          prompt: draft.prompt,
          difficulty: draft.difficulty,
          options: draft.options,
          correct_option_id: draft.correct_option_id,
          explanation: draft.explanation,
          company_ids: [],
        });
      }
      setShowAiModal(false);
      setAiDrafts([]);
      fetchQuestionsList();
      alert(`${aiDrafts.length} AI-generated question(s) saved to the Question Bank!`);
    } catch (err) {
      setAiError('Failed to save generated questions: ' + err.message);
    } finally {
      setAiSaving(false);
    }
  };

  const handleEditAiDraftManually = (draft) => {
    setShowAiModal(false);
    setEditingQuestion(null);
    const opts = draft.options || [];
    setQuestionForm({
      sub_topic_id: String(draft.sub_topic_id || '1'),
      prompt: draft.prompt || '',
      difficulty: draft.difficulty || 1,
      optionA: opts.find((o) => o.id === 'A')?.text || '',
      optionB: opts.find((o) => o.id === 'B')?.text || '',
      optionC: opts.find((o) => o.id === 'C')?.text || '',
      optionD: opts.find((o) => o.id === 'D')?.text || '',
      correct_option_id: draft.correct_option_id || 'A',
      explanation: draft.explanation || '',
      company_ids: [],
    });
    setShowAddModal(true);
  };

  const openLevelCreateModal = (level) => {
    openCreateChooser(level);
  };

  const handleGenerateAiTest = async (e) => {
    e.preventDefault();
    setAiTestGenerating(true);
    setAiTestError('');
    try {
      const catObj = (meta.categories || []).find(
        (c) => String(c.id) === String(aiTestConfig.category_id)
      );
      const draft = await generateMockTestWithAI({
        categoryId: aiTestConfig.category_id,
        categoryName: catObj?.name || 'All Sections',
        subTopics: meta.subTopics || [],
        difficulty: aiTestConfig.difficulty,
        company: aiTestConfig.company,
        questionCount: aiTestConfig.questionCount,
        durationMinutes: aiTestConfig.durationMinutes,
        focusHint: aiTestConfig.focusHint,
        apiKey: aiTestConfig.apiKey,
      });
      setAiTestDraft(draft);
    } catch (err) {
      setAiTestError(err.message || 'Failed to generate mock test.');
    } finally {
      setAiTestGenerating(false);
    }
  };

  const handlePublishAiTest = async () => {
    if (!aiTestDraft) return;
    setAiTestSaving(true);
    setAiTestError('');
    try {
      for (const q of aiTestDraft.questions || []) {
        await createQuestion({
          sub_topic_id: q.sub_topic_id,
          prompt: q.prompt,
          difficulty: q.difficulty,
          options: q.options,
          correct_option_id: q.correct_option_id,
          explanation: q.explanation,
          company_ids: [],
        });
      }
      await createTest({
        title: aiTestDraft.title,
        description: aiTestDraft.description,
        category_id: aiTestDraft.category_id,
        duration_minutes: aiTestDraft.duration_minutes,
        positive_marking: aiTestDraft.positive_marking,
        negative_marking: aiTestDraft.negative_marking,
        total_marks: aiTestDraft.total_marks,
      });
      setShowAiTestModal(false);
      setAiTestDraft(null);
      fetchQuestionsList();
      fetchTestsList();
      alert('AI Mock Test and questions published successfully!');
    } catch (err) {
      setAiTestError('Failed to publish AI mock test: ' + err.message);
    } finally {
      setAiTestSaving(false);
    }
  };

  const easyCount = questions.filter((q) => Number(q.difficulty) === 1).length;
  const mediumCount = questions.filter((q) => Number(q.difficulty) === 2).length;
  const hardCount = questions.filter((q) => Number(q.difficulty) === 3).length;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Admin Portal &amp; Question Bank</h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Restricted admin workspace: manage questions, company tags, bulk CSV/JSON imports, and mock test modules.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap w-full sm:w-auto p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 gap-1">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'questions', label: `Questions (${questions.length})` },
            { id: 'tests', label: `Mock Tests (${tests.length})` },
            { id: 'content', label: 'CMS' },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'tpo', label: 'TPO / Cohorts' },
            {
              id: 'reports',
              label: `Reports (${reportedQuestions.filter((r) => r.status !== 'resolved').length})`,
              onOpen: () => setReportedQuestions(getReportedQuestions()),
            },
            { id: 'ops', label: 'Operations' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.onOpen) tab.onOpen();
                setActiveTab(tab.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold text-center cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total Questions</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{questions.length}</div>
          <div className="text-[11px] text-blue-600 dark:text-blue-400 font-medium mt-0.5">Active in Bank</div>
        </div>
        <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Difficulty Mix</div>
          <div className="text-sm font-bold text-slate-900 dark:text-white mt-2">
            {easyCount} Easy &bull; {mediumCount} Med &bull; {hardCount} Hard
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Calibrated levels</div>
        </div>
        <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Mock Test Suites</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{tests.length}</div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">Published for students</div>
        </div>
        <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Admin Access</div>
          <div className="text-sm font-extrabold text-blue-700 dark:text-blue-400 mt-2 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>admin</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Session persisted</div>
        </div>
      </div>

      {/* TAB 0: EXECUTIVE ADMIN OVERVIEW & QUALITY SCANNER */}
      {activeTab === 'overview' && (
        <AdminInsightsPanel
          questions={questions}
          tests={tests}
          users={users}
          reportedQuestions={reportedQuestions}
        />
      )}

      {/* TAB: SUBJECT TAXONOMY & STUDY MATERIAL CMS */}
      {activeTab === 'content' && <AdminTaxonomyMaterialsPanel />}

      {/* TAB: INSTITUTION / TPO COHORTS */}
      {activeTab === 'tpo' && <AdminTpoPanel users={users} tests={tests} />}

      {/* TAB: PLATFORM OPERATIONS (REPORTS, TICKETS, ANNOUNCEMENTS, AUDIT, BACKUP) */}
      {activeTab === 'ops' && (
        <AdminOperationsPanel questions={questions} tests={tests} users={users} />
      )}

      {/* TAB 1: QUESTION REPOSITORY */}
      {activeTab === 'questions' && (
        <div className="space-y-5">
          {selectedLevelPage === null ? (
            <>
              {/* Top Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Question Bank by Difficulty Level
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Select any difficulty card below to open its full-page question repository.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowBulkModal(true)}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center space-x-1.5 shadow-xs cursor-pointer"
                  >
                    <FileUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Bulk Import</span>
                  </button>

                  <button
                    onClick={() => openCreateChooser(1)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Q</span>
                  </button>
                </div>
              </div>

              {/* 3 Side-by-Side Column Cards: Easy | Medium | Hard */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    level: 1,
                    label: 'Easy',
                    subtitle: 'Level 1 • Foundational',
                    desc: 'Core speed & accuracy questions ideal for warm-ups and screening rounds.',
                    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
                    accentBar: 'bg-emerald-500',
                    borderHover: 'hover:border-emerald-400 dark:hover:border-emerald-600',
                    btnClass: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
                  },
                  {
                    level: 2,
                    label: 'Medium',
                    subtitle: 'Level 2 • Campus Standard',
                    desc: 'Multi-concept problems calibrated to TCS, Infosys, Wipro & Accenture drives.',
                    badgeClass: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
                    accentBar: 'bg-amber-500',
                    borderHover: 'hover:border-amber-400 dark:hover:border-amber-600',
                    btnClass: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
                  },
                  {
                    level: 3,
                    label: 'Hard',
                    subtitle: 'Level 3 • Product Tier',
                    desc: 'Advanced multi-step analytical & probability questions for top-tier roles.',
                    badgeClass: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
                    accentBar: 'bg-rose-500',
                    borderHover: 'hover:border-rose-400 dark:hover:border-rose-600',
                    btnClass: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
                  },
                ].map((card) => {
                  const levelQuestions = questions.filter((q) => Number(q.difficulty) === card.level);
                  const quantCount = levelQuestions.filter((q) => (q.category_name || '').includes('Quant')).length;
                  const logicCount = levelQuestions.filter((q) => (q.category_name || '').includes('Logic')).length;
                  const verbalCount = levelQuestions.filter((q) => (q.category_name || '').includes('Verbal')).length;

                  return (
                    <div
                      key={card.level}
                      onClick={() => setSelectedLevelPage(card.level)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedLevelPage(card.level);
                        }
                      }}
                      className={`card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${card.borderHover} rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between cursor-pointer group`}
                    >
                      <div>
                        <div className={`h-1.5 w-full ${card.accentBar}`} />
                        <div className="p-5 sm:p-6 space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${card.badgeClass}`}>
                              {card.label}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                              {card.subtitle}
                            </span>
                          </div>

                          <div>
                            <div className="text-3xl font-black text-slate-900 dark:text-white">
                              {levelQuestions.length}
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1.5">
                                {levelQuestions.length === 1 ? 'Question' : 'Questions'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                              {card.desc}
                            </p>
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-2">
                              <div className="text-[10px] text-slate-400 font-semibold">Quant</div>
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{quantCount}</div>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-2">
                              <div className="text-[10px] text-slate-400 font-semibold">Logical</div>
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{logicCount}</div>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-2">
                              <div className="text-[10px] text-slate-400 font-semibold">Verbal</div>
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{verbalCount}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:underline">
                          Open {card.label} Questions
                        </span>
                        <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* FULL-PAGE VIEW FOR SELECTED DIFFICULTY LEVEL */
            (() => {
              const levelMeta =
                selectedLevelPage === 1
                  ? { label: 'Easy', badgeClass: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' }
                  : selectedLevelPage === 2
                  ? { label: 'Medium', badgeClass: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' }
                  : { label: 'Hard', badgeClass: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' };

              const levelQuestions = questions.filter(
                (q) => Number(q.difficulty) === selectedLevelPage
              );

              return (
                <div className="space-y-4 sm:space-y-5">
                  {/* Full-page Header with Back Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                    <div className="flex items-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setSelectedLevelPage(null)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>All Levels</span>
                      </button>

                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${levelMeta.badgeClass}`}>
                        {levelMeta.label} Level
                      </span>

                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {levelQuestions.length} {levelQuestions.length === 1 ? 'Question' : 'Questions'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowBulkModal(true)}
                        className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Bulk Import</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openLevelCreateModal(selectedLevelPage)}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add {levelMeta.label} Q</span>
                      </button>
                    </div>
                  </div>

                  {/* Search & Category Filter for this level */}
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <div className="relative flex-1 w-full">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder={`Search ${levelMeta.label.toLowerCase()} questions...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
                      />
                    </div>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full sm:w-auto px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 shadow-xs"
                    >
                      <option value="">All Categories</option>
                      {meta.categories?.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Full Question Table */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
                    {levelQuestions.length === 0 ? (
                      <div className="py-14 text-center space-y-2">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          No {levelMeta.label.toLowerCase()} questions found
                        </p>
                        <p className="text-xs text-slate-400">
                          Add a new {levelMeta.label.toLowerCase()} question or adjust your filters.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left text-xs sm:text-sm">
                            <thead>
                              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs">
                                <th className="py-3 px-4 font-semibold">Question Prompt</th>
                                <th className="py-3 px-4 font-semibold">Section / Topic</th>
                                <th className="py-3 px-4 font-semibold">Answer Key</th>
                                <th className="py-3 px-4 font-semibold">Company Tags</th>
                                <th className="py-3 px-4 font-semibold text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                              {levelQuestions.map((q) => (
                                <tr key={q.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/30">
                                  <td className="py-3.5 px-4 max-w-xs sm:max-w-md">
                                    <p className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-2">{q.prompt}</p>
                                  </td>
                                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                    <span className="block font-bold text-slate-900 dark:text-slate-200">{q.category_name}</span>
                                    <span className="text-slate-500 dark:text-slate-400 text-xs">{q.sub_topic_name}</span>
                                  </td>
                                  <td className="py-3.5 px-4 whitespace-nowrap font-mono font-extrabold text-blue-700 dark:text-blue-400">
                                    Option {q.correct_option_id}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <div className="flex flex-wrap gap-1 max-w-[180px]">
                                      {q.companies && q.companies.length > 0 ? (
                                        q.companies.map((c, i) => (
                                          <span key={i} className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                            {c}
                                          </span>
                                        ))
                                      ) : (
                                        <span className="text-[11px] text-slate-400">General</span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                                    <button
                                      onClick={() => handleEditClick(q)}
                                      title="Edit Question"
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer inline-flex"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteQuestion(q.id)}
                                      title="Delete Question"
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 cursor-pointer inline-flex"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                          {levelQuestions.map((q) => (
                            <div key={q.id} className="p-4 space-y-2.5">
                              <p className="font-semibold text-slate-800 dark:text-slate-100 text-xs sm:text-sm leading-relaxed">
                                {q.prompt}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span className="font-bold text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                                  {q.category_name}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400">{q.sub_topic_name}</span>
                                <span className="font-mono font-extrabold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900">
                                  Ans: {q.correct_option_id}
                                </span>
                              </div>
                              <div className="flex items-center justify-end gap-2 pt-1">
                                <button
                                  onClick={() => handleEditClick(q)}
                                  className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-xs font-bold flex items-center space-x-1 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => handleDeleteQuestion(q.id)}
                                  className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-bold flex items-center space-x-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* TAB 2: MOCK ASSESSMENTS MANAGER */}
      {activeTab === 'tests' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Test Assessments</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Configure time limits, negative marking schemes, and section distributions.</p>
            </div>
            <button
              onClick={() => setShowTestChooser(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Mock Exam</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map(test => (
              <div
                key={test.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {test.category_name || 'All Sections'}
                    </span>
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      {test.duration_minutes} Mins
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">{test.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{test.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Questions</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{test.total_questions || 5} Questions</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Marking Scheme</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">+{test.positive_marking} / -{test.negative_marking}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    onClick={() => handleDeleteTest(test.id)}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 font-bold flex items-center space-x-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Test</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Registered Students &amp; Progress</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect student test progress, terminate/reactivate access, or permanently delete accounts.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name, email, SRN..."
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={fetchUsersList}
                title="Refresh users"
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
            {(() => {
              const filteredUsers = users.filter((u) => {
                if (!userSearch.trim()) return true;
                const q = userSearch.trim().toLowerCase();
                return (
                  (u.full_name || '').toLowerCase().includes(q) ||
                  (u.email || '').toLowerCase().includes(q) ||
                  (u.srn || '').toLowerCase().includes(q)
                );
              });

              if (filteredUsers.length === 0) {
                return (
                  <div className="py-12 text-center text-slate-400 text-xs sm:text-sm">
                    No student accounts found.
                  </div>
                );
              }

              return (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs">
                          <th className="py-3 px-4 font-semibold">Student</th>
                          <th className="py-3 px-4 font-semibold">Tests</th>
                          <th className="py-3 px-4 font-semibold">Accuracy</th>
                          <th className="py-3 px-4 font-semibold">Avg Score</th>
                          <th className="py-3 px-4 font-semibold">Streak</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                        {filteredUsers.map((u) => {
                          const isTerminated = u.status === 'terminated';
                          return (
                            <tr key={u.id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/30">
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-slate-900 dark:text-white">{u.full_name || 'Student'}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {u.email}{u.srn ? ` • SRN: ${u.srn}` : ''}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                                {u.total_tests || 0}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                                {u.average_accuracy || 0}%
                              </td>
                              <td className="py-3.5 px-4 font-bold text-blue-700 dark:text-blue-400">
                                {u.average_score || 0} pts
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                                  <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                  {u.current_streak || 0}d
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                  isTerminated
                                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                    : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                }`}>
                                  {isTerminated ? 'Terminated' : 'Active'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserTerminate(u)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 cursor-pointer ${
                                    isTerminated
                                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                                      : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                                  }`}
                                >
                                  {isTerminated ? <UserCheck className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                                  <span>{isTerminated ? 'Reactivate' : 'Terminate'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUserAccount(u)}
                                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile User Cards */}
                  <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredUsers.map((u) => {
                      const isTerminated = u.status === 'terminated';
                      return (
                        <div key={u.id} className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white text-sm">{u.full_name || 'Student'}</div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isTerminated
                                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            }`}>
                              {isTerminated ? 'Terminated' : 'Active'}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl">
                            <div><span className="text-[10px] text-slate-400 block">Tests</span><span className="font-bold">{u.total_tests || 0}</span></div>
                            <div><span className="text-[10px] text-slate-400 block">Accuracy</span><span className="font-bold text-emerald-600">{u.average_accuracy || 0}%</span></div>
                            <div><span className="text-[10px] text-slate-400 block">Streak</span><span className="font-bold text-amber-600">{u.current_streak || 0}d</span></div>
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleUserTerminate(u)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 cursor-pointer"
                            >
                              {isTerminated ? 'Reactivate' : 'Terminate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUserAccount(u)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 4: REPORTED QUESTIONS MODERATION */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-500" />
                <span>Reported Questions Moderation Queue</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review questions flagged by learners during Practice and mark them resolved after verification.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReportedQuestions(getReportedQuestions())}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Queue</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
            {reportedQuestions.length === 0 ? (
              <div className="py-14 px-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  No reported questions right now
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  When learners flag an unclear or incorrect question in Practice Hub, it will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {reportedQuestions.map((rep) => {
                  const isResolved = rep.status === 'resolved';
                  return (
                    <div
                      key={rep.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isResolved
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                            }`}
                          >
                            {isResolved ? 'Resolved' : 'Open'}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            Q-ID: {rep.questionId}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(rep.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                          {rep.prompt || 'Question prompt unavailable'}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Reason:</span>{' '}
                          {rep.reason}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Reported by: {rep.reportedBy}
                        </p>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        {!isResolved && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = resolveReportedQuestion(rep.id);
                              setReportedQuestions(next);
                              logAdminAction('Resolved Reported Question', `Question ${rep.questionId}`);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Resolved</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE / EDIT QUESTION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-xl space-y-4 my-auto max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {editingQuestion ? 'Edit Aptitude Question' : 'Create New Aptitude Question'}
              </h3>
              <button
                onClick={() => { setShowAddModal(false); setEditingQuestion(null); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Question Prompt
                </label>
                <textarea
                  required
                  rows={3}
                  value={questionForm.prompt}
                  onChange={e => setQuestionForm({ ...questionForm, prompt: e.target.value })}
                  placeholder="Enter the full question problem statement..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Taxonomy / Subtopic
                  </label>
                  <select
                    value={questionForm.sub_topic_id}
                    onChange={e => setQuestionForm({ ...questionForm, sub_topic_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500"
                  >
                    {meta.categories?.map(c => (
                      <optgroup key={c.id} label={c.name}>
                        {c.subTopics?.map(st => (
                          <option key={st.id} value={st.id}>{st.name}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={questionForm.difficulty}
                    onChange={e => setQuestionForm({ ...questionForm, difficulty: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500"
                  >
                    <option value="1">Easy (Tier 1 Screening)</option>
                    <option value="2">Medium (Standard Qualifier)</option>
                    <option value="3">Hard (Advanced Specialist)</option>
                  </select>
                </div>
              </div>

              {/* 4 Options */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Multiple Choice Options
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {['A', 'B', 'C', 'D'].map(opt => (
                    <div key={opt} className="flex items-center space-x-2">
                      <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center font-bold text-xs text-blue-700 dark:text-blue-300 shrink-0">
                        {opt}
                      </span>
                      <input
                        type="text"
                        required
                        placeholder={`Option ${opt} text`}
                        value={questionForm[`option${opt}`]}
                        onChange={e => setQuestionForm({ ...questionForm, [`option${opt}`]: e.target.value })}
                        className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Correct Option
                  </label>
                  <select
                    value={questionForm.correct_option_id}
                    onChange={e => setQuestionForm({ ...questionForm, correct_option_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 font-bold"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Detailed Step-by-Step Explanation
                </label>
                <textarea
                  required
                  rows={3}
                  value={questionForm.explanation}
                  onChange={e => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                  placeholder="Explain formulas, calculation steps, and why the option is correct..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingQuestion(null); }}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {editingQuestion ? 'Update Question' : 'Save to Bank'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK CSV IMPORT MODAL */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-xl space-y-4 my-auto max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <FileUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Batch Question Ingestion</h3>
              </div>
              <button
                onClick={() => { setShowBulkModal(false); setBulkStatus(null); setBulkFile(null); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Upload hundreds of aptitude questions instantly using CSV or JSON formats. Download our standardized schema template for zero-error formatting.
            </p>

            <div className="p-3 bg-blue-50/60 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-900/60 flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-800 dark:text-blue-300">Aptitude Questions CSV Template</span>
              <a
                href="/api/questions/template/csv"
                download="aptitude_questions_template.csv"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Sample</span>
              </a>
            </div>

            <form onSubmit={handleBulkUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50 dark:bg-slate-800/40">
                <input
                  type="file"
                  id="bulk-input"
                  accept=".csv,.json"
                  className="hidden"
                  onChange={e => setBulkFile(e.target.files?.[0] || null)}
                />
                <label htmlFor="bulk-input" className="cursor-pointer space-y-2 block">
                  <UploadCloud className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {bulkFile ? bulkFile.name : 'Click to select CSV or JSON file'}
                  </div>
                  <div className="text-[10px] text-slate-400">CSV headers: prompt, subTopic, difficulty, optionA, optionB, optionC, optionD, correctOption, explanation, companyTags</div>
                </label>
              </div>

              {bulkStatus && (
                <div className={`p-3 rounded-xl text-xs font-bold ${
                  bulkStatus.error ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                  bulkStatus.success ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                  'bg-blue-50 text-blue-700 border border-blue-200'
                }`}>
                  {bulkStatus.message}
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!bulkFile || bulkStatus?.loading}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {bulkStatus?.loading ? 'Uploading...' : 'Import Dataset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MOCK TEST MODAL */}
      {showCreateTestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-xl space-y-4 my-auto max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Mock Assessment Suite</h3>
              <button onClick={() => setShowCreateTestModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Assessment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Infosys Specific Aptitude Mock"
                  value={testForm.title}
                  onChange={e => setTestForm({ ...testForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Assessment Description</label>
                <textarea
                  rows={2}
                  placeholder="e.g. High-frequency questions based on recent hiring patterns..."
                  value={testForm.description}
                  onChange={e => setTestForm({ ...testForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={testForm.duration_minutes}
                    onChange={e => setTestForm({ ...testForm, duration_minutes: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Negative Marking</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    required
                    value={testForm.negative_marking}
                    onChange={e => setTestForm({ ...testForm, negative_marking: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateTestModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Create Mock Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MODE CHOOSER MODAL (Create Manually vs Create with AI) */}
      {showCreateChooser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Create Aptitude Question
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose how you want to add questions to the Question Bank.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateChooser(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={handleChooseManual}
                className="card-live text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 bg-slate-50/70 dark:bg-slate-800/50 space-y-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <PenLine className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Create Manually
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Write your own prompt, 4 MCQ options, answer key, and step-by-step explanation.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleChooseAI}
                className="card-live text-left p-5 rounded-2xl border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 space-y-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Create with AI
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Instantly generate calibrated MCQ questions with solutions by topic and difficulty.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE WITH AI MODAL */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl space-y-5 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <Wand2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    AI Question Generator
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Generate aptitude questions with options and explanations, then review before saving.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {aiError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            <form onSubmit={handleGenerateAI} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Topic / Subtopic
                  </label>
                  <select
                    value={aiConfig.sub_topic_id}
                    onChange={(e) => setAiConfig({ ...aiConfig, sub_topic_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    {meta.subTopics?.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={aiConfig.difficulty}
                    onChange={(e) => setAiConfig({ ...aiConfig, difficulty: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value={1}>Easy (Level 1)</option>
                    <option value={2}>Medium (Level 2)</option>
                    <option value={3}>Hard (Level 3)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Questions Count
                  </label>
                  <select
                    value={aiConfig.count}
                    onChange={(e) => setAiConfig({ ...aiConfig, count: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value={1}>1 Question</option>
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Focus / Company Style (Optional)
                  </label>
                  <input
                    type="text"
                    value={aiConfig.focusHint}
                    onChange={(e) => setAiConfig({ ...aiConfig, focusHint: e.target.value })}
                    placeholder="e.g. TCS NQT, Amazon, Pipes & Cisterns"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Gemini API Key (Optional — leave blank for built-in AI)
                  </label>
                  <input
                    type="password"
                    value={aiConfig.apiKey}
                    onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
                    placeholder="AIza... (optional)"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="submit"
                  disabled={aiGenerating}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{aiGenerating ? 'Generating...' : 'Generate Questions'}</span>
                </button>
              </div>
            </form>

            {/* Generated Preview List */}
            {aiDrafts.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Generated Preview ({aiDrafts.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveAllAiDrafts}
                    disabled={aiSaving}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Check className="w-4 h-4" />
                    <span>{aiSaving ? 'Saving...' : 'Save All to Bank'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {aiDrafts.map((draft, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                          {idx + 1}. {draft.prompt}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleEditAiDraftManually(draft)}
                          className="shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:border-blue-400 cursor-pointer"
                        >
                          Edit Manually
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {draft.options?.map((opt) => (
                          <div
                            key={opt.id}
                            className={`px-2.5 py-1.5 rounded-lg border ${
                              opt.id === draft.correct_option_id
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 font-bold'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {opt.id}. {opt.text}
                          </div>
                        ))}
                      </div>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-pre-line">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Explanation: </span>
                        {draft.explanation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE MOCK EXAM CHOOSER MODAL (Manual vs AI) */}
      {showTestChooser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Create Mock Exam
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose whether to configure the exam manually or generate one with AI.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTestChooser(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setShowTestChooser(false);
                  setShowCreateTestModal(true);
                }}
                className="card-live text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 bg-slate-50/70 dark:bg-slate-800/50 space-y-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <PenLine className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Create Manually
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Set exam title, section, duration, and marking scheme yourself.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowTestChooser(false);
                  setAiTestDraft(null);
                  setAiTestError('');
                  setShowAiTestModal(true);
                }}
                className="card-live text-left p-5 rounded-2xl border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 space-y-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Create with AI
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Pick difficulty, company style, and duration—AI builds the mock &amp; questions.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE MOCK EXAM WITH AI MODAL */}
      {showAiTestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl space-y-5 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <Wand2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    AI Mock Test Builder
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Specify difficulty level, target company, and instructions to generate a complete mock exam.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAiTestModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {aiTestError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiTestError}</span>
              </div>
            )}

            <form onSubmit={handleGenerateAiTest} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={aiTestConfig.difficulty}
                    onChange={(e) => setAiTestConfig({ ...aiTestConfig, difficulty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="1">Easy (Screening)</option>
                    <option value="2">Medium (Campus Standard)</option>
                    <option value="3">Hard (Product Tier)</option>
                    <option value="mixed">Mixed (Easy + Med + Hard)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section / Category
                  </label>
                  <select
                    value={aiTestConfig.category_id}
                    onChange={(e) => setAiTestConfig({ ...aiTestConfig, category_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">All Sections (Mixed)</option>
                    {meta.categories?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Target Company / Pattern
                  </label>
                  <input
                    type="text"
                    value={aiTestConfig.company}
                    onChange={(e) => setAiTestConfig({ ...aiTestConfig, company: e.target.value })}
                    placeholder="e.g. TCS NQT, Infosys, Amazon"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Questions Count
                  </label>
                  <select
                    value={aiTestConfig.questionCount}
                    onChange={(e) => setAiTestConfig({ ...aiTestConfig, questionCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value={5}>5 Questions</option>
                    <option value={10}>10 Questions</option>
                    <option value={15}>15 Questions</option>
                    <option value={20}>20 Questions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    value={aiTestConfig.durationMinutes}
                    onChange={(e) => setAiTestConfig({ ...aiTestConfig, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Custom Instructions for AI (Optional)
                  </label>
                  <input
                    type="text"
                    value={aiTestConfig.focusHint}
                    onChange={(e) => setAiTestConfig({ ...aiTestConfig, focusHint: e.target.value })}
                    placeholder="e.g. Focus on Time & Work and Syllogisms"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Gemini API Key (Optional — leave blank for built-in AI)
                  </label>
                  <input
                    type="password"
                    value={aiTestConfig.apiKey}
                    onChange={(e) => setAiTestConfig({ ...aiTestConfig, apiKey: e.target.value })}
                    placeholder="AIza... (add later anytime)"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={aiTestGenerating}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{aiTestGenerating ? 'Building Mock Exam...' : 'Generate Mock Exam'}</span>
                </button>
              </div>
            </form>

            {/* Generated Mock Test Preview */}
            {aiTestDraft && (
              <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {aiTestDraft.title}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {aiTestDraft.description}
                    </div>
                    <div className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 mt-1">
                      {aiTestDraft.questions?.length || 0} Questions &bull; {aiTestDraft.duration_minutes} Mins &bull; +1.0 / -0.25
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handlePublishAiTest}
                    disabled={aiTestSaving}
                    className="shrink-0 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Check className="w-4 h-4" />
                    <span>{aiTestSaving ? 'Publishing...' : 'Publish Mock Exam'}</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {aiTestDraft.questions?.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {idx + 1}. {q.prompt}
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1">
                        Answer: Option {q.correct_option_id}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
