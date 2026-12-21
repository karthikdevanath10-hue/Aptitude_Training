import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  Clock,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function ResultReport({ resultData, onBackToDashboard, onRetake }) {
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'correct' | 'incorrect' | 'skipped'

  useEffect(() => {
    if (resultData?.total_score > 0) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  }, [resultData]);

  if (!resultData) return null;

  const {
    test_title,
    total_score = 0,
    accuracy_percentage = 0,
    total_time_spent_seconds = 0,
    correct_count = 0,
    incorrect_count = 0,
    unattempted_count = 0,
    total_questions = 0,
    breakdown = [],
  } = resultData;

  const minutes = Math.floor(total_time_spent_seconds / 60);
  const seconds = total_time_spent_seconds % 60;
  const maxMarks = total_questions || breakdown.length || 1;
  const pctScore = Math.max(0, Math.round((total_score / maxMarks) * 100));
  const passed = pctScore >= 40;

  // Subject-wise analysis
  const subjectAnalysis = useMemo(() => {
    const map = new Map();
    breakdown.forEach((item) => {
      const key = item.category_name || 'General';
      const entry = map.get(key) || {
        subject: key,
        total: 0,
        attempted: 0,
        correct: 0,
        score: 0,
        time: 0,
      };
      entry.total += 1;
      entry.time += item.time_spent_seconds || 0;
      if (item.selected_option_id) {
        entry.attempted += 1;
        if (item.is_correct) entry.correct += 1;
      }
      entry.score += Number(item.marks_awarded || 0);
      map.set(key, entry);
    });

    return Array.from(map.values()).map((e) => {
      const acc = e.attempted > 0 ? Math.round((e.correct / e.attempted) * 100) : 0;
      const status =
        acc >= 85
          ? 'Excellent'
          : acc >= 70
          ? 'Good'
          : acc >= 50
          ? 'Average'
          : 'Needs Improvement';
      return {
        ...e,
        shortName: e.subject.replace(' Aptitude', '').replace(' Reasoning', ''),
        scorePct: e.total > 0 ? Math.max(0, Math.round((e.score / e.total) * 100)) : 0,
        accuracy: acc,
        status,
      };
    });
  }, [breakdown]);

  // Time Management Analysis
  const timeStats = useMemo(() => {
    const times = breakdown.map((b) => b.time_spent_seconds || 0);
    const nonZero = times.filter((t) => t > 0);
    const avg = breakdown.length ? Math.round(total_time_spent_seconds / breakdown.length) : 0;
    const fastest = nonZero.length ? Math.min(...nonZero) : 0;
    const slowest = nonZero.length ? Math.max(...nonZero) : 0;
    const wastedOnWrong = breakdown
      .filter((b) => b.selected_option_id && !b.is_correct)
      .reduce((s, b) => s + (b.time_spent_seconds || 0), 0);
    return { avg, fastest, slowest, wastedOnWrong };
  }, [breakdown, total_time_spent_seconds]);

  const pieData = [
    { name: 'Correct', value: correct_count, color: '#10b981' },
    { name: 'Incorrect', value: incorrect_count, color: '#f43f5e' },
    { name: 'Skipped', value: unattempted_count, color: '#94a3b8' },
  ].filter((d) => d.value > 0);

  const filteredBreakdown = breakdown.filter((item) => {
    const isAnswered = item.selected_option_id !== null && item.selected_option_id !== undefined;
    if (reviewFilter === 'correct') return isAnswered && item.is_correct;
    if (reviewFilter === 'incorrect') return isAnswered && !item.is_correct;
    if (reviewFilter === 'skipped') return !isAnswered;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#6e6e73] hover:text-[#0071e3] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          {onRetake && (
            <button
              type="button"
              onClick={onRetake}
              className="px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-black/10 dark:border-slate-700 text-xs font-semibold text-[#1d1d1f] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retake Test
            </button>
          )}
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              passed
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {passed ? 'PASSED' : 'NEEDS REVISION'}
          </span>
        </div>
      </div>

      {/* Hero Scorecard */}
      <div className="bg-[#1d1d1f] text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Performance Analysis Report</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{test_title}</h1>
            <p className="text-zinc-400 text-xs sm:text-sm">
              Graded under campus marking protocol (+1.0 Correct, -0.25 Incorrect, 0 Skipped).
            </p>
          </div>

          <div className="bg-white/10 rounded-2xl p-5 text-center min-w-[160px] self-start sm:self-auto">
            <span className="text-[11px] uppercase tracking-wider text-zinc-300 font-semibold">
              Total Score
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold mt-1">
              {total_score} <span className="text-sm font-medium text-zinc-300">/ {maxMarks}</span>
            </div>
            <div className="text-xs font-bold text-emerald-400 mt-1">
              {accuracy_percentage}% Accuracy
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-white/10 text-xs">
          <div className="bg-white/5 rounded-2xl p-3.5">
            <div className="text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Correct
            </div>
            <div className="text-xl font-bold mt-1">{correct_count}</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-3.5">
            <div className="text-rose-400 font-semibold flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" /> Incorrect
            </div>
            <div className="text-xl font-bold mt-1">{incorrect_count}</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-3.5">
            <div className="text-zinc-300 font-semibold flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Skipped
            </div>
            <div className="text-xl font-bold mt-1">{unattempted_count}</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-3.5">
            <div className="text-sky-300 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Total Time
            </div>
            <div className="text-xl font-bold mt-1">
              {minutes}m {seconds}s
            </div>
          </div>
        </div>
      </div>

      {/* Time Management Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-[#6e6e73]">Avg Time / Question</div>
          <div className="text-xl font-bold text-[#1d1d1f] dark:text-white mt-1">{timeStats.avg}s</div>
        </div>
        <div className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-[#6e6e73]">Fastest Answer</div>
          <div className="text-xl font-bold text-emerald-600 mt-1">{timeStats.fastest}s</div>
        </div>
        <div className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-[#6e6e73]">Slowest Answer</div>
          <div className="text-xl font-bold text-amber-600 mt-1">{timeStats.slowest}s</div>
        </div>
        <div className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-semibold text-[#6e6e73]">Time on Incorrect</div>
          <div className="text-xl font-bold text-rose-600 mt-1">{timeStats.wastedOnWrong}s</div>
        </div>
      </div>

      {/* Visual Analytics: Bar Chart + Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#0071e3]" /> Subject-wise Accuracy
          </h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectAnalysis} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: '#6e6e73' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6e6e73' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(val) => [`${val}%`, 'Accuracy']} />
                <Bar dataKey="accuracy" radius={[8, 8, 0, 0]} maxBarSize={48}>
                  {subjectAnalysis.map((s, idx) => (
                    <Cell
                      key={idx}
                      fill={s.accuracy >= 75 ? '#10b981' : s.accuracy >= 50 ? '#0071e3' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
            Answer Distribution
          </h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {pieData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject-wise Breakdown Table */}
      {subjectAnalysis.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 overflow-x-auto space-y-3">
          <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
            Subject-wise Diagnostic Table
          </h3>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-black/[0.06] dark:border-slate-800 text-[#6e6e73]">
                <th className="py-2.5 pr-4 font-semibold">Subject</th>
                <th className="py-2.5 pr-4 font-semibold">Score %</th>
                <th className="py-2.5 pr-4 font-semibold">Accuracy</th>
                <th className="py-2.5 pr-4 font-semibold">Time</th>
                <th className="py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04] dark:divide-slate-800">
              {subjectAnalysis.map((s) => (
                <tr key={s.subject}>
                  <td className="py-3 pr-4 font-bold text-[#1d1d1f] dark:text-white">{s.subject}</td>
                  <td className="py-3 pr-4 font-semibold">{s.scorePct}%</td>
                  <td className="py-3 pr-4 font-semibold text-[#0071e3]">{s.accuracy}%</td>
                  <td className="py-3 pr-4 font-mono text-xs">{s.time}s</td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        s.status === 'Excellent' || s.status === 'Good'
                          ? 'bg-emerald-50 text-emerald-700'
                          : s.status === 'Average'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Filterable Question-wise Review */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#1d1d1f] dark:text-white">
              Question-wise Review
            </h2>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400">
              Review explanations, time taken, and mistakes for every question.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-full border border-black/[0.06] dark:border-slate-800">
            {[
              { id: 'all', label: `All (${breakdown.length})` },
              { id: 'correct', label: `Correct (${correct_count})` },
              { id: 'incorrect', label: `Incorrect (${incorrect_count})` },
              { id: 'skipped', label: `Skipped (${unattempted_count})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                  reviewFilter === f.id
                    ? 'bg-[#0071e3] text-white'
                    : 'text-[#6e6e73] dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredBreakdown.map((item, idx) => {
            const isAnswered = item.selected_option_id !== null && item.selected_option_id !== undefined;
            const isCorrect = item.is_correct;

            return (
              <div
                key={item.question_id || idx}
                className={`card-live bg-white dark:bg-slate-900 border rounded-3xl p-6 space-y-4 ${
                  isAnswered && !isCorrect
                    ? 'border-rose-300 dark:border-rose-900'
                    : isCorrect
                    ? 'border-emerald-300 dark:border-emerald-900'
                    : 'border-black/[0.06] dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#6e6e73] dark:text-slate-300">
                    {item.category_name} &bull; {item.sub_topic_name} &bull;{' '}
                    <span className="font-mono">{item.time_spent_seconds || 0}s</span>
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      !isAnswered
                        ? 'bg-slate-100 text-slate-600'
                        : isCorrect
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {!isAnswered ? 'Skipped (0)' : isCorrect ? 'Correct (+1.0)' : 'Incorrect (-0.25)'}
                  </span>
                </div>

                <p className="text-sm sm:text-base font-semibold text-[#1d1d1f] dark:text-white leading-relaxed">
                  {item.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options?.map((opt) => {
                    const isUserChoice = item.selected_option_id === opt.id;
                    const isTrueCorrect = item.correct_option_id === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`p-3 rounded-2xl border text-xs sm:text-sm flex items-center gap-2.5 ${
                          isTrueCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200 font-semibold'
                            : isUserChoice && !isCorrect
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-900 dark:text-rose-200'
                            : 'bg-[#f5f5f7] dark:bg-slate-800/50 border-transparent text-[#1d1d1f] dark:text-slate-300'
                        }`}
                      >
                        <span className="font-bold">{opt.id}.</span>
                        <span>{opt.text}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#f5f5f7] dark:bg-slate-800/50 rounded-2xl p-4 text-xs text-[#1d1d1f] dark:text-slate-200 whitespace-pre-line font-mono leading-relaxed">
                  <strong className="text-[#0071e3] block mb-1 font-sans">
                    Step-by-Step Explanation
                  </strong>
                  {item.explanation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
