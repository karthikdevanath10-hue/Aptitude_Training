import React, { useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';

export default function StreakHeatmap({ activityData = [] }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const activityMap = useMemo(() => {
    const map = new Map();
    activityData.forEach((item) => {
      map.set(item.activity_date, item);
    });
    return map;
  }, [activityData]);

  // Generate 16 weeks (112 days) leading up to today
  const { calendarDays, totalSolvedWindow } = useMemo(() => {
    const days = [];
    let solvedSum = 0;
    const today = new Date();
    const totalDays = 112;
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const data = activityMap.get(dateStr);
      const questions = data ? data.questions_attempted : 0;
      const tests = data ? data.tests_completed : 0;
      solvedSum += questions;

      let level = 0;
      if (questions > 15) level = 4;
      else if (questions > 8) level = 3;
      else if (questions > 3) level = 2;
      else if (questions > 0) level = 1;

      days.push({
        date: dateStr,
        dayOfWeek: d.getDay(),
        questions,
        tests,
        level,
        displayDate: d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      });
    }
    return { calendarDays: days, totalSolvedWindow: solvedSum };
  }, [activityMap]);

  const getColorClass = (level) => {
    switch (level) {
      case 4:
        return 'bg-blue-700 dark:bg-blue-500 border-blue-800 dark:border-blue-400';
      case 3:
        return 'bg-blue-500 dark:bg-blue-600 border-blue-600 dark:border-blue-500';
      case 2:
        return 'bg-blue-400 dark:bg-blue-700 border-blue-500 dark:border-blue-600';
      case 1:
        return 'bg-blue-200 dark:bg-blue-900 border-blue-300 dark:border-blue-700';
      default:
        return 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 flex items-center justify-center">
            <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Practice Consistency Heatmap
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {totalSolvedWindow} questions solved across the last 16 weeks
            </p>
          </div>
        </div>

        {/* Live Hover Readout */}
        <div className="min-h-[28px] flex items-center">
          {hoveredDay ? (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-medium shadow-xs">
              <span className="font-semibold text-blue-100">{hoveredDay.displayDate}:</span>
              <span className="font-bold">{hoveredDay.questions} Qs</span>
              <span className="text-blue-200">&bull;</span>
              <span>
                {hoveredDay.tests} {hoveredDay.tests === 1 ? 'test' : 'tests'}
              </span>
            </div>
          ) : (
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Hover any cell to inspect daily activity
            </span>
          )}
        </div>
      </div>

      {/* Grid of days */}
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="inline-grid grid-rows-7 grid-flow-col gap-1.5 min-w-[600px]">
          {calendarDays.map((day, idx) => (
            <button
              key={idx}
              type="button"
              onMouseEnter={() => setHoveredDay(day)}
              onMouseLeave={() => setHoveredDay(null)}
              onFocus={() => setHoveredDay(day)}
              onBlur={() => setHoveredDay(null)}
              aria-label={`${day.displayDate}: ${day.questions} questions solved`}
              className={`w-3.5 h-3.5 rounded-[3px] border cursor-pointer ${getColorClass(
                day.level
              )} focus:outline-none`}
            />
          ))}
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <span className="text-[11px]">
          Daily consistency builds speed under +1.0 / -0.25 negative marking.
        </span>
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto text-[11px]">
          <span>Less</span>
          <div className="w-3 h-3 rounded-[2px] bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700" />
          <div className="w-3 h-3 rounded-[2px] bg-indigo-200 dark:bg-indigo-900 border border-indigo-300 dark:border-indigo-700" />
          <div className="w-3 h-3 rounded-[2px] bg-indigo-400 dark:bg-indigo-500 border border-indigo-500 dark:border-indigo-400" />
          <div className="w-3 h-3 rounded-[2px] bg-emerald-400 dark:bg-emerald-500 border border-emerald-500 dark:border-emerald-400" />
          <div className="w-3 h-3 rounded-[2px] bg-emerald-500 dark:bg-emerald-400 border border-emerald-600 dark:border-emerald-300" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
