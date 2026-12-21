import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Lightbulb,
  PlayCircle,
  Search,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  FORMULA_LIBRARY,
  FULL_SYLLABUS,
  LESSONS_CATALOG,
} from '../data/learningContent';
import {
  getBookmarkedFormulas,
  getLessonState,
  toggleFormulaBookmark,
  updateLessonState,
} from '../utils/learningStorage';

export default function LearnHub({ userId, onStartTopicPractice }) {
  const [subTab, setSubTab] = useState('read'); // 'read' | 'formulas' | 'sims' | 'videos' | 'syllabus'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLesson, setActiveLesson] = useState(null);
  const [fontSize, setFontSize] = useState('base'); // 'sm' | 'base' | 'lg'
  const [tryThisChoice, setTryThisChoice] = useState(null);

  const [lessonState, setLessonState] = useState(() => getLessonState(userId));
  const [bookmarkedFormulas, setBookmarkedFormulas] = useState(() =>
    getBookmarkedFormulas(userId)
  );

  // Interactive Simulations State
  const [workA, setWorkA] = useState(12);
  const [workB, setWorkB] = useState(16);
  const [trainLen, setTrainLen] = useState(240);
  const [platLen, setPlatLen] = useState(650);
  const [trainSpeedKmh, setTrainSpeedKmh] = useState(36);
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(10);
  const [years, setYears] = useState(3);

  const categories = ['All', ...FULL_SYLLABUS.map((c) => c.name)];

  const filteredLessons = useMemo(() => {
    return LESSONS_CATALOG.filter((l) => {
      const matchCat = selectedCategory === 'All' || l.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FORMULA_LIBRARY.filter(
      (f) =>
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.topic.toLowerCase().includes(q) ||
        f.items.some((i) => i.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleToggleLessonFlag = (lessonId, field) => {
    const current = lessonState[lessonId] || {};
    const next = updateLessonState(userId, lessonId, { [field]: !current[field] });
    setLessonState({ ...next });
  };

  const handleSaveNote = (lessonId, note) => {
    const next = updateLessonState(userId, lessonId, { note });
    setLessonState({ ...next });
  };

  const handleToggleFormula = (formulaId) => {
    const next = toggleFormulaBookmark(userId, formulaId);
    setBookmarkedFormulas([...next]);
  };

  const completedCount = Object.values(lessonState).filter((s) => s.completed).length;

  // Simulation calculations
  const combinedDays = ((workA * workB) / (workA + workB)).toFixed(2);
  const speedMs = (trainSpeedKmh * 5) / 18;
  const crossTime = ((trainLen + platLen) / speedMs).toFixed(1);
  const siAmount = principal + (principal * rate * years) / 100;
  const ciAmount = principal * Math.pow(1 + rate / 100, years);

  const textClass =
    fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3] mb-1">
            Learn Hub &bull; {completedCount}/{LESSONS_CATALOG.length} Lessons Completed
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
            Learn Concepts, Formulas &amp; Shortcuts
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-1">
            Build strong fundamentals before practicing timed questions.
          </p>
        </div>

        {/* Sub-tab Switcher */}
        <div className="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-2xl border border-black/[0.06] dark:border-slate-800">
          {[
            { id: 'read', label: 'Read & Learn', icon: BookOpen },
            { id: 'formulas', label: 'Formulas', icon: Calculator },
            { id: 'sims', label: 'Simulations', icon: Sliders },
            { id: 'videos', label: 'Videos', icon: PlayCircle },
            { id: 'syllabus', label: 'Full Syllabus', icon: Sparkles },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSubTab(t.id);
                  setActiveLesson(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0071e3] text-white'
                    : 'text-[#6e6e73] dark:text-slate-300 hover:text-[#1d1d1f] dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Category Filter for Read / Formulas */}
      {(subTab === 'read' || subTab === 'formulas') && !activeLesson && (
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#86868b] absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                subTab === 'read'
                  ? 'Search lessons by topic or keyword...'
                  : 'Search formulas, identities, divisibility rules...'
              }
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-2xl text-sm text-[#1d1d1f] dark:text-white placeholder-[#86868b] focus:outline-none focus:border-[#0071e3]"
            />
          </div>

          {subTab === 'read' && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2 bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-2xl text-xs font-semibold text-[#1d1d1f] dark:text-slate-200 focus:outline-none focus:border-[#0071e3]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* TAB 1: READ & LEARN */}
      {subTab === 'read' && !activeLesson && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLessons.map((lesson) => {
            const st = lessonState[lesson.id] || {};
            return (
              <div
                key={lesson.id}
                onClick={() => {
                  setActiveLesson(lesson);
                  setTryThisChoice(null);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveLesson(lesson);
                    setTryThisChoice(null);
                  }
                }}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">
                      {lesson.category}
                    </span>
                    <span className="text-[11px] font-medium text-[#6e6e73] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {lesson.estimatedMinutes} min
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white leading-snug">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                    {lesson.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/[0.05] dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {st.completed && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    )}
                    {st.bookmarked && (
                      <Bookmark className="w-3.5 h-3.5 text-[#0071e3] fill-[#0071e3]" />
                    )}
                  </div>
                  <span className="text-xs font-semibold text-[#0071e3] inline-flex items-center gap-1">
                    Read Lesson <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LESSON READER VIEW */}
      {subTab === 'read' && activeLesson && (
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.06] dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveLesson(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-xs font-semibold text-[#1d1d1f] dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Lessons
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full bg-[#f5f5f7] dark:bg-slate-800 p-0.5 text-[11px] font-semibold">
                {['sm', 'base', 'lg'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontSize(sz)}
                    className={`px-2.5 py-1 rounded-full cursor-pointer ${
                      fontSize === sz
                        ? 'bg-white dark:bg-slate-900 text-[#1d1d1f] dark:text-white shadow-2xs'
                        : 'text-[#6e6e73]'
                    }`}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleToggleLessonFlag(activeLesson.id, 'bookmarked')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer flex items-center gap-1 ${
                  lessonState[activeLesson.id]?.bookmarked
                    ? 'bg-[#0071e3] text-white border-[#0071e3]'
                    : 'border-black/10 dark:border-slate-700 text-[#1d1d1f] dark:text-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{lessonState[activeLesson.id]?.bookmarked ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleLessonFlag(activeLesson.id, 'completed')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer flex items-center gap-1 ${
                  lessonState[activeLesson.id]?.completed
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'border-black/10 dark:border-slate-700 text-[#1d1d1f] dark:text-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {lessonState[activeLesson.id]?.completed ? 'Completed' : 'Mark Completed'}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0071e3] uppercase tracking-wider">
              {activeLesson.category} &bull; {activeLesson.topic} &bull; {activeLesson.estimatedMinutes} min read
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1d1d1f] dark:text-white">
              {activeLesson.title}
            </h2>
            <p className={`${textClass} text-[#6e6e73] dark:text-slate-300 leading-relaxed`}>
              {activeLesson.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/60 space-y-2.5">
              <h3 className="text-sm font-bold text-[#1d1d1f] dark:text-white">
                Key Formulas &amp; Rules
              </h3>
              <ul className={`space-y-1.5 ${textClass} text-[#1d1d1f] dark:text-slate-200 font-mono`}>
                {activeLesson.formulas.map((f, i) => (
                  <li key={i}>&bull; {f}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40 space-y-2.5">
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" /> Speed Shortcuts
              </h3>
              <ul className={`space-y-1.5 ${textClass} text-amber-900/90 dark:text-amber-200`}>
                {activeLesson.shortcuts.map((s, i) => (
                  <li key={i}>&bull; {s}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Solved Example */}
          <div className="p-5 rounded-2xl border border-black/[0.08] dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#0071e3]">
              Step-by-Step Solved Example
            </div>
            <p className="text-sm font-semibold text-[#1d1d1f] dark:text-white">
              {activeLesson.solvedExample.question}
            </p>
            <ol className={`list-decimal pl-5 space-y-1 ${textClass} text-[#6e6e73] dark:text-slate-300`}>
              {activeLesson.solvedExample.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <div className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl">
              <strong>Alternative Method:</strong> {activeLesson.solvedExample.altMethod}
            </div>
          </div>

          {/* Common Mistakes */}
          <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-800/40 space-y-2">
            <h3 className="text-sm font-bold text-rose-800 dark:text-rose-300">
              Common Mistakes to Avoid
            </h3>
            <ul className="space-y-1 text-xs text-rose-700 dark:text-rose-300">
              {activeLesson.commonMistakes.map((m, i) => (
                <li key={i}>&bull; {m}</li>
              ))}
            </ul>
          </div>

          {/* Inline Try This Concept Check */}
          {activeLesson.tryThis && (
            <div className="p-5 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/60 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0071e3]">
                Try This Concept Check
              </div>
              <p className="text-sm font-semibold text-[#1d1d1f] dark:text-white">
                {activeLesson.tryThis.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeLesson.tryThis.options.map((opt, idx) => {
                  const picked = tryThisChoice === idx;
                  const isCorrect = idx === activeLesson.tryThis.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTryThisChoice(idx)}
                      className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        tryThisChoice === null
                          ? 'bg-white dark:bg-slate-900 border-black/10 dark:border-slate-700 hover:border-[#0071e3]'
                          : isCorrect
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                          : picked
                          ? 'bg-rose-50 border-rose-400 text-rose-800'
                          : 'bg-white dark:bg-slate-900 border-black/10 opacity-60'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {tryThisChoice !== null && (
                <div className="text-xs text-[#1d1d1f] dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-xl border border-black/[0.06]">
                  <strong>Explanation:</strong> {activeLesson.tryThis.explanation}
                </div>
              )}
            </div>
          )}

          {/* Personal Notes & Practice CTA */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2 border-t border-black/[0.06] dark:border-slate-800">
            <div className="md:col-span-8">
              <label className="block text-xs font-bold text-[#6e6e73] mb-1">
                Your Personal Notes (auto-saved)
              </label>
              <textarea
                rows={2}
                value={lessonState[activeLesson.id]?.note || ''}
                onChange={(e) => handleSaveNote(activeLesson.id, e.target.value)}
                placeholder="Write a quick reminder or shortcut note for revision..."
                className="w-full px-3.5 py-2 bg-[#f5f5f7] dark:bg-slate-800 rounded-xl text-xs text-[#1d1d1f] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/30"
              />
            </div>
            <div className="md:col-span-4 flex justify-end">
              <button
                type="button"
                onClick={() => onStartTopicPractice && onStartTopicPractice(activeLesson.category)}
                className="w-full md:w-auto px-5 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Practice This Topic</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FORMULA & SHORTCUT LIBRARY */}
      {subTab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredFormulas.map((card) => {
            const saved = bookmarkedFormulas.includes(card.id);
            return (
              <div
                key={card.id}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">
                      {card.topic}
                    </div>
                    <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                      {card.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleFormula(card.id)}
                    className={`p-2 rounded-full cursor-pointer ${
                      saved
                        ? 'bg-[#0071e3]/10 text-[#0071e3]'
                        : 'bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#0071e3]' : ''}`} />
                  </button>
                </div>
                <div className="space-y-1.5 bg-[#f5f5f7] dark:bg-slate-800/70 p-4 rounded-2xl font-mono text-xs text-[#1d1d1f] dark:text-slate-200">
                  {card.items.map((item, idx) => (
                    <div key={idx}>{item}</div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: INTERACTIVE SIMULATIONS */}
      {subTab === 'sims' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Sim 1: Time & Work */}
          <div className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">
              Interactive Simulator
            </div>
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
              Time &amp; Work Combined Rate
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Person A Days</span>
                  <span className="text-[#0071e3]">{workA} days</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  value={workA}
                  onChange={(e) => setWorkA(Number(e.target.value))}
                  className="w-full accent-[#0071e3]"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Person B Days</span>
                  <span className="text-[#0071e3]">{workB} days</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  value={workB}
                  onChange={(e) => setWorkB(Number(e.target.value))}
                  className="w-full accent-[#0071e3]"
                />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800 space-y-1 text-xs">
              <div className="text-[#6e6e73]">Together Time = (A × B) / (A + B)</div>
              <div className="text-xl font-extrabold text-[#1d1d1f] dark:text-white">
                {combinedDays} days
              </div>
            </div>
          </div>

          {/* Sim 2: Train Crossing */}
          <div className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">
              Interactive Simulator
            </div>
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
              Train &amp; Platform Crossing
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Train Length</span>
                  <span className="text-[#0071e3]">{trainLen} m</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="500"
                  step="10"
                  value={trainLen}
                  onChange={(e) => setTrainLen(Number(e.target.value))}
                  className="w-full accent-[#0071e3]"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Platform Length</span>
                  <span className="text-[#0071e3]">{platLen} m</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="10"
                  value={platLen}
                  onChange={(e) => setPlatLen(Number(e.target.value))}
                  className="w-full accent-[#0071e3]"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Speed</span>
                  <span className="text-[#0071e3]">
                    {trainSpeedKmh} km/h ({speedMs.toFixed(1)} m/s)
                  </span>
                </div>
                <input
                  type="range"
                  min="18"
                  max="108"
                  step="9"
                  value={trainSpeedKmh}
                  onChange={(e) => setTrainSpeedKmh(Number(e.target.value))}
                  className="w-full accent-[#0071e3]"
                />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800 space-y-1 text-xs">
              <div className="text-[#6e6e73]">Total Distance: {trainLen + platLen} m</div>
              <div className="text-xl font-extrabold text-[#1d1d1f] dark:text-white">
                {crossTime} seconds
              </div>
            </div>
          </div>

          {/* Sim 3: SI vs CI */}
          <div className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">
              Interactive Simulator
            </div>
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
              Simple vs. Compound Interest
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Principal</span>
                  <span className="text-[#0071e3]">₹{principal.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="50000"
                  step="1000"
                  value={principal}
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                  className="w-full accent-[#0071e3]"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Rate &amp; Years</span>
                  <span className="text-[#0071e3]">
                    {rate}% for {years} yrs
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range"
                    min="4"
                    max="25"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full accent-[#0071e3]"
                  />
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full accent-[#0071e3]"
                  />
                </div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800 space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Simple Interest Total:</span>
                <strong>₹{Math.round(siAmount).toLocaleString()}</strong>
              </div>
              <div className="flex justify-between text-[#0071e3]">
                <span>Compound Interest Total:</span>
                <strong>₹{Math.round(ciAmount).toLocaleString()}</strong>
              </div>
              <div className="flex justify-between text-emerald-600 pt-1 border-t border-black/[0.06]">
                <span>Extra CI Gain:</span>
                <strong>+₹{Math.round(ciAmount - siAmount).toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: VIDEO LESSONS */}
      {subTab === 'videos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {LESSONS_CATALOG.map((lesson) => {
            const watched = lessonState[lesson.id]?.watched;
            return (
              <div
                key={lesson.id}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">
                    {lesson.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleLessonFlag(lesson.id, 'watched')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      watched
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73]'
                    }`}
                  >
                    {watched ? 'Watched ✓' : 'Mark Watched'}
                  </button>
                </div>
                <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                  {lesson.title}
                </h3>
                <p className="text-xs text-[#6e6e73] dark:text-slate-400">
                  {lesson.summary}
                </p>
                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setSubTab('read');
                      setActiveLesson(lesson);
                    }}
                    className="text-xs font-semibold text-[#0071e3] hover:underline cursor-pointer"
                  >
                    Open Lesson Notes &amp; Examples &rarr;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: COMPLETE 5-CATEGORY SYLLABUS */}
      {subTab === 'syllabus' && (
        <div className="space-y-5">
          {FULL_SYLLABUS.map((cat) => (
            <div
              key={cat.id}
              className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#6e6e73] dark:text-slate-400">
                    {cat.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onStartTopicPractice && onStartTopicPractice(cat.name)}
                  className="px-4 py-1.5 rounded-full bg-[#0071e3] text-white text-xs font-medium self-start sm:self-auto cursor-pointer"
                >
                  Practice {cat.shortName}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {cat.topics.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/60 space-y-1"
                  >
                    <div className="text-xs font-bold text-[#1d1d1f] dark:text-white">
                      {t.name}
                    </div>
                    <div className="text-[11px] text-[#6e6e73] dark:text-slate-400">
                      {t.subtopics.join(' • ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
