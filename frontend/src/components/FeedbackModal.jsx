import React, { useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Send, X } from 'lucide-react';
import { submitSupportTicket } from '../utils/platformOpsStorage';

export default function FeedbackModal({ currentUser, onClose }) {
  const [category, setCategory] = useState('Feedback');
  const [name, setName] = useState(currentUser?.full_name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    submitSupportTicket({
      name: name.trim() || 'Student',
      email: email.trim() || 'guest',
      category,
      message,
      userId: currentUser?.id,
    });
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div className="bg-white dark:bg-zinc-900 border border-black/[0.08] dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 id="feedback-modal-title" className="text-base font-bold text-[#1d1d1f] dark:text-white">
                Support &amp; Feedback
              </h2>
              <p className="text-[11px] text-[#6e6e73] dark:text-zinc-400">
                Report an issue, request a topic, or share an idea
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <div className="text-sm font-bold text-[#1d1d1f] dark:text-white">
              Ticket Submitted
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-zinc-400 leading-relaxed">
              Thanks! Your message has been queued for the AptitudeX admin team. For urgent help, call Karthik D at +91 8660954976.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs text-[#1d1d1f] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="For reply"
                  className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs text-[#1d1d1f] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs text-[#1d1d1f] dark:text-white"
              >
                <option>Feedback</option>
                <option>Bug Report</option>
                <option>Question Error</option>
                <option>Feature Request</option>
                <option>Account / Data Request</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1d1d1f] dark:text-zinc-300 mb-1">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs text-[#1d1d1f] dark:text-white resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-[#f5f5f7] dark:bg-zinc-800 text-xs font-semibold text-[#6e6e73] dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Ticket</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
