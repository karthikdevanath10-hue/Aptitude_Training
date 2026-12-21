import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Flame,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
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
  onOpenMobileDrawer,
}) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const notifsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (notifsRef.current && !notifsRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const linkClass = (active) =>
    `px-3.5 py-1.5 rounded-full text-xs font-medium tracking-tight transition-colors cursor-pointer ${
      active
        ? 'text-[#1d1d1f] dark:text-white bg-black/[0.06] dark:bg-white/10 font-semibold'
        : 'text-[#6e6e73] dark:text-slate-300 hover:text-[#1d1d1f] dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#fbfbfd]/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-black/[0.06] dark:border-slate-800">
      <div className="max-w-full mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2 cursor-pointer shrink-0"
        >
          <div className="w-7 h-7 rounded-lg bg-[#0071e3] flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#1d1d1f] dark:text-white">
            AptitudeX
          </span>
        </button>

        {/* Center: ONLY Home, Community, About, Contact */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className={linkClass(currentView === 'home')}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => setCurrentView('community')}
            className={linkClass(currentView === 'community')}
          >
            Community
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('about')}
            className={linkClass(false)}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('contact')}
            className={linkClass(false)}
          >
            Contact
          </button>
        </nav>

        {/* Right: Notifications, Theme, Streak, Profile Menu (with Logout inside) */}
        <div className="flex items-center gap-2 shrink-0">
          {currentUser && (
            <div className="relative" ref={notifsRef}>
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
                    <strong>Daily Streak:</strong>{' '}
                    {streak > 0
                      ? `Keep your ${streak}-day streak alive!`
                      : 'Complete a quick drill today to start your streak.'}
                  </div>
                  {getAnnouncements()
                    .slice(0, 3)
                    .map((ann) => (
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
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          {currentUser ? (
            <>
              <button
                type="button"
                onClick={() => setCurrentView('achievements')}
                title="Daily Practice Streak"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{streak}d</span>
              </button>

              {/* Profile Dropdown Menu (contains Profile, Admin Panel, Logout) */}
              <div className="relative hidden sm:block" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setShowProfileMenu((prev) => !prev)}
                  aria-expanded={showProfileMenu}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-black/10 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#1d1d1f] dark:text-slate-100 hover:border-[#0071e3]/50 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#0071e3]" />
                  <span className="max-w-[110px] truncate">{candidateName}</span>
                  {isAdmin && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#0071e3]/10 text-[#0071e3] text-[9px] font-bold">
                      ADMIN
                    </span>
                  )}
                  <ChevronDown className="w-3 h-3 text-[#6e6e73]" />
                </button>

                {showProfileMenu && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-slate-800 rounded-2xl shadow-xl p-1.5 space-y-0.5 z-50 text-xs"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setCurrentView('profile');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#1d1d1f] dark:text-slate-200 hover:bg-[#f5f5f7] dark:hover:bg-slate-800 font-medium cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-[#0071e3]" />
                      <span>My Profile</span>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setShowProfileMenu(false);
                          setCurrentView(currentView === 'admin' ? 'dashboard' : 'admin');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#0071e3] dark:text-blue-400 hover:bg-[#0071e3]/10 font-semibold cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{currentView === 'admin' ? 'Student View' : 'Admin Panel'}</span>
                      </button>
                    )}

                    <div className="my-1 border-t border-black/[0.06] dark:border-slate-800" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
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

          {/* Mobile / Tablet Drawer Trigger */}
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open navigation drawer"
            className="lg:hidden p-1.5 rounded-full text-[#1d1d1f] dark:text-slate-200 hover:bg-black/[0.05] dark:hover:bg-slate-800 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
