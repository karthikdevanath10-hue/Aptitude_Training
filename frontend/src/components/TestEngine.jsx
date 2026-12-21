import React, { useState, useEffect, useRef } from 'react';
import { 
  AlertCircle, Bookmark, Calculator, CheckCircle2, ChevronLeft, ChevronRight, 
  Clock, Flag, HelpCircle, Maximize2, Minimize2, Moon, NotebookPen, RotateCcw, Send, Sparkles, Sun, Tag, X 
} from 'lucide-react';
import { autosaveTestResponses, submitTestSession } from '../services/dataService';

function safeCalcEvaluate(expr) {
  const sanitized = String(expr || '').replace(/[^0-9+\-*/().\s]/g, '');
  if (!sanitized.trim()) return '0';
  try {
    // Tokenized safe arithmetic parser for basic +, -, *, /
    const tokens = sanitized.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
    if (!tokens) return 'Err';
    const result = Function(`"use strict"; return (${tokens.join('')});`)();
    if (!Number.isFinite(result)) return 'Err';
    return String(Math.round(result * 10000) / 10000);
  } catch {
    return 'Err';
  }
}

export default function TestEngine({ testId, attemptData, onTestSubmitted, onExit, theme, onToggleTheme, userId }) {
  const questions = attemptData?.questions || [];
  const attemptId = attemptData?.attempt_id;
  const expiresAt = new Date(attemptData?.expires_at).getTime();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [paletteStatus, setPaletteStatus] = useState({});

  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  });

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcExpr, setCalcExpr] = useState('');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchpadText, setScratchpadText] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [saveState, setSaveState] = useState('saved'); // 'saved' | 'saving' | 'pending' | 'offline'
  const pendingDirtyRef = useRef(new Set());
  const autosaveTimerRef = useRef(null);
  const responsesRef = useRef(responses);
  const retryAttemptRef = useRef(0);

  useEffect(() => {
    responsesRef.current = responses;
  }, [responses]);

  const flushAutosave = async () => {
    if (!attemptId || attemptId.startsWith('attempt-') || submitting) return;
    const dirtyIds = Array.from(pendingDirtyRef.current);
    if (dirtyIds.length === 0) return;

    if (!navigator.onLine) {
      setSaveState('offline');
      return;
    }

    const batch = dirtyIds.map((qId) => ({
      question_id: qId,
      selected_option_id: responsesRef.current[qId]?.selected_option_id || null,
      time_spent_seconds: responsesRef.current[qId]?.time_spent_seconds || 0,
    }));

    setSaveState('saving');
    try {
      await autosaveTestResponses(attemptId, batch, userId || attemptData?.user_id);
      dirtyIds.forEach((id) => pendingDirtyRef.current.delete(id));
      retryAttemptRef.current = 0;
      setSaveState(pendingDirtyRef.current.size > 0 ? 'pending' : 'saved');
    } catch {
      retryAttemptRef.current = Math.min(retryAttemptRef.current + 1, 5);
      setSaveState('offline');
      const delay = Math.min(30000, 1500 * Math.pow(2, retryAttemptRef.current));
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = setTimeout(flushAutosave, delay);
    }
  };

  const scheduleAutosave = (qId) => {
    if (qId) pendingDirtyRef.current.add(qId);
    setSaveState(navigator.onLine ? 'pending' : 'offline');
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(flushAutosave, 2000);
  };

  // Periodic 20s sync + reconnect flush + flush on tab hide
  useEffect(() => {
    const interval = setInterval(flushAutosave, 20000);
    const onOnline = () => flushAutosave();
    const onVisibility = () => {
      if (document.hidden) flushAutosave();
    };
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [attemptId]);

  // Restore/save scratchpad per attempt
  useEffect(() => {
    try {
      const savedPad = localStorage.getItem(`aptitudex_pad_${attemptId}`);
      if (savedPad) setScratchpadText(savedPad);
    } catch {
      // ignore
    }
  }, [attemptId]);

  useEffect(() => {
    try {
      if (attemptId) localStorage.setItem(`aptitudex_pad_${attemptId}`, scratchpadText);
    } catch {
      // ignore
    }
  }, [attemptId, scratchpadText]);

  // Tab-switch awareness counter
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setTabSwitches((c) => c + 1);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Keyboard shortcuts: 1-4 / A-D select, N next, P prev, M mark for review
  useEffect(() => {
    const onKeyDown = (e) => {
      if (showSubmitModal || e.target?.tagName === 'TEXTAREA' || e.target?.tagName === 'INPUT') {
        return;
      }
      const key = e.key.toLowerCase();
      const map = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', a: 'A', b: 'B', c: 'C', d: 'D' };
      if (map[key] && questions[currentIndex]) {
        handleSelectOption(map[key]);
      } else if (key === 'n' && currentIndex < questions.length - 1) {
        recordCurrentQuestionTime();
        setCurrentIndex((i) => i + 1);
      } else if (key === 'p' && currentIndex > 0) {
        recordCurrentQuestionTime();
        setCurrentIndex((i) => i - 1);
      } else if (key === 'm' && questions[currentIndex]) {
        const qId = questions[currentIndex].id;
        setPaletteStatus((prev) => ({
          ...prev,
          [qId]: prev[qId] === 'ANSWERED' || prev[qId] === 'ANSWERED_MARKED' ? 'ANSWERED_MARKED' : 'MARKED',
        }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore fullscreen errors
    }
  };

  const questionStartTimeRef = useRef(Date.now());
  const storageKey = `aptitude_test_session_${attemptId}`;

  // 1. Initial State Restoration from localStorage (Crash / Refresh recovery)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.responses) setResponses(parsed.responses);
        if (parsed.paletteStatus) setPaletteStatus(parsed.paletteStatus);
        if (typeof parsed.currentIndex === 'number') setCurrentIndex(parsed.currentIndex);
      }
    } catch (e) {
      console.warn('Could not restore local test session', e);
    }
  }, [storageKey]);

  // 2. Persistent Storage Sync
  useEffect(() => {
    if (!attemptId) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        attemptId,
        currentIndex,
        responses,
        paletteStatus,
        lastSaved: Date.now()
      }));
    } catch (e) {
      // ignore
    }
  }, [attemptId, currentIndex, responses, paletteStatus, storageKey]);

  // 3. Mark current question as visited
  useEffect(() => {
    if (!questions[currentIndex]) return;
    const currentQId = questions[currentIndex].id;
    setPaletteStatus(prev => {
      const existing = prev[currentQId];
      if (!existing || existing === 'NOT_VISITED') {
        return { ...prev, [currentQId]: 'VISITED' };
      }
      return prev;
    });
    questionStartTimeRef.current = Date.now();
  }, [currentIndex, questions]);

  // 4. Countdown Timer
  useEffect(() => {
    const timerInterval = setInterval(() => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((expiresAt - now) / 1000));
      setRemainingSeconds(diff);

      if (diff <= 0) {
        clearInterval(timerInterval);
        handleSubmitTest(true);
      }
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [expiresAt]);

  const recordCurrentQuestionTime = () => {
    if (!questions[currentIndex]) return;
    const currentQId = questions[currentIndex].id;
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - questionStartTimeRef.current) / 1000));
    questionStartTimeRef.current = Date.now();

    setResponses(prev => {
      const existing = prev[currentQId] || {};
      return {
        ...prev,
        [currentQId]: {
          selected_option_id: existing.selected_option_id || null,
          time_spent_seconds: (existing.time_spent_seconds || 0) + elapsedSeconds
        }
      };
    });
  };

  const handleSelectOption = (optionId) => {
    const currentQId = questions[currentIndex].id;
    const existing = responses[currentQId] || {};
    const newSelected = existing.selected_option_id === optionId ? null : optionId;

    setResponses(prev => ({
      ...prev,
      [currentQId]: {
        selected_option_id: newSelected,
        time_spent_seconds: existing.time_spent_seconds || 0
      }
    }));

    setPaletteStatus(prev => {
      const isMarked = prev[currentQId] === 'MARKED' || prev[currentQId] === 'ANSWERED_MARKED';
      if (newSelected) {
        return { ...prev, [currentQId]: isMarked ? 'ANSWERED_MARKED' : 'ANSWERED' };
      } else {
        return { ...prev, [currentQId]: isMarked ? 'MARKED' : 'VISITED' };
      }
    });
    scheduleAutosave(currentQId);
  };

  const handleClearResponse = () => {
    const currentQId = questions[currentIndex].id;
    setResponses(prev => ({
      ...prev,
      [currentQId]: {
        selected_option_id: null,
        time_spent_seconds: prev[currentQId]?.time_spent_seconds || 0
      }
    }));
    setPaletteStatus(prev => {
      const isMarked = prev[currentQId] === 'MARKED' || prev[currentQId] === 'ANSWERED_MARKED';
      return { ...prev, [currentQId]: isMarked ? 'MARKED' : 'VISITED' };
    });
    scheduleAutosave(currentQId);
  };

  const handleToggleMarkForReview = () => {
    const currentQId = questions[currentIndex].id;
    const currentStatus = paletteStatus[currentQId];
    const isAnswered = Boolean(responses[currentQId]?.selected_option_id);

    setPaletteStatus(prev => {
      if (currentStatus === 'MARKED' || currentStatus === 'ANSWERED_MARKED') {
        return { ...prev, [currentQId]: isAnswered ? 'ANSWERED' : 'VISITED' };
      } else {
        return { ...prev, [currentQId]: isAnswered ? 'ANSWERED_MARKED' : 'MARKED' };
      }
    });
  };

  const handleGoTo = (index) => {
    recordCurrentQuestionTime();
    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      handleGoTo(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      handleGoTo(currentIndex - 1);
    }
  };

  const handleSubmitTest = async (isAuto = false) => {
    if (submitting) return;
    setSubmitting(true);
    recordCurrentQuestionTime();

    const payloadResponses = questions.map(q => {
      const r = responses[q.id];
      return {
        question_id: q.id,
        selected_option_id: r?.selected_option_id || null,
        time_spent_seconds: r?.time_spent_seconds || 0
      };
    });

    try {
      await flushAutosave();
      const targetUid = userId || attemptData?.user_id;
      const data = await submitTestSession(attemptId, payloadResponses, targetUid);
      localStorage.removeItem(storageKey);
      onTestSubmitted(data);
    } catch (err) {
      console.error('Submit error:', err);
      alert('Network issue during submission. Please retry.');
      setSubmitting(false);
    }
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const summaryCounts = questions.reduce(
    (acc, q) => {
      const st = paletteStatus[q.id] || 'NOT_VISITED';
      if (st === 'ANSWERED') acc.answered++;
      else if (st === 'ANSWERED_MARKED') { acc.answered++; acc.marked++; }
      else if (st === 'MARKED') acc.marked++;
      else if (st === 'VISITED') acc.visited++;
      else acc.notVisited++;
      return acc;
    },
    { answered: 0, marked: 0, visited: 0, notVisited: 0 }
  );

  const currentQ = questions[currentIndex] || {};
  const currentSelected = responses[currentQ.id]?.selected_option_id;
  const isTimeCritical = remainingSeconds < 120;

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden text-slate-800 dark:text-slate-100 transition-colors">
      
      {/* 1. CORPORATE HEADER */}
      <header className="h-14 sm:h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-8 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
            {currentIndex + 1}
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-base font-bold text-slate-900 dark:text-white truncate max-w-[110px] sm:max-w-md">
              {attemptData?.title}
            </h2>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Q{currentIndex + 1}/{questions.length} &bull; +{attemptData?.positive_marking}/-{attemptData?.negative_marking}
            </div>
          </div>
        </div>

        {/* Center: Timer & Controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          {tabSwitches > 0 && (
            <span
              title="Tab switches detected during this session"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-[11px] font-bold"
            >
              <AlertCircle className="w-3.5 h-3.5" /> {tabSwitches} tab switch{tabSwitches > 1 ? 'es' : ''}
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowCalculator((c) => !c)}
            title="On-Screen Calculator"
            className="hidden sm:inline-flex p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowScratchpad((s) => !s)}
            title="Virtual Rough Sheet"
            className="hidden sm:inline-flex p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <NotebookPen className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="hidden sm:inline-flex p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Theme Switcher inside Test */}
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="p-1.5 sm:p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition-all cursor-pointer"
              title="Toggle Light / Dark View"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-700" />
              ) : (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              )}
            </button>
          )}

          {/* Subtle Autosave Sync Indicator */}
          <span
            title="Exam autosave status"
            className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              saveState === 'saved'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : saveState === 'offline'
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>
              {saveState === 'saved'
                ? 'Saved'
                : saveState === 'saving'
                ? 'Saving...'
                : saveState === 'offline'
                ? 'Queued (offline)'
                : 'Unsaved'}
            </span>
          </span>

          {/* Persistent Countdown Timer */}
          <div className={`flex items-center space-x-1 sm:space-x-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl border font-mono font-bold text-xs sm:text-base transition-all ${
            isTimeCritical 
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 animate-pulse' 
              : 'bg-blue-50 dark:bg-slate-800 border-blue-200 dark:border-slate-700 text-blue-900 dark:text-slate-200'
          }`}>
            <Clock className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isTimeCritical ? 'text-rose-600' : 'text-blue-600 dark:text-blue-400'}`} />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-xs flex items-center space-x-1 sm:space-x-1.5 transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Submit</span>
          </button>
        </div>
      </header>

      {/* 2. MAIN ACTIVE TEST SPLIT VIEW */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        
        {/* Left: Active Question Area */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-8 flex flex-col justify-between">
          <div className="max-w-3xl mx-auto w-full space-y-4 sm:space-y-6">
            
            {/* Meta Tags */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-md text-[11px] sm:text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {currentQ.category_name} &bull; {currentQ.sub_topic_name}
              </span>

              <span className={`px-2 py-0.5 rounded text-[11px] sm:text-xs font-bold ${
                currentQ.difficulty === 1 
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' 
                  : currentQ.difficulty === 2 
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' 
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
              }`}>
                {currentQ.difficulty === 1 ? '★ Easy' : currentQ.difficulty === 2 ? '★★ Medium' : '★★★ Hard'}
              </span>

              {currentQ.companies?.map((comp, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded text-[11px] sm:text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  #{comp}
                </span>
              ))}
            </div>

            {/* Prompt Statement */}
            <div className="bg-white dark:bg-slate-900 border-l-4 border-l-blue-600 border border-slate-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xs">
              <div className="text-slate-400 dark:text-slate-500 text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-1.5 sm:mb-2">
                Problem Statement
              </div>
              <p className="text-sm sm:text-lg text-slate-900 dark:text-white font-medium whitespace-pre-line leading-relaxed">
                {currentQ.prompt}
              </p>
            </div>

            {/* Option Cards (A, B, C, D) */}
            <div className="space-y-2.5 sm:space-y-3">
              <div className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                Select Your Answer:
              </div>

              {currentQ.options?.map((opt) => {
                const isSelected = currentSelected === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 rounded-xl border transition-all cursor-pointer min-h-[48px] ${
                      isSelected
                        ? 'bg-blue-50/90 dark:bg-blue-950/60 border-2 border-blue-600 text-blue-950 dark:text-white shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-extrabold text-xs sm:text-sm shrink-0 transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}>
                      {opt.id}
                    </div>
                    <span className="text-xs sm:text-base font-semibold flex-1 leading-snug">
                      {opt.text}
                    </span>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Bottom Action Bar */}
          <div className="max-w-3xl mx-auto w-full pt-4 sm:pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 sm:gap-3 mt-4 sm:mt-6">
            <div className="flex items-center space-x-1.5 sm:space-x-2">
              <button
                onClick={handleToggleMarkForReview}
                className={`px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1 sm:space-x-1.5 cursor-pointer ${
                  paletteStatus[currentQ.id]?.includes('MARKED')
                    ? 'bg-purple-100 dark:bg-purple-950/60 border-purple-300 dark:border-purple-700 text-purple-800 dark:text-purple-300'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                }`}
              >
                <Flag className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                <span className="hidden sm:inline">{paletteStatus[currentQ.id]?.includes('MARKED') ? 'Marked for Review' : 'Mark for Review'}</span>
                <span className="sm:hidden">{paletteStatus[currentQ.id]?.includes('MARKED') ? 'Marked' : 'Review'}</span>
              </button>

              {currentSelected && (
                <button
                  onClick={handleClearResponse}
                  className="px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 transition-all flex items-center space-x-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Clear Response</span>
                  <span className="sm:hidden">Clear</span>
                </button>
              )}

              {/* Mobile Question Palette Toggle Pill */}
              <button
                onClick={() => setShowMobilePalette(true)}
                className="lg:hidden px-2.5 py-2 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 flex items-center space-x-1 cursor-pointer"
              >
                <Tag className="w-3.5 h-3.5 text-blue-600" />
                <span>Q-List ({summaryCounts.answered}/{questions.length})</span>
              </button>
            </div>

            <div className="flex items-center space-x-1.5 sm:space-x-2">
              <button
                disabled={currentIndex === 0}
                onClick={handlePrev}
                className="px-3 sm:px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <button
                onClick={handleNext}
                disabled={currentIndex === questions.length - 1}
                className="px-4 sm:px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
              >
                <span>Save & Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </main>

        {/* Right: Question Palette Sidebar (Persistent on Desktop) */}
        <aside className="hidden lg:flex w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6 flex-col justify-between shrink-0 overflow-y-auto">
          <div className="space-y-6">
            
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Question Palette
            </h3>

            {/* State Legend */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-600" />
                <span className="text-slate-600 dark:text-slate-300 font-medium">Answered ({summaryCounts.answered})</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-rose-500" />
                <span className="text-slate-600 dark:text-slate-300 font-medium">Unanswered ({summaryCounts.visited})</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-purple-600" />
                <span className="text-slate-600 dark:text-slate-300 font-medium">Marked ({summaryCounts.marked})</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
                <span className="text-slate-500 dark:text-slate-400 font-medium">Not Visited ({summaryCounts.notVisited})</span>
              </div>
            </div>

            {/* Number Tiles Grid */}
            <div className="grid grid-cols-5 gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              {questions.map((q, idx) => {
                const status = paletteStatus[q.id] || 'NOT_VISITED';
                const isCurrent = idx === currentIndex;

                let tileBg = 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400';
                if (status === 'ANSWERED') {
                  tileBg = 'bg-emerald-600 border-emerald-700 text-white font-bold';
                } else if (status === 'ANSWERED_MARKED') {
                  tileBg = 'bg-purple-600 border-purple-700 text-white font-bold ring-2 ring-emerald-500';
                } else if (status === 'MARKED') {
                  tileBg = 'bg-purple-600 border-purple-700 text-white font-bold';
                } else if (status === 'VISITED') {
                  tileBg = 'bg-rose-500 border-rose-600 text-white font-semibold';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => handleGoTo(idx)}
                    className={`h-10 rounded-xl border flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${tileBg} ${
                      isCurrent ? 'ring-2 ring-blue-600 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-105' : 'hover:opacity-90'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[11px] text-slate-400">
              Active test state is continuously secured locally.
            </span>
          </div>
        </aside>

        {/* Mobile Slide-Up Question Palette Drawer */}
        {showMobilePalette && (
          <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex flex-col justify-end">
            <div className="bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 p-5 space-y-4 max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom duration-200 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Question Palette
                  </h3>
                  <p className="text-[11px] text-slate-500">{summaryCounts.answered} of {questions.length} Questions Answered</p>
                </div>
                <button
                  onClick={() => setShowMobilePalette(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              {/* State Legend */}
              <div className="grid grid-cols-2 gap-2 text-xs py-1">
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-emerald-600" />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Answered ({summaryCounts.answered})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-rose-500" />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Unanswered ({summaryCounts.visited})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-purple-600" />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Marked ({summaryCounts.marked})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Not Visited ({summaryCounts.notVisited})</span>
                </div>
              </div>

              {/* Number Tiles Grid */}
              <div className="grid grid-cols-5 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                {questions.map((q, idx) => {
                  const status = paletteStatus[q.id] || 'NOT_VISITED';
                  const isCurrent = idx === currentIndex;

                  let tileBg = 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400';
                  if (status === 'ANSWERED') {
                    tileBg = 'bg-emerald-600 border-emerald-700 text-white font-bold';
                  } else if (status === 'ANSWERED_MARKED') {
                    tileBg = 'bg-purple-600 border-purple-700 text-white font-bold ring-2 ring-emerald-500';
                  } else if (status === 'MARKED') {
                    tileBg = 'bg-purple-600 border-purple-700 text-white font-bold';
                  } else if (status === 'VISITED') {
                    tileBg = 'bg-rose-500 border-rose-600 text-white font-semibold';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => { handleGoTo(idx); setShowMobilePalette(false); }}
                      className={`h-11 rounded-xl border flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${tileBg} ${
                        isCurrent ? 'ring-2 ring-blue-600 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-105' : 'hover:opacity-90'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* 3. CONFIRMATION SUBMIT MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-xl animate-in fade-in zoom-in-95">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Confirm Assessment Submission</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs">
                Your responses will be graded using official campus marking rules (+1.0 for correct, -0.25 for incorrect).
              </p>
            </div>

            {/* Quick stats summary */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl text-center border border-slate-200/80 dark:border-slate-800">
              <div>
                <span className="text-emerald-600 dark:text-emerald-400 font-black text-lg block">{summaryCounts.answered}</span>
                <span className="text-[11px] text-slate-500 font-semibold">Answered</span>
              </div>
              <div>
                <span className="text-purple-600 dark:text-purple-400 font-black text-lg block">{summaryCounts.marked}</span>
                <span className="text-[11px] text-slate-500 font-semibold">Marked</span>
              </div>
              <div>
                <span className="text-rose-600 dark:text-rose-400 font-black text-lg block">{questions.length - summaryCounts.answered}</span>
                <span className="text-[11px] text-slate-500 font-semibold">Unanswered</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
              >
                Resume Test
              </button>
              <button
                disabled={submitting}
                onClick={() => handleSubmitTest(false)}
                className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* On-Screen Calculator Popup */}
      {showCalculator && (
        <div className="fixed bottom-20 left-4 z-50 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
            <span>Calculator</span>
            <button type="button" onClick={() => setShowCalculator(false)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-right text-sm font-bold min-h-[38px] overflow-x-auto">
            {calcExpr || '0'}
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-xs font-bold">
            {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', 'C', '+'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => (k === 'C' ? setCalcExpr('') : setCalcExpr((p) => p + k))}
                className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCalcExpr((p) => safeCalcEvaluate(p))}
              className="col-span-4 py-2 rounded-lg bg-[#0071e3] text-white cursor-pointer"
            >
              =
            </button>
          </div>
        </div>
      )}

      {/* Virtual Rough Sheet / Scratchpad */}
      {showScratchpad && (
        <div className="fixed bottom-20 right-4 z-50 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
            <span>Rough Sheet / Scratchpad</span>
            <button type="button" onClick={() => setShowScratchpad(false)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            rows={8}
            value={scratchpadText}
            onChange={(e) => setScratchpadText(e.target.value)}
            placeholder="Write rough calculations here (auto-saved)..."
            className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setScratchpadText('')}
            className="text-[11px] font-semibold text-rose-600 cursor-pointer"
          >
            Clear Sheet
          </button>
        </div>
      )}

    </div>
  );
}
