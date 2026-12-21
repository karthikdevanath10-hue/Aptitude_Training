import React, { useEffect, useState } from 'react';
import { Award, BarChart3, RefreshCw, TrendingUp } from 'lucide-react';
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

export default function AnalyticsPage({ currentUser, userId, onNavigateView }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [breakdownView, setBreakdownView] = useState('bars');

  const targetUserId = userId || currentUser?.id;

  const fetchAnalytics = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const result = await getDashboardData(targetUserId);
      setData(result);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [targetUserId]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#0071e3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const categories = data?.category_breakdown || [];
  const subTopics = data?.sub_topic_performance || [];
  const activityGrid = data?.activity_grid || [];
  const totalSolved = categories.reduce((sum, c) => sum + Number(c.total_answered || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0071e3]" />
            <span>Performance Analytics</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-0.5">
            Track consistency, section accuracy, and topic-by-topic strengths and weaknesses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="self-start sm:self-auto px-3.5 py-2 rounded-full bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 text-xs font-semibold text-[#1d1d1f] dark:text-slate-200 hover:border-[#0071e3]/50 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Compact Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-medium text-[#6e6e73] dark:text-slate-400">Overall Accuracy</div>
          <div className="text-2xl font-extrabold text-[#1d1d1f] dark:text-white mt-1">
            {metrics.average_accuracy || 0}%
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-medium text-[#6e6e73] dark:text-slate-400">Questions Solved</div>
          <div className="text-2xl font-extrabold text-[#1d1d1f] dark:text-white mt-1">{totalSolved}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-medium text-[#6e6e73] dark:text-slate-400">Avg Yield (+1/-0.25)</div>
          <div className="text-2xl font-extrabold text-[#0071e3] mt-1">
            {metrics.average_score || 0} pts
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-medium text-[#6e6e73] dark:text-slate-400">Assessments</div>
          <div className="text-2xl font-extrabold text-[#1d1d1f] dark:text-white mt-1">
            {metrics.total_tests || 0}
          </div>
        </div>
      </div>

      {/* Consistency Heatmap */}
      <StreakHeatmap activityData={activityGrid} />

      {/* Section Accuracy & Sub-topic Proficiency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-[#1d1d1f] dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0071e3]" />
              <span>Section Accuracy</span>
            </h2>
            <div className="inline-flex p-0.5 rounded-lg bg-[#f5f5f7] dark:bg-slate-800 border border-black/[0.06] dark:border-slate-700 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setBreakdownView('bars')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  breakdownView === 'bars'
                    ? 'bg-white dark:bg-slate-900 text-[#1d1d1f] dark:text-white shadow-2xs'
                    : 'text-[#6e6e73] dark:text-slate-400'
                }`}
              >
                Progress
              </button>
              <button
                type="button"
                onClick={() => setBreakdownView('chart')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  breakdownView === 'chart'
                    ? 'bg-white dark:bg-slate-900 text-[#1d1d1f] dark:text-white shadow-2xs'
                    : 'text-[#6e6e73] dark:text-slate-400'
                }`}
              >
                Chart
              </button>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#6e6e73] dark:text-slate-400">
              No section data yet. Complete a mock exam to unlock charts.
            </div>
          ) : breakdownView === 'chart' ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categories.map((c) => ({
                    name: c.category_name.replace(' Aptitude', '').replace(' Reasoning', ''),
                    accuracy: c.accuracy_percentage || 0,
                  }))}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(0, 113, 227, 0.08)' }}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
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
                            ? '#0071e3'
                            : '#f59e0b'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="space-y-3">
              {categories.map((cat, idx) => {
                const accuracy = cat.accuracy_percentage || 0;
                const barColor =
                  accuracy >= 75 ? 'bg-emerald-500' : accuracy >= 50 ? 'bg-[#0071e3]' : 'bg-amber-500';
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#f5f5f7]/70 dark:bg-slate-800/40 border border-black/[0.04] dark:border-slate-800 space-y-2"
                  >
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="font-bold text-[#1d1d1f] dark:text-slate-100">
                        {cat.category_name}
                      </span>
                      <span className="font-extrabold text-[#1d1d1f] dark:text-white">
                        {accuracy}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-black/[0.06] dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                        style={{
                          width: `${Math.min(100, Math.max(cat.total_answered > 0 ? 4 : 0, accuracy))}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-[#6e6e73] dark:text-slate-400">
                      <span>
                        {cat.correct_count}/{cat.total_answered} correct
                      </span>
                      <span className="font-semibold text-[#0071e3]">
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

        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-[#1d1d1f] dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#0071e3]" />
              <span>Sub-topic Proficiency</span>
            </h2>
            <span className="text-[11px] text-[#6e6e73] dark:text-slate-400 font-medium">
              Weak &amp; Strong Topics
            </span>
          </div>

          {subTopics.length > 0 ? (
            <div className="space-y-2.5">
              {subTopics.map((st, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#f5f5f7]/70 dark:bg-slate-800/40 border border-black/[0.04] dark:border-slate-800"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-xs sm:text-sm font-bold text-[#1d1d1f] dark:text-slate-100 truncate">
                      {st.sub_topic_name}
                    </div>
                    <div className="text-[11px] text-[#6e6e73] dark:text-slate-400 truncate">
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
                    <div className="text-[10px] text-[#6e6e73] dark:text-slate-400 mt-0.5">
                      {st.correct_count}/{st.questions_attempted} solved
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 px-4 text-center rounded-xl bg-[#f5f5f7]/60 dark:bg-slate-800/40 space-y-2.5">
              <Award className="w-7 h-7 text-[#6e6e73] mx-auto opacity-60" />
              <p className="text-xs sm:text-sm font-semibold text-[#1d1d1f] dark:text-slate-200">
                No Sub-topic Insights Yet
              </p>
              <p className="text-[11px] text-[#6e6e73] dark:text-slate-400">
                Complete a mock test to unlock topic-by-topic strength and weakness tracking.
              </p>
              <button
                type="button"
                onClick={() => onNavigateView?.('tests')}
                className="mt-1 px-4 py-2 rounded-full bg-[#0071e3] text-white text-xs font-semibold cursor-pointer"
              >
                Browse Mock Exams
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
