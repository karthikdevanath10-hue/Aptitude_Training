import React, { useMemo } from 'react';
import { Calendar } from 'lucide-react';

export default function StreakHeatmap({ activityData = [] }) {
  // Map activity array by date
  const activityMap = useMemo(() => {
    const map = new Map();
    activityData.forEach(item => {
      map.set(item.activity_date, item);
    });
    return map;
  }, [activityData]);

  // Generate 16 weeks (112 days) leading up to today
  const calendarDays = useMemo(() => {
    const days = [];
    const today = new Date();
    const totalDays = 112;
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const data = activityMap.get(dateStr);
      const questions = data ? data.questions_attempted : 0;
      const tests = data ? data.tests_completed : 0;
      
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
        displayDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      });
    }
    return days;
  }, [activityMap]);

  const getColorClass = (level) => {
    switch (level) {
      case 4: return 'bg-blue-600 dark:bg-blue-500 border-blue-700 dark:border-blue-400';
      case 3: return 'bg-blue-500 dark:bg-blue-600 border-blue-600 dark:border-blue-500';
      case 2: return 'bg-blue-400 dark:bg-blue-700 border-blue-500 dark:border-blue-600';
      case 1: return 'bg-blue-200 dark:bg-blue-900 border-blue-300 dark:border-blue-800';
      default: return 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/60 hover:border-slate-400';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-4">
        <div className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Daily Aptitude Training Activity Heatmap</h3>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
          <span>Last 16 Weeks (112 Days)</span>
          <span className="text-[11px] text-blue-600 dark:text-blue-400 sm:hidden ml-2 font-bold">Swipe ➔</span>
        </div>
      </div>

      {/* Grid of days */}
      <div className="overflow-x-auto pb-2 scrollbar-none -mx-1 px-1">
        <div className="inline-grid grid-rows-7 grid-flow-col gap-1.5 min-w-[580px]">
          {calendarDays.map((day, idx) => (
            <div
              key={idx}
              title={`${day.displayDate}: ${day.questions} questions solved (${day.tests} tests)`}
              className={`w-3.5 h-3.5 rounded-[3px] border transition-all cursor-pointer ${getColorClass(day.level)} hover:scale-125 hover:z-10`}
            />
          ))}
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-500 dark:text-slate-400 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <span className="text-[11px] sm:text-xs">Consistent daily practice is the #1 predictor of clearing TCS & Wipro screening rounds.</span>
        <div className="flex items-center space-x-1.5 shrink-0 self-end sm:self-auto">
          <span>Less</span>
          <div className="w-3 h-3 rounded-[2px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
          <div className="w-3 h-3 rounded-[2px] bg-blue-200 dark:bg-blue-900 border border-blue-300 dark:border-blue-800" />
          <div className="w-3 h-3 rounded-[2px] bg-blue-400 dark:bg-blue-700 border border-blue-500 dark:border-blue-600" />
          <div className="w-3 h-3 rounded-[2px] bg-blue-500 dark:bg-blue-600 border border-blue-600 dark:border-blue-500" />
          <div className="w-3 h-3 rounded-[2px] bg-blue-600 dark:bg-blue-500 border border-blue-700 dark:border-blue-400" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
