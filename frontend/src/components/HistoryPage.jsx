import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Clock, History, Search, X } from 'lucide-react';
import { getDashboardData } from '../services/dataService';

export default function HistoryPage({ currentUser, userId, onSelectAttempt, onStartTest }) {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'score' | 'accuracy'

  const targetUserId = userId || currentUser?.id;

  useEffect(() => {
    getDashboardData(targetUserId)
      .then((res) => setAttempts(Array.isArray(res?.recent_attempts) ? res.recent_attempts : []))
      .catch((err) => console.error('Failed to load history:', err))
      .finally(() => setLoading(false));
  }, [targetUserId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = attempts.filter((a) =>
      !q ? true : (a.test_title || '').toLowerCase().includes(q)
    );
    if (sortBy === 'score') return [...list].sort((a, b) => (b.score || 0) - (a.score || 0));
    if (sortBy === 'accuracy')
      return [...list].sort((a, b) => (b.accuracy_percentage || 0) - (a.accuracy_percentage || 0));
    return list;
  }, [attempts, search, sortBy]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#0071e3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-white flex items-center gap-2">
            <History className="w-5 h-5 text-[#0071e3]" />
            <span>Assessment History</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-0.5">
            Review every completed mock exam, accuracy score, and detailed scorecard.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#6e6e73] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assessment..."
              className="w-full pl-8 pr-7 py-2 rounded-full bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 text-xs text-[#1d1d1f] dark:text-white placeholder-[#6e6e73] focus:outline-none focus:border-[#0071e3]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-2.5 text-[#6e6e73] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort assessments"
            className="px-3 py-2 rounded-full bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 text-xs font-semibold text-[#1d1d1f] dark:text-white"
          >
            <option value="recent">Most Recent</option>
            <option value="score">Highest Score</option>
            <option value="accuracy">Highest Accuracy</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-2.5">
            <Clock className="w-8 h-8 text-[#6e6e73] mx-auto opacity-60" />
            <p className="text-sm font-semibold text-[#1d1d1f] dark:text-white">
              {attempts.length === 0 ? 'No assessments completed yet' : 'No matching submissions'}
            </p>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400">
              {attempts.length === 0
                ? 'Take your first timed mock exam to build your scorecard history.'
                : 'Try clearing your search query.'}
            </p>
            {attempts.length === 0 && (
              <button
                type="button"
                onClick={() => onStartTest?.(null)}
                className="mt-1 px-5 py-2 rounded-full bg-[#0071e3] text-white text-xs font-semibold cursor-pointer"
              >
                Start First Mock Exam
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06] dark:border-slate-800 bg-[#f5f5f7]/60 dark:bg-slate-800/40 text-[#6e6e73] dark:text-slate-400 text-xs">
                    <th className="py-3 px-4 font-semibold">Assessment</th>
                    <th className="py-3 px-4 font-semibold">Score</th>
                    <th className="py-3 px-4 font-semibold">Accuracy</th>
                    <th className="py-3 px-4 font-semibold">Time Taken</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Scorecard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04] dark:divide-slate-800/70">
                  {filtered.map((att) => (
                    <tr
                      key={att.id}
                      onClick={() => onSelectAttempt(att.id)}
                      className="hover:bg-[#f5f5f7]/60 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[#1d1d1f] dark:text-white group-hover:text-[#0071e3]">
                        {att.test_title}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#0071e3]">{att.score} pts</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                        {att.accuracy_percentage}%
                      </td>
                      <td className="py-3.5 px-4 text-[#6e6e73] dark:text-slate-300 font-mono text-xs">
                        {Math.floor((att.total_time_spent_seconds || 0) / 60)}m{' '}
                        {(att.total_time_spent_seconds || 0) % 60}s
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f5f5f7] dark:bg-slate-800 text-[#1d1d1f] dark:text-slate-300">
                          {att.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-xs font-semibold text-[#0071e3] inline-flex items-center gap-1">
                          View <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-black/[0.05] dark:divide-slate-800">
              {filtered.map((att) => (
                <button
                  key={att.id}
                  type="button"
                  onClick={() => onSelectAttempt(att.id)}
                  className="w-full text-left p-4 space-y-2 hover:bg-[#f5f5f7]/60 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-[#1d1d1f] dark:text-white">
                      {att.test_title}
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73] dark:text-slate-300 shrink-0">
                      {att.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0071e3]">{att.score} pts</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {att.accuracy_percentage}% accuracy
                    </span>
                    <span className="text-[#6e6e73] font-mono text-[11px]">
                      {Math.floor((att.total_time_spent_seconds || 0) / 60)}m{' '}
                      {(att.total_time_spent_seconds || 0) % 60}s
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
