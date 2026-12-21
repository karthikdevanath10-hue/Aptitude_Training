import React from 'react';
import { Cookie } from 'lucide-react';

export default function CookieBanner({ onAccept, onOpenPolicy }) {
  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-black/[0.08] dark:border-zinc-800 rounded-3xl shadow-xl p-4 flex flex-col gap-3"
      role="region"
      aria-label="Cookie and storage consent"
    >
      <div className="flex items-start gap-2.5">
        <Cookie className="w-4 h-4 text-[#0071e3] shrink-0 mt-0.5" />
        <p className="text-[11px] text-[#6e6e73] dark:text-zinc-300 leading-relaxed">
          AptitudeX uses essential browser storage to keep your login session, test timers, and
          streaks safe. No ads or third-party tracking.{' '}
          <button
            type="button"
            onClick={onOpenPolicy}
            className="text-[#0071e3] font-semibold hover:underline cursor-pointer"
          >
            Learn more
          </button>
          .
        </p>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => onAccept('essential')}
          className="px-3.5 py-1.5 rounded-full bg-[#f5f5f7] dark:bg-zinc-800 text-[#1d1d1f] dark:text-white text-[11px] font-semibold cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => onAccept('all')}
          className="px-4 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-[11px] font-semibold cursor-pointer"
        >
          Accept
        </button>
      </div>
    </div>
  );
}
