import React, { useEffect, useState } from 'react';
import { ArrowRight, Building2, Target } from 'lucide-react';
import { getDashboardData } from '../services/dataService';

export default function CompanyReadinessPage({ currentUser, userId, onNavigateView }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const targetUserId = userId || currentUser?.id;

  useEffect(() => {
    getDashboardData(targetUserId)
      .then((res) =>
        setCompanies(Array.isArray(res?.company_readiness) ? res.company_readiness : [])
      )
      .catch((err) => console.error('Failed to load company readiness:', err))
      .finally(() => setLoading(false));
  }, [targetUserId]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#0071e3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#0071e3]" />
            <span>Company Readiness</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-0.5">
            Track your readiness against campus hiring benchmarks. Recommended cutoff: 70%+.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateView?.('tests')}
          className="self-start sm:self-auto px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>Practice Company Mocks</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {companies.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-12 text-center space-y-2.5">
          <Target className="w-8 h-8 text-[#6e6e73] mx-auto opacity-60" />
          <p className="text-sm font-semibold text-[#1d1d1f] dark:text-white">
            No company readiness records yet
          </p>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400">
            Attempt mock tests tagged to companies to calculate your hiring readiness index.
          </p>
          <button
            type="button"
            onClick={() => onNavigateView?.('tests')}
            className="mt-1 px-5 py-2 rounded-full bg-[#0071e3] text-white text-xs font-semibold cursor-pointer"
          >
            Open Mock Exams
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((comp, idx) => {
            const pct = Number(comp.readiness_percentage || 0);
            const isNotStarted = comp.status === 'Not Started';
            const badgeStyle = isNotStarted
              ? 'bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73] dark:text-slate-400'
              : pct >= 75
              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : pct >= 60
              ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
              : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300';
            const barStyle = isNotStarted
              ? 'bg-zinc-300 dark:bg-slate-700'
              : pct >= 75
              ? 'bg-emerald-500'
              : pct >= 60
              ? 'bg-amber-500'
              : 'bg-rose-500';

            return (
              <div
                key={idx}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                      {comp.company_name}
                    </h2>
                    <p className="text-[11px] text-[#6e6e73] dark:text-slate-400 mt-0.5">
                      {comp.questions_answered || 0} questions answered
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badgeStyle}`}>
                    {comp.status}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#6e6e73] dark:text-slate-400">Readiness</span>
                    <span className="text-[#1d1d1f] dark:text-white">{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#f5f5f7] dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${barStyle}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateView?.('tests')}
                  className="w-full py-2 rounded-xl bg-[#f5f5f7] dark:bg-slate-800 hover:bg-[#0071e3]/10 text-xs font-semibold text-[#1d1d1f] dark:text-white hover:text-[#0071e3] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Practice {comp.company_name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
