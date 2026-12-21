import React from 'react';
import { Cookie } from 'lucide-react';

export default function CookieBanner({ onAccept, onOpenPolicy }) {
  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-black/[0.08] dark:border-slate-800 px-4 py-2.5 shadow-lg"
      role="region"
      aria-label="Cookie and storage consent"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[11px]">
        <div className="flex items-center gap-2 text-[#6e6e73] dark:text-slate-300">
          <Cookie className="w-3.5 h-3.5 text-[#0071e3] shrink-0" />
          <span>
            AptitudeX uses essential browser storage to keep your login, timers, and streaks safe.{' '}
            <button
              type="button"
              onClick={onOpenPolicy}
              className="text-[#0071e3] font-semibold hover:underline cursor-pointer"
            >
              Learn more
            </button>
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onAccept('essential')}
            className="px-3 py-1 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-[#1d1d1f] dark:text-white font-semibold cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => onAccept('all')}
            className="px-3.5 py-1 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
