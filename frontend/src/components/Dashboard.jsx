import React, { useState, useEffect } from 'react';
import { 
  Award, BarChart3, CheckCircle2, ChevronRight, Clock, 
  Flame, RefreshCw, Sparkles, Target, TrendingUp, Zap, ArrowRight, User
} from 'lucide-react';
import StreakHeatmap from './StreakHeatmap';
import { getDashboardData } from '../services/dataService';

export default function Dashboard({ onStartTest, onSelectAttempt, onNavigateView, currentUser, userId }) {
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
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">Synchronizing recruitment metrics...</p>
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
  const dailyGoal = data?.daily_goal || { target_questions: 10, completed_questions: 0, streak_active_today: false };

  const currentStreak = user.current_streak || 0;
  const longestStreak = user.longest_streak || 0;
  const goalProgress = Math.min(100, Math.round((dailyGoal.completed_questions / (dailyGoal.target_questions || 10)) * 100));

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-8 animate-in fade-in duration-300">
      
      {/* Executive Hero Banner (Corporate Blue) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-950 text-white border border-blue-700/40 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-md">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-blue-500/20 text-blue-200 border border-blue-400/30 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Campus Recruitment Drive 2026</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight">
              Welcome back, {user.full_name?.split(' ')[0] || 'Candidate'}
            </h1>
            <p className="text-blue-100/90 text-xs sm:text-sm max-w-xl leading-relaxed">
              Targeted aptitude training with corporate negative marking (+1.0, -0.25) modeled after official TCS, Infosys, and Wipro cognitive tests.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => fetchMetrics(true)}
              disabled={refreshing}
              title="Refresh Analytics"
              className="hidden sm:flex p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all cursor-pointer backdrop-blur items-center justify-center"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => onStartTest(null)}
              className="w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg flex items-center justify-center space-x-2 transform hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-blue-900 text-blue-900" />
              <span>Launch Mock Test</span>
            </button>
          </div>
        </div>

        {/* Daily Goal / Streak Sub-banner */}
        <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
            <span className="font-bold text-amber-200">
              {dailyGoal.streak_active_today 
                ? `🔥 Great job! You solved questions today and extended your ${currentStreak}-day streak!` 
                : currentStreak > 0
                ? `🔥 Keep your streak alive! Solve a test today to advance your ${currentStreak}-day momentum.`
                : `🔥 Start your streak! Solve your first assessment today to begin your streak momentum.`}
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-start space-x-3">
            <span className="text-blue-200 font-medium text-[11px] sm:text-xs">
              Daily Target: {dailyGoal.completed_questions}/{dailyGoal.target_questions || 10} Solved
            </span>
            <div className="w-20 sm:w-32 h-2 bg-white/20 rounded-full overflow-hidden shrink-0">
              <div 
                className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${goalProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
        
        {/* Streak */}
        <div 
          onClick={() => onNavigateView && onNavigateView('profile')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs flex items-center space-x-3 sm:space-x-4 transition-all hover:border-amber-400 dark:hover:border-amber-600 cursor-pointer group"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-500 shrink-0 group-hover:scale-105 transition-transform">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6 fill-amber-500" />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white truncate">
              {currentStreak} Days
            </div>
            <div className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              Active Streak (Best: {longestStreak})
            </div>
          </div>
        </div>

        {/* Tests Completed */}
        <div 
          onClick={() => onNavigateView && onNavigateView('tests')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs flex items-center space-x-3 sm:space-x-4 transition-all hover:border-blue-400 dark:hover:border-blue-600 cursor-pointer group"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 group-hover:scale-105 transition-transform">
            <Target className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white truncate">{metrics.total_tests || 0}</div>
            <div className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">Assessments Completed</div>
          </div>
        </div>

        {/* Accuracy */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs flex items-center space-x-3 sm:space-x-4 transition-colors">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white truncate">{metrics.average_accuracy || 0}%</div>
            <div className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">Corporate Accuracy</div>
          </div>
        </div>

        {/* Marking Yield */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs flex items-center space-x-3 sm:space-x-4 transition-colors">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white truncate">{metrics.average_score || 0} pts</div>
            <div className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">Average Score Yield</div>
          </div>
        </div>

      </div>

      {/* GitHub-Style Contribution Calendar */}
      <StreakHeatmap activityData={activityGrid} />

      {/* Target Company Placement Readiness Cards */}
      {companyReadiness.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Campus Hiring Readiness Index</h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">TCS & Wipro Cutoff: 70%+</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {companyReadiness.map((comp, idx) => (
              <div 
                key={idx}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2 hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-900 dark:text-white">{comp.company_name}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    comp.status === 'Not Started'
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      : comp.readiness_percentage >= 75
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : comp.readiness_percentage >= 60
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                  }`}>
                    {comp.status}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      comp.status === 'Not Started'
                        ? 'bg-slate-300 dark:bg-slate-700'
                        : comp.readiness_percentage >= 75 ? 'bg-emerald-500' : comp.readiness_percentage >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${comp.readiness_percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{comp.questions_answered} Solved</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{comp.readiness_percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Breakdown: Categories & Subtopics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Category Accuracy Cards */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Aptitude Section Breakdown</h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">TCS Benchmark: 70%+</span>
          </div>

          <div className="space-y-5">
            {categories.map((cat, idx) => {
              const accuracy = cat.accuracy_percentage || 0;
              let barColor = 'bg-blue-600';
              if (accuracy >= 75) barColor = 'bg-emerald-500';
              else if (accuracy < 60) barColor = 'bg-amber-500';

              return (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{cat.category_name}</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{accuracy}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                      style={{ width: `${Math.min(100, Math.max(cat.total_answered > 0 ? 5 : 0, accuracy))}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{cat.correct_count} correct of {cat.total_answered} answered</span>
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      {cat.total_answered === 0 ? 'Not Attempted' : accuracy >= 75 ? 'Qualified' : 'Requires Review'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* High-Yield Sub-topics */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Sub-topic Proficiency</h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">High-Frequency Topics</span>
          </div>

          <div className="space-y-3">
            {subTopics.length > 0 ? (
              subTopics.map((st, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{st.sub_topic_name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{st.category_name}</div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                      st.accuracy_percentage >= 75 
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                    }`}>
                      {st.accuracy_percentage}% Accuracy
                    </span>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {st.correct_count}/{st.questions_attempted} Solved
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <Award className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Sub-topic Insights Yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Complete mock assessments to automatically generate strength & weakness analytics across high-frequency topics.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Recent Test History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Recent Assessment Submissions</span>
          </h3>
          {onNavigateView && recentAttempts.length > 0 && (
            <button
              onClick={() => onNavigateView('profile')}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 cursor-pointer"
            >
              <span>View Full Transcript</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {recentAttempts.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs bg-slate-50/60 dark:bg-slate-800/40">
                    <th className="py-3 px-3 font-semibold">Assessment Title</th>
                    <th className="py-3 px-3 font-semibold">Score (+1.0 / -0.25)</th>
                    <th className="py-3 px-3 font-semibold">Accuracy</th>
                    <th className="py-3 px-3 font-semibold">Time Elapsed</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-3 font-semibold text-right">Scorecard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {recentAttempts.map((att) => (
                    <tr key={att.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">{att.test_title}</td>
                      <td className="py-3.5 px-3 font-extrabold text-blue-700 dark:text-blue-400">{att.score} pts</td>
                      <td className="py-3.5 px-3">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{att.accuracy_percentage}%</span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                        {Math.floor((att.total_time_spent_seconds || 0) / 60)}m {(att.total_time_spent_seconds || 0) % 60}s
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          {att.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          onClick={() => onSelectAttempt(att.id)}
                          className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-bold inline-flex items-center space-x-1 cursor-pointer"
                        >
                          <span>View Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Cards */}
            <div className="md:hidden space-y-3">
              {recentAttempts.map((att) => (
                <div 
                  key={att.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">{att.test_title}</h4>
                      <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Time: {Math.floor((att.total_time_spent_seconds || 0) / 60)}m {(att.total_time_spent_seconds || 0) % 60}s
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0">
                      {att.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Yield Score</span>
                      <span className="font-extrabold text-blue-700 dark:text-blue-400">{att.score} pts</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Accuracy</span>
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{att.accuracy_percentage}%</span>
                    </div>
                    <button
                      onClick={() => onSelectAttempt(att.id)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center space-x-1 cursor-pointer transition-colors"
                    >
                      <span>Scorecard</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="p-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Assessments Completed Yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Launch your first mock test to evaluate your readiness with corporate negative marking.</p>
            <button
              onClick={() => onStartTest(null)}
              className="mt-2 inline-flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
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
