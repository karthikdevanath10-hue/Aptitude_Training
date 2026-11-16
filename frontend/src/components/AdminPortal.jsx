import React, { useState, useEffect } from 'react';
import { 
  Check, Download, Edit3, FileUp, Filter, HelpCircle, 
  Plus, Search, ShieldCheck, Trash2, UploadCloud, X, 
  BookOpen, Clock, Tag, AlertCircle, RefreshCw, Layers
} from 'lucide-react';
import { 
  getQuestions, createQuestion, updateQuestion, deleteQuestion, 
  bulkUploadQuestions, getTests, createTest, deleteTest, TAXONOMY 
} from '../services/dataService';

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState('questions'); // 'questions' | 'tests'
  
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
        alert('Question updated successfully!');
      } else {
        await createQuestion(payload);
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
      setTests(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      alert('Error deleting test');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Administration & Content Engine</h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Curate campus questions, tag recruiting companies (TCS, Wipro, Infosys), manage mock test suites, and ingest batch questions.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 w-full sm:w-auto p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
              activeTab === 'questions'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Questions ({questions.length})
          </button>
          <button
            onClick={() => setActiveTab('tests')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
              activeTab === 'tests'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Mock Tests ({tests.length})
          </button>
        </div>
      </div>

      {/* TAB 1: QUESTION REPOSITORY */}
      {activeTab === 'questions' && (
        <div className="space-y-4 sm:space-y-6">
          
          {/* Action Row */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            
            {/* Search and Filters */}
            <div className="flex flex-1 flex-col sm:flex-row items-center gap-2 w-full">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search questions by keywords, formulas, or concepts..."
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
                {meta.categories?.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 shadow-xs"
              >
                <option value="">All Difficulties</option>
                <option value="1">Easy (1)</option>
                <option value="2">Medium (2)</option>
                <option value="3">Hard (3)</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full md:w-auto justify-end">
              <button
                onClick={() => setShowBulkModal(true)}
                className="justify-center px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-all cursor-pointer"
              >
                <FileUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Bulk Import</span>
              </button>

              <button
                onClick={() => {
                  resetQuestionForm();
                  setEditingQuestion(null);
                  setShowAddModal(true);
                }}
                className="justify-center px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Q</span>
              </button>
            </div>
          </div>

          {/* Questions Table & Mobile Cards */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-colors">
            {questions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs sm:text-sm">
                No questions found matching the selected filters.
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs">
                        <th className="py-3 px-4 font-semibold">Question Prompt</th>
                        <th className="py-3 px-4 font-semibold">Section / Topic</th>
                        <th className="py-3 px-4 font-semibold">Difficulty</th>
                        <th className="py-3 px-4 font-semibold">Answer Key</th>
                        <th className="py-3 px-4 font-semibold">Company Tags</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {questions.map((q) => (
                        <tr key={q.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="py-3.5 px-4 max-w-xs sm:max-w-md">
                            <p className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-2">{q.prompt}</p>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            <span className="block font-bold text-slate-900 dark:text-slate-200">{q.category_name}</span>
                            <span className="text-slate-500 dark:text-slate-400 text-xs">{q.sub_topic_name}</span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              q.difficulty === 1 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' :
                              q.difficulty === 2 ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' :
                              'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            }`}>
                              {q.difficulty === 1 ? 'Easy' : q.difficulty === 2 ? 'Medium' : 'Hard'}
                            </span>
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
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer inline-flex"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q.id)}
                              title="Delete Question"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors cursor-pointer inline-flex"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Question Cards */}
                <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                  {questions.map((q) => (
                    <div key={q.id} className="p-4 space-y-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 text-xs sm:text-sm leading-relaxed">
                        {q.prompt}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {q.category_name}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {q.sub_topic_name}
                        </span>
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          q.difficulty === 1 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' :
                          q.difficulty === 2 ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' :
                          'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}>
                          {q.difficulty === 1 ? 'Easy' : q.difficulty === 2 ? 'Med' : 'Hard'}
                        </span>
                        <span className="font-mono font-extrabold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900">
                          Ans: {q.correct_option_id}
                        </span>
                      </div>

                      {q.companies && q.companies.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {q.companies.map((c, i) => (
                            <span key={i} className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}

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
              onClick={() => setShowCreateTestModal(true)}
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

    </div>
  );
}
