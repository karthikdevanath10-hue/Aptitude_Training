import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Award, CheckCircle2, ChevronLeft, Clock, HelpCircle, 
  RotateCcw, Sparkles, Target, TrendingUp, XCircle 
} from 'lucide-react';

export default function ResultReport({ resultData, onBackToDashboard, onRetake }) {
  useEffect(() => {
    if (resultData?.total_score > 0) {
      confetti({
        particleCount: 90,
        spread: 60,
        origin: { y: 0.6 }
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
    breakdown = []
  } = resultData;

  const minutes = Math.floor(total_time_spent_seconds / 60);
  const seconds = total_time_spent_seconds % 60;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner & Return */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToDashboard}
          className="flex items-center space-x-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Performance Dashboard</span>
        </button>

        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Official Candidate Scorecard
        </span>
      </div>

      {/* Hero Scorecard */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-950 text-white border border-blue-700/50 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Assessment Completed & Verified</span>
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight">
              {test_title}
            </h1>
            <p className="text-blue-100/90 text-xs sm:text-sm">
              Scored using campus negative marking protocol (+1.0 for Correct, -0.25 for Incorrect).
            </p>
          </div>

          {/* Score Display */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-6 text-center min-w-[150px] sm:min-w-[170px] self-start sm:self-auto">
            <span className="text-[10px] sm:text-xs uppercase tracking-wider text-blue-200 block font-bold">Total Score</span>
            <div className="text-2xl sm:text-4xl font-black text-white mt-1">
              {total_score} <span className="text-xs sm:text-sm font-semibold text-blue-200">/ {total_questions}</span>
            </div>
            <div className="text-xs font-bold text-emerald-300 mt-1">
              {accuracy_percentage}% Accuracy
            </div>
          </div>
        </div>

        {/* 4 Performance Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-white/15">
          
          <div className="bg-white/10 rounded-xl p-3 sm:p-3.5">
            <div className="flex items-center space-x-1.5 text-emerald-300 text-[11px] sm:text-xs font-semibold mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Correct (+1.0)</span>
            </div>
            <div className="text-base sm:text-xl font-black text-white">{correct_count} Questions</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 sm:p-3.5">
            <div className="flex items-center space-x-1.5 text-rose-300 text-[11px] sm:text-xs font-semibold mb-1">
              <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Incorrect (-0.25)</span>
            </div>
            <div className="text-base sm:text-xl font-black text-white">{incorrect_count} Questions</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 sm:p-3.5">
            <div className="flex items-center space-x-1.5 text-blue-200 text-[11px] sm:text-xs font-semibold mb-1">
              <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Skipped (0.0)</span>
            </div>
            <div className="text-base sm:text-xl font-black text-white">{unattempted_count} Questions</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 sm:p-3.5">
            <div className="flex items-center space-x-1.5 text-sky-200 text-[11px] sm:text-xs font-semibold mb-1">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Time Consumed</span>
            </div>
            <div className="text-base sm:text-xl font-black text-white">{minutes}m {seconds}s</div>
          </div>

        </div>
      </div>

      {/* Detailed Step-by-Step Question Review */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Step-by-Step Solution Breakdown</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
            Analyze your chosen options against verified mathematical proofs and aptitude short-tricks.
          </p>
        </div>

        <div className="space-y-6">
          {breakdown.map((item, idx) => {
            const isAnswered = item.selected_option_id !== null;
            const isCorrect = item.is_correct;

            let badgeColor = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400';
            let badgeText = 'Skipped (0 marks)';

            if (isAnswered) {
              if (isCorrect) {
                badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800';
                badgeText = 'Correct (+1.0 marks)';
              } else {
                badgeColor = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800';
                badgeText = 'Incorrect (-0.25 marks)';
              }
            }

            return (
              <div 
                key={idx}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-xs space-y-4 transition-colors ${
                  isAnswered && !isCorrect 
                    ? 'border-rose-300 dark:border-rose-900' 
                    : isCorrect 
                    ? 'border-emerald-300 dark:border-emerald-900' 
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-md bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {item.category_name} &bull; {item.sub_topic_name}
                    </span>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${badgeColor}`}>
                    {badgeText}
                  </span>
                </div>

                {/* Question Prompt */}
                <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
                  {item.prompt}
                </p>

                {/* Options List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {item.options?.map((opt) => {
                    const isUserChoice = item.selected_option_id === opt.id;
                    const isTrueCorrect = item.correct_option_id === opt.id;

                    let optStyle = 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300';
                    let markIndicator = null;

                    if (isTrueCorrect) {
                      optStyle = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200 font-semibold';
                      markIndicator = (
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 ml-auto flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Official Answer
                        </span>
                      );
                    } else if (isUserChoice && !isCorrect) {
                      optStyle = 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-900 dark:text-rose-200 font-semibold';
                      markIndicator = (
                        <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 ml-auto flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Your Choice
                        </span>
                      );
                    }

                    return (
                      <div
                        key={opt.id}
                        className={`p-3 rounded-xl border flex items-center space-x-3 text-xs sm:text-sm ${optStyle}`}
                      >
                        <div className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs ${
                          isTrueCorrect
                            ? 'bg-emerald-600 text-white'
                            : isUserChoice && !isCorrect
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}>
                          {opt.id}
                        </div>
                        <span>{opt.text}</span>
                        {markIndicator}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                <div className="bg-blue-50/60 dark:bg-slate-800/50 border border-blue-200/80 dark:border-slate-800 rounded-xl p-4 space-y-1.5 mt-3">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Step-by-Step Mathematical Explanation</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed font-mono">
                    {item.explanation}
                  </p>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
