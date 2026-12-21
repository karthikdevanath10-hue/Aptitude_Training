import React from 'react';
import { Accessibility, RotateCcw, X } from 'lucide-react';

export default function AccessibilityModal({ prefs, onChange, onClose, onOpenStatement }) {
  const update = (patch) => onChange({ ...prefs, ...patch });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-modal-title"
    >
      <div className="bg-white dark:bg-zinc-900 border border-black/[0.08] dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
              <Accessibility className="w-5 h-5" />
            </div>
            <div>
              <h2 id="a11y-modal-title" className="text-base font-bold text-[#1d1d1f] dark:text-white">
                Accessibility &amp; Display
              </h2>
              <p className="text-[11px] text-[#6e6e73] dark:text-zinc-400">
                WCAG 2.1 AA friendly reading &amp; motion settings
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close accessibility settings"
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Font Size */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#1d1d1f] dark:text-zinc-200 block">
            Text Size
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'sm', label: 'A− Small' },
              { id: 'md', label: 'A Default' },
              { id: 'lg', label: 'A+ Large' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => update({ fontSize: opt.id })}
                className={`py-2.5 rounded-2xl text-xs font-semibold cursor-pointer border transition-colors ${
                  prefs.fontSize === opt.id
                    ? 'bg-[#0071e3] text-white border-[#0071e3]'
                    : 'bg-[#f5f5f7] dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-200 border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Toggle Switches */}
        <div className="space-y-2.5">
          {[
            {
              key: 'highContrast',
              label: 'High Contrast Mode',
              desc: 'Increase contrast between text, borders, and surfaces.',
            },
            {
              key: 'reducedMotion',
              label: 'Reduce Motion',
              desc: 'Minimize transitions and hover animations.',
            },
            {
              key: 'dyslexiaMode',
              label: 'Comfortable Reading Spacing',
              desc: 'Wider letter & word spacing for easier comprehension.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#f5f5f7] dark:bg-zinc-800/60 cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-[#1d1d1f] dark:text-white">{item.label}</div>
                <div className="text-[11px] text-[#6e6e73] dark:text-zinc-400">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key])}
                onChange={(e) => update({ [item.key]: e.target.checked })}
                className="w-4 h-4 accent-[#0071e3] cursor-pointer shrink-0"
              />
            </label>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() =>
              onChange({
                fontSize: 'md',
                highContrast: false,
                reducedMotion: false,
                dyslexiaMode: false,
              })
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6e6e73] hover:text-[#1d1d1f] dark:text-zinc-400 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-2">
            {onOpenStatement && (
              <button
                type="button"
                onClick={onOpenStatement}
                className="px-3.5 py-2 rounded-full text-xs font-semibold text-[#0071e3] hover:bg-[#0071e3]/10 cursor-pointer"
              >
                Statement
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
