import React, { useEffect, useState } from 'react';
import { Award, Flame, Trophy } from 'lucide-react';
import { getDashboardData } from '../services/dataService';

export default function AchievementsPage({ currentUser, userId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const targetUserId = userId || currentUser?.id;

  useEffect(() => {
    getDashboardData(targetUserId)
      .then((res) => setData(res))
      .catch((err) => console.error('Failed to load achievements:', err))
      .finally(() => setLoading(false));
  }, [targetUserId]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#0071e3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const user = data?.user || {};
  const metrics = data?.metrics || {};
  const categories = data?.category_breakdown || [];
  const currentStreak = Number(user.current_streak || 0);
  const longestStreak = Number(user.longest_streak || 0);
  const totalTests = Number(metrics.total_tests || 0);
  const accuracyPct = Math.min(100, Math.max(0, Number(metrics.average_accuracy || 0)));
  const totalSolved = categories.reduce((sum, c) => sum + Number(c.total_answered || 0), 0);

  const xpPoints = totalSolved * 10 + totalTests * 50 + currentStreak * 20;
  const level = Math.max(1, Math.floor(xpPoints / 250) + 1);
  const levelProgress = Math.min(100, Math.round(((xpPoints % 250) / 250) * 100));
  const xpToNext = 250 - (xpPoints % 250);

  const badges = [
    {
      id: 'first_test',
      title: 'First Step',
      desc: 'Complete your first assessment',
      progress: `${Math.min(totalTests, 1)} / 1 test`,
      unlocked: totalTests >= 1,
    },
    {
      id: 'streak_3',
      title: 'Consistent',
      desc: 'Reach a 3-day practice streak',
      progress: `${Math.min(longestStreak, 3)} / 3 days`,
      unlocked: longestStreak >= 3,
    },
    {
      id: 'streak_7',
      title: 'Weekly Champion',
      desc: 'Maintain a 7-day practice streak',
      progress: `${Math.min(longestStreak, 7)} / 7 days`,
      unlocked: longestStreak >= 7,
    },
    {
      id: 'accuracy_80',
      title: 'Sharp Shooter',
      desc: 'Achieve 80%+ overall accuracy',
      progress: `${accuracyPct}% / 80%`,
      unlocked: totalTests >= 1 && accuracyPct >= 80,
    },
    {
      id: 'solver_50',
      title: 'Practice Pro',
      desc: 'Solve 50 aptitude questions',
      progress: `${Math.min(totalSolved, 50)} / 50 Qs`,
      unlocked: totalSolved >= 50,
    },
    {
      id: 'mock_5',
      title: 'Mock Master',
      desc: 'Complete 5 mock exams',
      progress: `${Math.min(totalTests, 5)} / 5 tests`,
      unlocked: totalTests >= 5,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#0071e3]" />
          <span>Achievements &amp; XP</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-0.5">
          Earn XP from solved questions, mock exams, and daily streaks to level up.
        </p>
      </div>

      {/* Level & XP Overview Card */}
      <div className="bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center shrink-0">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0071e3]">
                Level {level} Candidate
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#1d1d1f] dark:text-white">
                {xpPoints.toLocaleString()} XP
              </div>
              <div className="text-xs text-[#6e6e73] dark:text-slate-400">
                {xpToNext} XP to reach Level {level + 1}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5">
              <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>{currentStreak}d active &bull; Best {longestStreak}d</span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800 text-xs font-bold text-[#1d1d1f] dark:text-white">
              {unlockedCount}/{badges.length} Badges
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[#6e6e73] dark:text-slate-400">
            <span>Level {level}</span>
            <span>{levelProgress}%</span>
            <span>Level {level + 1}</span>
          </div>
          <div className="w-full h-2.5 bg-[#f5f5f7] dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0071e3] rounded-full transition-all duration-700"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={`card-live rounded-2xl p-5 border flex flex-col justify-between gap-3 ${
              badge.unlocked
                ? 'bg-white dark:bg-slate-900 border-[#0071e3]/35 shadow-xs'
                : 'bg-white/70 dark:bg-slate-900/60 border-black/[0.06] dark:border-slate-800 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  badge.unlocked
                    ? 'bg-[#0071e3]/10 text-[#0071e3]'
                    : 'bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73]'
                }`}
              >
                <Award className="w-5 h-5" />
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                  badge.unlocked
                    ? 'bg-[#0071e3]/10 text-[#0071e3]'
                    : 'bg-[#f5f5f7] dark:bg-slate-800 text-[#6e6e73] dark:text-slate-400'
                }`}
              >
                {badge.unlocked ? 'Unlocked' : 'Locked'}
              </span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1d1d1f] dark:text-white">{badge.title}</h2>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400 mt-0.5">{badge.desc}</p>
            </div>
            <div className="text-[11px] font-semibold text-[#6e6e73] dark:text-slate-400 pt-2 border-t border-black/[0.05] dark:border-slate-800">
              Progress: <span className="text-[#1d1d1f] dark:text-white">{badge.progress}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
