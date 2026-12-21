import React, { useState } from 'react';
import {
  Bell,
  Flame,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { getAnnouncements } from '../utils/platformOpsStorage';

export default function Navbar({
  currentView,
  setCurrentView,
  onNavigateSection,
  streak = 0,
  theme = 'light',
  onToggleTheme,
  candidateName = 'Candidate',
  currentUser,
  onOpenAuth,
  onLogout,
  isAdmin = false,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);

  const handleNavClick = (target, sectionId = null) => {
    setMobileMenuOpen(false);
    if (sectionId) {
      onNavigateSection(sectionId);
      return;
    }
    if (!currentUser && (target === 'dashboard' || target === 'tests' || target === 'profile' || target === 'revision')) {
      onOpenAuth();
      return;
    }
    setCurrentView(target);
  };

  const linkClass = (active) =>
    `px-3 py-1 rounded-full text-xs font-medium tracking-tight transition-colors cursor-pointer ${
      active
        ? 'text-[#1d1d1f] dark:text-white bg-black/[0.05] dark:bg-white/10 font-semibold'
        : 'text-[#6e6e73] dark:text-slate-300 hover:text-[#1d1d1f] dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#fbfbfd]/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-13 flex items-center justify-between gap-4">
        {/* Left Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 cursor-pointer shrink-0"
        >
          <div className="w-7 h-7 rounded-lg bg-[#1d1d1f] dark:bg-white flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white dark:text-[#1d1d1f]" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#1d1d1f] dark:text-white">
            AptitudeX
          </span>
        </button>

        {/* Center Minimal Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={linkClass(currentView === 'home')}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('learn')}
            className={linkClass(currentView === 'learn')}
          >
            Learn
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('practice')}
            className={linkClass(currentView === 'practice')}
          >
            Practice
          </button>

          {currentUser && (
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className={linkClass(currentView === 'dashboard')}
            >
              Dashboard
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('tests')}
            className={linkClass(currentView === 'tests')}
          >
            Mock Exams
          </button>

          {currentUser && (
            <button
              type="button"
              onClick={() => handleNavClick('revision')}
              className={linkClass(currentView === 'revision')}
            >
              Revision
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('community')}
            className={linkClass(currentView === 'community')}
          >
            Community
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('home', 'about')}
            className={linkClass(false)}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('home', 'contact')}
            className={linkClass(false)}
          >
            Contact
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {currentUser && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifs((n) => !n)}
                aria-label="Notifications"
                title="Notifications"
                className="p-1.5 rounded-full text-[#6e6e73] hover:text-[#1d1d1f] dark:text-slate-300 dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/10 cursor-pointer relative"
              >
                <Bell className="w-4 h-4" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#0071e3] absolute top-1.5 right-1.5" />
              </button>
              {showNotifs && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-2xl shadow-xl p-3 space-y-2 z-50 text-xs">
                  <div className="font-bold text-[#1d1d1f] dark:text-white px-1">Notifications</div>
                  <div className="p-2.5 rounded-xl bg-[#f5f5f7] dark:bg-slate-800/70">
                    <strong>Daily Streak:</strong> {streak > 0 ? `Keep your ${streak}-day streak alive!` : 'Complete a quick drill today to start your streak.'}
                  </div>
                  {getAnnouncements().slice(0, 3).map((ann) => (
                    <div key={ann.id} className="p-2.5 rounded-xl bg-[#f5f5f7] dark:bg-slate-800/70">
                      <strong>{ann.title}:</strong> {ann.message}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowNotifs(false)}
                    className="w-full text-center text-[11px] font-semibold text-[#0071e3] pt-1 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Theme"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="p-1.5 rounded-full text-[#6e6e73] hover:text-[#1d1d1f] dark:text-slate-300 dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/10 cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          {currentUser ? (
            <>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentView(currentView === 'admin' ? 'dashboard' : 'admin')
                  }
                  className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    currentView === 'admin'
                      ? 'bg-[#0071e3] text-white'
                      : 'bg-[#0071e3]/10 text-[#0071e3] dark:text-blue-400 hover:bg-[#0071e3]/15'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                title="Daily Practice Streak"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{streak}d</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-black/10 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#1d1d1f] dark:text-slate-100 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#0071e3]" />
                <span className="max-w-[100px] truncate">{candidateName}</span>
                {isAdmin && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#0071e3]/10 text-[#0071e3] text-[10px] font-bold">
                    ADMIN
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onLogout}
                aria-label="Logout"
                title="Logout"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-[#6e6e73] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="md:hidden p-1.5 rounded-full text-[#1d1d1f] dark:text-slate-200 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/[0.06] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('learn')}
            className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
          >
            Learn
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('practice')}
            className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
          >
            Practice
          </button>
          {currentUser && (
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
            >
              Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNavClick('tests')}
            className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
          >
            Mock Exams
          </button>
          {currentUser && (
            <button
              type="button"
              onClick={() => handleNavClick('revision')}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
            >
              Revision
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNavClick('home', 'about')}
            className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'contact')}
            className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.04] cursor-pointer"
          >
            Contact
          </button>

          {currentUser && (
            <div className="pt-2 mt-2 border-t border-black/[0.06] dark:border-slate-800 flex items-center justify-between gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setCurrentView(currentView === 'admin' ? 'dashboard' : 'admin');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#0071e3] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-slate-800 text-[#1d1d1f] dark:text-slate-200 text-xs font-medium cursor-pointer"
              >
                Profile ({streak}d)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-medium cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
