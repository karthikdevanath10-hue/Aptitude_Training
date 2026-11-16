import React, { useState, useEffect } from 'react';
import { BookOpen, Check, Clock, HelpCircle, Play, ShieldAlert, Sparkles, Tag } from 'lucide-react';
import { getTests } from '../services/dataService';

export default function TestList({ onStartTest }) {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTests().then(data => {
      setTests(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>Campus Recruitment Mock Exams</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
          Authentic test modules calibrated to standard tier-1 campus hiring patterns (TCS, Infosys, Wipro, Accenture) with official grading (+1.0, -0.25).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {tests.map(test => (
          <div
            key={test.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500/50 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-md flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 group"
          >
            <div className="space-y-3 sm:space-y-4">
              
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center space-x-1 px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  <span>{test.category_name || 'All Sections'}</span>
                </span>
                
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>{test.duration_minutes} Mins</span>
                </span>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {test.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 leading-relaxed">
                  {test.description}
                </p>
              </div>

              {/* Assessment Specs */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] sm:text-[11px]">Questions</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">{test.total_questions || 10} Questions</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] sm:text-[11px]">Negative Scheme</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">+{test.positive_marking} / -{test.negative_marking}</span>
                </div>
              </div>

            </div>

            <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">Auto-saves state</span>
              <button
                onClick={() => onStartTest(test.id)}
                className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Start Mock Exam</span>
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
