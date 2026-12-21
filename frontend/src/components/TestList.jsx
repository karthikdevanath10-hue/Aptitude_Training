import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Building2,
  Clock,
  HelpCircle,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { getTests } from '../services/dataService';

const COMPANY_FILTERS = ['All', 'TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'];
const TRACK_FILTERS = ['All Tracks', 'Placement', 'Competitive'];

export default function TestList({ onStartTest, onOpenPractice }) {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('All Tracks');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCompany, setSelectedCompany] = useState('All');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customConfig, setCustomConfig] = useState({
    category: 'All',
    difficulty: 'Mixed',
    questionCount: 10,
    durationMinutes: 15,
  });

  useEffect(() => {
    getTests()
      .then((data) => {
        setTests(Array.isArray(data) ? data : []);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(tests.map((t) => t.category_name || 'All Sections'));
    return ['All', ...Array.from(unique)];
  }, [tests]);

  const filteredTests = useMemo(() => {
    return tests.filter((test) => {
      const cat = test.category_name || 'All Sections';
      const matchesCategory = selectedCategory === 'All' || cat === selectedCategory;

      const haystack = `${test.title || ''} ${test.description || ''} ${cat} ${
        Array.isArray(test.companies) ? test.companies.join(' ') : ''
      }`.toLowerCase();

      const isCompetitive =
        /cat|ssc|bank|railway|gate|gre|gmat|competitive|exam|full-length/i.test(haystack);
      const matchesTrack =
        selectedTrack === 'All Tracks' ||
        (selectedTrack === 'Competitive' ? isCompetitive : !isCompetitive);

      const matchesCompany =
        selectedCompany === 'All' ||
        haystack.includes(selectedCompany.toLowerCase());

      const matchesSearch =
        !searchQuery.trim() ||
        haystack.includes(searchQuery.trim().toLowerCase());

      return matchesTrack && matchesCategory && matchesCompany && matchesSearch;
    });
  }, [tests, selectedTrack, selectedCategory, selectedCompany, searchQuery]);

  const handleLaunchCustomTest = (e) => {
    e.preventDefault();
    const match = tests.find((t) => {
      if (customConfig.category === 'All') return true;
      return (t.category_name || '').toLowerCase() === customConfig.category.toLowerCase();
    });
    setShowCustomModal(false);
    if (match) {
      onStartTest(match.id);
    } else {
      onStartTest(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-9 h-9 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0071e3] uppercase tracking-wider mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Mock Exams &amp; Test Series</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1d1d1f] dark:text-white">
            Placement &amp; Competitive Mock Exams
          </h2>
          <p className="text-[#6e6e73] dark:text-slate-400 text-xs sm:text-sm mt-1">
            Timed drills calibrated to TCS, Infosys, Wipro, Accenture, Amazon, CAT, SSC &amp; Banking patterns.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="shrink-0 px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer"
          >
            + Custom Test
          </button>
          <div className="relative flex-1 md:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tests or topics..."
            className="w-full pl-9 pr-8 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          </div>
        </div>
      </div>

      {/* Placement vs Competitive Track Switcher */}
      <div className="inline-flex p-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        {TRACK_FILTERS.map((track) => {
          const active = selectedTrack === track;
          return (
            <button
              key={track}
              type="button"
              onClick={() => setSelectedTrack(track)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#6e6e73] dark:text-zinc-400 hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              {track}
            </button>
          );
        })}
      </div>

      {/* Interactive Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Company Tag Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Building2 className="w-3.5 h-3.5 text-zinc-400 mr-0.5 hidden sm:inline" />
          {COMPANY_FILTERS.map((comp) => {
            const active = selectedCompany === comp;
            return (
              <button
                key={comp}
                type="button"
                onClick={() => setSelectedCompany(comp)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-transparent border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                {comp}
              </button>
            );
          })}
        </div>
      </div>

      {/* Test Cards Grid */}
      {filteredTests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredTests.map((test) => (
            <div
              key={test.id}
              className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500/60 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    <Sparkles className="w-3 h-3" />
                    <span>{test.category_name || 'All Sections'}</span>
                  </span>

                  <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>{test.duration_minutes} mins</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                    {test.title}
                  </h3>
                  <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-1.5 leading-relaxed line-clamp-2">
                    {test.description}
                  </p>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 gap-2.5 bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-200/70 dark:border-zinc-800 text-xs">
                  <div>
                    <span className="text-zinc-400 font-medium block text-[10px]">
                      Questions
                    </span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1 mt-0.5">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                      {test.total_questions || 10} Qs
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 font-medium block text-[10px]">
                      Marking Scheme
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5">
                      +{test.positive_marking} / -{test.negative_marking}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                <span className="text-[11px] text-zinc-400 font-medium">
                  Auto-saves progress
                </span>
                <button
                  type="button"
                  onClick={() => onStartTest(test.id)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Start Mock</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-10 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            No matching mock tests found
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Try clearing your search or switching category/company filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedTrack('All Tracks');
              setSelectedCategory('All');
              setSelectedCompany('All');
            }}
            className="mt-2 px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Custom Test Builder Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
                  Custom Test Builder
                </h3>
                <p className="text-xs text-[#6e6e73] dark:text-zinc-400 mt-0.5">
                  Configure your section, difficulty, question count, and timer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                aria-label="Close custom test builder"
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLaunchCustomTest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1.5">
                  Section / Category
                </label>
                <select
                  value={customConfig.category}
                  onChange={(e) => setCustomConfig({ ...customConfig, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#f5f5f7] dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs font-medium text-[#1d1d1f] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/30"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1.5">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {['Mixed', 'Easy', 'Medium', 'Hard'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCustomConfig({ ...customConfig, difficulty: lvl })}
                      className={`py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                        customConfig.difficulty === lvl
                          ? 'bg-[#0071e3] text-white'
                          : 'bg-[#f5f5f7] dark:bg-zinc-800 text-[#6e6e73] dark:text-zinc-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1.5">
                    Questions
                  </label>
                  <select
                    value={customConfig.questionCount}
                    onChange={(e) =>
                      setCustomConfig({ ...customConfig, questionCount: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-2xl bg-[#f5f5f7] dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs font-medium text-[#1d1d1f] dark:text-white"
                  >
                    {[5, 10, 15, 20].map((n) => (
                      <option key={n} value={n}>{n} Questions</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1.5">
                    Duration
                  </label>
                  <select
                    value={customConfig.durationMinutes}
                    onChange={(e) =>
                      setCustomConfig({ ...customConfig, durationMinutes: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-2xl bg-[#f5f5f7] dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs font-medium text-[#1d1d1f] dark:text-white"
                  >
                    {[5, 10, 15, 20, 30].map((m) => (
                      <option key={m} value={m}>{m} Minutes</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                {onOpenPractice && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomModal(false);
                      onOpenPractice();
                    }}
                    className="px-4 py-2.5 rounded-full bg-[#f5f5f7] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[#1d1d1f] dark:text-white text-xs font-semibold cursor-pointer"
                  >
                    Practice Mode
                  </button>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Start Timed Mock</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
