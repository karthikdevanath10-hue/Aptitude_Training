import React, { useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  RotateCcw,
  Target,
  Trash2,
  XCircle,
} from 'lucide-react';
import { FORMULA_LIBRARY, LESSONS_CATALOG } from '../data/learningContent';
import {
  getBookmarkedFormulas,
  getBookmarkedQuestions,
  getLessonState,
  getMistakesQueue,
  getStudyPlan,
  resolveMistakeQuestion,
  saveStudyPlan,
  toggleFormulaBookmark,
  toggleQuestionBookmark,
} from '../utils/learningStorage';

export default function RevisionHub({ userId }) {
  const [subTab, setSubTab] = useState('mistakes'); // 'mistakes' | 'bookmarks' | 'flashcards' | 'plan'
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [mistakes, setMistakes] = useState(() => getMistakesQueue(userId));
  const [qBookmarks, setQBookmarks] = useState(() => getBookmarkedQuestions(userId));
  const [fBookmarks, setFBookmarks] = useState(() => getBookmarkedFormulas(userId));
  const [lessonState] = useState(() => getLessonState(userId));
  const [studyPlan, setStudyPlan] = useState(() => getStudyPlan(userId));
  const [planSaved, setPlanSaved] = useState(false);

  // Quick re-attempt state for Mistakes Queue
  const [retryState, setRetryState] = useState({}); // { [qId]: { selected, result } }

  const handleRetryAnswer = (q, optId) => {
    const isCorrect = optId === q.correct_option_id;
    setRetryState((prev) => ({
      ...prev,
      [q.id]: { selected: optId, isCorrect },
    }));
    if (isCorrect) {
      setTimeout(() => {
        const next = resolveMistakeQuestion(userId, q.id);
        setMistakes([...next]);
      }, 900);
    }
  };

  const handleSavePlan = (e) => {
    e.preventDefault();
    saveStudyPlan(userId, studyPlan);
    setPlanSaved(true);
    setTimeout(() => setPlanSaved(false), 2500);
  };

  const lessonNotes = LESSONS_CATALOG.filter((l) => lessonState[l.id]?.note?.trim());

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3] mb-1">
            Improve Loop &bull; Spaced Revision
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
            Revision, Mistakes &amp; Study Plan
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 mt-1">
            Re-attempt mistakes until mastered, review bookmarks, and stay on track with your daily goals.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-2xl border border-black/[0.06] dark:border-slate-800">
          {[
            { id: 'mistakes', label: `Mistakes (${mistakes.length})` },
            { id: 'bookmarks', label: `Bookmarks (${qBookmarks.length + fBookmarks.length})` },
            { id: 'flashcards', label: 'Flashcards' },
            { id: 'plan', label: 'Study Plan' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#0071e3] text-white'
                  : 'text-[#6e6e73] dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* MISTAKES QUEUE */}
      {subTab === 'mistakes' && (
        <div className="space-y-4">
          {mistakes.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <div className="text-base font-bold text-[#1d1d1f] dark:text-white">
                Mistakes Queue is Clear
              </div>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400">
                Any wrong answer from Practice Hub automatically appears here until you solve it correctly.
              </p>
            </div>
          ) : (
            mistakes.map((q) => {
              const retry = retryState[q.id];
              return (
                <div
                  key={q.id}
                  className="card-live bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0071e3]">
                      {q.category_name || 'Aptitude'} &bull; {q.sub_topic_name || 'General'}
                    </span>
                    <span className="text-[#6e6e73]">Solve correctly to clear</span>
                  </div>
                  <p className="text-sm font-semibold text-[#1d1d1f] dark:text-white">
                    {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options || []).map((opt) => {
                      const picked = retry?.selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleRetryAnswer(q, opt.id)}
                          className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                            picked && retry.isCorrect
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : picked && !retry.isCorrect
                              ? 'bg-rose-50 border-rose-500 text-rose-800'
                              : 'bg-[#f5f5f7] dark:bg-slate-800 border-transparent hover:border-[#0071e3]'
                          }`}
                        >
                          {opt.id}. {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {retry && (
                    <div
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        retry.isCorrect ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {retry.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mastered! Clearing from Mistakes Queue...</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>Not quite — try another option or review the solution.</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* BOOKMARKS & SAVED NOTES */}
      {subTab === 'bookmarks' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#0071e3]" /> Bookmarked Questions ({qBookmarks.length})
            </h3>
            {qBookmarks.length === 0 ? (
              <p className="text-xs text-[#6e6e73]">No bookmarked questions yet.</p>
            ) : (
              <div className="space-y-3">
                {qBookmarks.map((q) => (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/60 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#1d1d1f] dark:text-white">
                        {q.prompt}
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                        Answer: Option {q.correct_option_id}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQBookmarks([...toggleQuestionBookmark(userId, q)])}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-3">
              <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                Saved Formulas ({fBookmarks.length})
              </h3>
              {fBookmarks.length === 0 ? (
                <p className="text-xs text-[#6e6e73]">Bookmark formulas in Learn Hub for quick access.</p>
              ) : (
                fBookmarks.map((fId) => {
                  const f = FORMULA_LIBRARY.find((item) => item.id === fId);
                  if (!f) return null;
                  return (
                    <div
                      key={f.id}
                      className="p-3.5 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/60 flex items-center justify-between"
                    >
                      <div className="text-xs font-bold text-[#1d1d1f] dark:text-white">
                        {f.title}
                      </div>
                      <button
                        type="button"
                        onClick={() => setFBookmarks([...toggleFormulaBookmark(userId, f.id)])}
                        className="text-xs text-rose-600 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 space-y-3">
              <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                Lesson Notes ({lessonNotes.length})
              </h3>
              {lessonNotes.length === 0 ? (
                <p className="text-xs text-[#6e6e73]">Write personal notes inside any lesson in Learn Hub.</p>
              ) : (
                lessonNotes.map((l) => (
                  <div
                    key={l.id}
                    className="p-3.5 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/60 space-y-1"
                  >
                    <div className="text-xs font-bold text-[#0071e3]">{l.title}</div>
                    <div className="text-xs text-[#1d1d1f] dark:text-slate-200">
                      {lessonState[l.id]?.note}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE FLASHCARDS */}
      {subTab === 'flashcards' && (
        <div className="max-w-xl mx-auto space-y-4">
          {(() => {
            const card = FORMULA_LIBRARY[flashIdx % FORMULA_LIBRARY.length];
            return (
              <div
                role="button"
                tabIndex={0}
                onClick={() => setFlashFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setFlashFlipped((f) => !f);
                }}
                className="card-live bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-3xl p-8 min-h-[220px] flex flex-col justify-between cursor-pointer text-center"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">
                  {card.topic} &bull; Card {(flashIdx % FORMULA_LIBRARY.length) + 1}/{FORMULA_LIBRARY.length}
                </div>
                {!flashFlipped ? (
                  <div className="space-y-2 py-6">
                    <div className="text-xl font-bold text-[#1d1d1f] dark:text-white">
                      {card.title}
                    </div>
                    <div className="text-xs text-[#6e6e73]">Click card to reveal formula sheet</div>
                  </div>
                ) : (
                  <div className="space-y-1.5 py-4 font-mono text-xs text-[#1d1d1f] dark:text-slate-200 text-left bg-[#f5f5f7] dark:bg-slate-800 p-4 rounded-2xl">
                    {card.items.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                )}
                <div className="text-[11px] text-[#6e6e73]">
                  {flashFlipped ? 'Click to flip back' : 'Tap to flip'}
                </div>
              </div>
            );
          })()}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setFlashFlipped(false);
                setFlashIdx((i) => (i - 1 + FORMULA_LIBRARY.length) % FORMULA_LIBRARY.length);
              }}
              className="px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-black/10 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Previous Card
            </button>
            <button
              type="button"
              onClick={() => {
                setFlashFlipped(false);
                setFlashIdx((i) => (i + 1) % FORMULA_LIBRARY.length);
              }}
              className="px-4 py-2 rounded-full bg-[#0071e3] text-white text-xs font-semibold cursor-pointer"
            >
              Next Card
            </button>
          </div>
        </div>
      )}

      {/* PERSONALIZED STUDY PLAN */}
      {subTab === 'plan' && (
        <form
          onSubmit={handleSavePlan}
          className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 max-w-2xl"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#0071e3]" />
            <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
              Personalized Study Plan
            </h3>
          </div>

          {planSaved && (
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 text-xs font-semibold">
              Study plan saved!
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6e6e73] mb-1">
                Preparation Goal
              </label>
              <select
                value={studyPlan.goalType}
                onChange={(e) => setStudyPlan({ ...studyPlan, goalType: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 rounded-xl text-sm text-[#1d1d1f] dark:text-white"
              >
                <option>Campus Placement</option>
                <option>CAT / MBA</option>
                <option>SSC / Banking</option>
                <option>Skill Improvement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e6e73] mb-1">
                Target Company / Exam
              </label>
              <input
                type="text"
                value={studyPlan.targetCompany}
                onChange={(e) => setStudyPlan({ ...studyPlan, targetCompany: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 rounded-xl text-sm text-[#1d1d1f] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e6e73] mb-1">
                Daily Questions Target
              </label>
              <input
                type="number"
                min="5"
                max="100"
                value={studyPlan.dailyQuestions}
                onChange={(e) =>
                  setStudyPlan({ ...studyPlan, dailyQuestions: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 rounded-xl text-sm text-[#1d1d1f] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e6e73] mb-1">
                Target Exam Date
              </label>
              <input
                type="date"
                value={studyPlan.targetDate}
                onChange={(e) => setStudyPlan({ ...studyPlan, targetDate: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 rounded-xl text-sm text-[#1d1d1f] dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium cursor-pointer"
          >
            Save Study Plan
          </button>
        </form>
      )}
    </div>
  );
}
