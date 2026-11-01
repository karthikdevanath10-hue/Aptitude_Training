import React, { useState, useEffect } from 'react';
import { 
  Award, BarChart3, CheckCircle2, ChevronRight, Clock, 
  Flame, Sparkles, Target, TrendingUp, Zap 
} from 'lucide-react';
import StreakHeatmap from './StreakHeatmap';

export default function Dashboard({ onStartTest, onSelectAttempt }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics/dashboard')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load dashboard:', err);
        setLoading(false);
      });
  }, []);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Executive Hero Banner (Corporate Blue) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-950 text-white border border-blue-700/40 rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-blue-500/20 text-blue-200 border border-blue-400/30 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Campus Recruitment Drive 2026</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {user.full_name?.split(' ')[0]}
            </h1>
            <p className="text-blue-100/90 text-sm max-w-xl leading-relaxed">
              Targeted aptitude training with corporate negative marking (+1.0, -0.25) modeled after actual TCS, Infosys, and Wipro cognitive tests.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onStartTest(null)}
              className="px-6 py-3.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-extrabold text-sm shadow-md hover:shadow-lg flex items-center space-x-2 transform hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-blue-900 text-blue-900" />
              <span>Launch Mock Test</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Streak */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-500">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{user.current_streak || 0} Days</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Streak (Personal Best: {user.longest_streak || 0})</div>
          </div>
        </div>

        {/* Tests Completed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{metrics.total_tests || 0}</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assessments Completed</div>
          </div>
        </div>

        {/* Accuracy */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{metrics.average_accuracy || 0}%</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Corporate Accuracy Index</div>
          </div>
        </div>

        {/* Marking Yield */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 flex items-center justify-center text-sky-600 dark:text-sky-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{metrics.average_score || 0} pts</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Average Score Yield</div>
          </div>
        </div>

      </div>

      {/* GitHub-Style Contribution Calendar */}
      <StreakHeatmap activityData={activityGrid} />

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
                      style={{ width: `${Math.min(100, Math.max(5, accuracy))}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{cat.correct_count} correct of {cat.total_answered} answered</span>
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      {accuracy >= 75 ? 'Qualified' : 'Requires Review'}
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
            {subTopics.map((st, idx) => (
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
            ))}
          </div>
        </div>

      </div>

      {/* Recent Test History */}
      {recentAttempts.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4 transition-colors">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Recent Assessment Submissions</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs bg-slate-50/60 dark:bg-slate-800/40">
                  <th className="py-3 px-3 font-semibold">Assessment Title</th>
                  <th className="py-3 px-3 font-semibold">Score (+1 / -0.25)</th>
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
                      {Math.floor(att.total_time_spent_seconds / 60)}m {att.total_time_spent_seconds % 60}s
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
        </div>
      )}

    </div>
  );
}
