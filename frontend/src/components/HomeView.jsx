import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Brain,
  Building2,
  Calculator,
  CheckCircle2,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Target,
  X,
  Zap,
} from 'lucide-react';
import {
  COMPANY_GUIDES,
  FAQ_ITEMS,
  LEGAL_DOCS,
  LESSONS_CATALOG,
} from '../data/learningContent';

export default function HomeView({
  currentUser,
  onOpenAuth,
  onNavigateView,
  onStartQuickTest,
}) {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [contactSent, setContactSent] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeCompany, setActiveCompany] = useState(null);
  const [activeLegal, setActiveLegal] = useState(null);

  const quickShelf = [
    { id: 'quant', label: 'Quantitative', icon: Calculator },
    { id: 'logical', label: 'Logical', icon: Brain },
    { id: 'verbal', label: 'Verbal', icon: MessageSquareText },
    { id: 'tcs', label: 'TCS NQT', icon: Building2 },
    { id: 'infosys', label: 'Infosys', icon: Building2 },
    { id: 'wipro', label: 'Wipro', icon: Building2 },
    { id: 'amazon', label: 'Amazon', icon: Target },
    { id: 'sprint', label: 'Quick Sprint', icon: Zap, isSprint: true },
  ];

  const showcaseCards = [
    {
      eyebrow: 'QUANTITATIVE',
      title: 'Numbers & Speed.',
      subtitle: 'Time & Work, Speed-Distance, Percentages, and Probability drills.',
      bg: 'bg-white dark:bg-slate-900',
      eyebrowColor: 'text-[#0071e3]',
      icon: Calculator,
    },
    {
      eyebrow: 'LOGICAL',
      title: 'Pattern & Deduction.',
      subtitle: 'Blood Relations, Coding-Decoding, Syllogisms, and analytical puzzles.',
      bg: 'bg-white dark:bg-slate-900',
      eyebrowColor: 'text-[#0071e3]',
      icon: Brain,
    },
    {
      eyebrow: 'VERBAL',
      title: 'Precision & Clarity.',
      subtitle: 'Reading Comprehension, Sentence Correction, and high-frequency vocabulary.',
      bg: 'bg-white dark:bg-slate-900',
      eyebrowColor: 'text-[#0071e3]',
      icon: MessageSquareText,
    },
    {
      eyebrow: 'CAMPUS MOCKS',
      title: 'Real Exam Simulation.',
      subtitle: 'Timed +1.0 / -0.25 tests calibrated for TCS, Infosys, Wipro & Amazon.',
      bg: 'bg-[#1d1d1f] text-white dark:bg-slate-900',
      eyebrowColor: 'text-sky-400',
      darkCard: true,
      icon: Target,
    },
  ];

  const handleAction = (isSprint = false) => {
    if (isSprint) {
      onNavigateView('practice');
      return;
    }
    if (!currentUser) {
      onNavigateView('learn');
      return;
    }
    onNavigateView('tests');
  };

  const searchResults = globalSearch.trim()
    ? [
        ...LESSONS_CATALOG.filter((l) =>
          `${l.title} ${l.topic} ${l.category}`.toLowerCase().includes(globalSearch.toLowerCase())
        ).map((l) => ({ type: 'Lesson', label: l.title, view: 'learn' })),
        ...COMPANY_GUIDES.filter((c) =>
          `${c.name} ${c.pattern}`.toLowerCase().includes(globalSearch.toLowerCase())
        ).map((c) => ({ type: 'Company', label: c.name, company: c })),
      ].slice(0, 6)
    : [];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return;
    }
    setContactSent(true);
    setContactForm({ name: '', email: '', message: '' });
    setTimeout(() => setContactSent(false), 4000);
  };

  return (
    <div className="bg-[#f5f5f7] dark:bg-slate-950 text-[#1d1d1f] dark:text-slate-100">
      {/* APPLE STORE STYLE EDITORIAL HERO */}
      <section id="home" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] max-w-2xl">
            <span className="text-[#1d1d1f] dark:text-white">AptitudeX. </span>
            <span className="text-[#6e6e73] dark:text-slate-400">
              The simplest way to master campus placements.
            </span>
          </h1>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => (currentUser ? onNavigateView('dashboard') : onOpenAuth())}
              className="px-5 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{currentUser ? 'Open Dashboard' : 'Get Started Free'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleAction(true)}
              className="text-xs font-medium text-[#0071e3] hover:underline cursor-pointer"
            >
              Try a 10-question quick sprint &rsaquo;
            </button>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="mt-7 max-w-xl relative">
          <Search className="w-4 h-4 text-[#86868b] absolute left-4 top-3" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search topics, lessons, formulas, or companies (e.g. Time & Work, TCS)..."
            className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-slate-800 rounded-full text-xs sm:text-sm text-[#1d1d1f] dark:text-white placeholder-[#86868b] focus:outline-none focus:border-[#0071e3] shadow-2xs"
          />
          {searchResults.length > 0 && (
            <div className="mt-2 bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-2xl shadow-xl p-2 space-y-1">
              {searchResults.map((res, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setGlobalSearch('');
                    if (res.company) setActiveCompany(res.company);
                    else onNavigateView(res.view);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#f5f5f7] dark:hover:bg-slate-800 text-xs flex items-center justify-between cursor-pointer"
                >
                  <span className="font-semibold text-[#1d1d1f] dark:text-white">{res.label}</span>
                  <span className="text-[10px] font-bold text-[#0071e3] uppercase">{res.type}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Horizontal Minimal Category Shelf (Apple Store product strip style) */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {quickShelf.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAction(item.isSprint)}
                className="card-live bg-white dark:bg-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center gap-2.5 border border-black/[0.04] dark:border-slate-800 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[#f5f5f7] dark:bg-slate-800 flex items-center justify-center text-[#1d1d1f] dark:text-slate-200">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#1d1d1f] dark:text-slate-200 text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* THE LATEST SHOWCASE SHELF */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          <span className="text-[#1d1d1f] dark:text-white">The latest. </span>
          <span className="text-[#6e6e73] dark:text-slate-400 font-semibold">
            Take a look at what&apos;s ready for practice.
          </span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {showcaseCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.eyebrow}
                type="button"
                onClick={() => handleAction(false)}
                className={`card-live text-left rounded-3xl p-6 sm:p-7 border border-black/[0.04] dark:border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between min-h-[240px] cursor-pointer ${card.bg}`}
              >
                <div className="space-y-2.5">
                  <div className={`text-[11px] font-bold tracking-wider uppercase ${card.eyebrowColor}`}>
                    {card.eyebrow}
                  </div>
                  <h3
                    className={`text-xl font-bold tracking-tight ${
                      card.darkCard ? 'text-white' : 'text-[#1d1d1f] dark:text-white'
                    }`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`text-xs leading-relaxed ${
                      card.darkCard ? 'text-zinc-300' : 'text-[#6e6e73] dark:text-slate-400'
                    }`}
                  >
                    {card.subtitle}
                  </p>
                </div>

                <div className="pt-6 flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold inline-flex items-center gap-1 ${
                      card.darkCard ? 'text-sky-400' : 'text-[#0071e3]'
                    }`}
                  >
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <Icon
                    className={`w-5 h-5 ${
                      card.darkCard ? 'text-zinc-500' : 'text-[#d2d2d7] dark:text-slate-600'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* THE APTITUDEX DIFFERENCE (ABOUT US) */}
      <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          <span className="text-[#1d1d1f] dark:text-white">The AptitudeX difference. </span>
          <span className="text-[#6e6e73] dark:text-slate-400 font-semibold">
            Built for focus, speed, and real placement results.
          </span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="card-live bg-white dark:bg-slate-900 rounded-3xl p-7 border border-black/[0.04] dark:border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
              Our Mission
            </h3>
            <p className="text-sm text-[#6e6e73] dark:text-slate-400 leading-relaxed">
              We simplify campus placement preparation with realistic timed mock exams, +1.0 / -0.25 negative-marking accuracy, and daily consistency streaks in a calm, distraction-free workspace.
            </p>
          </div>

          <div className="card-live bg-white dark:bg-slate-900 rounded-3xl p-7 border border-black/[0.04] dark:border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
              Verified Content &amp; Analytics
            </h3>
            <p className="text-sm text-[#6e6e73] dark:text-slate-400 leading-relaxed">
              Every question is calibrated across Easy, Medium, and Hard difficulty levels, tagged to top recruiters (TCS, Infosys, Wipro, Accenture, Amazon), and paired with step-by-step explanations.
            </p>
          </div>
        </div>
      </section>

      {/* COMPANY-WISE HIRING GUIDES & FAQ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          <span className="text-[#1d1d1f] dark:text-white">Company patterns. </span>
          <span className="text-[#6e6e73] dark:text-slate-400 font-semibold">
            Syllabus, rounds &amp; preparation guides.
          </span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {COMPANY_GUIDES.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => setActiveCompany(comp)}
              className="card-live text-left bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-2xl p-4 space-y-1.5 cursor-pointer"
            >
              <div className="text-sm font-bold text-[#1d1d1f] dark:text-white">{comp.name}</div>
              <div className="text-[11px] text-[#6e6e73] dark:text-slate-400 line-clamp-2">
                {comp.duration} &bull; {comp.rounds.length} rounds
              </div>
              <div className="text-[11px] font-semibold text-[#0071e3] pt-1">View Guide &rsaquo;</div>
            </button>
          ))}
        </div>

        <div className="pt-6 space-y-4">
          <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#0071e3]" /> Frequently Asked Questions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQ_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-slate-800 rounded-2xl p-5 space-y-1.5"
              >
                <div className="text-xs sm:text-sm font-bold text-[#1d1d1f] dark:text-white">{item.q}</div>
                <div className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">{item.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT US */}
      <section id="contact" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          <span className="text-[#1d1d1f] dark:text-white">Need help? </span>
          <span className="text-[#6e6e73] dark:text-slate-400 font-semibold">
            Reach out to our team anytime.
          </span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 card-live bg-white dark:bg-slate-900 rounded-3xl p-7 border border-black/[0.04] dark:border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-[#0071e3] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1d1d1f] dark:text-white">Contact</div>
                <div className="text-xs text-[#6e6e73] dark:text-slate-400 mt-0.5 leading-relaxed">
                  Karthik D<br />
                  KauraHub Campus Ecosystem<br />
                  Bengaluru, Karnataka, India
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-[#0071e3] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1d1d1f] dark:text-white">Phone</div>
                <div className="text-xs text-[#6e6e73] dark:text-slate-400 mt-0.5">
                  +91 8660954976
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#f5f5f7] dark:bg-slate-800 text-[#0071e3] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1d1d1f] dark:text-white">Email</div>
                <div className="text-xs text-[#6e6e73] dark:text-slate-400 mt-0.5">
                  support@kaurahub.com
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 card-live bg-white dark:bg-slate-900 rounded-3xl p-7 border border-black/[0.04] dark:border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
            <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
              Send us a Message
            </h3>

            {contactSent && (
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Thank you! Your message has been received.</span>
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#6e6e73] dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 border border-transparent focus:border-[#0071e3] rounded-xl text-sm text-[#1d1d1f] dark:text-white placeholder-[#86868b] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6e6e73] dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="john@example.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 border border-transparent focus:border-[#0071e3] rounded-xl text-sm text-[#1d1d1f] dark:text-white placeholder-[#86868b] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6e6e73] dark:text-slate-300 mb-1">
                  Message
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share your feedback or placement prep request..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-[#f5f5f7] dark:bg-slate-800 border border-transparent focus:border-[#0071e3] rounded-xl text-sm text-[#1d1d1f] dark:text-white placeholder-[#86868b] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        </div>
      </section>
      {/* Legal Quick Links */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#6e6e73]">
        {Object.entries(LEGAL_DOCS).map(([key, doc]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveLegal(doc)}
            className="hover:text-[#1d1d1f] dark:hover:text-white underline cursor-pointer"
          >
            {doc.title}
          </button>
        ))}
      </div>

      {/* Company Guide Modal */}
      {activeCompany && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
                {activeCompany.name} Hiring Guide
              </h3>
              <button
                type="button"
                onClick={() => setActiveCompany(null)}
                className="p-1.5 rounded-full hover:bg-black/[0.05] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2 text-[#6e6e73] dark:text-slate-300">
              <p><strong>Pattern:</strong> {activeCompany.pattern}</p>
              <p><strong>Duration:</strong> {activeCompany.duration}</p>
              <p><strong>Marking:</strong> {activeCompany.marking}</p>
              <p><strong>Rounds:</strong> {activeCompany.rounds.join(' → ')}</p>
              <p><strong>High-Yield Topics:</strong> {activeCompany.focusTopics.join(', ')}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveCompany(null);
                onNavigateView('practice');
              }}
              className="w-full py-2.5 rounded-full bg-[#0071e3] text-white text-xs font-semibold cursor-pointer"
            >
              Practice {activeCompany.name} Topics
            </button>
          </div>
        </div>
      )}

      {/* Legal Modal */}
      {activeLegal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                {activeLegal.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegal(null)}
                className="p-1.5 rounded-full hover:bg-black/[0.05] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-slate-300 leading-relaxed">
              {activeLegal.body}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
