import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Map,
  MessageSquare,
  Send,
  ThumbsUp,
  Trophy,
} from 'lucide-react';
import { COMPANY_GUIDES, FORMULA_LIBRARY } from '../data/learningContent';

const ROADMAPS = [
  { name: 'Beginner', path: 'Fundamentals → Basic Practice → Topic Tests' },
  { name: 'Intermediate', path: 'Concepts → Mixed Problems → Sectional Tests' },
  { name: 'Advanced', path: 'Hard Problems → Timed Practice → Full Mocks' },
  { name: 'Placement Prep', path: 'Quant → Logical → Verbal → Company Mocks' },
  { name: 'Competitive Exams', path: 'Syllabus → Subject Practice → PYQs → Mocks' },
  { name: 'Last-Minute Revision', path: 'Formulas → Weak Topics → Mistakes → Mock' },
];

const INITIAL_THREADS = [
  {
    id: 'th-1',
    topic: 'Time & Work',
    author: 'Rohan K',
    question: 'What is the fastest way to solve Time & Work without fractions?',
    answer: 'Take LCM of all days as Total Work so daily rates become integers—cuts time in half!',
    votes: 14,
    accepted: true,
  },
  {
    id: 'th-2',
    topic: 'Speed & Trains',
    author: 'Ananya S',
    question: 'Do I always add platform length when a train crosses a pole?',
    answer: 'No—only add platform/bridge length for a platform/bridge. For a pole or standing person, distance = train length.',
    votes: 9,
    accepted: true,
  },
];

const SAMPLE_LEADERBOARD = [
  { rank: 1, name: 'Ananya S', accuracy: 92, score: 1840, badge: 'Accuracy Master' },
  { rank: 2, name: 'Rohan K', accuracy: 88, score: 1710, badge: 'Speed Solver' },
  { rank: 3, name: 'Priya M', accuracy: 85, score: 1590, badge: 'Streak Champion' },
  { rank: 4, name: 'Karthik D', accuracy: 82, score: 1480, badge: 'Mock Master' },
];

export default function CommunityResourcesHub({ currentUser, onOpenLearn }) {
  const [subTab, setSubTab] = useState('community'); // 'community' | 'resources' | 'roadmaps' | 'leaderboard'
  const [threads, setThreads] = useState(() => {
    try {
      const saved = localStorage.getItem('aptitudex_community_threads');
      return saved ? JSON.parse(saved) : INITIAL_THREADS;
    } catch {
      return INITIAL_THREADS;
    }
  });
  const [newTopic, setNewTopic] = useState('Time & Work');
  const [newQuestion, setNewQuestion] = useState('');

  const saveThreads = (next) => {
    setThreads(next);
    try {
      localStorage.setItem('aptitudex_community_threads', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handlePostThread = (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    const item = {
      id: `th-${Date.now()}`,
      topic: newTopic,
      author: currentUser?.full_name || 'Student',
      question: newQuestion.trim(),
      answer: 'Open for community shortcuts & expert solutions.',
      votes: 1,
      accepted: false,
    };
    saveThreads([item, ...threads]);
    setNewQuestion('');
  };

  const handleUpvote = (id) => {
    saveThreads(threads.map((t) => (t.id === id ? { ...t, votes: t.votes + 1 } : t)));
  };

  const handlePrintFormulas = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3] mb-1">
            Community, Resources &amp; Roadmaps
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
            Learn Together &amp; Plan Smart
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-1">
            Share shortcuts, follow preparation roadmaps, download formula sheets, and track accuracy-weighted rankings.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-2xl border border-black/[0.06] dark:border-slate-800">
          {[
            { id: 'community', label: 'Community Q&A', icon: MessageSquare },
            { id: 'resources', label: 'Resources', icon: BookOpen },
            { id: 'roadmaps', label: 'Roadmaps', icon: Map },
            { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  subTab === t.id ? 'bg-[#0071e3] text-white' : 'text-[#6e6e73] dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* COMMUNITY Q&A */}
      {subTab === 'community' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handlePostThread}
            className="lg:col-span-4 bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-3"
          >
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
              Ask a Question or Share a Shortcut
            </h3>
            <select
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              className="w-full px-3 py-2 bg-[#f5f5f7] dark:bg-slate-800 rounded-xl text-xs font-semibold"
            >
              <option>Time &amp; Work</option>
              <option>Speed &amp; Trains</option>
              <option>Percentages &amp; Profit/Loss</option>
              <option>Logical Reasoning</option>
              <option>Verbal Ability</option>
            </select>
            <textarea
              rows={3}
              required
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Ask a doubt or share a 15-second shortcut..."
              className="w-full px-3 py-2 bg-[#f5f5f7] dark:bg-slate-800 rounded-xl text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#0071e3] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Post to Community
            </button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            {threads.map((t) => (
              <div
                key={t.id}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-2.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#0071e3]">{t.topic} &bull; by {t.author}</span>
                  {t.accepted && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Accepted Solution
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-[#1d1d1f] dark:text-white">{t.question}</div>
                <div className="text-xs text-[#6e6e73] dark:text-slate-300 bg-[#f5f5f7] dark:bg-slate-800/60 p-3 rounded-2xl">
                  {t.answer}
                </div>
                <button
                  type="button"
                  onClick={() => handleUpvote(t.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-xs font-semibold text-[#1d1d1f] dark:text-slate-200 cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-[#0071e3]" /> Helpful ({t.votes})
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDY RESOURCES LIBRARY */}
      {subTab === 'resources' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6">
            <div>
              <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                Printable Formula Cheat Sheet
              </h3>
              <p className="text-xs text-[#6e6e73] mt-0.5">
                All quantitative formulas, identities, divisibility rules, and squares/cubes in one sheet.
              </p>
            </div>
            <button
              type="button"
              onClick={handlePrintFormulas}
              className="px-4 py-2 rounded-full bg-[#0071e3] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FORMULA_LIBRARY.map((f) => (
              <div
                key={f.id}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-5 space-y-2"
              >
                <div className="text-[11px] font-bold text-[#0071e3] uppercase">{f.topic}</div>
                <div className="text-sm font-bold text-[#1d1d1f] dark:text-white">{f.title}</div>
                <div className="text-[11px] text-[#6e6e73] font-mono space-y-1">
                  {f.items.slice(0, 2).map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
                {onOpenLearn && (
                  <button
                    type="button"
                    onClick={onOpenLearn}
                    className="text-xs font-semibold text-[#0071e3] pt-1 cursor-pointer"
                  >
                    Open in Learn Hub &rsaquo;
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PREPARATION ROADMAPS & PLACEMENT */}
      {subTab === 'roadmaps' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ROADMAPS.map((r) => (
              <div
                key={r.name}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-5 space-y-2"
              >
                <div className="text-sm font-bold text-[#1d1d1f] dark:text-white">{r.name}</div>
                <div className="text-xs text-[#6e6e73] dark:text-slate-400">{r.path}</div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
              Company Hiring Patterns &amp; Placement Prep
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {COMPANY_GUIDES.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/60 space-y-1.5 text-xs">
                  <div className="font-bold text-sm text-[#1d1d1f] dark:text-white">{c.name}</div>
                  <div className="text-[#6e6e73]">{c.pattern}</div>
                  <div className="text-[#0071e3] font-semibold">{c.duration} &bull; {c.rounds.length} rounds</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ACCURACY-WEIGHTED LEADERBOARD */}
      {subTab === 'leaderboard' && (
        <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#0071e3]" /> Weekly Accuracy-Weighted Leaderboard
            </h3>
            <p className="text-xs text-[#6e6e73] mt-0.5">
              Rankings reward both accuracy % and difficulty—not just speed or volume.
            </p>
          </div>
          <div className="divide-y divide-black/[0.05] dark:divide-slate-800 text-sm">
            {SAMPLE_LEADERBOARD.map((row) => (
              <div key={row.rank} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#f5f5f7] dark:bg-slate-800 flex items-center justify-center text-xs font-bold">
                    #{row.rank}
                  </span>
                  <div>
                    <div className="font-bold text-[#1d1d1f] dark:text-white">{row.name}</div>
                    <div className="text-[11px] text-[#6e6e73]">{row.badge}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#0071e3]">{row.score} XP</div>
                  <div className="text-[11px] text-emerald-600 font-semibold">{row.accuracy}% acc</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
