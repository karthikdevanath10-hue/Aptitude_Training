import React, { useState, useEffect } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Dices,
  Flame,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StreakHeatmap from './StreakHeatmap';
import { getDashboardData } from '../services/dataService';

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
  const [breakdownView, setBreakdownView] = useState('bars'); // 'bars' | 'chart'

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
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-9 h-9 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
            Syncing placement analytics...
          </p>
        </div>
      </div>
    );
  }

  const user = data?.user || {};
  const metrics = data?.metrics || {};
  const categories = data?.category_breakdown || [];
  const subTopics = data?.sub_topic_performance || [];
  const recentAttempts = data?.recent_attempts || [];
  const activityGrid = data?.activity_grid || [];
  const companyReadiness = data?.company_readiness || [];
  const dailyGoal = data?.daily_goal || {
    target_questions: 10,
    completed_questions: 0,
    streak_active_today: false,
  };

  const currentStreak = user.current_streak || 0;
  const longestStreak = user.longest_streak || 0;
  const accuracyPct = Math.min(100, Math.max(0, Number(metrics.average_accuracy || 0)));
  const goalProgress = Math.min(
    100,
    Math.round(
      (dailyGoal.completed_questions / (dailyGoal.target_questions || 10)) * 100
    )
  );

  // SVG circular gauge math for Accuracy KPI
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (accuracyPct / 100) * ringCircumference;

  // Smart recommendation & XP / Achievements derived from real metrics
  const totalTests = Number(metrics.total_tests || 0);
  const totalSolved = categories.reduce((sum, c) => sum + Number(c.total_answered || 0), 0);
  const attemptedCategories = categories.filter((c) => Number(c.total_answered || 0) > 0);
  const weakestCategory =
    attemptedCategories.length > 0
      ? [...attemptedCategories].sort(
          (a, b) => (a.accuracy_percentage || 0) - (b.accuracy_percentage || 0)
        )[0]
      : null;

  const xpPoints = totalSolved * 10 + totalTests * 50 + currentStreak * 20;
  const level = Math.max(1, Math.floor(xpPoints / 250) + 1);
  const levelProgress = Math.min(100, Math.round(((xpPoints % 250) / 250) * 100));

  const achievements = [
    {
      id: 'first_test',
      title: 'First Step',
      desc: 'Complete 1 assessment',
      unlocked: totalTests >= 1,
    },
    {
      id: 'streak_3',
      title: 'Consistent',
      desc: 'Reach a 3-day streak',
      unlocked: longestStreak >= 3,
    },
    {
      id: 'accuracy_80',
      title: 'Sharp Shooter',
      desc: 'Hit 80%+ accuracy',
      unlocked: totalTests >= 1 && accuracyPct >= 80,
    },
    {
      id: 'solver_50',
      title: 'Practice Pro',
      desc: 'Solve 50+ questions',
      unlocked: totalSolved >= 50,
    },
    {
      id: 'mock_5',
      title: 'Mock Master',
      desc: 'Finish 5 mock tests',
      unlocked: totalTests >= 5,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
      {/* Hero Banner (Clean Apple-inspired blue gradient) */}
      <div className="bg-gradient-to-r from-[#0071e3] via-[#0077ed] to-[#2997ff] text-white border border-[#0071e3]/20 rounded-3xl p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white border border-white/20 px-3 py-1 rounded-full text-[11px] font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-blue-100" />
                <span>AptitudeX</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-amber-100 border border-white/20 px-3 py-1 rounded-full text-[11px] font-semibold">
                <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                <span>{currentStreak}d Streak</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user.full_name?.split(' ')[0] || 'Candidate'}
            </h1>
            <p className="text-blue-50 text-xs sm:text-sm max-w-xl leading-relaxed">
              Calibrated campus drills with +1.0 / -0.25 negative marking across Quantitative, Logical, and Verbal aptitude.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fetchMetrics(true)}
              disabled={refreshing}
              title="Refresh Analytics"
              className="hidden sm:inline-flex p-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 cursor-pointer items-center justify-center"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => onStartTest(null)}
              className="px-5 py-3 rounded-xl bg-white hover:bg-blue-50 text-blue-700 font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-blue-700" />
              <span>Quick Practice (10 Qs)</span>
            </button>
          </div>
        </div>

        {/* Daily Goal Progress */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
            <span className="font-medium text-zinc-200">
              {dailyGoal.streak_active_today
                ? `Daily goal active! You've extended your ${currentStreak}-day streak.`
                : currentStreak > 0
                ? `Complete a drill today to extend your ${currentStreak}-day streak.`
                : `Solve your first drill today to ignite your practice streak.`}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-zinc-300 font-semibold text-[11px]">
              Daily Goal: {dailyGoal.completed_questions}/{dailyGoal.target_questions || 10} Qs
            </span>
            <div className="w-28 sm:w-36 h-2 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full transition-all duration-700"
                style={{ width: `${goalProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Interactive KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {/* Streak Card */}
        <button
          type="button"
          onClick={() => onNavigateView && onNavigateView('profile')}
          className="card-live text-left bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-amber-400/60 dark:hover:border-amber-500/40 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-3.5 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0 group-hover:scale-105 transition-transform">
            <Flame className="w-5 h-5 fill-amber-500" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight truncate">
              {currentStreak} Days
            </div>
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
              Active Streak &bull; Best {longestStreak}d
            </div>
          </div>
        </button>

        {/* Tests Completed Card */}
        <button
          type="button"
          onClick={() => onNavigateView && onNavigateView('tests')}
          className="card-live text-left bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-blue-400/60 dark:hover:border-blue-500/40 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-3.5 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:scale-105 transition-transform">
            <Target className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight truncate">
              {metrics.total_tests || 0}
            </div>
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
              Assessments Completed
            </div>
          </div>
        </button>

        {/* Accuracy Card with Animated SVG Ring */}
        <div className="card-live bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-400/60 dark:hover:border-emerald-500/40 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
          <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
            <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                strokeWidth="4"
                className="stroke-zinc-100 dark:stroke-zinc-800"
              />
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="stroke-emerald-500 transition-all duration-700"
              />
            </svg>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight truncate">
              {accuracyPct}%
            </div>
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
              Overall Accuracy
            </div>
          </div>
        </div>

        {/* Score Yield Card */}
        <div className="card-live bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-sky-400/60 dark:hover:border-sky-500/40 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200/80 dark:border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight truncate">
              {metrics.average_score || 0} pts
            </div>
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
              Avg Yield (+1 / -0.25)
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Heatmap */}
      <StreakHeatmap activityData={activityGrid} />

      {/* Quick Access Modules + Smart Next-Best-Action */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Smart Next-Best-Action Card */}
        <div className="card-live bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-[#0071e3]/50 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0071e3]/10 text-[#0071e3] text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Recommended Next Session</span>
            </div>
            {weakestCategory ? (
              <>
                <h3 className="text-base sm:text-lg font-bold text-[#1d1d1f] dark:text-white leading-snug">
                  Boost {weakestCategory.category_name}
                </h3>
                <p className="text-xs text-[#6e6e73] dark:text-zinc-400 leading-relaxed">
                  Your current accuracy here is{' '}
                  <span className="font-bold text-[#1d1d1f] dark:text-white">
                    {weakestCategory.accuracy_percentage}%
                  </span>
                  . Review key shortcuts and practice 10 targeted questions to raise it above 75%.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-base sm:text-lg font-bold text-[#1d1d1f] dark:text-white leading-snug">
                  Start with Core Quantitative Concepts
                </h3>
                <p className="text-xs text-[#6e6e73] dark:text-zinc-400 leading-relaxed">
                  Complete one diagnostic mock exam or guided lesson so AptitudeX can pinpoint your weakest topics.
                </p>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateView && onNavigateView('practice')}
              className="px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer"
            >
              Start Targeted Practice
            </button>
            <button
              type="button"
              onClick={() => onNavigateView && onNavigateView('learn')}
              className="px-4 py-2 rounded-full bg-[#f5f5f7] dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[#1d1d1f] dark:text-white text-xs font-semibold cursor-pointer"
            >
              Review Formulas
            </button>
          </div>
        </div>

        {/* 4 Quick Access Cards */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              view: 'learn',
              title: 'Learn Hub',
              desc: 'Notes, formulas & simulators',
              icon: BookOpen,
              tone: 'text-[#0071e3] bg-[#0071e3]/10',
            },
            {
              view: 'practice',
              title: 'Practice',
              desc: '11 guided drill modes',
              icon: Dices,
              tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
            },
            {
              view: 'revision',
              title: 'Revision',
              desc: 'Mistakes, flashcards & plan',
              icon: RotateCcw,
              tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
            },
            {
              view: 'community',
              title: 'Community',
              desc: 'Q&A, roadmaps & rankings',
              icon: Users,
              tone: 'text-violet-600 dark:text-violet-400 bg-violet-500/10',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigateView && onNavigateView(item.view)}
                className="card-live text-left bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-[#0071e3]/50 rounded-3xl p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${item.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1d1d1f] dark:text-white">{item.title}</div>
                  <div className="text-[11px] text-[#6e6e73] dark:text-zinc-400 mt-0.5 leading-snug">
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* XP Progression & Achievement Badges */}
      <div className="card-live bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1d1d1f] dark:text-white">
                Level {level} &bull; {xpPoints.toLocaleString()} XP
              </h3>
              <p className="text-[11px] text-[#6e6e73] dark:text-zinc-400">
                Earn XP from solved questions, mock completions, and daily streaks.
              </p>
            </div>
          </div>
          <div className="w-full sm:w-52 space-y-1">
            <div className="flex justify-between text-[10px] font-semibold text-[#6e6e73] dark:text-zinc-400">
              <span>Next Level ({level + 1})</span>
              <span>{levelProgress}%</span>
            </div>
            <div className="w-full h-2 bg-[#f5f5f7] dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0071e3] rounded-full transition-all duration-700"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`p-3 rounded-2xl border transition-colors ${
                badge.unlocked
                  ? 'bg-[#0071e3]/5 dark:bg-[#0071e3]/10 border-[#0071e3]/30'
                  : 'bg-[#f5f5f7] dark:bg-zinc-800/40 border-zinc-200/70 dark:border-zinc-800 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <Award
                  className={`w-4 h-4 ${
                    badge.unlocked ? 'text-[#0071e3]' : 'text-zinc-400'
                  }`}
                />
                <span
                  className={`text-[9px] font-bold uppercase tracking-wide ${
                    badge.unlocked ? 'text-[#0071e3]' : 'text-zinc-400'
                  }`}
                >
                  {badge.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
              <div className="text-xs font-bold text-[#1d1d1f] dark:text-white truncate">
                {badge.title}
              </div>
              <div className="text-[10px] text-[#6e6e73] dark:text-zinc-400 truncate">
                {badge.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Target Company Readiness Index */}
      {companyReadiness.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                Campus Hiring Readiness Index
              </h3>
            </div>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
              Recommended Cutoff: 70%+
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {companyReadiness.map((comp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onNavigateView && onNavigateView('tests')}
                className="card-live text-left p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-500/50 space-y-2.5 cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-xs text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {comp.company_name}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                      comp.status === 'Not Started'
                        ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                        : comp.readiness_percentage >= 75
                        ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : comp.readiness_percentage >= 60
                        ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {comp.status}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      comp.status === 'Not Started'
                        ? 'bg-zinc-300 dark:bg-zinc-600'
                        : comp.readiness_percentage >= 75
                        ? 'bg-emerald-500'
                        : comp.readiness_percentage >= 60
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${comp.readiness_percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span>{comp.questions_answered} solved</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {comp.readiness_percentage}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Breakdown: Categories & Subtopics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Accuracy Card with Interactive Bars/Chart Toggle */}
        <div className="card-live bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                Section Accuracy
              </h3>
            </div>

            <div className="inline-flex p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setBreakdownView('bars')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  breakdownView === 'bars'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                Progress
              </button>
              <button
                type="button"
                onClick={() => setBreakdownView('chart')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  breakdownView === 'chart'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                Chart
              </button>
            </div>
          </div>

          {breakdownView === 'chart' && categories.length > 0 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categories.map((c) => ({
                    name: c.category_name.replace(' Aptitude', '').replace(' Reasoning', ''),
                    accuracy: c.accuracy_percentage || 0,
                  }))}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#71717a' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#71717a' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }}
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#3f3f46',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                    formatter={(val) => [`${val}%`, 'Accuracy']}
                  />
                  <Bar dataKey="accuracy" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {categories.map((cat, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          (cat.accuracy_percentage || 0) >= 75
                            ? '#10b981'
                            : (cat.accuracy_percentage || 0) >= 50
                            ? '#6366f1'
                            : '#f59e0b'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="space-y-4">
              {categories.map((cat, idx) => {
                const accuracy = cat.accuracy_percentage || 0;
                const barColor =
                  accuracy >= 75
                    ? 'bg-emerald-500'
                    : accuracy >= 50
                    ? 'bg-indigo-500'
                    : 'bg-amber-500';

                return (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors space-y-2"
                  >
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {cat.category_name}
                      </span>
                      <span className="font-extrabold text-zinc-900 dark:text-white">
                        {accuracy}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-200/80 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(cat.total_answered > 0 ? 4 : 0, accuracy)
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span>
                        {cat.correct_count}/{cat.total_answered} correct
                      </span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        {cat.total_answered === 0
                          ? 'Not Attempted'
                          : accuracy >= 75
                          ? 'Strong'
                          : 'Needs Practice'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sub-topic Proficiency */}
        <div className="card-live bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                Sub-topic Proficiency
              </h3>
            </div>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
              Weak & Strong Topics
            </span>
          </div>

          <div className="space-y-2.5">
            {subTopics.length > 0 ? (
              subTopics.map((st, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      {st.sub_topic_name}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {st.category_name}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        st.accuracy_percentage >= 75
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                      }`}
                    >
                      {st.accuracy_percentage}%
                    </span>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {st.correct_count}/{st.questions_attempted} solved
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
                <Award className="w-7 h-7 text-zinc-400 mx-auto" />
                <p className="text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  No Sub-topic Insights Yet
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Complete a mock test to unlock topic-by-topic strength and weakness tracking.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Test History */}
      <div className="card-live bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Recent Assessment Submissions</span>
          </h3>
          {onNavigateView && recentAttempts.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateView('profile')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {recentAttempts.length > 0 ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs">
                    <th className="py-2.5 px-3 font-semibold">Assessment</th>
                    <th className="py-2.5 px-3 font-semibold">Score</th>
                    <th className="py-2.5 px-3 font-semibold">Accuracy</th>
                    <th className="py-2.5 px-3 font-semibold">Time</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {recentAttempts.map((att) => (
                    <tr
                      key={att.id}
                      onClick={() => onSelectAttempt(att.id)}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-3 font-semibold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {att.test_title}
                      </td>
                      <td className="py-3 px-3 font-bold text-indigo-600 dark:text-indigo-400">
                        {att.score} pts
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-600 dark:text-emerald-400">
                        {att.accuracy_percentage}%
                      </td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300 font-mono text-xs">
                        {Math.floor((att.total_time_spent_seconds || 0) / 60)}m{' '}
                        {(att.total_time_spent_seconds || 0) % 60}s
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                          {att.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold inline-flex items-center gap-1">
                          Scorecard <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-2.5">
              {recentAttempts.map((att) => (
                <button
                  key={att.id}
                  type="button"
                  onClick={() => onSelectAttempt(att.id)}
                  className="w-full text-left p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-white">
                        {att.test_title}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {Math.floor((att.total_time_spent_seconds || 0) / 60)}m{' '}
                        {(att.total_time_spent_seconds || 0) % 60}s
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {att.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-2 border-t border-zinc-200/60 dark:border-zinc-700/60">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {att.score} pts
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {att.accuracy_percentage}% accuracy
                    </span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold inline-flex items-center gap-0.5">
                      Report <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="p-7 text-center rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5">
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              No Assessments Completed Yet
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Launch your first mock test to evaluate speed and accuracy under +1.0 / -0.25 marking.
            </p>
            <button
              type="button"
              onClick={() => onStartTest(null)}
              className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Launch First Assessment</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
