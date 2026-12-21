import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  RefreshCw,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { getDashboardData } from '../services/dataService';
import { LESSONS_CATALOG } from '../data/learningContent';
import { getLessonState } from '../utils/learningStorage';

export default function Dashboard({
  onStartTest,
  onSelectAttempt,
  onNavigateView,
  currentUser,
  userId,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const targetUserId = userId || currentUser?.id;

  const fetchMetrics = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const result = await getDashboardData(targetUserId);
      setData(result);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [targetUserId]);

  if (loading) {
    return (
      <div className="min-h-[55vh] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-2.5">
          <div className="w-8 h-8 border-3 border-[#0071e3] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#6e6e73] dark:text-slate-400 text-xs font-medium">
            Loading your overview...
          </p>
        </div>
      </div>
    );
  }

  const user = data?.user || {};
  const metrics = data?.metrics || {};
  const categories = data?.category_breakdown || [];
  const recentAttempts = (data?.recent_attempts || []).slice(0, 3);
  const dailyGoal = data?.daily_goal || {
    target_questions: 10,
    completed_questions: 0,
    streak_active_today: false,
  };

  const currentStreak = Number(user.current_streak || 0);
  const longestStreak = Number(user.longest_streak || 0);
  const totalTests = Number(metrics.total_tests || 0);
  const accuracyPct = Math.min(100, Math.max(0, Number(metrics.average_accuracy || 0)));
  const totalSolved = categories.reduce((sum, c) => sum + Number(c.total_answered || 0), 0);
  const goalProgress = Math.min(
    100,
    Math.round((dailyGoal.completed_questions / (dailyGoal.target_questions || 10)) * 100)
  );

  const attemptedCategories = categories.filter((c) => Number(c.total_answered || 0) > 0);
  const weakestCategory =
    attemptedCategories.length > 0
      ? [...attemptedCategories].sort(
          (a, b) => (a.accuracy_percentage || 0) - (b.accuracy_percentage || 0)
        )[0]
      : null;

  // Determine "Continue Learning" lesson from real local lesson state
  const lessonState = getLessonState(targetUserId);
  const lastLessonEntry = Object.entries(lessonState).sort(
    (a, b) => new Date(b[1]?.updatedAt || 0) - new Date(a[1]?.updatedAt || 0)
  )[0];
  const continueLesson =
    (lastLessonEntry && LESSONS_CATALOG.find((l) => l.id === lastLessonEntry[0])) ||
    LESSONS_CATALOG[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* A. Compact Welcome Header */}
      <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
              Welcome back, {user.full_name?.split(' ')[0] || 'Candidate'}
            </h1>
            <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400">
              {dailyGoal.streak_active_today
                ? `You're on track today with a ${currentStreak}-day streak.`
                : currentStreak > 0
                ? `Complete a quick drill today to keep your ${currentStreak}-day streak going.`
                : 'Start a quick drill today to begin building your preparation streak.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fetchMetrics(true)}
              disabled={refreshing}
              title="Refresh overview"
              aria-label="Refresh overview"
              className="p-2.5 rounded-full bg-[#f5f5f7] dark:bg-slate-800 hover:bg-black/[0.06] dark:hover:bg-slate-700 text-[#6e6e73] dark:text-slate-300 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onNavigateView?.('learn')}
              className="px-4 py-2 rounded-full bg-[#f5f5f7] dark:bg-slate-800 hover:bg-black/[0.06] dark:hover:bg-slate-700 text-[#1d1d1f] dark:text-white text-xs font-semibold cursor-pointer"
            >
              Continue Learning
            </button>
            <button
              type="button"
              onClick={() => onStartTest?.(null)}
              className="px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>Quick Practice</span>
            </button>
          </div>
        </div>

        {/* Daily Goal Bar */}
        <div className="pt-3 border-t border-black/[0.05] dark:border-slate-800 flex items-center gap-3 text-xs">
          <span className="font-semibold text-[#6e6e73] dark:text-slate-400 shrink-0">
            Daily Goal: {dailyGoal.completed_questions}/{dailyGoal.target_questions || 10} Qs
          </span>
          <div className="flex-1 h-2 bg-[#f5f5f7] dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0071e3] rounded-full transition-all duration-700"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
          <span className="font-bold text-[#1d1d1f] dark:text-white shrink-0">{goalProgress}%</span>
        </div>
      </div>

      {/* B. 4 Compact Key Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateView?.('achievements')}
          className="card-live text-left bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4 shadow-xs flex items-center gap-3 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 fill-amber-500" />
          </div>
          <div className="min-w-0">
            <div className="text-xl font-extrabold text-[#1d1d1f] dark:text-white leading-tight">
              {currentStreak}d
            </div>
            <div className="text-[11px] text-[#6e6e73] dark:text-slate-400 truncate">
              Streak &bull; Best {longestStreak}d
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView?.('history')}
          className="card-live text-left bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4 shadow-xs flex items-center gap-3 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl font-extrabold text-[#1d1d1f] dark:text-white leading-tight">
              {totalTests}
            </div>
            <div className="text-[11px] text-[#6e6e73] dark:text-slate-400 truncate">
              Assessments
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView?.('analytics')}
          className="card-live text-left bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4 shadow-xs flex items-center gap-3 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl font-extrabold text-[#1d1d1f] dark:text-white leading-tight">
              {accuracyPct}%
            </div>
            <div className="text-[11px] text-[#6e6e73] dark:text-slate-400 truncate">
              Overall Accuracy
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView?.('analytics')}
          className="card-live text-left bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4 shadow-xs flex items-center gap-3 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl font-extrabold text-[#1d1d1f] dark:text-white leading-tight">
              {totalSolved}
            </div>
            <div className="text-[11px] text-[#6e6e73] dark:text-slate-400 truncate">
              Questions Solved
            </div>
          </div>
        </button>
      </div>

      {/* C. Recommended Next Session & D. Continue Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#0071e3]">
              <Sparkles className="w-3 h-3" />
              <span>Recommended Next Session</span>
            </span>
            {weakestCategory ? (
              <>
                <h2 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                  Improve {weakestCategory.category_name}
                </h2>
                <p className="text-xs text-[#6e6e73] dark:text-slate-400">
                  Your current accuracy is{' '}
                  <strong className="text-[#1d1d1f] dark:text-white">
                    {weakestCategory.accuracy_percentage}%
                  </strong>
                  . Practice 10 targeted questions to raise it above 75%.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                  Take Your Diagnostic Session
                </h2>
                <p className="text-xs text-[#6e6e73] dark:text-slate-400">
                  Complete one practice set or mock exam to unlock personalized topic recommendations.
                </p>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateView?.('practice')}
              className="px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer"
            >
              Start Practice
            </button>
            <button
              type="button"
              onClick={() => onNavigateView?.('learn')}
              className="px-4 py-2 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-[#1d1d1f] dark:text-white text-xs font-semibold cursor-pointer"
            >
              Review Formulas
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6e6e73] dark:text-slate-400">
              <BookOpen className="w-3 h-3 text-[#0071e3]" />
              <span>Continue Learning</span>
            </span>
            <h2 className="text-sm font-bold text-[#1d1d1f] dark:text-white leading-snug">
              {continueLesson?.title}
            </h2>
            <p className="text-[11px] text-[#6e6e73] dark:text-slate-400">
              {continueLesson?.category} &bull; {continueLesson?.estimatedMinutes} min read
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView?.('learn')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0071e3] hover:underline cursor-pointer self-start"
          >
            <span>Open Lesson</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* E. Recent Assessment Preview (Latest 3 only) */}
      <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-[#1d1d1f] dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#0071e3]" />
            <span>Recent Assessments</span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigateView?.('history')}
            className="text-xs font-semibold text-[#0071e3] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>View All History</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentAttempts.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-[#f5f5f7]/60 dark:bg-slate-800/40 space-y-2">
            <p className="text-xs sm:text-sm font-semibold text-[#1d1d1f] dark:text-slate-200">
              No assessments completed yet
            </p>
            <p className="text-[11px] text-[#6e6e73] dark:text-slate-400">
              Your latest 3 submissions will appear here after your first mock exam.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.05] dark:divide-slate-800">
            {recentAttempts.map((att) => (
              <button
                key={att.id}
                type="button"
                onClick={() => onSelectAttempt?.(att.id)}
                className="w-full text-left py-3 px-2 rounded-xl hover:bg-[#f5f5f7]/70 dark:hover:bg-slate-800/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1d1d1f] dark:text-white truncate">
                    {att.test_title}
                  </div>
                  <div className="text-[11px] text-[#6e6e73] dark:text-slate-400">
                    {Math.floor((att.total_time_spent_seconds || 0) / 60)}m{' '}
                    {(att.total_time_spent_seconds || 0) % 60}s &bull; {att.status}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs shrink-0">
                  <span className="font-bold text-[#0071e3]">{att.score} pts</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {att.accuracy_percentage}%
                  </span>
                  <span className="text-[#0071e3] font-semibold inline-flex items-center gap-0.5">
                    Scorecard <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
