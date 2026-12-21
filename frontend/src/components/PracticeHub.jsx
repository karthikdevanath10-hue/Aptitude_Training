import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from 'lucide-react';
import { getQuestions } from '../services/dataService';
import {
  addMistakeQuestion,
  getBookmarkedQuestions,
  reportQuestion,
  resolveMistakeQuestion,
  toggleQuestionBookmark,
} from '../utils/learningStorage';

const PRACTICE_MODES = [
  { id: 'quick', label: 'Quick Practice', desc: '5–10 questions fast', count: 5 },
  { id: 'topic', label: 'Topic Practice', desc: 'Focus on one topic', count: 10 },
  { id: 'mixed', label: 'Mixed Practice', desc: 'Across all sections', count: 10 },
  { id: 'untimed', label: 'Untimed Learn', desc: 'No clock pressure', count: 10 },
  { id: 'timed', label: 'Timed Drill', desc: '60s per question', count: 8 },
  { id: 'adaptive', label: 'Adaptive Mode', desc: 'Scales difficulty', count: 8 },
  { id: 'challenge', label: 'Challenge Mode', desc: 'Hard & Med only', count: 8 },
  { id: 'daily', label: 'Daily Practice', desc: 'Today’s fresh set', count: 5 },
  { id: 'weak', label: 'Weak Topic Drill', desc: 'Target low accuracy', count: 8 },
  { id: 'random', label: 'Random Set', desc: 'Shuffled mix', count: 10 },
  { id: 'pattern', label: 'Exam Pattern', desc: 'Campus placement mix', count: 10 },
];

export default function PracticeHub({
  userId,
  initialCategory = '',
  onOpenLearn,
}) {
  const [allQuestions, setAllQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedMode, setSelectedMode] = useState('quick');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  // Active Practice Session
  const [sessionQuestions, setSessionQuestions] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [timeSpentOnQ, setTimeSpentOnQ] = useState(0);
  const [stats, setStats] = useState({ attempted: 0, correct: 0 });
  const [reportNotice, setReportNotice] = useState('');

  const [bookmarks, setBookmarks] = useState(() => getBookmarkedQuestions(userId));

  useEffect(() => {
    getQuestions()
      .then((data) => {
        setAllQuestions(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (initialCategory) setSelectedCategory(initialCategory);
  }, [initialCategory]);

  // Optional timer for Timed mode
  useEffect(() => {
    if (!sessionQuestions || selectedMode !== 'timed' || checked) return undefined;
    if (secondsLeft === null || secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionQuestions, selectedMode, checked, secondsLeft]);

  const categories = useMemo(() => {
    const set = new Set(allQuestions.map((q) => q.category_name).filter(Boolean));
    return ['All Categories', ...Array.from(set)];
  }, [allQuestions]);

  const startPracticeSession = () => {
    let pool = [...allQuestions];
    if (selectedCategory && selectedCategory !== 'All Categories') {
      pool = pool.filter((q) =>
        (q.category_name || '').toLowerCase().includes(selectedCategory.toLowerCase())
      );
    }
    if (selectedDifficulty) {
      pool = pool.filter((q) => String(q.difficulty) === String(selectedDifficulty));
    } else if (selectedMode === 'challenge') {
      const hard = pool.filter((q) => Number(q.difficulty) >= 2);
      if (hard.length > 0) pool = hard;
    }

    if (pool.length === 0) pool = [...allQuestions];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const modeObj = PRACTICE_MODES.find((m) => m.id === selectedMode) || PRACTICE_MODES[0];
    const chosen = shuffled.slice(0, Math.min(modeObj.count, shuffled.length));

    setSessionQuestions(chosen);
    setCurrentIdx(0);
    setSelectedOption(null);
    setChecked(false);
    setShowHint(false);
    setStats({ attempted: 0, correct: 0 });
    setQuestionStartTime(Date.now());
    setSecondsLeft(selectedMode === 'timed' ? 60 : null);
  };

  const currentQ = sessionQuestions ? sessionQuestions[currentIdx] : null;
  const isBookmarked = currentQ ? bookmarks.some((b) => b.id === currentQ.id) : false;

  const handleCheckAnswer = () => {
    if (!currentQ || !selectedOption || checked) return;
    const elapsed = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));
    setTimeSpentOnQ(elapsed);
    setChecked(true);

    const isCorrect = selectedOption === currentQ.correct_option_id;
    setStats((prev) => ({
      attempted: prev.attempted + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
    }));

    if (isCorrect) {
      resolveMistakeQuestion(userId, currentQ.id);
    } else {
      addMistakeQuestion(userId, currentQ);
    }
  };

  const handleNextQuestion = () => {
    if (!sessionQuestions) return;
    if (currentIdx + 1 < sessionQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setChecked(false);
      setShowHint(false);
      setReportNotice('');
      setQuestionStartTime(Date.now());
      setSecondsLeft(selectedMode === 'timed' ? 60 : null);
    } else {
      setSessionQuestions(null);
    }
  };

  const handleToggleBookmark = () => {
    if (!currentQ) return;
    const next = toggleQuestionBookmark(userId, currentQ);
    setBookmarks([...next]);
  };

  const handleReport = () => {
    if (!currentQ) return;
    reportQuestion(currentQ, 'Flagged during Practice Hub session', userId);
    setReportNotice('Reported to Admin for review.');
    setTimeout(() => setReportNotice(''), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#0071e3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ACTIVE PRACTICE QUESTION RUNNER
  if (sessionQuestions && currentQ) {
    const isCorrect = checked && selectedOption === currentQ.correct_option_id;
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl px-4 py-3">
          <button
            type="button"
            onClick={() => setSessionQuestions(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Exit Practice
          </button>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="text-[#0071e3]">
              Q {currentIdx + 1} / {sessionQuestions.length}
            </span>
            <span className="text-emerald-600">
              Score: {stats.correct}/{stats.attempted}
            </span>
            {secondsLeft !== null && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-mono">
                <Clock className="w-3.5 h-3.5" /> {secondsLeft}s
              </span>
            )}
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <span className="px-2.5 py-0.5 rounded-full bg-[#0071e3]/10 text-[#0071e3]">
                {currentQ.category_name || 'Aptitude'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73]">
                {currentQ.sub_topic_name || 'General'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
                {Number(currentQ.difficulty) === 1
                  ? 'Easy'
                  : Number(currentQ.difficulty) === 2
                  ? 'Medium'
                  : 'Hard'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleBookmark}
                title="Bookmark Question"
                className={`p-1.5 rounded-full cursor-pointer ${
                  isBookmarked
                    ? 'bg-[#0071e3]/10 text-[#0071e3]'
                    : 'bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#0071e3]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleReport}
                title="Report Question"
                className="p-1.5 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73] hover:text-rose-600 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {reportNotice && (
            <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
              {reportNotice}
            </div>
          )}

          <h2 className="text-base sm:text-lg font-semibold text-[#1d1d1f] dark:text-white leading-relaxed">
            {currentQ.prompt}
          </h2>

          {showHint && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
              <strong>Hint:</strong> Focus on the core formula for{' '}
              <strong>{currentQ.sub_topic_name || 'this topic'}</strong> and eliminate options that are out of scale.
            </div>
          )}

          {/* Options */}
          <div className="space-y-2.5">
            {(currentQ.options || []).map((opt) => {
              const isSelected = selectedOption === opt.id;
              const isRight = opt.id === currentQ.correct_option_id;

              let optClass =
                'bg-[#f5f5f7] dark:bg-slate-800/60 border-transparent hover:border-[#0071e3]/40 text-[#1d1d1f] dark:text-slate-100';
              if (!checked && isSelected) {
                optClass =
                  'bg-[#0071e3]/10 border-[#0071e3] text-[#0071e3] dark:text-blue-300 font-semibold';
              } else if (checked && isRight) {
                optClass =
                  'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold';
              } else if (checked && isSelected && !isRight) {
                optClass =
                  'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-800 dark:text-rose-200';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedOption(opt.id)}
                  className={`w-full text-left px-4 py-3 rounded-2xl border text-sm flex items-center gap-3 cursor-pointer transition-colors ${optClass}`}
                >
                  <span className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-black/10 dark:border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {opt.id}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Immediate Feedback Box */}
          {checked && (
            <div
              className={`p-4 rounded-2xl border space-y-2 text-xs ${
                isCorrect
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1.5">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-800 dark:text-emerald-300">
                        Correct! (+1.0)
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600" />
                      <span className="text-rose-800 dark:text-rose-300">
                        Incorrect — Correct Answer is Option {currentQ.correct_option_id} (Added to Mistakes Queue)
                      </span>
                    </>
                  )}
                </span>
                <span className="text-[#6e6e73] font-mono">{timeSpentOnQ}s</span>
              </div>
              <div className="text-[#1d1d1f] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                <strong>Solution:</strong> {currentQ.explanation}
              </div>
              {!isCorrect && onOpenLearn && (
                <button
                  type="button"
                  onClick={() => onOpenLearn()}
                  className="text-[#0071e3] font-semibold hover:underline cursor-pointer"
                >
                  Revise this topic in Learn Hub &rarr;
                </button>
              )}
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2 flex items-center justify-end gap-3">
            {!checked ? (
              <button
                type="button"
                disabled={!selectedOption}
                onClick={handleCheckAnswer}
                className="px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                Check Answer
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-6 py-2.5 rounded-full bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>
                  {currentIdx + 1 < sessionQuestions.length ? 'Next Question' : 'Finish Practice'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // PRACTICE HUB SETUP VIEW
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3] mb-1">
            Practice Hub &bull; Immediate Feedback Mode
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
            Topic &amp; Mode Practice
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-1">
            Solve questions with hints, instant solutions, and automatic mistake tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={startPracticeSession}
          className="px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium inline-flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Start Practice</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-3">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full sm:w-auto flex-1 px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 rounded-2xl text-xs font-semibold text-[#1d1d1f] dark:text-white focus:outline-none"
        >
          {categories.map((c) => (
            <option key={c} value={c === 'All Categories' ? '' : c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="w-full sm:w-auto px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 rounded-2xl text-xs font-semibold text-[#1d1d1f] dark:text-white focus:outline-none"
        >
          <option value="">All Difficulties</option>
          <option value="1">Easy (Level 1)</option>
          <option value="2">Medium (Level 2)</option>
          <option value="3">Hard (Level 3)</option>
        </select>
      </div>

      {/* 11 Practice Modes Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {PRACTICE_MODES.map((mode) => {
          const active = selectedMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setSelectedMode(mode.id)}
              className={`card-live text-left p-5 rounded-3xl border cursor-pointer space-y-1.5 ${
                active
                  ? 'bg-[#0071e3] text-white border-[#0071e3]'
                  : 'bg-white dark:bg-slate-900 border-black/[0.05] dark:border-slate-800 text-[#1d1d1f] dark:text-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{mode.label}</span>
                <Zap className={`w-4 h-4 ${active ? 'text-white' : 'text-[#0071e3]'}`} />
              </div>
              <p className={`text-xs ${active ? 'text-blue-100' : 'text-[#6e6e73] dark:text-slate-400'}`}>
                {mode.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
