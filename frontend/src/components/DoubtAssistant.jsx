import React, { useState } from 'react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { FORMULA_LIBRARY, LESSONS_CATALOG } from '../data/learningContent';
import { addDoubtEntry, getDoubtsList } from '../utils/learningStorage';

function generateInstantDoubtHelp(query) {
  const q = (query || '').toLowerCase();
  const matchedLesson = LESSONS_CATALOG.find(
    (l) =>
      q.includes(l.topic.toLowerCase()) ||
      l.title.toLowerCase().split(' ').some((w) => w.length > 4 && q.includes(w))
  );
  if (matchedLesson) {
    return `For ${matchedLesson.topic}: ${matchedLesson.formulas[0]}. Shortcut: ${matchedLesson.shortcuts[0]}`;
  }
  const matchedFormula = FORMULA_LIBRARY.find((f) =>
    f.topic.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w))
  );
  if (matchedFormula) {
    return `${matchedFormula.title}: ${matchedFormula.items[0]}`;
  }
  return 'Tip: Break the problem into known rates/ratios first, check unit consistency (km/h vs m/s), and verify with the step-by-step formula sheet in Learn Hub.';
}

export default function DoubtAssistant({ userId }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [doubts, setDoubts] = useState(() => getDoubtsList(userId));

  const handleAsk = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const aiAnswer = generateInstantDoubtHelp(question);
    const next = addDoubtEntry(userId, { question: question.trim(), aiAnswer });
    setDoubts([...next]);
    setQuestion('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-4 py-2.5 rounded-full bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] shadow-lg text-xs font-semibold flex items-center gap-2 cursor-pointer hover:opacity-90"
        >
          <Sparkles className="w-4 h-4 text-sky-400 dark:text-[#0071e3]" />
          <span>Ask AI Doubt</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
          <div className="px-4 py-3 bg-[#1d1d1f] text-white flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold">
              <MessageCircle className="w-4 h-4 text-sky-400" />
              <span>AptitudeX AI Doubt Assistant</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-3 text-xs">
            {doubts.length === 0 ? (
              <p className="text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                Ask any formula or concept question (e.g. &ldquo;How do I solve Time &amp; Work faster?&rdquo; or &ldquo;Train crossing formula&rdquo;).
              </p>
            ) : (
              doubts.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-2xl bg-[#f5f5f7] dark:bg-slate-800/70 space-y-1.5"
                >
                  <div className="font-bold text-[#1d1d1f] dark:text-white">{d.question}</div>
                  <div className="text-[#6e6e73] dark:text-slate-300 leading-relaxed">
                    {d.aiAnswer}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAsk}
            className="p-3 border-t border-black/[0.06] dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a doubt..."
              className="flex-1 px-3 py-2 bg-[#f5f5f7] dark:bg-slate-800 rounded-full text-xs text-[#1d1d1f] dark:text-white focus:outline-none"
            />
            <button
              type="submit"
              className="p-2 rounded-full bg-[#0071e3] text-white cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
